import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Chip } from '../components/chip/chip';
import { ActionRow } from '../components/action-row/action-row';
import { FormCard } from '../components/form-card/form-card';
import { IconButton } from '../components/icon-button/icon-button';
import { ListRow } from '../components/list-row/list-row';
import { PageHeader } from '../components/page-header/page-header';
import { CountTabs } from '../components/count-tabs/count-tabs';
import { SearchGlyph, SlidersGlyph } from '../internal/glyphs';
import { ScrollScope } from '../internal/scroll-signal';
import { useTheme } from '../theme/theme-provider';
import { useLoadDemo } from '../__stories__/helpers';
import { Phone, useStoryStyles } from '../__stories__/phone';
import type { LoadStatus } from '../theme/contract';
import { ListTemplate } from './list-template';

type Order = {
  id: string;
  items: { name: string; option?: string; quantity: number }[];
  total: number;
  dueInDays?: number;
};

function Row({ order }: { order: Order }) {
  const [first, ...rest] = order.items;
  return (
    <ListRow
      title={rest.length ? `${first!.name} 외 ${rest.length}건` : first!.name}
      description={`${order.items.reduce((n, i) => n + i.quantity, 0)}개`}
      value={`${order.total.toLocaleString('ko-KR')}원`}
      onPress={() => {}}
    />
  );
}

const orders: Order[] = [
  {
    id: '2026102800012',
    items: [
      { name: '린넨 오버핏 셔츠', option: 'L', quantity: 1 },
      { name: '패브릭 코스터 세트', quantity: 1 },
    ],
    total: 35000,
    dueInDays: 0,
  },
  {
    id: '2026102800011',
    items: [{ name: '머그컵', quantity: 2 }],
    total: 18000,
    dueInDays: 1,
  },
  {
    id: '2026102700009',
    items: [{ name: '원목 트레이', quantity: 1 }],
    total: 52000,
  },
  {
    id: '2026102700008',
    items: [{ name: '말차 원데이 클래스', option: '11/2 14시', quantity: 1 }],
    total: 45000,
  },
  {
    id: '2026102700007',
    items: [
      { name: '라탄 바구니', quantity: 1 },
      { name: '리넨 앞치마', quantity: 1 },
      { name: '코튼 행주', quantity: 1 },
    ],
    total: 41000,
  },
];

function Screen({
  status = 'ready',
  data = orders,
}: {
  status?: LoadStatus;
  data?: Order[];
}) {
  const t = useTheme();
  const s = useStoryStyles();
  const [tab, setTab] = useState<'orders' | 'claims'>('orders');
  const pinned = data.filter((o) => o.dueInDays !== undefined);
  return (
    <Phone
      title="주문"
      tab="orders"
      action={<SearchGlyph color={t.colors.foreground} size={t.iconSize.md} />}
    >
      <ListTemplate
        status={status}
        data={data.filter((o) => o.dueInDays === undefined)}
        keyExtractor={(o) => o.id}
        tabs={
          <CountTabs
            items={[
              { value: 'orders', label: '주문' },
              { value: 'claims', label: '취소 · 반품 · 교환' },
            ]}
            value={tab}
            onValueChange={setTab}
          />
        }
        filters={
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={s.row}>
                <Chip selected count={3}>
                  발송 대기
                </Chip>
                <Chip count={4}>배송 중</Chip>
                <Chip count={1}>입금 대기</Chip>
                <Chip>완료</Chip>
              </View>
            </ScrollView>
          </>
        }
        pinned={
          pinned.length ? (
            <View style={s.cards}>
              {pinned.map((o) => (
                <Row key={o.id} order={o} />
              ))}
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View style={s.card}>
            <Row order={item} />
          </View>
        )}
        empty={{ title: '발송할 주문이 없어요' }}
        error={{ title: '주문을 불러오지 못했어요', onRetry: () => {} }}
      />
    </Phone>
  );
}

function Demo() {
  return <Screen />;
}

function LoadingDemo() {
  const [status] = useLoadDemo(1500);
  return <Screen status={status} />;
}

const meta = { title: 'Templates/3 목록', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};

export const Empty: StoryObj<typeof meta> = {
  render: () => (
    <Phone tab="orders">
      <ListTemplate
        data={[] as Order[]}
        keyExtractor={(o) => o.id}
        header={<PageHeader title="주문" />}
        renderItem={({ item }) => <Row order={item} />}
        renderSkeleton={() => <ListRow loading description value />}
        empty={{ title: '발송할 주문이 없어요' }}
      />
    </Phone>
  ),
};

export const EmptyAdd: StoryObj<typeof meta> = {
  render: () => (
    <Phone tab="products">
      <ListTemplate
        data={[] as Order[]}
        keyExtractor={(o) => o.id}
        header={<PageHeader title="상품" />}
        filters={
          <ActionRow align="start">
            <Chip selected>전체</Chip>
            <Chip>품절</Chip>
          </ActionRow>
        }
        renderItem={({ item }) => <Row order={item} />}
        empty={{ add: { label: '상품 추가', onAdd: () => {}, size: 'photo' } }}
      />
    </Phone>
  ),
};

export const EmptyFiltered: StoryObj<typeof meta> = {
  render: () => <Screen data={[]} />,
};

export const DefaultLoading: StoryObj<typeof meta> = {
  render: () => (
    <Phone tab="orders">
      <ListTemplate
        status="loading"
        data={[] as Order[]}
        keyExtractor={(o) => o.id}
        header={<PageHeader title="주문" />}
        renderItem={({ item }) => <Row order={item} />}
      />
    </Phone>
  ),
};

const many = Array.from({ length: 6 }, (_, page) =>
  orders.map((order) => ({ ...order, id: `${order.id}-${page}` }))
).flat();

export const ReturningFilters: StoryObj<typeof meta> = {
  render: () => (
    <Phone tab="orders">
      <ScrollScope scrollKey="story-list">
        <ListTemplate
          fill="card"
          data={many}
          keyExtractor={(o) => o.id}
          header={<PageHeader title="주문" />}
          intro={
            <FormCard>
              <ListRow title="신규 주문" value="3" onPress={() => {}} />
              <ListRow title="배송 준비" value="2" onPress={() => {}} />
              <ListRow title="배송 중" value="1" onPress={() => {}} />
            </FormCard>
          }
          filters={
            <FormCard>
              <ActionRow align="between">
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Chip selected>전체 8</Chip>
                  <Chip>품절 1</Chip>
                </View>
                <IconButton icon={SlidersGlyph} accessibilityLabel="필터" />
              </ActionRow>
            </FormCard>
          }
          renderItem={({ item }) => <Row order={item} />}
        />
      </ScrollScope>
    </Phone>
  ),
};
