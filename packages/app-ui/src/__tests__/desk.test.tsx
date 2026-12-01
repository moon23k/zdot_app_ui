import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  AiMark,
  AttachDrawer,
  BundleRow,
  ClaimCard,
  DeskRow,
  ImagesGlyph,
  PinnedRow,
  ReviewDraftCard,
  SegmentedControl,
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
        reject={{ label: '거부', onPress: reject }}
        approve={{ label: '승인', onPress: approve }}
      />
    );
    expect(screen.getByText('32,000원')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('거부'));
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
    await fireEvent.press(screen.getByLabelText('전송'));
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
    await fireEvent.press(screen.getByText('안 달기'));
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
