import { fireEvent, render, screen } from '@testing-library/react-native';
import { cropBox } from '../blocks/crop-frame';
import {
  EditBar,
  PhotoBrowseTemplate,
  RoundTools,
  dragCorner,
  levelFilter,
  moveBox,
  viewOfBox,
} from '../blocks/photo-edit';
import { SunGlyph, TrashGlyph } from '../internal/glyphs';

const FRAME = { width: 300, height: 300 };

describe('photo edit geometry', () => {
  it('restores a crop box as a view', () => {
    const box = { x: 0.25, y: 0.375, width: 0.5, height: 0.25 };
    const view = viewOfBox(box, FRAME, 0.5);
    expect(view.zoom).toBeCloseTo(2, 3);
    expect(cropBox(view, FRAME, 0.5)).toEqual(box);
    expect(viewOfBox(null, FRAME, 1)).toEqual({ zoom: 1, cx: 0.5, cy: 0.5 });
  });

  it('drags a corner and moves the box inside the photo', () => {
    const whole = { x: 0, y: 0, width: 1, height: 1 };
    const dragged = dragCorner(whole, 0.95, 0.95, -0.5, -0.2);
    expect(dragged).toEqual({ x: 0, y: 0, width: 0.5, height: 0.8 });
    expect(dragCorner(whole, 0.05, 0.05, 2, 2).width).toBeCloseTo(0.1, 3);
    expect(moveBox(dragged, 1, 1)).toMatchObject({ x: 0.5, y: 0.2 });
  });

  it('maps levels to a preview filter', () => {
    expect(
      levelFilter({ brightness: 0, contrast: 0, saturation: 0 })
    ).toBeUndefined();
    expect(
      levelFilter({ brightness: 0.2, contrast: 0, saturation: -0.5 })
    ).toEqual([{ brightness: 1.2 }, { contrast: 1 }, { saturate: 0.5 }]);
  });
});

describe('photo edit parts', () => {
  it('labels only the active tool and shows tool cost', async () => {
    const press = jest.fn();
    await render(
      <RoundTools
        labels="active"
        items={[
          {
            key: 'a',
            icon: SunGlyph,
            label: '밝기',
            active: true,
            cost: 100,
            onPress: press,
          },
          {
            key: 'b',
            icon: SunGlyph,
            label: '대비',
            active: false,
            onPress: press,
          },
        ]}
      />
    );
    await fireEvent.press(screen.getByLabelText('대비'));
    expect(press).toHaveBeenCalled();
    expect(screen.getByText('100')).toBeTruthy();
  });

  it('disables undo and redo without handlers', async () => {
    const undo = jest.fn();
    await render(<EditBar onUndo={undo} />);
    await fireEvent.press(screen.getByLabelText('되돌리기'));
    expect(undo).toHaveBeenCalled();
    expect(screen.getByLabelText('다시 하기')).toBeDisabled();
  });

  it('swaps the film strip for info rows', async () => {
    const actions = [
      { key: 'x', icon: TrashGlyph, label: '삭제', onPress: jest.fn() },
    ];
    const strip = [
      { key: 'a', uri: 'a.jpg' },
      { key: 'b', uri: 'b.jpg' },
    ];
    const { rerender } = await render(
      <PhotoBrowseTemplate
        uri="a.jpg"
        aspectRatio={1}
        strip={strip}
        current="a"
        actions={actions}
      />
    );
    expect(screen.getAllByRole('button').length).toBeGreaterThan(2);
    await rerender(
      <PhotoBrowseTemplate
        uri="a.jpg"
        aspectRatio={1}
        strip={strip}
        current="a"
        info={[{ key: 'd', icon: TrashGlyph, label: '12월 16일' }]}
        actions={actions}
      />
    );
    expect(screen.getByText('12월 16일')).toBeTruthy();
  });
});
