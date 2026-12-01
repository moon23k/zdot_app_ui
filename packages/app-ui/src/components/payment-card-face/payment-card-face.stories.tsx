import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { PaymentCardFace } from './payment-card-face';

function Demo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.background,
  };
  return (
    <Section title="결제 수단 · 카드 그림">
      <View style={page}>
        <PaymentCardFace last4="5555" brand="신한카드" usage="정기결제" />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/PaymentCardFace',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
