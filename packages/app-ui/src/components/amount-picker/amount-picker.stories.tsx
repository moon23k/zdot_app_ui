import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { AmountPicker } from './amount-picker';

type Amount = '5000' | '10000' | '30000' | 'custom';

function Demo() {
  const t = useTheme();
  const [value, setValue] = useState<Amount>('10000');
  return (
    <Section title="충전 금액 고르기 · 고른 칸 1.5px 주황 테두리">
      <View
        style={{
          maxWidth: 358,
          padding: t.space[4],
          borderRadius: t.radius.xl,
          backgroundColor: t.colors.surface,
        }}
      >
        <AmountPicker
          value={value}
          onValueChange={setValue}
          options={[
            { value: '5000', label: '5,000' },
            { value: '10000', label: '10,000' },
            { value: '30000', label: '30,000' },
            { value: 'custom', label: '직접 입력' },
          ]}
        />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/AmountPicker',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
