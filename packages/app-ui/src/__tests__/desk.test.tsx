import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  BottomBar,
  AiMark,
  AiReplyCard,
  AttachDrawer,
  DeskMessage,
  FillField,
  NavHeader,
  PageHeader,
  StartTemplate,
  BundleRow,
  ClaimCard,
  DeskRow,
  ImagesGlyph,
  PinnedRow,
  ReviewDraftCard,
  SegmentedControl,
  defaultThemes,
  SendBar,
  StatStrip,
} from '../index';

describe('SegmentedControl lg', () => {
  it('shows counts next to labels and switches tabs', async () => {
    const change = jest.fn();
    await render(
      <SegmentedControl
        size="lg"
        value="all"
        onValueChange={change}
        items={[
          { value: 'all', label: '전체' },
          { value: 'ask', label: '문의', count: 3 },
          { value: 'review', label: '리뷰', count: 0 },
        ]}
      />
    );
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.queryByText('0')).toBeNull();
    await fireEvent.press(screen.getByLabelText('문의 3'));
    expect(change).toHaveBeenCalledWith('ask');
  });
});

describe('SegmentedControl primary', () => {
  it('marks the picked number in the primary colour', async () => {
    const { primary, mutedForeground } = defaultThemes.light.colors;
    await render(
      <SegmentedControl
        tone="primary"
        value="1"
        onValueChange={jest.fn()}
        items={[
          { value: '1', label: '1' },
          { value: '4', label: '4' },
        ]}
      />
    );
    expect(screen.getByText('1')).toHaveStyle({ color: primary });
    expect(screen.getByText('4')).toHaveStyle({ color: mutedForeground });
  });
});

describe('AiMark', () => {
  it('sizes the circle from the prop', async () => {
    await render(<AiMark size={44} accessibilityLabel="AI" />);
    expect(screen.getByLabelText('AI')).toHaveStyle({ width: 44, height: 44 });
  });
});

describe('DeskRow', () => {
  it('reads the draft and deadline, and presses', async () => {
    const press = jest.fn();
    await render(
      <DeskRow
        unread
        name="단골 손님"
        due="D-2"
        title="반품 요청"
        draft
        preview="반품 접수해 드릴게요"
        rating={4}
        onPress={press}
      />
    );
    expect(screen.getByText('D-2')).toBeTruthy();
    expect(screen.getByText('AI 초안 ')).toBeTruthy();
    const row = screen.getByLabelText(
      '단골 손님, D-2, 반품 요청, 별 4개, AI 초안 반품 접수해 드릴게요'
    );
    await fireEvent.press(row);
    expect(press).toHaveBeenCalledTimes(1);
  });
});

describe('BundleRow', () => {
  it('shows summary and count', async () => {
    const press = jest.fn();
    await render(
      <BundleRow
        title="AI가 보낸 답변"
        summary="머그 용량 외 9건"
        count={12}
        onPress={press}
      />
    );
    expect(screen.getByText('12')).toBeTruthy();
    await fireEvent.press(
      screen.getByLabelText('AI가 보낸 답변, 머그 용량 외 9건, 12건')
    );
    expect(press).toHaveBeenCalledTimes(1);
  });
});

describe('PinnedRow', () => {
  it('opens the pinned order', async () => {
    const press = jest.fn();
    await render(
      <PinnedRow
        title="우드 트레이 외 1개"
        caption="32,000원"
        onPress={press}
      />
    );
    await fireEvent.press(
      screen.getByLabelText('우드 트레이 외 1개, 32,000원')
    );
    expect(press).toHaveBeenCalledTimes(1);
  });
});

describe('ClaimCard', () => {
  it('shows rows and runs reject and approve', async () => {
    const reject = jest.fn();
    const approve = jest.fn();
    await render(
      <ClaimCard
        title="반품 요청"
        due="D-2"
        rows={[
          { label: '사유', value: '색상이 달라요' },
          { label: '환불 예정', value: '32,000원', emphasis: true },
        ]}
        reject={{ label: '거절', onPress: reject }}
        approve={{ label: '승인', onPress: approve }}
      />
    );
    expect(screen.getByText('32,000원')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('거절'));
    await fireEvent.press(screen.getByLabelText('승인'));
    expect(reject).toHaveBeenCalledTimes(1);
    expect(approve).toHaveBeenCalledTimes(1);
  });
});

describe('SendBar desk', () => {
  it('opens the attach drawer and sends', async () => {
    const attach = jest.fn();
    const send = jest.fn();
    await render(
      <SendBar
        value="사진 잘 받았어요"
        onChangeText={() => {}}
        onSend={send}
        onAttach={attach}
        ai
      />
    );
    await fireEvent.press(screen.getByLabelText('첨부'));
    await fireEvent.press(screen.getByLabelText('보내기'));
    expect(attach).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(1);
  });
});

