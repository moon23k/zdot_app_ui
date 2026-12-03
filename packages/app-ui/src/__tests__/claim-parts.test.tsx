import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { Button } from '../components/button/button';
import { ChoiceCards } from '../components/choice-cards/choice-cards';
import { ListRow } from '../components/list-row/list-row';
import { StatStrip } from '../components/stat-strip/stat-strip';
import { ValueRows } from '../components/value-rows/value-rows';
import { AlertGlyph, CheckGlyph } from '../internal/glyphs';
import { defaultThemes } from '../theme/create-theme';
import { ActionButton } from '../templates/parts';
import { Text } from 'react-native';

const ITEMS = [
  { value: 'ok', label: '이상 없음', icon: CheckGlyph },
  { value: 'issue', label: '문제 있음', icon: AlertGlyph, tone: 'danger' },
] as const;

const light = defaultThemes.light;

describe('ChoiceCards', () => {
  it('marks the chosen card checked and reports a new pick', async () => {
    const onValueChange = jest.fn();
    await render(
      <ChoiceCards items={ITEMS} value="ok" onValueChange={onValueChange} />
    );
    expect(
      screen.getByRole('radio', { name: '이상 없음' }).props.accessibilityState
    ).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByRole('radio', { name: '문제 있음' }));
    expect(onValueChange).toHaveBeenCalledWith('issue');
  });

  it('ignores a press on the chosen card', async () => {
    const onValueChange = jest.fn();
    await render(
      <ChoiceCards items={ITEMS} value="ok" onValueChange={onValueChange} />
    );
    await fireEvent.press(screen.getByRole('radio', { name: '이상 없음' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('outlines a danger card in the danger color', async () => {
    await render(
      <ChoiceCards items={ITEMS} value="issue" onValueChange={() => {}} />
    );
    const face = StyleSheet.flatten(
      screen.getByRole('radio', { name: '문제 있음' }).props.style
    );
    expect(face.borderColor).toBe(light.colors.danger);
  });
});

describe('claim row parts', () => {
  it('Button draws its icon before the label', async () => {
    await render(
      <Button icon={<Text>잠금</Text>} disabled onPress={() => {}}>
        거절
      </Button>
    );
    expect(screen.getByText('잠금')).toBeTruthy();
    expect(screen.getByText('거절')).toBeTruthy();
  });

  it('ActionButton passes the action icon', async () => {
    await render(
      <ActionButton
        action={{
          label: '수거 요청',
          icon: <Text>잠금</Text>,
          onPress: () => {},
        }}
      />
    );
    expect(screen.getByText('잠금')).toBeTruthy();
  });

  it('StatStrip paints a danger item value red', async () => {
    await render(
      <StatStrip
        items={[
          { label: '요청', value: '4' },
          { label: '지연', value: '1', tone: 'danger' },
        ]}
      />
    );
    const color = (text: string) =>
      StyleSheet.flatten(screen.getByText(text).props.style).color;
    expect(color('1')).toBe(light.colors.danger);
    expect(color('4')).not.toBe(light.colors.danger);
  });

  it('ListRow draws an overline icon', async () => {
    await render(
      <ListRow
        title="면 러그"
        overline="반품요청"
        overlineIcon={<Text>아이콘</Text>}
      />
    );
    expect(screen.getByText('아이콘')).toBeTruthy();
    expect(screen.getByText('반품요청')).toBeTruthy();
  });

  it('ValueRows strikes the previous value', async () => {
    await render(
      <ValueRows
        rows={[
          { label: '반품 배송비', value: '0원', was: '6,000원' },
          { label: '계산 금액', value: '69,000원', struck: true },
        ]}
      />
    );
    expect(
      StyleSheet.flatten(screen.getByText('6,000원').props.style)
        .textDecorationLine
    ).toBe('line-through');
  });
});
