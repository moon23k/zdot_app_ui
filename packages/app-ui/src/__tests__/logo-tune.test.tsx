import { fireEvent, render, screen } from '@testing-library/react-native';
import { lumaMatrix, recolorMatrix, TuneSlider } from '../index';

describe('recolorMatrix', () => {
  const apply = (m: number[], rgb: number[]) =>
    [0, 1, 2].map((row) =>
      Math.min(
        1,
        Math.max(
          0,
          rgb.reduce((sum, v, i) => sum + m[row * 5 + i]! * v, 0) +
            m[row * 5 + 4]!
        )
      )
    );
  const tint = (rgb: number[], mark?: string) =>
    apply(
      recolorMatrix('#1A5475', '#E5EFF5'),
      apply(lumaMatrix(mark), rgb)
    ).map((c) => Math.round(c * 255));
  const hex = (v: string) =>
    [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);

  it('maps marks to ink and the light ground to ground', () => {
    expect(tint([0x21 / 255, 0x68 / 255, 0x97 / 255])).toEqual([
      0x1a, 0x54, 0x75,
    ]);
    expect(tint([0xed / 255, 0x64 / 255, 0x31 / 255])).toEqual([
      0x1a, 0x54, 0x75,
    ]);
    expect(tint([0xfb / 255, 0xf0 / 255, 0xea / 255])).toEqual([
      0xe5, 0xef, 0xf5,
    ]);
    expect(tint(hex('E3D21C'), '#E3D21C')).toEqual([0x1a, 0x54, 0x75]);
    expect(tint([1, 1, 1], '#E3D21C')).toEqual([0xe5, 0xef, 0xf5]);
    expect(tint(hex('FBF0DD'), '#FBF0DD')).toEqual([0xe5, 0xef, 0xf5]);
    expect(tint(hex('E14E15'), '#FBF0DD')).toEqual([0x1a, 0x54, 0x75]);
    expect(recolorMatrix('#1A5475', '#E5EFF5').slice(15)).toEqual([
      0, 0, 0, 1, 0,
    ]);
  });
});

describe('TuneSlider', () => {
  it('steps by one and stops at the end', async () => {
    const change = jest.fn();
    await render(
      <TuneSlider
        label="톤"
        value={99}
        min={1}
        max={100}
        colors={['#1a1a1a', '#336699']}
        knob="#336699"
        onChange={change}
      />
    );
    fireEvent.press(screen.getByLabelText('톤 높이기'));
    expect(change).toHaveBeenLastCalledWith(100);
  });

  it('does not step past the end', async () => {
    const change = jest.fn();
    await render(
      <TuneSlider
        label="톤"
        value={1}
        min={1}
        max={100}
        colors={['#1a1a1a', '#336699']}
        knob="#336699"
        onChange={change}
      />
    );
    fireEvent.press(screen.getByLabelText('톤 낮추기'));
    expect(change).not.toHaveBeenCalled();
  });
});