describe('AttachDrawer', () => {
  it('runs a circle action and picks a product', async () => {
    const photo = jest.fn();
    const pick = jest.fn();
    await render(
      <AttachDrawer
        actions={[
          { key: 'photo', icon: ImagesGlyph, label: '사진', onPress: photo },
        ]}
        products={[
          { key: 'a', name: '세라믹 머그', price: '18,000원', onPress: pick },
        ]}
      />
    );
    await fireEvent.press(screen.getByLabelText('사진'));
    await fireEvent.press(screen.getByLabelText('세라믹 머그 18,000원'));
    expect(photo).toHaveBeenCalledTimes(1);
    expect(pick).toHaveBeenCalledTimes(1);
  });
});

describe('ReviewDraftCard', () => {
  it('edits the draft, skips and submits', async () => {
    const edit = jest.fn();
    const skip = jest.fn();
    const submit = jest.fn();
    const { rerender } = await render(
      <ReviewDraftCard
        product={{ name: '세라믹 머그' }}
        author="이도윤"
        date="오늘"
        rating={4}
        body="컵은 예뻐요"
        draft="감사해요"
        onDraftPress={edit}
        onSkip={skip}
        onSubmit={submit}
      />
    );
    expect(screen.getByLabelText('별 4개')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('답글 초안 감사해요'));
    await fireEvent.press(screen.getByText('건너뛰기'));
    await fireEvent.press(screen.getByText('등록'));
    expect(edit).toHaveBeenCalledTimes(1);
    expect(skip).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledTimes(1);
    await rerender(
      <ReviewDraftCard
        product={{ name: '세라믹 머그' }}
        author="이도윤"
        date="오늘"
        rating={4}
        body="컵은 예뻐요"
        draft="감사해요"
        editing
        editor={<Text>고치는 중</Text>}
        onDraftPress={edit}
        onSkip={skip}
        onSubmit={submit}
      />
    );
    expect(screen.getByText('고치는 중')).toBeTruthy();
    expect(screen.queryByLabelText('답글 초안 감사해요')).toBeNull();
  });
});

describe('StatStrip start', () => {
  it('puts the unit after the value', async () => {
    await render(
      <StatStrip
        layout="start"
        items={[{ label: '이번 주 AI 답변', value: '84', unit: '건' }]}
      />
    );
    expect(screen.getByLabelText('이번 주 AI 답변 84건')).toBeTruthy();
    expect(screen.getByText('건')).toBeTruthy();
  });
});

describe('desk conversation parts', () => {
  it('labels AI messages and shows the time', async () => {
    await render(<DeskMessage mine ai body="안녕하세요" time="09:38" />);
    expect(screen.getByText('AI가 보냄 · 09:38')).toBeTruthy();
    expect(screen.getByText('안녕하세요')).toBeTruthy();
  });

  it('opens from the whole card with no text button', async () => {
    const fix = jest.fn();
    await render(
      <AiReplyCard
        question="용량?"
        answer="350ml예요"
        caption="10:31"
        onPress={fix}
      />
    );
    expect(screen.queryByText('수정')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: '용량?' }));
    expect(fix).toHaveBeenCalled();
  });

  it('pairs a close and a confirm button', async () => {
    const close = jest.fn();
    const save = jest.fn();
    await render(
      <BottomBar
        secondaryAction={{ label: '닫기', onPress: close }}
        primaryAction={{ label: '저장', onPress: save }}
      />
    );
    await fireEvent.press(screen.getByText('저장'));
    await fireEvent.press(screen.getByText('닫기'));
    expect(save).toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
  });

  it('edits a review draft in place', async () => {
    const change = jest.fn();
    await render(
      <ReviewDraftCard
        product={{ name: '머그' }}
        author="이도윤"
        date="오늘"
        rating={4}
        body="좋아요"
        draft="감사해요"
        editing
        value="감사해요"
        onChangeText={change}
        onSkip={() => {}}
        onSubmit={() => {}}
      />
    );
    await fireEvent.changeText(screen.getByLabelText('답글 초안'), '고마워요');
    expect(change).toHaveBeenCalledWith('고마워요');
  });

  it('starts from the intro screen', async () => {
    const start = jest.fn();
    await render(
      <StartTemplate
        title="AI 응대"
        items={[{ key: 'a', icon: null, label: '바로 답변해요' }]}
        primaryLabel="시작하기"
        onPrimary={start}
        secondaryLabel="나중에"
        onSecondary={() => {}}
      />
    );
    await fireEvent.press(screen.getByText('시작하기'));
    expect(start).toHaveBeenCalled();
  });

  it('shows the header caption and subtitle', async () => {
    await render(
      <>
        <PageHeader title="응대" caption="부재중 · 18:00까지" />
        <NavHeader title="단골 손님" subtitle="구매 4회" />
        <FillField label="용량" value="350ml" onChangeText={() => {}} />
      </>
    );
    expect(screen.getByText('부재중 · 18:00까지')).toBeTruthy();
    expect(screen.getByText('구매 4회')).toBeTruthy();
    expect(screen.getByLabelText('용량')).toBeTruthy();
  });
});
