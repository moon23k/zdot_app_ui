import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Row, sample, Section } from '../../__stories__/helpers';
import { PerkCoupon } from './perk-coupon';

function Demo() {
  return (
    <>
      <Section title="손님이 받는 혜택">
        <Row>
          <PerkCoupon
            who="서교 한상 손님"
            amount="2,000원 할인"
            at="서교 베이커리에서"
            photo={sample(431, 400, 240).uri}
            logo={sample(44, 96).uri}
          />
          <PerkCoupon
            who="서교 베이커리 손님"
            amount="1,000원 할인"
            at="서교 한상에서"
            photo={sample(292, 400, 240).uri}
            logo={sample(42, 96).uri}
          />
        </Row>
      </Section>
      <Section title="수락 대기 · 혜택 없음 · 사진 없음">
        <Row>
          <PerkCoupon
            muted
            who="서교 한상 손님"
            amount="2,000원 할인"
            at="서교 베이커리에서"
            photo={sample(431, 400, 240).uri}
            logo={sample(44, 96).uri}
          />
          <PerkCoupon muted who="서교 베이커리 손님" amount="혜택 없음" />
        </Row>
      </Section>
      <Section title="작게">
        <Column>
          <PerkCoupon
            size="sm"
            who="서교 한상 손님"
            amount="2,000원 할인"
            at="D-7 · 12.11까지"
            photo={sample(292, 400, 240).uri}
            logo={sample(42, 96).uri}
          />
        </Column>
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/PerkCoupon',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
