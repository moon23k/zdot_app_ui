import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { AmountSummary } from './amount-summary';

const args = {
  label: '환불 예정',
  value: '12,000원',
  lines: [
    { label: '상품 금액', value: '18,000원' },
    { label: '반품 배송비', value: '−6,000원' },
  ],
};

const meta = {
  title: 'Components/AmountSummary',
  component: AmountSummary,
  args,
} satisfies Meta<typeof AmountSummary>;
export default meta;

export const Playground: StoryObj<typeof meta> = { args };

export const Loading: StoryObj<typeof meta> = {
  args,
  render: () => (
    <Column>
      <Section title="환불 예정 · 불러오는 중">
        <AmountSummary loading label={args.label} lines={args.lines} />
        <AmountSummary {...args} />
      </Section>
    </Column>
  ),
};
