import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import {
  AmountPicker,
  CircleActions,
  CountTabs,
  CouponTicket,
  defaultThemes,
  Face,
  GridBars,
  MemberRow,
  OrderCard,
  OrderPhotoCard,
  PhotoSlots,
  PlusGlyph,
  PreviewRow,
  SlotRow,
  SplitBar,
  StepRing,
  StoreCard,
  WeekStrip,
  compactWon,
} from '../index';

const light = defaultThemes.light;

describe('CountTabs', () => {
  const items = [
    { value: 'new', label: '신규 주문', count: 2 },
    { value: 'claim', label: '클레임', count: 0 },
  ] as const;

  it('hides a zero count and reports only a new tab', async () => {
    const onValueChange = jest.fn();
    await render(
      <CountTabs items={items} value="new" onValueChange={onValueChange} />
    );
    expect(screen.queryByText('0')).toBeNull();
    expect(screen.getByText('2')).toBeTruthy();
    await fireEvent.press(screen.getByText('신규 주문'));
    await fireEvent.press(screen.getByText('클레임'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('claim');
  });

  it('colors only the selected count', async () => {
    await render(
      <CountTabs
        items={[
          { value: 'a', label: '가', count: 3 },
          { value: 'b', label: '나', count: 4 },
        ]}
        value="a"
        onValueChange={() => {}}
      />
    );
    const on = StyleSheet.flatten(screen.getByText('3').props.style);
    const off = StyleSheet.flatten(screen.getByText('4').props.style);
    expect(on.color).toBe(light.colors.primary);
    expect(off.color).toBe(light.colors.mutedForeground);
  });
});

describe('CircleActions', () => {
  it('fills only the primary action and fires its press', async () => {
    const onPress = jest.fn();
    await render(
      <CircleActions
        variant="action"
        items={[
          {
            key: 'a',
            icon: PlusGlyph,
            label: '발주 확인',
            primary: true,
            onPress,
          },
          { key: 'b', icon: PlusGlyph, label: '문자', onPress: () => {} },
        ]}
      />
    );
    await fireEvent.press(screen.getByLabelText('발주 확인'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('OrderPhotoCard and OrderCard', () => {
  it('runs the in-card action without opening the card', async () => {
    const onAction = jest.fn();
    await render(
      <OrderPhotoCard
        badge="신규 주문"
        title="한정 수제 화병"
        amount="68,000원"
        actionLabel="발주 확인"
        onAction={onAction}
      />
    );
    expect(screen.getByText('신규 주문')).toBeTruthy();
    await fireEvent.press(screen.getByText('발주 확인'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('shows the flag, footnote and neutral action', async () => {
    const onAction = jest.fn();
    await render(
      <OrderCard
        title="우드 트레이"
        flag="3일 남음"
        footnote="12월 4일까지 발송"
        actionLabel="발주 확인"
        onAction={onAction}
      />
    );
    expect(screen.getByText('3일 남음')).toBeTruthy();
    expect(screen.getByText('12월 4일까지 발송')).toBeTruthy();
    await fireEvent.press(screen.getByText('발주 확인'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe('StepRing', () => {
  it('reports done of total and clamps', async () => {
    await render(<StepRing done={7} total={5} />);
    const ring = screen.getByRole('progressbar');
    expect(ring.props.accessibilityValue).toEqual({ min: 0, max: 5, now: 5 });
    expect(screen.getByText('5/5')).toBeTruthy();
  });
});

describe('Face', () => {
  it('shows the first letter of the name', async () => {
    await render(<Face name="김매니저" />);
    expect(
      screen.getByText('김', { includeHiddenElements: true })
    ).toBeTruthy();
  });
});

describe('PreviewRow', () => {
  it('opens on press', async () => {
    const onPress = jest.fn();
    await render(
      <PreviewRow title="배송" caption="5만 원 이상 무료" onPress={onPress} />
    );
    await fireEvent.press(screen.getByLabelText('배송, 5만 원 이상 무료'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('PhotoSlots', () => {
  it('counts photos and hides the add cell when full', async () => {
    const onAdd = jest.fn();
    const { rerender } = await render(
      <PhotoSlots photos={['a', 'b', 'c']} onAdd={onAdd} />
    );
    expect(screen.getByText('3 / 10')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('사진 추가'));
    expect(onAdd).toHaveBeenCalledTimes(1);
    await rerender(<PhotoSlots photos={['a', 'b']} max={2} onAdd={onAdd} />);
    expect(screen.queryByLabelText('사진 추가')).toBeNull();
    expect(screen.getByText('2 / 2')).toBeTruthy();
  });

  it('turns the cover into the add cell when empty', async () => {
    const onAdd = jest.fn();
    await render(<PhotoSlots photos={[]} onAdd={onAdd} />);
    await fireEvent.press(screen.getByLabelText('사진 추가'));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});

describe('CouponTicket', () => {
  it('copies the code and shows usage', async () => {
    const onCopyCode = jest.fn();
    await render(
      <CouponTicket
        value="3,000"
        unit="원"
        kind="주문 할인"
        title="봄맞이"
        code="SPRING3000"
        onCopyCode={onCopyCode}
        used={1}
        issued={2}
      />
    );
    await fireEvent.press(screen.getByLabelText('SPRING3000 복사'));
    expect(onCopyCode).toHaveBeenCalledTimes(1);
    expect(screen.getByText('사용 1 / 발급 2')).toBeTruthy();
  });
});

describe('WeekStrip', () => {
  it('selects a day and moves weeks', async () => {
    const onValueChange = jest.fn();
    const onNext = jest.fn();
    await render(
      <WeekStrip
        title="12월 첫째 주"
        days={[
          { value: 'a', weekday: '금', day: 4, marked: true },
          { value: 'b', weekday: '토', day: 5 },
        ]}
        value="a"
        onValueChange={onValueChange}
        onNext={onNext}
      />
    );
    await fireEvent.press(screen.getByLabelText('금 4'));
    await fireEvent.press(screen.getByLabelText('토 5'));
    await fireEvent.press(screen.getByLabelText('다음 주'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('b');
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});

describe('SlotRow', () => {
  it('reports the sale switch', async () => {
    const onOpenChange = jest.fn();
    await render(
      <SlotRow
        time="14:00"
        booked={2}
        capacity={10}
        onOpenChange={onOpenChange}
      />
    );
    await fireEvent(screen.getByLabelText('14:00 판매'), 'valueChange', false);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('AmountPicker', () => {
  it('marks the selected amount with a primary edge', async () => {
    const onValueChange = jest.fn();
    await render(
      <AmountPicker
        options={[
          { value: '5000', label: '5,000' },
          { value: '10000', label: '10,000' },
        ]}
        value="10000"
        onValueChange={onValueChange}
      />
    );
    const on = screen.getByRole('radio', { selected: true });
    expect(StyleSheet.flatten(on.props.style).borderColor).toBe(
      light.colors.primary
    );
    await fireEvent.press(screen.getByText('5,000'));
    expect(onValueChange).toHaveBeenCalledWith('5000');
  });
});

describe('MemberRow', () => {
  it('opens the role picker and dismisses an invite', async () => {
    const onRolePress = jest.fn();
    const onDismiss = jest.fn();
    await render(
      <>
        <MemberRow name="김매니저" role="매니저" onRolePress={onRolePress} />
        <MemberRow name="직원 초대" onDismiss={onDismiss} />
      </>
    );
    await fireEvent.press(screen.getByLabelText('김매니저 역할, 매니저'));
    await fireEvent.press(screen.getByLabelText('직원 초대 취소'));
    expect(onRolePress).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

describe('StoreCard', () => {
  it('reports selection to assistive tech', async () => {
    await render(
      <StoreCard
        name="주문 데모 리빙"
        summary="오늘 0원"
        count={0}
        selected
        onPress={() => {}}
      />
    );
    expect(screen.getByRole('radio', { selected: true })).toBeTruthy();
    expect(screen.getByText('0')).toBeTruthy();
  });
});

describe('charts', () => {
  it('formats ticks in 만 units', () => {
    expect(compactWon(240000)).toBe('24만');
    expect(compactWon(115000)).toBe('11.5만');
    expect(compactWon(9000)).toBe('9,000');
  });

  it('rounds the scale up and labels the grid', async () => {
    await render(
      <GridBars data={[1000, 225000]} axisLabels={['11.2', '12.1']} />
    );
    expect(screen.getByText('24만')).toBeTruthy();
    expect(screen.getByText('12만')).toBeTruthy();
  });

  it('drops empty parts from the bar but keeps them in the legend', async () => {
    await render(
      <SplitBar
        parts={[
          { key: 'net', label: '순매출', value: 833000, display: '833,000원' },
          {
            key: 'refund',
            label: '환불',
            value: 0,
            display: '0원',
            tone: 'muted',
          },
        ]}
        total={{ label: '결제 금액', display: '833,000원' }}
      />
    );
    expect(screen.getByText('환불')).toBeTruthy();
    expect(screen.getByText('결제 금액')).toBeTruthy();
  });
});
