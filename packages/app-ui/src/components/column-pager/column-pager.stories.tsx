import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { demoProducts, sample, Section } from '../../__stories__/helpers';
import { ListRow } from '../list-row/list-row';
import { ColumnPager } from './column-pager';

const products = [
  { id: 'shirt', name: demoProducts.shirt, price: '39,000원', photo: 64 },
  { id: 'beans', name: demoProducts.beans, price: '14,000원', photo: 30 },
  { id: 'mug', name: demoProducts.mug, price: '18,000원', photo: 225 },
  { id: 'notebook', name: demoProducts.notebook, price: '6,500원', photo: 24 },
  { id: 'pens', name: demoProducts.pens, price: '4,800원', photo: 39 },
  { id: 'towel', name: demoProducts.towel, price: '22,000원', photo: 42 },
  { id: 'tumbler', name: demoProducts.tumbler, price: '27,000원', photo: 48 },
  { id: 'dripBag', name: demoProducts.dripBag, price: '12,000원', photo: 63 },
  { id: 'card', name: demoProducts.card, price: '2,000원', photo: 96 },
];

function Demo() {
  return (
    <Section title="열 넘김 목록">
      <ColumnPager
        items={products}
        keyOf={(item) => item.id}
        renderRow={(item) => (
          <ListRow
            title={item.name}
            description={item.price}
            image={sample(item.photo, 160).uri}
            onPress={() => {}}
          />
        )}
      />
    </Section>
  );
}

const meta = {
  title: 'Components/ColumnPager',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
