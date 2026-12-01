import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { PriceChange } from './price-change';

function Demo() {
  return (
    <Column>
      <Section title="요금 변경 · 취소선 현재 금액 → 새 금액">
        <PriceChange from="9,900원" to="35,000" unit="원 / 월" />
        <PriceChange from="35,000원" to="9,900원" />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/PriceChange',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
