import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { ListRow } from '../components/list-row/list-row';
import { StatStrip } from '../components/stat-strip/stat-strip';
import { ValueRows } from '../components/value-rows/value-rows';
import { defaultThemes } from '../theme/create-theme';
import { Text } from 'react-native';

const light = defaultThemes.light;

describe('claim row parts', () => {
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
