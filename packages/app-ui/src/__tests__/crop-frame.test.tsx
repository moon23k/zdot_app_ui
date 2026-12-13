import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  CropFrame,
  cropBox,
  cropFrame,
  fitView,
  panView,
} from '../blocks/crop-frame';

const FRAME = { width: 300, height: 225 };

describe('crop geometry', () => {
  it('fits the frame inside the stage at the target ratio', () => {
    expect(cropFrame({ width: 400, height: 800 }, 4 / 3, 16)).toMatchObject({
      width: 368,
      height: 276,
      left: 16,
    });
    const tall = cropFrame({ width: 400, height: 300 }, 1, 16);
    expect(tall.height).toBeCloseTo(216);
    expect(tall.width).toBeCloseTo(216);
  });

  it('covers the frame and returns the visible part of a wide photo', () => {
    const box = cropBox({ zoom: 1, cx: 0.5, cy: 0.5 }, FRAME, 2);
    expect(box.height).toBe(1);
    expect(box.width).toBeCloseTo(0.6667, 3);
    expect(box.x).toBeCloseTo(0.1667, 3);
    expect(box.y).toBe(0);
  });

  it('pans within the photo edges and zooms into a smaller box', () => {
    const start = { zoom: 1, cx: 0.5, cy: 0.5 };
    expect(cropBox(panView(start, 1000, 0, FRAME, 2), FRAME, 2).x).toBe(0);
    expect(cropBox(panView(start, -1000, 0, FRAME, 2), FRAME, 2).x).toBeCloseTo(
      0.3333,
      3
    );
    const zoomed = cropBox({ zoom: 2, cx: 0.5, cy: 0.5 }, FRAME, 2);
    expect(zoomed.width).toBeCloseTo(0.3333, 3);
    expect(zoomed.height).toBe(0.5);
    expect(fitView({ zoom: 9, cx: 0.5, cy: 0.5 }, FRAME, 2).zoom).toBe(4);
  });
});

describe('CropFrame', () => {
  it('returns the box, or null for the whole photo', async () => {
    const onDone = jest.fn();
    await render(
      <CropFrame
        open
        uri="https://example.com/a.jpg"
        ratio={1.5}
        aspect={4 / 3}
        aspectLabel="첫 화면"
        onCancel={() => {}}
        onDone={onDone}
      />
    );
    const stage = screen.getByTestId('crop-frame');
    await fireEvent(stage, 'layout', {
      nativeEvent: { layout: { width: 400, height: 700 } },
    });
    await fireEvent.press(screen.getByLabelText('완료'));
    expect(onDone).toHaveBeenLastCalledWith(
      expect.objectContaining({ y: 0, height: 1 })
    );
    await fireEvent.press(screen.getByLabelText('원본'));
    await fireEvent.press(screen.getByLabelText('완료'));
    expect(onDone).toHaveBeenLastCalledWith(null);
  });
});
