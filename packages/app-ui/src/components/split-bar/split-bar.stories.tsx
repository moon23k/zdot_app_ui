import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { SplitBar } from './split-bar';

function Demo() {
  const t = useTheme();
  return (
    <Section title="두 값 한 막대 + 범례 줄">
      <View
        style={{
          maxWidth: 358,
          padding: t.space[4] + 2,
          borderRadius: t.radius.xl,
          backgroundColor: t.colors.surface,
        }}
      >
        <SplitBar
          parts={[
            {
              key: 'net',
              label: '순매출',
              value: 833000,
              display: '833,000원',
            },
            {
              key: 'refund',
              label: '환불',
              value: 83000,
              display: '83,000원',
              tone: 'muted',
            },
          ]}
          total={{ label: '결제 금액', display: '916,000원' }}
        />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/SplitBar',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
