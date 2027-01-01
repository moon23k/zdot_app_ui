import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { CornerSharpGlyph, DialRuler } from '../adjust/dial-ruler';
import { DoneSheet } from '../blocks/done-sheet/done-sheet';
import { PhotoPickGrid } from '../blocks/photo-pick-grid/photo-pick-grid';
import {
  RatioGlyphRow,
  ratioGlyphSize,
} from '../blocks/ratio-glyph-row/ratio-glyph-row';
import {
  ContextMenu,
  placeContextMenu,
} from '../components/context-menu/context-menu';
import { CopyGlyph, EyeOffGlyph, PencilGlyph } from '../internal/glyphs';

let mockReduced = false;
jest.mock('../internal/use-reduced-motion', () => ({
  useReducedMotion: () => mockReduced,
}));

describe('DialRuler', () => {
  it('shows the value and steps with accessibility actions', async () => {
    const onValueChange = jest.fn();
    await render(
      <DialRuler
        value={28}
        min={0}
        max={48}
        step={2}
        onValueChange={onValueChange}
        startGlyph={CornerSharpGlyph}
        formatValue={(v) => `${v}px`}
        accessibilityLabel="모서리"
      />
    );
    expect(screen.getByText('28px')).toBeTruthy();
    const ruler = screen.getByLabelText('모서리');
    await act(() =>
      ruler.props.onAccessibilityAction({
        nativeEvent: { actionName: 'increment' },
      })
    );
    expect(onValueChange).toHaveBeenLastCalledWith(30);
  });

  it('reports the tick under the centre line while scrolling', async () => {
    const onValueChange = jest.fn();
    await render(
      <DialRuler
        value={10}
        min={0}
        max={20}
        onValueChange={onValueChange}
        accessibilityLabel="여백"
      />
    );
    await fireEvent(screen.getByLabelText('여백'), 'layout', {
      nativeEvent: { layout: { width: 320, height: 58 } },
    });
    const track = screen.getByTestId('dial-ruler-track');
    await fireEvent.scroll(track, {
      nativeEvent: { contentOffset: { x: 9 * 14, y: 0 } },
    });
    expect(onValueChange).toHaveBeenLastCalledWith(14);
    await fireEvent.scroll(track, {
      nativeEvent: { contentOffset: { x: 9 * 99, y: 0 } },
    });
    expect(onValueChange).toHaveBeenLastCalledWith(20);
  });
});

describe('RatioGlyphRow', () => {
  it('selects a ratio', async () => {
    const onValueChange = jest.fn();
    await render(
      <RatioGlyphRow
        items={[
          { key: 'o', label: '원본', ratio: 'original' },
          { key: 's', label: '1:1', ratio: 1 },
          { key: 'c', label: '원', shape: 'circle' },
        ]}
        value="s"
        onValueChange={onValueChange}
      />
    );
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(radios[1]!.props.accessibilityState).toMatchObject({
      checked: true,
    });
    await fireEvent.press(screen.getByLabelText('원본'));
    expect(onValueChange).toHaveBeenCalledWith('o');
  });

  it('offers a plain rectangle shape', async () => {
    const onValueChange = jest.fn();
    await render(
      <RatioGlyphRow
        items={[
          { key: 'rect', label: '사각형', shape: 'rect' },
          { key: 'round', label: '둥근 모서리', shape: 'round' },
        ]}
        value="round"
        onValueChange={onValueChange}
      />
    );
    await fireEvent.press(screen.getByLabelText('사각형'));
    expect(onValueChange).toHaveBeenCalledWith('rect');
  });

  it('draws glyphs at the exact ratio', () => {
    const wide = ratioGlyphSize(4 / 3);
    expect(wide.width / wide.height).toBeCloseTo(4 / 3);
    const tall = ratioGlyphSize(9 / 16);
    expect(tall.width / tall.height).toBeCloseTo(9 / 16);
  });
});

