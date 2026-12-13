import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  ColorDeck,
  deckHeight,
  openY,
  pinnedDepth,
  stackedY,
} from '../blocks/color-deck';

const items = [
  {
    key: 'a',
    color: '#B5473A',
    name: '로 시더',
    caption: 'RAW CEDAR',
    code: 'RR 57',
  },
  {
    key: 'b',
    color: '#8C3A3A',
    name: '로스트 라즈베리',
    caption: 'LOST RASPBERRY',
  },
  { key: 'c', color: '#5E2B2B', name: '다크 코도반', caption: 'DARK CORDOVAN' },
];

describe('color deck geometry', () => {
  it('overlaps cards by the peek and pins them at the top while scrolling', () => {
    expect(deckHeight(3, { card: 200, peek: 64 })).toBe(328);
    expect(stackedY(2, 0, 64)).toBe(128);
    expect(stackedY(0, 90, 64)).toBe(90);
    expect(pinnedDepth(0, 128, 64)).toBe(2);
    expect(pinnedDepth(2, 0, 64)).toBe(0);
  });

  it('lifts the open card to the top and piles the rest at the bottom', () => {
    const layout = { view: 600, pile: 72 };
    expect(openY(1, 1, 40, layout)).toBe(40);
    expect(openY(0, 1, 40, layout)).toBe(568);
    expect(openY(2, 1, 40, layout)).toBe(582);
  });
});

describe('ColorDeck', () => {
  it('selects the pressed card', async () => {
    const onValueChange = jest.fn();
    await render(
      <ColorDeck items={items} value="a" onValueChange={onValueChange} />
    );
    await fireEvent(screen.getByTestId('color-deck'), 'layout', {
      nativeEvent: { layout: { width: 360, height: 640 } },
    });
    await fireEvent.press(screen.getByLabelText('다크 코도반, DARK CORDOVAN'));
    expect(onValueChange).toHaveBeenCalledWith('c');
    expect(screen.getByLabelText('로 시더, RAW CEDAR')).toBeTruthy();
  });
});
