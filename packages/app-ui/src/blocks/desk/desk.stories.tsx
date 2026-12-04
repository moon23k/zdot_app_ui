import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { demoPhotoIds, sample, Section } from '../../__stories__/helpers';
import { FormCard } from '../../components/form-card/form-card';
import { ListRow } from '../../components/list-row/list-row';
import { Switch } from '../../components/switch/switch';
import {
  ImagesGlyph,
  MessageGlyph,
  ReceiptGlyph,
  ReturnGlyph,
  StoreGlyph,
} from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { ActionPair } from '../../components/button/action-pair';
import { FillField } from '../../components/fill-field/fill-field';
import { AiReplyCard } from './ai-reply-card';
import { AskedLine } from './asked-line';
import { AttachDrawer } from './attach-drawer';
import { DeskDay, DeskMessage } from './desk-message';
import { ClaimCard } from './claim-card';
import { BundleRow, DeskRow } from './desk-row';
import { PinnedRow } from './pinned-row';
import { ReviewDraftCard } from './review-draft-card';

function usePage(fill: 'surface' | 'background') {
  const t = useTheme();
  return {
    maxWidth: 390,
    paddingVertical: t.space[4],
    gap: t.space[3],
    backgroundColor: t.colors[fill],
  };
}

function Rows() {
  return (
    <Section title="응대 줄 · 묶음 줄">
      <View style={usePage('surface')}>
        <View>
          <BundleRow
            title="AI가 보낸 답변"
            summary="머그 용량 · 주말 발송 · 영업시간 외 9건"
            count={12}
            onPress={() => {}}
          />
          <DeskRow
            unread
            name="단골 손님"
            due="D-2"
            title="반품 요청 · 색상이 사진과 달라요"
            draft
            preview="사진 확인했어요. 반품 접수해 드릴게요"
            onPress={() => {}}
          />
          <DeskRow
            unread
            name="이도윤"
            time="08:50"
            title="배송이 하루 늦었어요. 컵은 예뻐요"
            rating={4}
            draft
            preview="기다리게 해 죄송해요"
            onPress={() => {}}
          />
          <DeskRow
            name="박서연"
            time="어제"
            title="머그 두 개 묶음 배송 되나요?"
            draft
            preview="한 상자에 담아 보내 드려요"
            divider={false}
            onPress={() => {}}
          />
        </View>
      </View>
    </Section>
  );
}

function Pinned() {
  return (
    <Section title="대화 고정 줄">
      <View style={usePage('background')}>
        <PinnedRow
          title="우드 트레이 외 1개"
          caption="32,000원 · 배송 완료"
          image=""
          onPress={() => {}}
        />
      </View>
    </Section>
  );
}

function Claim() {
  const t = useTheme();
  return (
    <Section title="클레임 카드">
      <View style={[usePage('background'), { paddingHorizontal: t.space[4] }]}>
        <ClaimCard
          icon={ReturnGlyph}
          title="반품 요청"
          due="D-2"
          rows={[
            { label: '사유', value: '색상이 사진과 달라요' },
            { label: '환불 예정', value: '32,000원', emphasis: true },
          ]}
          reject={{ label: '거절', onPress: () => {} }}
          approve={{ label: '승인', onPress: () => {} }}
        />
      </View>
    </Section>
  );
}

function Attach() {
  const t = useTheme();
  return (
    <Section title="보내기 서랍">
      <View style={[usePage('surface'), { paddingHorizontal: t.space[4] }]}>
        <AttachDrawer
          actions={[
            { key: 'photo', icon: ImagesGlyph, label: '사진' },
            { key: 'quick', icon: MessageGlyph, label: '빠른 답장' },
            { key: 'product', icon: StoreGlyph, label: '상품' },
            { key: 'order', icon: ReceiptGlyph, label: '주문' },
          ]}
          products={[
            { key: 'a', name: '한정 수제 화병', price: '68,000원' },
            { key: 'b', name: '세라믹 머그', price: '18,000원' },
            { key: 'c', name: '우드 트레이', price: '35,000원' },
          ]}
        />
      </View>
    </Section>
  );
}

function Review() {
  const t = useTheme();
  const [editing, setEditing] = useState(false);
  return (
    <Section title="리뷰 초안 카드">
      <View style={[usePage('background'), { paddingHorizontal: t.space[4] }]}>
        <ReviewDraftCard
          product={{ name: '세라믹 머그' }}
          author="이도윤"
          date="오늘"
          rating={4}
          body="배송이 하루 늦었어요. 컵은 정말 예뻐요"
          draft="늦은 배송으로 기다리게 해 죄송해요. 마음에 드셨다니 다행이에요"
          onDraftPress={() => setEditing(true)}
          onSkip={() => {}}
          onSubmit={() => {}}
        />
        <ReviewDraftCard
          product={{
            name: '린넨 테이블 매트',
            image: sample(demoPhotoIds.flatlay, 200).uri,
          }}
          author="이도윤"
          date="11월 19일"
          rating={4}
          body="마감이 깔끔해요. 배송이 하루 늦었어요."
          photos={[
            sample(demoPhotoIds.flatlay).uri,
            sample(demoPhotoIds.mug).uri,
            sample(demoPhotoIds.desk).uri,
            sample(demoPhotoIds.latte).uri,
          ]}
          onPhotoPress={() => {}}
          draft="불편을 드려 정말 죄송해요. 말씀해 주신 부분 꼼꼼히 살펴볼게요."
          onSkip={() => {}}
          onSubmit={() => {}}
        />
        <ReviewDraftCard
          product={{ name: '우드 트레이' }}
          author="정유나"
          date="어제"
          rating={2}
          body="마감이 거칠어서 손에 가시가 걸려요"
          draft="불편을 드려 죄송해요. 사진과 함께 문의 남겨 주시면 바로 확인할게요"
          editing={editing}
          onSkip={() => setEditing(false)}
          onSubmit={() => {}}
        />
      </View>
    </Section>
  );
}

