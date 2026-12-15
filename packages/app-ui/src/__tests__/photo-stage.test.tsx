import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  BackgroundRail,
  ChoiceRail,
  LinkGlyph,
  PlacementCanvas,
  RatioBar,
  ResultPicker,
  ThumbRow,
  canvasFit,
  defaultPlacement,
  fitPlacement,
  movePlacement,
  resizePlacement,
  ratioShape,
} from '../index';

const canvas = { width: 200, height: 250 };

describe('placement geometry', () => {
  it('starts like the server: centre-low, half width, capped by height', () => {
    expect(defaultPlacement(0.8, 0.8)).toEqual({ x: 0.5, y: 0.55, scale: 0.5 });
    expect(defaultPlacement(16 / 9, 0.5)).toEqual({
      x: 0.5,
      y: 0.55,
      scale: 0.174,
    });
  });

  it('moves by canvas fraction and snaps to the centre lines', () => {
    const start = { x: 0.3, y: 0.3, scale: 0.4 };
    const far = movePlacement(start, 20, 25, canvas);
    expect(far.value).toEqual({ x: 0.4, y: 0.4, scale: 0.4 });
    expect(far.guides).toEqual({ x: false, y: false });
    const near = movePlacement(start, 38, 49, canvas);
    expect(near.value).toMatchObject({ x: 0.5, y: 0.5 });
    expect(near.guides).toEqual({ x: true, y: true });
    expect(movePlacement(start, -500, 900, canvas).value).toMatchObject({
      x: 0,
      y: 1,
    });
  });

  it('resizes from a corner keeping the opposite corner still', () => {
    const start = { x: 0.5, y: 0.5, scale: 0.5 };
    const out = resizePlacement(start, { sx: 1, sy: 1 }, 20, 20, canvas, 1);
    expect(out.scale).toBe(0.6);
    expect(out.x).toBe(0.55);
    expect(out.y).toBe(0.54);
    const tiny = resizePlacement(
      start,
      { sx: -1, sy: -1 },
      400,
      400,
      canvas,
      1
    );
    expect(tiny.scale).toBe(0.1);
  });

  it('keeps the product inside a new ratio and fits the canvas into the stage', () => {
    expect(
      fitPlacement({ x: 0.5, y: 0.5, scale: 0.9 }, 16 / 9, 0.5).scale
    ).toBe(0.281);
    expect(canvasFit({ width: 360, height: 400 }, 1, 20)).toEqual({
      width: 320,
      height: 320,
    });
    expect(canvasFit({ width: 360, height: 400 }, 16 / 9, 20)).toEqual({
      width: 320,
      height: 180,
    });
    expect(ratioShape(0.5)).toEqual({ width: 14, height: 28 });
  });
});

describe('PlacementCanvas', () => {
  it('grows and shrinks the product from the accessibility actions', async () => {
    const change = jest.fn();
    await render(
      <PlacementCanvas
        uri="https://x/cut.png"
        ratio={1}
        aspect={1}
        value={null}
        onValueChange={change}
      />
    );
    await fireEvent(screen.getByTestId('placement-stage'), 'layout', {
      nativeEvent: { layout: { width: 360, height: 400 } },
    });
    const box = screen.getByLabelText('제품');
    await fireEvent(box, 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(change).toHaveBeenLastCalledWith({ x: 0.5, y: 0.55, scale: 0.55 });
    await fireEvent(box, 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(change).toHaveBeenLastCalledWith({ x: 0.5, y: 0.55, scale: 0.45 });
  });
});

describe('RatioBar · BackgroundRail', () => {
  it('picks a ratio and a background, and opens the library tile', async () => {
    const ratio = jest.fn();
    const bg = jest.fn();
    const add = jest.fn();
    await render(
      <>
        <RatioBar
          items={[
            { key: 'original', label: '원본', ratio: 0.8 },
            { key: '1:1', label: '1:1', ratio: 1 },
          ]}
          value="original"
          onValueChange={ratio}
        />
        <BackgroundRail
          items={[
            { kind: 'auto', key: 'auto', label: '자동' },
            {
              kind: 'image',
              key: 'marble',
              label: '대리석',
              uri: 'https://x/m.jpg',
            },
          ]}
          value="auto"
          onValueChange={bg}
          onAdd={add}
        />
      </>
    );
    expect(
      screen.getByLabelText('원본').props.accessibilityState
    ).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByLabelText('1:1'));
    expect(ratio).toHaveBeenCalledWith('1:1');
    expect(
      screen.getByLabelText('자동').props.accessibilityState
    ).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByLabelText('대리석'));
    expect(bg).toHaveBeenCalledWith('marble');
    await fireEvent.press(screen.getByLabelText('보관함'));
    expect(add).toHaveBeenCalledTimes(1);
  });
});

