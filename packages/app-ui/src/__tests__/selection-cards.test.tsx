import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import {
  ChipGroup,
  SearchField,
  SheetOptions,
  SummaryHeader,
  defaultThemes,
} from '../index';

describe('SummaryHeader press', () => {
  it('becomes a button when onPress is given', async () => {
    const onPress = jest.fn();
    await render(
      <SummaryHeader title="바닷가 펜션" badge="영업 중" onPress={onPress} />
    );
    await fireEvent.press(screen.getByRole('button', { name: '바닷가 펜션' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('stays static without onPress', async () => {
    await render(<SummaryHeader title="바닷가 펜션" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('single choice reads as a checked radio', () => {
  it('ChipGroup single marks the chosen chip checked', async () => {
    await render(
      <ChipGroup
        items={[
          { value: 'a', label: '택배' },
          { value: 'b', label: '방문 수령' },
        ]}
        value="a"
        onValueChange={() => {}}
      />
    );
    const chosen = screen.getByRole('radio', { name: '택배' });
    expect(chosen.props.accessibilityState).toMatchObject({ checked: true });
    expect(chosen.props.accessibilityState.selected).toBeUndefined();
  });

  it('ChipGroup shows choices as plain text, the chosen one in title color', async () => {
    await render(
      <ChipGroup
        items={[
          { value: 'a', label: '택배' },
          { value: 'b', label: '방문 수령' },
        ]}
        value="a"
        onValueChange={() => {}}
      />
    );
    const face = (name: string) =>
      StyleSheet.flatten(screen.getByRole('radio', { name }).props.style);
    expect(face('택배').borderColor).toBeUndefined();
    expect(face('택배').backgroundColor).toBeUndefined();
    expect(face('방문 수령').borderRadius).toBeUndefined();
    expect(screen.getByText('택배')).toHaveStyle({ fontWeight: '500' });
  });

  it('SheetOptions marks the chosen option checked', async () => {
    await render(
      <SheetOptions
        items={[
          { value: 'a', label: '최신순' },
          { value: 'b', label: '금액순' },
        ]}
        value="b"
        onValueChange={() => {}}
      />
    );
    expect(
      screen.getByRole('radio', { name: '금액순' }).props.accessibilityState
    ).toMatchObject({ checked: true });
  });
});

describe('SearchField recess', () => {
  it('sinks into the recess surface with a readable placeholder', async () => {
    const { colors } = defaultThemes.light;
    await render(
      <SearchField
        variant="recess"
        value=""
        onChangeText={() => {}}
        placeholder="업종 검색"
      />
    );
    const input = screen.getByPlaceholderText('업종 검색');
    expect(input.props.placeholderTextColor).toBe(colors.secondaryForeground);
  });
});
