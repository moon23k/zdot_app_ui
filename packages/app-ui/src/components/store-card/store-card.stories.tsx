import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Section, sample } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { StoreCard } from './store-card';

const STORES = [
  {
    key: 'a',
    name: '주문 데모 리빙',
    address: 'f6-orders.zdot.kr',
    summary: '오늘 225,000원',
    count: 3,
    image: sample(1068, 368, 248).uri,
  },
  {
    key: 'b',
    name: '바닷가 펜션',
    address: 'f9-stay.zdot.kr',
    summary: '오늘 1,048,000원',
    count: 5,
    image: sample(1040, 368, 248).uri,
  },
  {
    key: 'c',
    name: '결제 분기 소품샵',
    address: 'f5-payment.zdot.kr',
    summary: '오늘 0원',
    count: 0,
  },
];

function Demo() {
  const t = useTheme();
  const [value, setValue] = useState('a');
  return (
    <Section title="스토어 선택 · 고른 카드 1.5px 주황 테두리 + 체크">
      <View
        style={{
          gap: t.space[3],
          padding: t.space[4],
          maxWidth: 390,
          backgroundColor: t.colors.background,
        }}
      >
        {STORES.map((store) => (
          <StoreCard
            key={store.key}
            image={store.image}
            name={store.name}
            address={store.address}
            summary={store.summary}
            count={store.count}
            selected={value === store.key}
            onPress={() => setValue(store.key)}
          />
        ))}
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/StoreCard',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
