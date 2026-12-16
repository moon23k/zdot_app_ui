import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { processColor } from 'react-native';
import { CutoutBrush, type CutoutStroke } from '../index';

type Node = {
  type: string;
  props: Record<string, unknown>;
  children: Node[] | null;
};

function find(node: Node | Node[] | null, test: (n: Node) => boolean): Node[] {
  if (!node) return [];
  if (Array.isArray(node)) return node.flatMap((n) => find(n, test));
  if (typeof node !== 'object') return [];
  return [...(test(node) ? [node] : []), ...find(node.children, test)];
}

const byId = (tree: Node | Node[] | null, testID: string) =>
  find(tree, (n) => n.props.testID === testID && n.type.startsWith('RNSVG'));

const paint = (value: unknown) =>
  (value as { payload?: unknown } | undefined)?.payload ?? value;

const strokes: CutoutStroke[] = [
  {
    mode: 'erase',
    size: 0.1,
    points: [
      [0.1, 0.1],
      [0.3, 0.2],
    ],
  },
  { mode: 'restore', size: 0.05, points: [[0.5, 0.5]] },
  {
    mode: 'restore',
    size: 0.05,
    points: [
      [0.6, 0.6],
      [0.7, 0.7],
      [0.8, 0.6],
    ],
  },
];

const base = {
  cutout: 'cut.png',
  source: 'source.jpg',
  aspectRatio: 1,
  mode: 'erase' as const,
  size: 0.1,
  onStrokesChange: () => {},
};

async function sized() {
  await fireEvent(screen.getByTestId('cutout-brush'), 'layout', {
    nativeEvent: { layout: { width: 200, height: 200 } },
  });
}

function touch(x: number, y: number) {
  return {
    nativeEvent: { locationX: x, locationY: y, touches: [{}] },
    touchHistory: {
      numberActiveTouches: 1,
      indexOfSingleActiveTouch: 0,
      mostRecentTimeStamp: 1,
      touchBank: [
        {
          touchActive: true,
          startPageX: x,
          startPageY: y,
          startTimeStamp: 0,
          currentPageX: x,
          currentPageY: y,
          currentTimeStamp: 1,
          previousPageX: x,
          previousPageY: y,
          previousTimeStamp: 0,
        },
      ],
    },
  };
}

describe('CutoutBrush', () => {
  it('masks the cutout with every stroke and paints restore strokes white', async () => {
    await render(
      <CutoutBrush {...base} strokes={strokes} showOriginal={false} />
    );
    await sized();
    const tree = screen.toJSON() as Node;
    const masks = find(tree, (n) => n.type === 'RNSVGMask');
    expect(masks).toHaveLength(2);
    const [keep, back] = masks as [Node, Node];
    expect(keep.props.testID).toBe('cutout-mask-keep');
    expect(back.props.testID).toBe('cutout-mask-restore');

    const marks = (mask: Node) =>
      find(mask, (n) => n.type === 'RNSVGPath' || n.type === 'RNSVGCircle');
    expect(marks(keep)).toHaveLength(3);
    expect(marks(back)).toHaveLength(3);

    const white = processColor('white');
    const black = processColor('black');
    for (const mark of marks(keep)) {
      const ink =
        mark.type === 'RNSVGCircle' ? mark.props.fill : mark.props.stroke;
      expect(paint(ink)).toBe(black);
    }
    const back3 = marks(back);
    expect(paint(back3[0]!.props.stroke)).toBe(black);
    expect(paint(back3[1]!.props.fill)).toBe(white);
    expect(paint(back3[2]!.props.stroke)).toBe(white);
    expect(back3[2]!.props.d).toBe('M120 120 L140 140 L160 120');
    expect(back3[0]!.props.strokeWidth).toBe(20);
    expect(back3[1]!.props.r).toBe(5);

    expect(find(tree, (n) => n.type === 'RNSVGImage')).toHaveLength(2);
    expect(byId(tree, 'cutout-stroke-restore')).toHaveLength(4);
  });

  it('shows the original photo plainly', async () => {
    await render(<CutoutBrush {...base} strokes={strokes} showOriginal />);
    await sized();
    const tree = screen.toJSON() as Node;
    expect(find(tree, (n) => n.type === 'RNSVGMask')).toHaveLength(0);
    const images = find(tree, (n) => n.type === 'RNSVGImage');
    expect(images).toHaveLength(1);
    expect(JSON.stringify(images[0]!.props)).toContain('source.jpg');
  });

  it('draws a stroke in image space and commits it on release', async () => {
    const onStrokesChange = jest.fn();
    await render(
      <CutoutBrush
        {...base}
        mode="restore"
        size={0.05}
        strokes={[]}
        showOriginal={false}
        onStrokesChange={onStrokesChange}
      />
    );
    await sized();
    const stage = screen.getByTestId('cutout-brush');
    await act(() => {
      stage.props.onResponderGrant(touch(50, 100));
    });
    await act(() => {
      stage.props.onResponderMove(touch(150, 100));
    });
    expect(screen.getByTestId('cutout-cursor')).toBeTruthy();
    await act(() => {
      stage.props.onResponderRelease(touch(150, 100));
    });
    expect(onStrokesChange).toHaveBeenCalledWith([
      {
        mode: 'restore',
        size: 0.05,
        points: [
          [0.25, 0.5],
          [0.75, 0.5],
        ],
      },
    ]);
    expect(screen.queryByTestId('cutout-cursor')).toBeNull();
  });
});
