import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { BalanceHero } from './balance-hero';

const noop = () => {};

function Demo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    paddingVertical: t.space[4],
    backgroundColor: t.colors.surface,
  };
  return (
    <>
      <Section title="크레딧 · 잔액 + 충전 · 내역">
        <View style={page}>
          <BalanceHero
            label="잔액"
            value="2,350"
            caption="12월 31일에 2,350 소멸 예정"
            actions={[
              { label: '충전', onPress: noop },
              { label: '내역', onPress: noop },
            ]}
          />
        </View>
      </Section>
      <Section title="요금제 · 상태 + 단위">
        <View style={page}>
          <BalanceHero
            label="몰닷 구독"
            status={{ label: '이용 중' }}
            value="9,900"
            unit="원 / 월"
            caption="다음 결제 12월 31일"
          />
        </View>
      </Section>
      <Section title="손님 적립금 · 보조 단추 둘">
        <View style={page}>
          <BalanceHero
            label="적립금"
            value="4,000"
            unit="원"
            caption="2027년 12월 1일까지 사용 가능"
            actions={[
              { label: '지급', onPress: noop, variant: 'secondary' },
              { label: '차감', onPress: noop, variant: 'secondary' },
            ]}
          />
        </View>
      </Section>
    </>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/BalanceHero',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

function LoadingDemo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    paddingVertical: t.space[4],
    backgroundColor: t.colors.surface,
  };
  return (
    <>
      <Section title="크레딧 · 불러오는 중">
        <View style={page}>
          <BalanceHero
            loading
            label="잔액"
            actions={[{ label: '충전', onPress: noop }, { label: '내역' }]}
          />
        </View>
      </Section>
      <Section title="요금제 · 불러오는 중">
        <View style={page}>
          <BalanceHero loading label="몰닷 구독" status unit="원 / 월" />
        </View>
      </Section>
      <Section title="요금제 이름도 불러오는 중">
        <View style={page}>
          <BalanceHero loading status unit="원 / 월" />
        </View>
      </Section>
    </>
  );
}

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
