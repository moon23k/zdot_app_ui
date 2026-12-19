import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  MotionTiles,
  SpectrumPlane,
  SwatchStrip,
  spectrumHex,
} from '../adjust';

describe('hero edit strips', () => {
  it('reports the pressed swatch and marks the chosen one', async () => {
    const onPress = jest.fn();
    await render(
      <SwatchStrip
        items={[
          { key: 'a', kind: 'color', color: '#3a2416', label: '코코아' },
          {
            key: 'b',
            kind: 'gradient',
            colors: ['#6a4630', '#1d120c'],
            label: '그라데이션 1',
          },
          { key: 'c', kind: 'spectrum', label: '다른 색' },
        ]}
        selected="a"
        onPress={onPress}
      />
    );
    expect(
      screen.getByRole('button', { name: '코코아' }).props.accessibilityState
    ).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByRole('button', { name: '다른 색' }));
    expect(onPress).toHaveBeenCalledWith('c');
  });

  it('picks a motion tile', async () => {
    const onSelect = jest.fn();
    await render(
      <MotionTiles
        items={[
          { key: 'none', label: '없음' },
          { key: 'push', label: '밀기' },
        ]}
        selected="push"
        front="https://example.com/a.jpg"
        back="https://example.com/b.jpg"
        onSelect={onSelect}
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: '없음' }));
    expect(onSelect).toHaveBeenCalledWith('none');
  });

  it('steps the spectrum hue with accessibility actions', async () => {
    const onChange = jest.fn();
    await render(
      <SpectrumPlane
        hue={20}
        lightness={30}
        onChange={onChange}
        label="색 스펙트럼"
      />
    );
    await fireEvent(
      screen.getByRole('adjustable', { name: '색 스펙트럼' }),
      'accessibilityAction',
      {
        nativeEvent: { actionName: 'increment' },
      }
    );
    expect(onChange).toHaveBeenCalledWith(30, 30, spectrumHex(30, 30));
  });
});
