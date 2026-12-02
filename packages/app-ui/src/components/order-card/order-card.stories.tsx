import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section, sample } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { OrderCard } from './order-card';

const noop = () => {};

function Demo() {
  const t = useTheme();
  return (
    <View
      style={{
        gap: t.space[3],
        padding: t.space[4],
        maxWidth: 390,
        backgroundColor: t.colors.background,
      }}
    >
      <Section title="주문 목록 카드">
        <OrderCard
          image={sample(106, 200).uri}
          title="한정 수제 화병"
          caption="단골 손님 · 1개"
          amount="68,000원"
          flag="3일 남음"
          footnote="12월 4일까지 발송"
          actionLabel="발주 확인"
          onAction={noop}
          onPress={noop}
        />
        <OrderCard
          image={sample(30, 200).uri}
          title="우드 트레이 외 1건"
          caption="단골 손님 · 2개"
          amount="35,000원"
          footnote="CJ대한통운 6012-3456-7890"
          onPress={noop}
        />
        <OrderCard title="아래 줄 없음" caption="손님 · 1개" amount="9,000원" />
      </Section>
      <Section title="길게 눌러 여러 건 고르기">
        <OrderCard
          image={sample(106, 200).uri}
          title="한정 수제 화병"
          caption="단골 손님 · 1개"
          amount="68,000원"
          flag="3일 남음"
          footnote="12월 4일까지 발송"
          selected
          onPress={noop}
          onLongPress={noop}
        />
        <OrderCard
          image={sample(30, 200).uri}
          title="우드 트레이"
          caption="단골 손님 · 1개"
          amount="35,000원"
          flag="3일 남음"
          footnote="12월 4일까지 발송"
          selected={false}
          onPress={noop}
          onLongPress={noop}
        />
      </Section>
    </View>
  );
}

function LoadingDemo() {
  const t = useTheme();
  return (
    <View
      style={{
        gap: t.space[3],
        padding: t.space[4],
        maxWidth: 390,
        backgroundColor: t.colors.background,
      }}
    >
      <Section title="불러오는 중">
        <OrderCard
          loading
          caption
          amount
          flag
          footnote
          actionLabel="발주 확인"
        />
        <OrderCard loading caption amount footnote />
      </Section>
    </View>
  );
}

const meta = {
  title: 'Components/OrderCard',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
