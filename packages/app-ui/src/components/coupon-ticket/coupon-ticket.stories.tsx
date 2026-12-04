import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { sample, Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { CouponTicket } from './coupon-ticket';

const noop = () => {};

function Demo() {
  const t = useTheme();
  return (
    <Section title="쿠폰 모양 카드">
      <View
        style={{
          gap: t.space[3],
          padding: t.space[4],
          maxWidth: 390,
          backgroundColor: t.colors.background,
        }}
      >
        <CouponTicket
          value="3,000"
          unit="원"
          kind="주문 할인"
          title="봄맞이 3천원 할인"
          condition="2만 원 이상 · 1월 21일까지"
          code="SPRING3000"
          onCopyCode={noop}
          used={1}
          issued={2}
          onPress={noop}
        />
        <CouponTicket
          value="10"
          unit="%"
          kind="주문 할인"
          title="10% 할인"
          condition="최대 5,000원 · 1월 21일까지"
          used={3}
          issued={8}
        />
        <CouponTicket
          value="무료"
          kind="배송비"
          title="첫 구매 무료배송"
          condition="첫 구매 자동 발급 · 1월 21일까지"
          used={2}
          issued={5}
        />
        <CouponTicket
          value="2,000"
          unit="원"
          kind="주문 할인"
          title="가입 축하 2천원"
          condition="12월 1일 종료"
          used={4}
          issued={9}
          ended
        />
        <CouponTicket
          value="10"
          unit="%"
          kind="주문 할인"
          amount="10% 할인"
          images={[sample(431, 200).uri, sample(292, 200).uri]}
          title="우드 트레이 · 린넨 테이블 매트"
          condition="3만 원 이상 · 최대 5,000원"
          chevron
          onPress={noop}
        />
        <CouponTicket
          value="3,000"
          unit="원"
          kind="주문 할인"
          amount="3,000원 할인"
          image={sample(1080, 200).uri}
          title="봄맞이 3천원 할인"
          condition="2만 원 이상 · 1월 21일까지"
          chevron
          onPress={noop}
        />
        <CouponTicket
          value="3,000"
          unit="원"
          kind="주문 할인"
          title="미리보기 · 발급 전"
          condition="2만 원 이상 · 12월 1일 – 12월 30일"
          code="SPRING3000"
        />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/CouponTicket',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

function LoadingDemo() {
  const t = useTheme();
  return (
    <Section title="쿠폰 모양 카드 불러오는 중">
      <View
        style={{
          gap: t.space[3],
          padding: t.space[4],
          maxWidth: 390,
          backgroundColor: t.colors.background,
        }}
      >
        <CouponTicket loading code />
        <CouponTicket
          value="3,000"
          unit="원"
          kind="주문 할인"
          title="봄맞이 3천원 할인"
          condition="2만 원 이상 · 1월 21일까지"
          code="SPRING3000"
          onCopyCode={noop}
          onPress={noop}
        />
        <CouponTicket loading usage />
        <CouponTicket
          value="10"
          unit="%"
          kind="주문 할인"
          title="10% 할인"
          condition="최대 5,000원 · 1월 21일까지"
          used={3}
          issued={8}
        />
      </View>
    </Section>
  );
}

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
