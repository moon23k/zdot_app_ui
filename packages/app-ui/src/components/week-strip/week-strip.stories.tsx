import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { WeekStrip } from './week-strip';

const DAYS = [
  { value: '11-30', weekday: '월', day: 30 },
  { value: '12-01', weekday: '화', day: 1 },
  { value: '12-02', weekday: '수', day: 2 },
  { value: '12-03', weekday: '목', day: 3, disabled: true },
  { value: '12-04', weekday: '금', day: 4, marked: true },
  { value: '12-05', weekday: '토', day: 5 },
  { value: '12-06', weekday: '일', day: 6, marked: true },
];

function Demo() {
  const t = useTheme();
  const [value, setValue] = useState('12-04');
  return (
    <Section title="주간 날짜 띠 · 회차 있는 날 점">
      <View
        style={{
          maxWidth: 358,
          padding: t.space[3],
          borderRadius: t.radius.xl,
          backgroundColor: t.colors.surface,
        }}
      >
        <WeekStrip
          title="12월 첫째 주"
          days={DAYS}
          value={value}
          onValueChange={setValue}
          onPrev={() => {}}
          onNext={() => {}}
        />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/WeekStrip',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
