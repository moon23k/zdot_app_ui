import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import {
  fireGestureHandler,
  getByGestureTestId,
} from 'react-native-gesture-handler/jest-utils';
import { ProgressCapsule } from '../charts';
import {
  CanvasTools,
  DetailCanvas,
  DetailReveal,
  FloatingDock,
  RewritePager,
  SpaceSheet,
  SpaceValueBar,
  StepSlider,
  StudioBar,
  StudioDock,
  StyleSettings,
  sectionEdges,
  type DetailBlock,
  type DetailCanvasEdge,
  type DetailDocValue,
} from '../index';
import { SpaceHandle, spaceStep } from '../sortable';

const block = (id: string, top: number, bottom: number): DetailBlock => ({
  id,
  layout: 'text',
  space_top: top,
  space_bottom: bottom,
  layers: [{ id: `${id}t`, type: 'text', text: `${id} 글` }],
});

const doc: DetailDocValue = {
  blocks: [block('a1', 0, 3), block('b1', 4, 1), block('b2', 2, 5)],
};
const sections = [
  { id: 'a', blocks: ['a1'] },
  { id: 'b', blocks: ['b1', 'b2'] },
];

type Node = {
  props?: { accessibilityRole?: string };
  children?: unknown[] | null;
};

function nested(tree: unknown) {
  let count = 0;
  const walk = (node: unknown, inside: boolean) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((n) => walk(n, inside));
      return;
    }
    const n = node as Node;
    const button = n.props?.accessibilityRole === 'button';
    if (button && inside) count += 1;
    (n.children ?? []).forEach((c) => walk(c, inside || button));
  };
  walk(tree, false);
  return count;
}

describe('canvas sections', () => {
  it('reads edges with steps, bands and gap lines from the measured rows', () => {
    const out = sectionEdges(
      'b',
      doc.blocks.slice(1),
      { b2: { y: 100, height: 60 } },
      200,
      2
    );
    expect(
      out.map(({ edge, y }) => [edge.key, edge.kind, edge.value, edge.band, y])
    ).toEqual([
      ['top', 'top', 4, 64, 0],
      ['gap:b1', 'gap', 3, 48, 100 - 16 + 24],
      ['bottom', 'bottom', 5, 80, 200],
    ]);
    expect(out[0]!.edge).toMatchObject({ section: 'b', block: 'b1', unit: 16 });
    expect(sectionEdges('b', doc.blocks.slice(1), {}, 200, 1)).toHaveLength(2);
    expect(sectionEdges('x', [], {}, 0, 1)).toEqual([]);
  });

  it('selects a section from its own area without nesting pressables and draws edges only for it', async () => {
    const onSectionPress = jest.fn();
    const onSelect = jest.fn();
    const renderEdge = jest.fn((_edge: DetailCanvasEdge): null => null);
    const view = await render(
      <DetailCanvas
        doc={doc}
        mode="edit"
        sections={sections}
        onSelect={onSelect}
        onSectionPress={onSectionPress}
      />
    );
    expect(nested(screen.toJSON())).toBe(0);
    expect(screen.queryByTestId('detail-section-selected')).toBeNull();
    await fireEvent.press(screen.getByLabelText('b1 글'));
    expect(onSelect).toHaveBeenLastCalledWith({ block: 'b1', layer: 'b1t' });
    expect(onSectionPress).not.toHaveBeenCalled();

    await view.rerender(
      <DetailCanvas
        doc={doc}
        mode="edit"
        sections={sections}
        section="b"
        onSelect={onSelect}
        onSectionPress={onSectionPress}
        renderEdge={renderEdge}
      />
    );
    const picked = screen.getByTestId('detail-section-selected');
    await fireEvent(picked, 'responderRelease');
    expect(onSectionPress).toHaveBeenCalledWith('b');
    expect(new Set(renderEdge.mock.calls.map(([e]) => e.section))).toEqual(
      new Set(['b'])
    );
    expect(renderEdge.mock.calls.map(([e]) => e.kind)).toContain('bottom');
  });

  it('keeps every block when no sections are given', async () => {
    await render(<DetailCanvas doc={doc} />);
    expect(screen.getByText('b2 글')).toBeTruthy();
  });
});