describe('PhotoPickGrid', () => {
  const items = ['a', 'b', 'c', 'd'].map((key) => ({
    key,
    image: `https://example.test/${key}.jpg`,
  }));

  it('toggles photos up to the limit and shows the count', async () => {
    const onValueChange = jest.fn();
    const onDone = jest.fn();
    await render(
      <PhotoPickGrid
        items={items}
        value={['a', 'b']}
        onValueChange={onValueChange}
        max={2}
        onDone={onDone}
      />
    );
    expect(screen.getByLabelText('선택 2')).toBeTruthy();
    await fireEvent(screen.getByTestId('photo-pick-grid'), 'layout', {
      nativeEvent: { layout: { width: 390, height: 400 } },
    });
    const boxes = screen.getAllByRole('checkbox');
    await fireEvent.press(boxes[3]!);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(boxes[3]!.props.accessibilityState).toMatchObject({
      disabled: true,
    });
    await fireEvent.press(screen.getByText('완료'));
    expect(onDone).toHaveBeenCalled();
  });

  it('adds and removes keys', async () => {
    const onValueChange = jest.fn();
    await render(
      <PhotoPickGrid
        items={items}
        value={['a']}
        onValueChange={onValueChange}
        max={2}
        onDone={jest.fn()}
      />
    );
    await fireEvent(screen.getByTestId('photo-pick-grid'), 'layout', {
      nativeEvent: { layout: { width: 390, height: 400 } },
    });
    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(4);
    await fireEvent.press(boxes[0]!);
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    await fireEvent.press(boxes[2]!);
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'c']);
  });

  it('draws only the title when empty and keeps the button', async () => {
    const onDone = jest.fn();
    await render(
      <PhotoPickGrid
        items={[]}
        value={[]}
        onValueChange={jest.fn()}
        onDone={onDone}
        empty={{ title: '상품이 없어요' }}
      />
    );
    expect(screen.getByText('상품이 없어요')).toBeTruthy();
    expect(
      screen.queryByTestId('photo-pick-grid', { includeHiddenElements: true })
    ).toBeNull();
    await fireEvent.press(screen.getByText('완료'));
    expect(onDone).toHaveBeenCalled();
  });
});

describe('ContextMenu', () => {
  it('places below the anchor and flips above when there is no room', () => {
    const box = { width: 390, height: 600 };
    const below = placeContextMenu({
      anchor: { x: 30, y: 100, width: 330, height: 60 },
      count: 3,
      box,
      height: 64,
      margin: 8,
      gap: 13,
    });
    expect(below.side).toBe('below');
    expect(below.top).toBe(173);
    expect(below.left).toBe(195 - 84);
    const above = placeContextMenu({
      anchor: { x: 300, y: 500, width: 80, height: 60 },
      count: 4,
      box,
      height: 64,
      margin: 8,
      gap: 13,
    });
    expect(above.side).toBe('above');
    expect(above.top).toBe(500 - 13 - 64);
    expect(above.left).toBe(390 - 8 - 224);
  });

  it('selects an item and dismisses', async () => {
    const onSelect = jest.fn();
    const onDismiss = jest.fn();
    await render(
      <ContextMenu
        anchor={{ x: 30, y: 100, width: 330, height: 60 }}
        items={[
          { key: 'edit', icon: PencilGlyph, label: '글' },
          { key: 'copy', icon: CopyGlyph, label: '복제' },
          { key: 'hide', icon: EyeOffGlyph, label: '숨기기', tone: 'danger' },
        ]}
        onSelect={onSelect}
        onDismiss={onDismiss}
      />
    );
    await fireEvent(screen.getByLabelText('닫기').parent!, 'layout', {
      nativeEvent: { layout: { width: 390, height: 600 } },
    });
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    await fireEvent.press(screen.getByLabelText('숨기기'));
    expect(onSelect).toHaveBeenCalledWith('hide');
    await fireEvent.press(screen.getByLabelText('닫기'));
    expect(onDismiss).toHaveBeenCalled();
  });

  it('draws icons only and names an item on long press', async () => {
    await render(
      <ContextMenu
        anchor={{ x: 30, y: 100, width: 330, height: 60 }}
        items={[
          { key: 'edit', icon: PencilGlyph, label: '글' },
          { key: 'copy', icon: CopyGlyph, label: '복제' },
        ]}
        onSelect={() => {}}
        onDismiss={() => {}}
      />
    );
    await fireEvent(screen.getByLabelText('닫기').parent!, 'layout', {
      nativeEvent: { layout: { width: 390, height: 600 } },
    });
    expect(screen.queryByText('복제')).toBeNull();
    await fireEvent(screen.getByLabelText('복제'), 'longPress');
    expect(screen.getByText('복제')).toBeTruthy();
  });
});

describe('DoneSheet', () => {
  afterEach(() => {
    mockReduced = false;
  });

  it('shows the title, link and action', async () => {
    const onClose = jest.fn();
    const onCopy = jest.fn();
    const onOpen = jest.fn();
    await render(
      <DoneSheet
        open
        title="게시했어요"
        link={{ url: 'heukson.zasadot.com', onCopy, onOpen }}
        onClose={onClose}
      />
    );
    expect(screen.getByText('게시했어요')).toBeTruthy();
    expect(screen.getByText('heukson.zasadot.com')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('주소 복사'));
    expect(onCopy).toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('열기'));
    expect(onOpen).toHaveBeenCalled();
    await fireEvent.press(screen.getByText('확인'));
    expect(onClose).toHaveBeenCalled();
  });

  it('unmounts at once on close when motion is reduced', async () => {
    mockReduced = true;
    const view = await render(
      <DoneSheet open title="게시했어요" onClose={jest.fn()} />
    );
    expect(screen.getByText('게시했어요')).toBeTruthy();
    await view.rerender(
      <DoneSheet open={false} title="게시했어요" onClose={jest.fn()} />
    );
    expect(screen.queryByText('게시했어요')).toBeNull();
  });
});
