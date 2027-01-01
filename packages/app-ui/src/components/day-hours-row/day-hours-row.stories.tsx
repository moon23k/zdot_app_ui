import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Section } from '../../__stories__/helpers';
import { FormCard } from '../form-card/form-card';
import { DayHoursRow } from './day-hours-row';

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];

function Demo() {
  const [open, setOpen] = useState([false, true, true, true, true, true, true]);
  return (
    <Section title="요일별 영업시간 · 월 휴무">
      <FormCard>
        {DAYS.map((day, i) => (
          <DayHoursRow
            key={day}
            label={day}
            open={open[i]!}
            onOpenChange={(on) =>
              setOpen((now) => now.map((v, at) => (at === i ? on : v)))
            }
            start={i === 6 ? '11:00' : '10:00'}
            end={i === 4 ? '20:00' : i === 6 ? '17:00' : '18:00'}
            onStartPress={() => {}}
            onEndPress={() => {}}
          />
        ))}
      </FormCard>
    </Section>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/DayHoursRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
