import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column } from '../../__stories__/helpers';
import {
  ChartGlyph,
  MessageGlyph,
  ReceiptGlyph,
  ReturnGlyph,
  StarGlyph,
  WalletGlyph,
} from '../../internal/glyphs';
import { AlertRow } from './alert-row';

const noop = () => {};

function Demo() {
  return (
    <Column>
      <AlertRow
        icon={ReceiptGlyph}
        title="새 주문"
        meta="주문번호 20261217-0012, 52,000원"
        time="3분 전"
        unread
        onPress={noop}
      />
      <AlertRow
        icon={MessageGlyph}
        title="답변이 필요한 문의"
        meta="세탁기로 빨아도 되나요?"
        time="18분 전"
        unread
        onPress={noop}
      />
      <AlertRow
        icon={ReturnGlyph}
        title="반품 요청"
        meta="주문번호: 20261126-0005"
        time="1시간 전"
        unread
        onPress={noop}
      />
      <AlertRow
        icon={StarGlyph}
        title="새 리뷰"
        count={3}
        meta="원목 트레이 · 별점 5"
        time="3시간 전"
        onPress={noop}
      />
      <AlertRow
        icon={ChartGlyph}
        title="하루 요약"
        meta="매출 428,500원 · 주문 23건"
        time="어제"
        onPress={noop}
      />
      <AlertRow
        icon={WalletGlyph}
        title="크레딧 소멸 예정"
        meta="충전한 1,200크레딧이 12월 31일에 소멸돼요."
        time="12월 15일"
        onPress={noop}
      />
    </Column>
  );
}

const meta = {
  title: 'Blocks/AlertRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const States: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Column>
      <AlertRow loading />
      <AlertRow loading />
    </Column>
  ),
};
