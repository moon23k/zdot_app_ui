import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { ScrollView, View } from 'react-native';
import { Section, sample } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { OrderPhotoCard } from './order-photo-card';

const GRID_WIDTH = 175;
const noop = () => {};

function Demo() {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.colors.surface, maxWidth: 390 }}>
      <Section title="새 주문 · 다음 카드 가장자리 보임">
        <ScrollView
          horizontal
          contentContainerStyle={{
            gap: t.space[2],
            paddingHorizontal: t.space[4],
          }}
        >
          <OrderPhotoCard
            image={sample(106, 600, 450).uri}
            title="한정 수제 화병"
            caption="단골 손님 · 1개"
            amount="68,000원"
            actionLabel="발주 확인"
            onAction={noop}
            onPress={noop}
          />
          <OrderPhotoCard
            image={sample(30, 600, 450).uri}
            title="우드 트레이"
            caption="단골 손님 · 1개"
            amount="35,000원"
            actionLabel="발주 확인"
            onAction={noop}
          />
          <OrderPhotoCard
            title="사진 없는 상품 이름이 길어서 줄이 넘치는 경우"
            caption="손님 · 3개"
            amount="128,000원"
            actionLabel="송장 입력"
            onAction={noop}
          />
        </ScrollView>
      </Section>
      <Section title="작업 사례 · 2열">
        <View
          style={{
            flexDirection: 'row',
            gap: t.layout.itemGap,
            paddingHorizontal: t.layout.screenX,
          }}
        >
          <OrderPhotoCard
            width={GRID_WIDTH}
            image={sample(106, 600, 450).uri}
            title="거실 도배"
            onPress={noop}
          />
          <OrderPhotoCard
            width={GRID_WIDTH}
            image={sample(30, 600, 450).uri}
            title="주방 타일"
            badge="비공개"
            onPress={noop}
          />
        </View>
      </Section>
    </View>
  );
}

const meta = {
  title: 'Components/OrderPhotoCard',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

function LoadingDemo() {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.colors.surface, maxWidth: 390 }}>
      <Section title="새 주문 · 불러오는 중">
        <ScrollView
          horizontal
          contentContainerStyle={{
            gap: t.space[2],
            paddingHorizontal: t.space[4],
          }}
        >
          <OrderPhotoCard loading actionLabel="발주 확인" />
          <OrderPhotoCard
            image={sample(30, 600, 450).uri}
            title="우드 트레이"
            caption="단골 손님 · 1개"
            amount="35,000원"
            actionLabel="발주 확인"
            onAction={noop}
          />
        </ScrollView>
      </Section>
    </View>
  );
}

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