describe('ResultPicker', () => {
  it('shows the picked result, switches on tap, and retries with a cost', async () => {
    const pick = jest.fn();
    const retry = jest.fn();
    await render(
      <ResultPicker
        items={[
          { key: 'a', uri: 'https://x/a.jpg' },
          { key: 'b', uri: 'https://x/b.jpg' },
        ]}
        value="a"
        onValueChange={pick}
        retry={{ label: '다시 생성', cost: 600, onPress: retry }}
      />
    );
    expect(
      screen.getByLabelText('결과 1').props.accessibilityState
    ).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByLabelText('결과 2'));
    expect(pick).toHaveBeenCalledWith('b');
    expect(screen.getByText('600')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('다시 생성'));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('shows a blurred preview while results are coming', async () => {
    await render(
      <ResultPicker
        items={[]}
        value={null}
        onValueChange={() => {}}
        pending
        placeholder="https://x/preview.jpg"
      />
    );
    const shown: { props: Record<string, any> }[] = [];
    const walk = (node: unknown): void => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!node || typeof node !== 'object') return;
      const el = node as { props?: Record<string, any>; children?: unknown };
      if (el.props?.source?.uri === 'https://x/preview.jpg') {
        shown.push(el as { props: Record<string, any> });
      }
      walk(el.children);
    };
    walk(screen.toJSON());
    expect(shown).toHaveLength(5);
    expect(shown.every((node) => node.props.blurRadius > 0)).toBe(true);
  });

  it('keeps the result shape on thumbnails', async () => {
    await render(
      <ResultPicker
        ratio={4 / 5}
        items={[{ key: 'a', uri: 'https://x/a.jpg' }]}
        value="a"
        onValueChange={() => {}}
      />
    );
    expect(screen.getByLabelText('결과 1')).toHaveStyle({ aspectRatio: 4 / 5 });
  });

  it('shows one result without a thumbnail row and keeps the retry', async () => {
    const retry = jest.fn();
    await render(
      <ResultPicker
        count={1}
        items={[{ key: 'a', uri: 'https://x/a.jpg' }]}
        value="a"
        onValueChange={() => {}}
        retry={{ label: '다시 생성', cost: 100, onPress: retry }}
      />
    );
    expect(screen.queryByLabelText('결과 1')).toBeNull();
    expect(screen.getByText('100')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('다시 생성'));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('holds the retry while results are coming', async () => {
    const retry = jest.fn();
    await render(
      <ResultPicker
        items={[]}
        value={null}
        onValueChange={() => {}}
        pending
        retry={{ label: '다시 생성', onPress: retry }}
      />
    );
    expect(screen.queryByLabelText('결과 1')).toBeNull();
    expect(
      screen.getByLabelText('다시 생성').props.accessibilityState
    ).toMatchObject({ disabled: true });
  });
});

describe('ThumbRow · ChoiceRail made', () => {
  it('removes a reference and adds more', async () => {
    const remove = jest.fn();
    const add = jest.fn();
    await render(
      <ThumbRow
        items={[
          {
            key: 'a',
            accessibilityLabel: '참고 이미지',
            uri: 'https://x/a.jpg',
            onRemove: remove,
          },
          { key: 'link', accessibilityLabel: '참고 링크', icon: LinkGlyph },
        ]}
        onAdd={add}
        addLabel="사진 올리기"
      />
    );
    await fireEvent.press(screen.getByLabelText('참고 이미지 삭제'));
    expect(remove).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('참고 링크')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('사진 올리기'));
    expect(add).toHaveBeenCalledTimes(1);
  });

  it('marks an AI photo tile', async () => {
    await render(
      <ChoiceRail
        width={80}
        height={80}
        items={[
          {
            key: 'p',
            accessibilityLabel: '사진 1',
            selected: true,
            children: <Text>p</Text>,
          },
          {
            key: 'ai',
            accessibilityLabel: '사진 2',
            selected: false,
            made: true,
            children: <Text>ai</Text>,
          },
        ]}
      />
    );
    expect(screen.getAllByLabelText('AI')).toHaveLength(1);
  });
});