function Settings() {
  const t = useTheme();
  const [auto, setAuto] = useState(true);
  return (
    <Section title="설정 묶음 줄 · FormCard + ListRow">
      <View style={[usePage('background'), { paddingHorizontal: t.space[4] }]}>
        <FormCard>
          <ListRow
            title="AI 자동 답변"
            trailing={<Switch value={auto} onValueChange={setAuto} />}
          />
        </FormCard>
        <FormCard divided>
          <ListRow title="상품 정보" value="빈 항목 5" onPress={() => {}} />
          <ListRow title="배송 정보" onPress={() => {}} />
          <ListRow
            title="영업시간"
            value="평일 09:00 – 18:00"
            onPress={() => {}}
          />
        </FormCard>
      </View>
    </Section>
  );
}

function Messages() {
  const t = useTheme();
  return (
    <Section title="대화 메시지">
      <View style={[usePage('background'), { paddingHorizontal: t.space[4] }]}>
        <DeskDay label="오늘" />
        <DeskMessage
          body="사진이랑 색이 너무 달라요. 환불 가능할까요?"
          time="09:38"
        />
        <DeskMessage
          mine
          ai
          body="불편을 드려 죄송해요. 받으신 상품 사진을 보내 주시겠어요?"
          time="09:38"
        />
        <DeskMessage photos={['', 'b']} time="09:40" />
        <DeskMessage
          avatar={{
            uri: sample(demoPhotoIds.cafe, 200).uri,
            name: '서교 베이커리',
          }}
          body="사장님 안녕하세요, 서교 베이커리예요"
          time="17:50"
        />
        <DeskMessage
          avatar={{ hidden: true }}
          body="동네 링크 맺어 주셔서 감사해요"
          time="17:50"
        />
        <DeskMessage
          mine
          body="반가워요! 저희 손님들께도 소개해 드릴게요"
          time="17:51"
        />
        <DeskMessage
          avatar={{ uri: null }}
          body="이번 주말에 빵 나오는 시간 맞춰서 손님 보내 주세요"
          time="17:52"
        />
      </View>
    </Section>
  );
}

function Replies() {
  const t = useTheme();
  const [text, setText] = useState('세라믹 머그는 350ml예요');
  return (
    <Section title="AI가 보낸 답변 · 고치기">
      <View style={[usePage('background'), { paddingHorizontal: t.space[4] }]}>
        <AiReplyCard
          image=""
          caption="세라믹 머그 · 10:31"
          question="머그컵 용량이 몇 ml인가요?"
          answer="세라믹 머그는 350ml예요. 전자레인지 · 식기세척기 모두 쓸 수 있어요"
          onAction={() => {}}
        />
        <AskedLine image="" text="머그컵 용량이 몇 ml인가요?" />
        <FillField value={text} onChangeText={setText} lines={4} editing />
        <FillField label="용량" value="350ml" onChangeText={() => {}} />
        <ActionPair
          secondary={{ label: '닫기', onPress: () => {} }}
          primary={{ label: '저장', onPress: () => {} }}
        />
      </View>
    </Section>
  );
}

function LoadingLines() {
  const t = useTheme();
  return (
    <>
      <Section title="응대 줄 불러오는 중">
        <View style={usePage('surface')}>
          <View>
            <BundleRow loading summary count />
            <DeskRow loading time preview />
            <DeskRow loading time preview divider={false} />
          </View>
        </View>
      </Section>
      <Section title="대화 불러오는 중">
        <View style={usePage('background')}>
          <PinnedRow loading image caption chevron />
        </View>
        <View
          style={[usePage('background'), { paddingHorizontal: t.space[4] }]}
        >
          <DeskMessage loading time />
          <DeskMessage loading mine time />
        </View>
      </Section>
      <Section title="리뷰 초안 · AI 답변 불러오는 중">
        <View
          style={[usePage('background'), { paddingHorizontal: t.space[4] }]}
        >
          <ReviewDraftCard loading />
          <AiReplyCard loading image />
        </View>
      </Section>
    </>
  );
}

const meta = {
  title: 'Blocks/Desk',
  component: Rows,
} satisfies Meta<typeof Rows>;
export default meta;

export const DeskRows: StoryObj<typeof meta> = {};
export const PinnedLine: StoryObj<typeof meta> = { render: () => <Pinned /> };
export const ClaimCardStory: StoryObj<typeof meta> = {
  name: 'ClaimCard',
  render: () => <Claim />,
};
export const AttachSheet: StoryObj<typeof meta> = { render: () => <Attach /> };
export const ReviewDraft: StoryObj<typeof meta> = { render: () => <Review /> };
export const MessageLines: StoryObj<typeof meta> = {
  render: () => <Messages />,
};
export const ReplyCards: StoryObj<typeof meta> = {
  render: () => <Replies />,
};
export const SettingsGroup: StoryObj<typeof meta> = {
  render: () => <Settings />,
};

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingLines />,
};
