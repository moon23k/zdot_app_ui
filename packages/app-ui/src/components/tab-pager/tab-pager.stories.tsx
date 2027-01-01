import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { demoProducts } from '../../__stories__/helpers';
import { ListRow } from '../list-row/list-row';
import { TabPager } from './tab-pager';

type Section = 'inquiry' | 'review';

const pages: Record<Section, { title: string; description: string }[]> = {
  inquiry: [
    { title: '[주문] 언제 발송되나요?', description: demoProducts.shirt },
    {
      title: '[상품] 세탁기로 빨아도 되나요?',
      description: demoProducts.towel,
    },
  ],
  review: [{ title: '마감이 깔끔해요', description: demoProducts.mug }],
};

const frame = { height: 480, maxWidth: 390 };

function Demo() {
  const [value, setValue] = useState<Section>('inquiry');
  return (
    <View style={frame}>
      <TabPager
        value={value}
        onValueChange={setValue}
        items={[
          { value: 'inquiry', label: '문의', count: 2 },
          { value: 'review', label: '리뷰', count: 1 },
        ]}
        renderPage={(page) => (
          <View>
            {pages[page].map((row) => (
              <ListRow
                key={row.title}
                title={row.title}
                description={row.description}
                onPress={() => {}}
              />
            ))}
          </View>
        )}
      />
    </View>
  );
}

const meta = {
  title: 'Components/TabPager',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
