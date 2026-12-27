import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  BottomBar,
  AiMark,
  AiReplyCard,
  AttachDrawer,
  DeskMessage,
  FillField,
  NavHeader,
  PageHeader,
  BundleRow,
  ClaimCard,
  DeskRow,
  ImagesGlyph,
  PinnedRow,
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
    const { primary, secondaryForeground } = defaultThemes.light.colors;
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
    expect(screen.getByText('4')).toHaveStyle({ color: secondaryForeground });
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
    expect(screen.getByText('AI 초안 반품 접수해 드릴게요')).toBeTruthy();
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
        inputLabel="메시지 입력"
        onAttach={attach}
        ai
      />
    );
    await fireEvent.press(screen.getByLabelText('첨부'));
    await fireEvent.press(screen.getByLabelText('보내기'));
    expect(attach).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('메시지 입력')).toBeTruthy();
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
    expect(screen.getByLabelText('AI가 보냄')).toBeTruthy();
    expect(screen.getByText('09:38')).toBeTruthy();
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

  it('shows the header title', async () => {
    await render(
      <>
        <PageHeader title="응대" />
        <NavHeader title="단골 손님" />
        <FillField label="용량" value="350ml" onChangeText={() => {}} />
      </>
    );
    expect(screen.getByText('단골 손님')).toBeTruthy();
    expect(screen.getByLabelText('용량')).toBeTruthy();
  });
});
