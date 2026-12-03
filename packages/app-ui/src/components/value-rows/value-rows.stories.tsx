import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { ValueRows } from './value-rows';

const rows = [
  { label: '요청자', value: '김민지' },
  { label: '사유', value: '단순 변심' },
  {
    label: '계약금 20%',
    value: '90,000원',
    note: { text: '결제 완료', tone: 'success' as const },
  },
  { label: '12월 8일부터', value: '33,000원', tone: 'warning' as const },
];

const meta = {
  title: 'Components/ValueRows',
  component: ValueRows,
  args: { rows },
} satisfies Meta<typeof ValueRows>;
export default meta;

export const Playground: StoryObj<typeof meta> = { args: { rows } };

export const Loading: StoryObj<typeof meta> = {
  args: { rows },
  render: () => (
    <Column>
      <Section title="고정 라벨 · 불러오는 중">
        <ValueRows loading rows={rows.map((row) => row.label)} />
        <ValueRows rows={rows} />
      </Section>
      <Section title="라벨도 불러오는 중 · 3행">
        <ValueRows loading rows={3} />
      </Section>
    </Column>
  ),
};

export const Struck: StoryObj<typeof meta> = {
  args: { rows },
  render: () => (
    <Column>
      <Section title="판매자 책임 · 반품 배송비 0원">
        <ValueRows
          rows={[
            { label: '상품 금액', value: '69,000원' },
            { label: '반품 배송비', value: '0원', was: '6,000원' },
            { label: '환불 수단', value: '신용카드' },
          ]}
        />
      </Section>
      <Section title="검수 조정 · 계산 금액">
        <ValueRows
          rows={[
            { label: '계산 금액', value: '69,000원', struck: true },
            { label: '조정', value: '−14,000원' },
          ]}
        />
      </Section>
    </Column>
  ),
};
