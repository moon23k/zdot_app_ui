import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState, type ReactNode } from 'react';
import { Image, View } from 'react-native';
import {
  Column,
  Section,
  demoPhotoList,
  sample,
} from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { FloatingTabBar, type FloatingTabBarItem } from './floating-tab-bar';

type Key = 'home' | 'orders' | 'products' | 'desk' | 'neighbor';

const items: FloatingTabBarItem<Key>[] = [
  { key: 'home', label: '홈', icon: 'home' },
  { key: 'orders', label: '주문', icon: 'orders', badge: '신규 주문 1건' },
  { key: 'products', label: '상품', icon: 'products' },
  { key: 'desk', label: '응대', icon: 'desk' },
];

const withNeighbor: FloatingTabBarItem<Key>[] = [
  { key: 'home', label: '홈', icon: 'home' },
  { key: 'orders', label: '주문', icon: 'orders' },
  { key: 'neighbor', label: '동네', icon: 'neighbor', badge: '받은 요청 1건' },
  { key: 'products', label: '상품', icon: 'products' },
  { key: 'desk', label: '응대', icon: 'desk' },
];

const counted: FloatingTabBarItem<Key>[] = [
  { key: 'home', label: '홈', icon: 'home', badge: 12 },
  { key: 'orders', label: '주문', icon: 'orders', badge: 3 },
  { key: 'neighbor', label: '동네', icon: 'neighbor', badge: '받은 요청 1건' },
  { key: 'products', label: '상품', icon: 'products', badge: 0 },
  { key: 'desk', label: '응대', icon: 'desk', badge: 120 },
];

const inline = { position: 'relative', left: 0, right: 0, bottom: 0 } as const;

const useStyles = makeStyles((t) => ({
  stage: {
    height: t.space[16] * 4,
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.background,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.space[2],
    padding: t.space[2],
  },
  photo: {
    width: t.space[16] * 2 + t.space[8],
    height: t.space[16] * 2,
    borderRadius: t.radius.md,
  },
}));

function OverContent({ children }: { children: ReactNode }) {
  const s = useStyles();
  return (
    <View style={s.stage}>
      <View style={s.grid}>
        {demoPhotoList.map((id) => (
          <Image key={id} source={sample(id, 400, 300)} style={s.photo} />
        ))}
      </View>
      {children}
    </View>
  );
}

function Demo() {
  const [home, setHome] = useState<Key>('home');
  const [orders, setOrders] = useState<Key>('orders');
  const [neighbor, setNeighbor] = useState<Key>('neighbor');
  const [count, setCount] = useState<Key>('home');
  const [over, setOver] = useState<Key>('home');
  return (
    <Column>
      <Section title="내용 위에 떠 있는 반투명 막대">
        <OverContent>
          <FloatingTabBar
            items={counted}
            value={over}
            onValueChange={setOver}
          />
        </OverContent>
      </Section>
      <Section title="홈 선택 · 주문 배지">
        <FloatingTabBar
          items={items}
          value={home}
          onValueChange={setHome}
          style={inline}
        />
      </Section>
      <Section title="주문 선택">
        <FloatingTabBar
          items={items}
          value={orders}
          onValueChange={setOrders}
          style={inline}
        />
      </Section>
      <Section title="동네 선택">
        <FloatingTabBar
          items={withNeighbor}
          value={neighbor}
          onValueChange={setNeighbor}
          style={inline}
        />
      </Section>
      <Section title="파낸 배지 · 숫자 · 점 · 0 숨김 · 99+">
        <FloatingTabBar
          items={counted}
          value={count}
          onValueChange={setCount}
          style={inline}
        />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/FloatingTabBar',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
