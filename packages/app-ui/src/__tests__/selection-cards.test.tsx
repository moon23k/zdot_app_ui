import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import {
  ChipGroup,
  IconButton,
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

  it('ChipGroup draws M3 filter chips, the chosen one outlined in primary', async () => {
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
    expect(face('택배').borderColor).toBe(defaultThemes.light.colors.primary);
    expect(face('방문 수령').borderColor).toBe('transparent');
    expect(face('방문 수령').height).toBe(defaultThemes.light.buttonSize.sm);
    expect(face('방문 수령').borderRadius).toBe(
      defaultThemes.light.radius.full
    );
  });

  it('ChipGroup shows the trailing element after the scrolling chips', async () => {
    await render(
      <ChipGroup
        scroll
        items={[{ value: 'a', label: '택배' }]}
        value="a"
        onValueChange={() => {}}
        trailing={<IconButton icon={null} accessibilityLabel="정렬" />}
      />
    );
    expect(screen.getByRole('radio', { name: '택배' })).toBeTruthy();
    expect(screen.getByLabelText('정렬')).toBeTruthy();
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
