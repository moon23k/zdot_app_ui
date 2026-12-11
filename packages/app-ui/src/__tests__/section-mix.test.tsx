import { fireEvent, render, screen } from '@testing-library/react-native';
import { View } from 'react-native';
import { SectionMix, type MixRow } from '../index';

const rows: MixRow[] = [
  { key: 'intro', title: '첫 화면', candidates: ['a', 'b', 'c'], picked: 0 },
  {
    key: 'points',
    title: '특징',
    candidates: ['a', 'b'],
    picked: 1,
    pinned: true,
    more: { cost: 200, label: '특징 더 만들기', onPress: jest.fn() },
  },
  {
    key: 'spec',
    title: '상품 정보',
    candidates: ['fact'],
    picked: 0,
    locked: true,
  },
];

function setup(overview = false) {
  const props = {
    rows,
    renderCard: (row: string, id: string, width: number) => (
      <View testID={`${row}-${id}-${width}`} style={{ width, height: width }} />
    ),
    onPick: jest.fn(),
    onPin: jest.fn(),
    overview,
    onOverview: jest.fn(),
    onClose: jest.fn(),
    shuffle: { label: '섞기', onPress: jest.fn() },
    again: { label: '모두 다시 만들기', cost: 1000, onPress: jest.fn() },
    primary: { label: '이 조합으로', onPress: jest.fn() },
  };
  return props;
}

describe('SectionMix', () => {
  it('shows each row with its count, pins and the dock', async () => {
    const props = setup();
    await render(<SectionMix {...props} />);
    expect(screen.getByText('1 / 3')).toBeTruthy();
    expect(screen.getByText('2 / 2')).toBeTruthy();
    expect(screen.queryByLabelText('상품 정보 고정')).toBeNull();
    await fireEvent.press(screen.getByLabelText('첫 화면 고정'));
    expect(props.onPin).toHaveBeenCalledWith('intro');
    await fireEvent.press(screen.getByLabelText('특징 더 만들기'));
    expect(rows[1]!.more!.onPress).toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('섞기'));
    await fireEvent.press(screen.getByLabelText('이 조합으로'));
    await fireEvent.press(screen.getByLabelText('전체 보기'));
    expect(props.shuffle.onPress).toHaveBeenCalled();
    expect(props.primary.onPress).toHaveBeenCalled();
    expect(props.onOverview).toHaveBeenCalledWith(true);
  });

  it('picks a faded candidate in the overview', async () => {
    const props = setup(true);
    await render(<SectionMix {...props} />);
    await fireEvent.press(screen.getByLabelText('첫 화면 2'));
    expect(props.onPick).toHaveBeenCalledWith('intro', 1);
    await fireEvent.press(screen.getByLabelText('크게 보기'));
    expect(props.onOverview).toHaveBeenCalledWith(false);
  });
});
