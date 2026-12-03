import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Section } from '../../__stories__/helpers';
import { DayToggleRow } from './day-toggle-row';

function Demo() {
  const [days, setDays] = useState<number[]>([1, 2, 3]);
  const [open, setOpen] = useState<number[]>([0, 1, 2, 3, 4]);
  return (
    <>
      <Section title="같은 시간으로 바꿀 요일 · 화 수 목">
        <DayToggleRow value={days} onValueChange={setDays} />
      </Section>
      <Section title="고를 수 없는 요일 · 토 일">
        <DayToggleRow value={open} onValueChange={setOpen} disabled={[5, 6]} />
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/DayToggleRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
