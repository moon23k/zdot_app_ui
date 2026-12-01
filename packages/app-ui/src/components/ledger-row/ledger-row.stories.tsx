import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { ClockGlyph, SparklesGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { LedgerRow } from './ledger-row';

function Demo() {
  const t = useTheme();
  return (
    <Section title="내역 줄 · 아이콘 칸 + 이름 · 날짜 + 금액">
      <View
        style={{
          maxWidth: 358,
          paddingHorizontal: t.space[4] + 2,
          borderRadius: t.radius.xl,
          backgroundColor: t.colors.surface,
        }}
      >
        <LedgerRow
          icon={SparklesGlyph}
          title="구독 포함"
          caption="12월 1일"
          amount="+3,000"
        />
        <View style={{ height: 1, backgroundColor: t.colors.line }} />
        <LedgerRow
          icon={ClockGlyph}
          title="소멸"
          caption="12월 1일"
          amount="−3,000"
          muted
        />
        <View style={{ height: 1, backgroundColor: t.colors.line }} />
        <LedgerRow
          title="12월 정기결제"
          caption="테스트카드 5555"
          amount="9,900원"
          onPress={() => {}}
        />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/LedgerRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
