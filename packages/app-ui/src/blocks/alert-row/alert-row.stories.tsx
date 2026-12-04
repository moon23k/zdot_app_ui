import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import {
  CardGlyph,
  MessageGlyph,
  ReceiptGlyph,
  ReturnGlyph,
  TruckGlyph,
  WalletGlyph,
} from '../../internal/glyphs';
import { AlertRow } from './alert-row';

const NOW = new Date('2026-12-04T12:00:00+09:00');
const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
const noop = () => {};

function Demo() {
  return (
    <Column>
      <Section title="할 일">
        <AlertRow
          icon={TruckGlyph}
          title="발송 · 김*진"
          meta="무화과 깜파뉴 외 1 · 23,500원"
          due={at(-40)}
          now={NOW}
          onPress={noop}
        />
        <AlertRow
          icon={MessageGlyph}
          title="문의 · 이*희"
          meta="슈톨렌 택배로 받을 수 있나요?"
          due={at(50)}
          now={NOW}
          onPress={noop}
        />
        <AlertRow
          icon={TruckGlyph}
          title="발송 · 김*진"
          meta="무화과 깜파뉴 외 1 · 23,500원"
          done="처리됨 · 12:04"
          onPress={noop}
        />
      </Section>
      <Section title="바로 처리">
        <AlertRow
          icon={ReceiptGlyph}
          title="새 주문 · 정*아"
          meta="크림치즈 베이글 세트 · 18,000원"
          time="3분 전"
          actions={[{ label: '발주 확인', primary: true, onPress: noop }]}
          onPress={noop}
        />
        <AlertRow
          icon={ReturnGlyph}
          title="취소 요청 · 박*우"
          meta="버터 소금빵 6입 · 12,000원"
          due={at(192)}
          now={NOW}
          actions={[
            { label: '거절', onPress: noop },
            { label: '승인', primary: true, onPress: noop },
          ]}
          onPress={noop}
        />
        <AlertRow
          icon={MessageGlyph}
          title="문의 · 이*희"
          meta="슈톨렌 택배로 받을 수 있나요?"
          due={at(50)}
          now={NOW}
          draft="네, 12월 20일까지 주문하시면 택배로 보내 드려요. 받는 날은 주문 다음 날부터예요."
          actions={[
            { label: '수정', onPress: noop },
            { label: '보내기', primary: true, onPress: noop },
          ]}
          onPress={noop}
        />
        <AlertRow
          logo={null}
          title="링크 요청 · 욜크 브런치"
          meta="브런치 · 120m · 아메리카노 1,000원 할인"
          time="10:48"
          actions={[
            { label: '거절', onPress: noop },
            { label: '수락', primary: true, onPress: noop },
          ]}
          onPress={noop}
        />
      </Section>
      <Section title="소식 · 묶음">
        <AlertRow
          logo={null}
          title="시나로 · 새 메시지"
          count={3}
          meta="내일 오전에 바게트 20개 가능할까요?"
          time="2분 전"
          unread
          onPress={noop}
        />
        <AlertRow
          icon={MessageGlyph}
          title="댓글"
          count={2}
          titleTail="남은 식빵 나눔"
          meta="욜크 브런치 · 시나로"
          time="3시간 전"
          onPress={noop}
        />
        <AlertRow
          icon={WalletGlyph}
          title="크레딧 소멸 예정"
          meta="1,200크레딧 · 12.31"
          time="1시간 전"
          unread
          onPress={noop}
        />
        <AlertRow
          icon={CardGlyph}
          title="결제 실패 · 3번째 시도"
          meta="구독 9,900원 · 신한카드 1234"
          time="09:00"
          actions={[{ label: '결제 수단 변경', primary: true, onPress: noop }]}
        />
        <AlertRow
          icon={CardGlyph}
          title="결제 실패 · 3번째 시도 · 내일 다시"
          meta="구독 9,900원 · 신한카드 1234"
          time="09:00"
          unread
          steps={[
            { label: '12.2', state: 'done' },
            { label: '12.3', state: 'done' },
            { label: '12.4', state: 'done' },
            { label: '12.5', state: 'next' },
          ]}
          actions={[{ label: '결제 수단 변경', primary: true, onPress: noop }]}
        />
      </Section>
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
      <AlertRow loading logo actions={2} />
      <AlertRow loading steps={4} actions={1} />
    </Column>
  ),
};
