import { act, fireEvent, render, screen } from '@testing-library/react-native';
import {
  ColorDeck,
  deckEnd,
  deckGeometry,
  fitTextStep,
  type ColorNoteCard,
} from '../blocks/color-deck';
import { defaultThemes } from '../theme/create-theme';

const t = defaultThemes.light;

function card(key: string, color: string, name: string, nameKo: string) {
  const words = name.split(' ');
  return {
    key,
    color,
    name,
    words,
    modifier: words[0] ?? '',
    noun: words[1] ?? '',
    nameKo,
    mood: '손대지 않은 삼나무',
    line: '마른 삼나무 결을 닮은 은은한 온기',
    shade: '회색빛 빨강',
    tone: '따뜻함 · 중간 밝기 · 낮은 채도',
  } satisfies ColorNoteCard;
}

const red = [
  card('a', '#936D69', 'RAW CEDAR', '로 시더'),
  card('b', '#876364', 'LOST RASPBERRY', '로스트 라즈베리'),
  card('c', '#6F3737', 'VELVET BURGUNDY', '벨벳 버건디'),
];
const violet = [
  card('v', '#3A2F5D', 'MIDNIGHT IRIS', '미드나이트 아이리스'),
  card('w', '#815AB8', 'WILD VIOLET', '와일드 바이올렛'),
];
const families = [
  { value: 'red', label: '빨강', color: '#B64C2F' },
  { value: 'violet', label: '보라', color: '#815AB8' },
];

const names = [
  t.typography.poster,
  t.typography.posterMd,
  t.typography.posterSm,
];

async function layout() {
  await fireEvent(screen.getByTestId('color-deck'), 'layout', {
    nativeEvent: { layout: { width: 360, height: 600 } },
  });
  const dial = screen.getByTestId('color-dial');
  await act(() =>
    dial.props.onLayout({
      nativeEvent: { layout: { width: 280, height: 56 } },
    })
  );
}

const expanded = (label: string) =>
  screen.getByLabelText(label).props.accessibilityState?.expanded;

describe('name size steps', () => {
  it('picks the largest step where every word fits on one line', () => {
    expect(fitTextStep(['RAW', 'CEDAR'], 288, names)).toBe(t.typography.poster);
    expect(fitTextStep(['BITTER', 'DARJEELING'], 288, names)).toBe(
      t.typography.posterMd
    );
    expect(fitTextStep(['VELVET', 'BURGUNDY'], 288, names)).toBe(
      t.typography.poster
    );
    expect(fitTextStep(['VELVET', 'BURGUNDY'], 240, names)).toBe(
      t.typography.posterMd
    );
    expect(fitTextStep(['WWWWWWWWWWWW'], 288, names)).toBe(
      t.typography.posterSm
    );
  });

  it('keeps the open card reachable at the end of the deck', () => {
    const g = deckGeometry(360, 600, 16);
    expect(deckEnd(10, g, true)).toBe(9);
    expect(deckEnd(10, g, false)).toBeLessThan(9);
    expect(deckEnd(1, g, false)).toBe(0);
  });
});

describe('ColorDeck', () => {
  it('opens and picks the first card when nothing is picked', async () => {
    const onValueChange = jest.fn();
    await render(
      <ColorDeck
        items={red}
        value={null}
        onValueChange={onValueChange}
        families={families}
        family="red"
        onFamilyChange={() => {}}
      />
    );
    await layout();
    expect(onValueChange).toHaveBeenCalledWith('a');
    expect(expanded('RAW CEDAR, 로 시더')).toBe(true);
  });

  it('picks the pressed card and folds it on a second press', async () => {
    const onValueChange = jest.fn();
    await render(
      <ColorDeck
        items={red}
        value="a"
        onValueChange={onValueChange}
        families={families}
        family="red"
        onFamilyChange={() => {}}
      />
    );
    await layout();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(expanded('RAW CEDAR, 로 시더')).toBe(true);
    await fireEvent.press(
      screen.getByLabelText('VELVET BURGUNDY, 벨벳 버건디')
    );
    expect(onValueChange).toHaveBeenCalledWith('c');
    expect(expanded('VELVET BURGUNDY, 벨벳 버건디')).toBe(true);
    expect(expanded('RAW CEDAR, 로 시더')).toBe(false);
    await fireEvent.press(
      screen.getByLabelText('VELVET BURGUNDY, 벨벳 버건디')
    );
    expect(expanded('VELVET BURGUNDY, 벨벳 버건디')).toBe(false);
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('changes the family from the dial and lays out the new deck folded', async () => {
    const onFamilyChange = jest.fn();
    const onValueChange = jest.fn();
    const props = {
      value: 'a',
      onValueChange,
      families,
      onFamilyChange,
    };
    await render(<ColorDeck {...props} items={red} family="red" />);
    await layout();
    await fireEvent.press(screen.getByLabelText('보라'));
    expect(onFamilyChange).toHaveBeenCalledWith('violet');
    await screen.rerender(
      <ColorDeck {...props} items={violet} family="violet" />
    );
    expect(expanded('MIDNIGHT IRIS, 미드나이트 아이리스')).toBe(false);
    expect(expanded('WILD VIOLET, 와일드 바이올렛')).toBe(false);
    expect(
      screen.getByLabelText('보라').props.accessibilityState?.selected
    ).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
