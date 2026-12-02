import { View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, demoProducts, Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { Figures, Won } from './figures';
import { Text, type TextTone } from './text';

const meta = { title: 'Components/Text', component: Text } satisfies Meta<
  typeof Text
>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {
  render: () => (
    <Column>
      <Section title="variant">
        <Text variant="hero">12,300</Text>
        <Text variant="display">주문 12건</Text>
        <Text variant="amount">10%</Text>
        <Text variant="title">오늘의 매출</Text>
        <Text variant="bodyLg">{demoProducts.shirt} · M</Text>
        <Text variant="callout">24</Text>
        <Text>배송지는 주문 확정 후 변경할 수 없어요.</Text>
        <Text variant="caption">2026-10-23 14:02</Text>
        <Text variant="micro">12시</Text>
      </Section>
      <Section title="tone">
        <Text>기본</Text>
        <Text tone="muted">보조 설명</Text>
        <Text tone="danger">결제에 실패했어요</Text>
        <Text tone="success">정산이 완료됐어요</Text>
        <Text tone="info">안내</Text>
      </Section>
      <Section title="tone on fill">
        <InverseRow />
      </Section>
      <Section title="figures">
        <Text variant="display" weight="medium">
          <Won>128,000원</Won>
        </Text>
        <Text variant="bodyLg" weight="medium">
          <Won>35,000원</Won>
        </Text>
        <Text variant="bodyLg">
          <Figures>발송할 주문 3건</Figures>
        </Text>
      </Section>
      <Section title="numberOfLines=1">
        <Text numberOfLines={1}>{demoProducts.long}</Text>
      </Section>
    </Column>
  ),
};

function InverseRow() {
  const t = useTheme();
  const fills: [string, TextTone][] = [
    [t.colors.foreground, 'inverse'],
    [t.colors.danger, 'onDanger'],
    [t.colors.warning, 'onWarning'],
    [t.colors.success, 'onSuccess'],
  ];
  return (
    <>
      {fills.map(([fill, tone]) => (
        <View key={tone} style={{ backgroundColor: fill, padding: t.space[2] }}>
          <Text tone={tone}>{tone}</Text>
        </View>
      ))}
    </>
  );
}
