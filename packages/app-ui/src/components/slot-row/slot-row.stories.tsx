import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { SlotRow } from './slot-row';

function Demo() {
  const t = useTheme();
  const [open, setOpen] = useState({ a: true, b: true, c: true, d: false });
  const set = (key: keyof typeof open) => (value: boolean) =>
    setOpen((prev) => ({ ...prev, [key]: value }));
  return (
    <Section title="회차 줄 · 정원 막대 · 판매 스위치">
      <View
        style={{
          maxWidth: 358,
          paddingVertical: t.space[1],
          borderRadius: t.radius.xl,
          backgroundColor: t.colors.surface,
        }}
      >
        <SlotRow
          time="14:00"
          booked={2}
          capacity={10}
          note="신청 마감 12월 3일"
          open={open.a}
          onOpenChange={set('a')}
        />
        <SlotRow
          time="일 6"
          booked={0}
          capacity={6}
          open={open.b}
          onOpenChange={set('b')}
        />
        <SlotRow
          time="월 7"
          booked={2}
          capacity={4}
          open={open.c}
          onOpenChange={set('c')}
        />
        <SlotRow
          time="금 11"
          booked={0}
          capacity={6}
          note="판매 중지"
          open={open.d}
          onOpenChange={set('d')}
        />
        <SlotRow time="10:30" booked={6} capacity={6} note="마감" />
      </View>
    </Section>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/SlotRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
