import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Section } from '../../__stories__/helpers';
import { TimeWheel, type TimeRange, type TimeSide } from './time-wheel';

function Demo() {
  const [value, setValue] = useState<TimeRange>({
    start: '11:00',
    end: '19:00',
  });
  const [active, setActive] = useState<TimeSide>('end');
  const [fine, setFine] = useState<TimeRange>({
    start: '09:30',
    end: '18:00',
  });
  const [fineSide, setFineSide] = useState<TimeSide>('start');
  return (
    <>
      <Section title="영업시간 · 종료 고르는 중 · 15분 단위">
        <TimeWheel
          value={value}
          active={active}
          onActiveChange={setActive}
          onValueChange={setValue}
          minuteStep={15}
        />
      </Section>
      <Section title="10분 단위 · 시작">
        <TimeWheel
          value={fine}
          active={fineSide}
          onActiveChange={setFineSide}
          onValueChange={setFine}
          minuteStep={10}
        />
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/TimeWheel',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
