import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { DueCountdown } from './due-countdown';

const NOW = new Date('2026-12-04T13:24:00+09:00');
const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);

function Demo() {
  return (
    <Column>
      <Section title="처리 기한 · 알림">
        <DueCountdown
          due={at(108)}
          from={at(-22 * 60 - 12)}
          now={NOW}
          reminders={[
            { label: '24시간 전 알림', at: at(-22 * 60 - 12), sent: true },
            { label: '2시간 전 알림', at: at(-12), sent: true },
          ]}
        />
      </Section>
      <Section title="여유 · 알림 예정">
        <DueCountdown
          due={at(21 * 60 + 36)}
          from={at(-2 * 60 - 24)}
          now={NOW}
          reminders={[
            { label: '24시간 전 알림', at: at(-2 * 60 - 24), sent: true },
            { label: '2시간 전 알림', at: at(19 * 60 + 36), sent: false },
          ]}
        />
      </Section>
      <Section title="기한 지남">
        <DueCountdown due={at(-40)} from={at(-24 * 60 - 40)} now={NOW} />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Blocks/DueCountdown',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const States: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => <DueCountdown loading />,
};