describe('space handle', () => {
  const edge: DetailCanvasEdge = {
    key: 'bottom',
    section: 'b',
    kind: 'bottom',
    block: 'b2',
    value: 5,
    band: 40,
    unit: 8,
  };

  it('turns the drag into steps clamped to the range', () => {
    expect(spaceStep(5, 0, 8)).toBe(5);
    expect(spaceStep(5, 13, 8)).toBe(7);
    expect(spaceStep(5, -100, 8)).toBe(0);
    expect(spaceStep(5, 1000, 8)).toBe(10);
    expect(spaceStep(5, 9, 0)).toBe(5);
  });

  it('reports each new step while dragging and the last one on release', async () => {
    const onStart = jest.fn();
    const onChange = jest.fn();
    const onEnd = jest.fn();
    await render(
      <GestureHandlerRootView>
        <SpaceHandle
          edge={edge}
          onStart={onStart}
          onChange={onChange}
          onEnd={onEnd}
        />
      </GestureHandlerRootView>
    );
    expect(screen.getByLabelText('아래 여백')).toBeTruthy();
    await act(() =>
      fireGestureHandler(getByGestureTestId('space-gesture-bottom'), [
        { state: State.BEGAN, translationY: 0 },
        { state: State.ACTIVE, translationY: 0 },
        { translationY: 4 },
        { translationY: 17 },
        { translationY: 18 },
        { state: State.END, translationY: 18 },
      ])
    );
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls).toEqual([[6], [7]]);
    expect(onEnd).toHaveBeenLastCalledWith(7);
  });

  it('moves one step with accessibility actions and labels the gap', async () => {
    const onChange = jest.fn();
    const onEnd = jest.fn();
    await render(
      <GestureHandlerRootView>
        <SpaceHandle
          edge={{ ...edge, key: 'gap:b1', kind: 'gap', value: 10 }}
          onChange={onChange}
          onEnd={onEnd}
        />
      </GestureHandlerRootView>
    );
    const target = screen.getByLabelText('항목 사이 간격');
    await fireEvent(target, 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent(target, 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(onChange).toHaveBeenCalledWith(9);
    expect(onEnd).toHaveBeenCalledWith(9);
    expect(screen.getByTestId('space-face')).toBeTruthy();
  });
});

describe('canvas tools', () => {
  it('runs tools, skips disabled ones and pages rewrites', async () => {
    const bold = jest.fn();
    const off = jest.fn();
    await render(
      <CanvasTools
        items={[
          { key: 'bold', label: '굵게', onPress: bold, active: true },
          {
            key: 'color',
            label: '색',
            swatch: '#1A1A1A',
            onPress: off,
            disabled: true,
          },
          {
            key: 'ai',
            label: 'AI 글',
            tone: 'accent',
            divided: true,
            onPress: jest.fn(),
          },
        ]}
      />
    );
    await fireEvent.press(screen.getByLabelText('굵게'));
    await fireEvent.press(screen.getByLabelText('색'));
    expect(bold).toHaveBeenCalledTimes(1);
    expect(off).not.toHaveBeenCalled();
    expect(
      screen.getByLabelText('굵게').props.accessibilityState
    ).toMatchObject({ selected: true });

    const onIndexChange = jest.fn();
    const onApply = jest.fn();
    await render(
      <RewritePager
        index={0}
        count={3}
        onIndexChange={onIndexChange}
        onApply={onApply}
      />
    );
    expect(screen.getByText('1/3')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('이전'));
    await fireEvent.press(screen.getByLabelText('다음'));
    await fireEvent.press(screen.getByLabelText('적용'));
    expect(onIndexChange.mock.calls).toEqual([[1]]);
    expect(onApply).toHaveBeenCalledTimes(1);
  });
});

describe('space sheet', () => {
  it('steps the slider by one and confirms or cancels', async () => {
    const onChange = jest.fn();
    const onCancel = jest.fn();
    const onDone = jest.fn();
    await render(
      <SpaceSheet
        open
        value={4}
        onChange={onChange}
        onCancel={onCancel}
        onDone={onDone}
      />
    );
    const slider = screen.getByLabelText('간격');
    expect(slider.props.accessibilityValue).toMatchObject({
      min: 1,
      max: 5,
      now: 5,
    });
    await fireEvent(slider, 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent(slider, 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(onChange).toHaveBeenCalledWith(3);
    await fireEvent.press(screen.getByLabelText('닫기'));
    await fireEvent.press(screen.getByLabelText('완료'));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('shows the values after a drag and resets them', async () => {
    const onReset = jest.fn();
    await render(
      <SpaceValueBar
        items={[
          { key: 'top', icon: null, label: '위 여백', value: '24' },
          { key: 'bottom', icon: null, label: '아래 여백', value: '64' },
        ]}
        onReset={onReset}
      />
    );
    expect(screen.getByLabelText('아래 여백 64')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('되돌리기'));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('slides without a sheet', async () => {
    const onChange = jest.fn();
    await render(
      <StepSlider
        value={0}
        steps={3}
        onChange={onChange}
        accessibilityLabel="단계"
      />
    );
    await fireEvent(screen.getByLabelText('단계'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).toHaveBeenCalledWith(1);
  });
});

describe('studio chrome', () => {
  it('floating dock marks the active tool and the bar runs lead tools', async () => {
    const undo = jest.fn();
    await render(
      <>
        <StudioDock
          floating
          items={[
            {
              key: 'style',
              icon: null,
              label: '스타일',
              onPress: jest.fn(),
              active: true,
            },
            { key: 'space', icon: null, label: '간격', onPress: jest.fn() },
          ]}
        />
        <StudioBar
          title=""
          onClose={jest.fn()}
          lead={[
            { key: 'undo', icon: null, label: '실행 취소', onPress: undo },
          ]}
        />
      </>
    );
    expect(
      screen.getByLabelText('스타일').props.accessibilityState
    ).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByLabelText('실행 취소'));
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it('style settings pick a color and a font', async () => {
    const onColorChange = jest.fn();
    const onFontChange = jest.fn();
    await render(
      <StyleSettings
        color="#1A1A1A"
        colors={[
          { value: '#1A1A1A', label: '검정' },
          { value: '#9A3412', label: '벽돌색' },
        ]}
        onColorChange={onColorChange}
        font="gothic"
        onFontChange={onFontChange}
        sample="가"
      />
    );
    await fireEvent.press(screen.getByLabelText('벽돌색'));
    await fireEvent.press(screen.getByLabelText('명조'));
    expect(onColorChange).toHaveBeenCalledWith('#9A3412');
    expect(onFontChange).toHaveBeenCalledWith('serif');
  });
});

describe('progress capsule', () => {
  const steps = [
    { key: 'photo', label: '사진', value: 1 },
    { key: 'text', label: '글', value: 0.5 },
    { key: 'compose', label: '구성', value: 0 },
    { key: 'finish', label: '마무리', value: 0 },
  ];

  it('shows the percent and the four steps', async () => {
    await render(<ProgressCapsule value={0.41} steps={steps} />);
    expect(screen.getByText('41')).toBeTruthy();
    expect(screen.getByText('마무리')).toBeTruthy();
    expect(screen.getByLabelText('41%')).toBeTruthy();
  });

  it('turns into a pressable check when done', async () => {
    const onPress = jest.fn();
    await render(
      <ProgressCapsule
        value={1}
        done
        steps={steps}
        onPress={onPress}
        accessibilityLabel="다음"
      />
    );
    expect(screen.queryByText('100')).toBeNull();
    await fireEvent.press(screen.getByLabelText('다음'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('detail reveal', () => {
  it('shows a placeholder until ready, then the page under a sweeping curtain that leaves', async () => {
    jest.useFakeTimers();
    const view = await render(
      <DetailReveal ready={false} cover="https://x/cover.jpg">
        <DetailCanvas doc={doc} />
      </DetailReveal>
    );
    expect(screen.queryByText('a1 글')).toBeNull();
    await view.rerender(
      <DetailReveal ready cover="https://x/cover.jpg">
        <DetailCanvas doc={doc} />
      </DetailReveal>
    );
    expect(screen.getByText('a1 글')).toBeTruthy();
    expect(screen.getByTestId('detail-reveal-curtain')).toBeTruthy();
    await act(async () => {
      jest.runAllTimers();
    });
    expect(screen.queryByTestId('detail-reveal-curtain')).toBeNull();
    jest.useRealTimers();
  });

  it('shows the page at once when it was ready from the start', async () => {
    await render(
      <DetailReveal ready>
        <DetailCanvas doc={doc} />
      </DetailReveal>
    );
    expect(screen.getByText('a1 글')).toBeTruthy();
    expect(screen.queryByTestId('detail-reveal-curtain')).toBeNull();
  });

  it('keeps the floating dock content', async () => {
    await render(
      <FloatingDock bottomInset={20}>
        <ProgressCapsule
          value={0.2}
          steps={[{ key: 'p', label: '사진', value: 1 }]}
        />
      </FloatingDock>
    );
    expect(screen.getByText('20')).toBeTruthy();
  });
});
