import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { Button } from '../button/button';
import { BalanceMeter } from './balance-meter';

function Demo() {
  const t = useTheme();
  const card = {
    maxWidth: 358,
    padding: t.space[4] + 2,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  };
  return (
    <>
      <Section title="크레딧 화면 · 잔액 큰 숫자 + 소멸 막대">
        <View style={card}>
          <BalanceMeter
            label="잔액"
            value="3,000"
            ratio={1}
            legend="구독 포함 3,000"
            note="12월 31일 소멸"
          />
        </View>
      </Section>
      <Section title="요금제 화면 · 작은 잔액 + 충전">
        <View style={card}>
          <BalanceMeter
            size="md"
            label="크레딧"
            value="3,000"
            ratio={0.4}
            legend="구독 포함 3,000 · 12월 31일 소멸"
            action={
              <Button variant="secondary" size="sm" onPress={() => {}}>
                충전
              </Button>
            }
          />
        </View>
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/BalanceMeter',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
