import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { DueBar, DueText } from './due-text';

const NOW = new Date('2026-12-04T13:24:00+09:00');
const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);

function Demo() {
  return (
    <Column>
      <Section title="남은 시간">
        <DueText due={at(-40)} now={NOW} />
        <DueText due={at(50)} now={NOW} />
        <DueText due={at(108)} now={NOW} />
        <DueText due={at(192)} now={NOW} />
        <DueText due={at(4 * 24 * 60)} now={NOW} />
      </Section>
      <Section title="크게">
        <DueText size="lg" due={at(108)} now={NOW} />
      </Section>
      <Section title="진행 선">
        <DueBar due={at(-40)} from={at(-24 * 60)} now={NOW} />
        <DueBar due={at(108)} from={at(-22 * 60)} now={NOW} />
        <DueBar due={at(21 * 60)} from={at(-3 * 60)} now={NOW} />
        <DueBar size="md" due={at(108)} from={at(-22 * 60)} now={NOW} />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/DueText',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const States: StoryObj<typeof meta> = {};
