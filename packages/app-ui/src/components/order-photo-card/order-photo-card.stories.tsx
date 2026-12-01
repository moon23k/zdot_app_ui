import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section, sample } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { CardRail, OrderPhotoCard } from './order-photo-card';

const noop = () => {};

function Demo() {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.colors.background, maxWidth: 390 }}>
      <Section title="새 주문 · 다음 카드 가장자리 보임">
        <CardRail>
          <OrderPhotoCard
            image={sample(106, 600, 450).uri}
            badge="신규 주문"
            title="한정 수제 화병"
            caption="단골 손님 · 1개"
            amount="68,000원"
            actionLabel="발주 확인"
            onAction={noop}
            onPress={noop}
          />
          <OrderPhotoCard
            image={sample(30, 600, 450).uri}
            badge="신규 주문"
            title="우드 트레이"
            caption="단골 손님 · 1개"
            amount="35,000원"
            actionLabel="발주 확인"
            onAction={noop}
          />
          <OrderPhotoCard
            badge="배송 준비"
            title="사진 없는 상품 이름이 길어서 줄이 넘치는 경우"
            caption="손님 · 3개"
            amount="128,000원"
            actionLabel="송장 입력"
            onAction={noop}
          />
        </CardRail>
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
