import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Section } from '../../__stories__/helpers';
import { SortMenu } from './sort-menu';

type Sort = 'due' | 'recent' | 'amount';

const items = [
  { value: 'due', label: '발송 기한순' },
  { value: 'recent', label: '최근 주문순' },
  { value: 'amount', label: '금액 높은순' },
] as const;

function Demo() {
  const [sort, setSort] = useState<Sort>('due');
  return (
    <Section title="정렬 · 회색 글자 + ∨ · 누르면 시트">
      <SortMenu<Sort> items={items} value={sort} onValueChange={setSort} />
    </Section>
  );
}

const meta = {
  title: 'Components/SortMenu',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
