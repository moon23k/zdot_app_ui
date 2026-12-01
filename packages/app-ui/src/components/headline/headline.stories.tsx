import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { DotLabel } from '../dot-label/dot-label';
import { FigureHead, StatusHead } from './headline';

function Demo() {
  return (
    <Column>
      <Section title="오늘 매출 머리 숫자 · 34">
        <FigureHead label="오늘 매출 · 주문 8건" value="225,000원" />
      </Section>
      <Section title="카드 안 큰 숫자 · 28 + 오른쪽 값">
        <FigureHead
          size="lg"
          label="최근 30일 순매출"
          value="833,000원"
          trailing={<DotLabel>+812,000원</DotLabel>}
        />
        <FigureHead label="잔액" value="3,000" />
      </Section>
      <Section title="주문 상태 머리">
        <StatusHead
          eyebrow="신규 주문"
          title="12월 4일까지 발송"
          caption="단골 손님 · 12월 1일 주문 · 35,000원"
        />
        <StatusHead
          eyebrow="배송 완료"
          eyebrowTone="success"
          title="12월 3일 도착"
        />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/Headline',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
