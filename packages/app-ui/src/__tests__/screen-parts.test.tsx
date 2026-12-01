import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text, View } from 'react-native';
import {
  ActionRow,
  AmountPicker,
  Button,
  CircleActions,
  CountTabs,
  CouponTicket,
  defaultThemes,
  Face,
  FormCard,
  GridBars,
  Group,
  Sheet,
  ListSection,
  MemberRow,
  OrderCard,
  OrderPhotoCard,
  PhotoSlots,
  PlusGlyph,
  PreviewRow,
  SiteCard,
  SlotRow,
  SplitBar,
  StepRing,
  StoreCard,
  TotalBar,
  WeekStrip,
  WizardSteps,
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
  it('draws a person instead of the name initial', async () => {
    await render(<Face name="김매니저" />);
    expect(
      screen.queryByText('김', { includeHiddenElements: true })
    ).toBeNull();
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
    expect(screen.getByText('1장 사용 · 2장 발급')).toBeTruthy();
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
        <MemberRow name="직원 링크" onDismiss={onDismiss} />
      </>
    );
    await fireEvent.press(screen.getByLabelText('김매니저 역할, 매니저'));
    await fireEvent.press(screen.getByLabelText('직원 링크 초대 취소'));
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

type Host = { parent: Host | null; props: { style?: unknown } };

function rowOf(node: Host) {
  let at: Host | null = node;
  while (
    at &&
    StyleSheet.flatten(at.props.style as never)?.flexDirection !== 'row'
  ) {
    at = at.parent;
  }
  return StyleSheet.flatten(at?.props.style as never);
}

describe('rows inside FormCard', () => {
  it('drop their own side padding so the card inset applies once', async () => {
    const rows = (
      <>
        <PreviewRow title="배송" />
        <MemberRow name="김매니저" />
        <SlotRow time="14:00" booked={2} capacity={10} />
      </>
    );
    const view = await render(rows);
    for (const name of ['배송', '김매니저', '14:00']) {
      expect(rowOf(screen.getByText(name) as never)?.paddingHorizontal).toBe(
        18
      );
    }
    await view.rerender(<FormCard>{rows}</FormCard>);
    for (const name of ['배송', '김매니저', '14:00']) {
      expect(rowOf(screen.getByText(name) as never)?.paddingHorizontal).toBe(0);
    }
  });
});

describe('FormCard vertical inset', () => {
  const pad = () => {
    const root = screen.toJSON() as unknown as { props: { style: unknown } };
    return StyleSheet.flatten(root.props.style as never) as {
      paddingTop?: number;
      paddingBottom?: number;
    };
  };

  it('tightens to the rows when the card holds only rows', async () => {
    await render(
      <FormCard>
        <PreviewRow title="브랜드" />
        <PreviewRow title="배송" />
        <Sheet open={false} onOpenChange={() => {}} title="시트">
          <PreviewRow title="안" />
        </Sheet>
      </FormCard>
    );
    expect(pad()).toMatchObject({ paddingTop: 4, paddingBottom: 4 });
  });

  it('keeps 14 above a title and the full inset around other content', async () => {
    const view = await render(
      <FormCard title="구성원">
        <MemberRow name="김매니저" />
      </FormCard>
    );
    expect(pad()).toMatchObject({ paddingTop: 14, paddingBottom: 6 });
    await view.rerender(
      <FormCard>
        <Text>안내</Text>
        <PreviewRow title="배송" />
      </FormCard>
    );
    expect(pad()).toMatchObject({ paddingTop: 18, paddingBottom: 4 });
    await view.rerender(
      <FormCard>
        <Group>
          <PreviewRow title="배송" />
          <Text>안내</Text>
        </Group>
      </FormCard>
    );
    expect(pad()).toMatchObject({ paddingTop: 18, paddingBottom: 18 });
  });
});

describe('ActionRow fill', () => {
  it('gives each action the same share of the row', async () => {
    const onPress = jest.fn();
    await render(
      <ActionRow fill>
        <Button variant="secondary" onPress={onPress}>
          동의 안 함
        </Button>
        <Button onPress={onPress}>동의</Button>
      </ActionRow>
    );
    for (const label of ['동의 안 함', '동의']) {
      const cell = screen.getByRole('button', { name: label })
        .parent as never as Host;
      let at: Host | null = cell;
      while (at && StyleSheet.flatten(at.props.style as never)?.flex !== 1) {
        at = at.parent;
      }
      expect(at).not.toBeNull();
    }
    await fireEvent.press(screen.getByText('동의'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('SlotRow switchDisabled', () => {
  it('locks the sale switch', async () => {
    await render(
      <SlotRow
        time="14:00"
        booked={2}
        capacity={10}
        onOpenChange={() => {}}
        switchDisabled
      />
    );
    expect(screen.getByLabelText('14:00 판매').props.disabled).toBe(true);
  });
});

describe('PhotoSlots status', () => {
  it('marks uploading cells busy and retries a failed one', async () => {
    const onRetry = jest.fn();
    const onPressPhoto = jest.fn();
    await render(
      <PhotoSlots
        photos={['a', 'b', 'c']}
        status={[null, 'uploading', 'failed']}
        onPressPhoto={onPressPhoto}
        onRetry={onRetry}
      />
    );
    await fireEvent.press(screen.getByLabelText('사진 2, 업로드 중'));
    await fireEvent.press(
      screen.getByLabelText('사진 3, 업로드 실패, 다시 시도')
    );
    expect(onPressPhoto).not.toHaveBeenCalled();
    expect(onRetry).toHaveBeenCalledWith(2);
    expect(screen.getByText('실패')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('대표 사진'));
    expect(onPressPhoto).toHaveBeenCalledWith(0);
  });
});

describe('WizardSteps onStepPress', () => {
  it('moves to a pressed step but not the current one', async () => {
    const onStepPress = jest.fn();
    await render(
      <WizardSteps
        steps={['사진', '정보', '상세페이지', '판매']}
        current={1}
        labeled
        onStepPress={onStepPress}
      />
    );
    await fireEvent.press(screen.getByLabelText('4단계 중 1단계, 사진'));
    await fireEvent.press(screen.getByLabelText('4단계 중 2단계, 정보'));
    expect(onStepPress).toHaveBeenCalledTimes(1);
    expect(onStepPress).toHaveBeenCalledWith(0);
  });
});

describe('SiteCard status', () => {
  it('shows the status beside the name', async () => {
    await render(
      <SiteCard title="주문 데모 리빙" status={<Text>영업 중</Text>} />
    );
    expect(screen.getByText('영업 중')).toBeTruthy();
  });
});

describe('TotalBar', () => {
  it('reads the total and runs the action', async () => {
    const onAction = jest.fn();
    const view = await render(
      <TotalBar
        label="총 견적 금액"
        value="1,250,000원"
        actionLabel="견적 보내기"
        onAction={onAction}
      />
    );
    expect(screen.getByLabelText('총 견적 금액 1,250,000원')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '견적 보내기' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    await view.rerender(
      <TotalBar
        label="총 견적 금액"
        value="1,250,000원"
        actionLabel="견적 보내기"
        onAction={onAction}
        loading
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: '견적 보내기' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe('OrderCard selection', () => {
  it('starts picking on long press and reports the check', async () => {
    const onLongPress = jest.fn();
    const onPress = jest.fn();
    const view = await render(
      <OrderCard
        title="우드 트레이"
        onPress={onPress}
        onLongPress={onLongPress}
      />
    );
    await fireEvent(
      screen.getByRole('button', { name: '우드 트레이' }),
      'longPress'
    );
    expect(onLongPress).toHaveBeenCalledTimes(1);
    await view.rerender(
      <OrderCard
        title="우드 트레이"
        selected
        onPress={onPress}
        onLongPress={onLongPress}
      />
    );
    expect(screen.getByRole('checkbox', { checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('ListSection stack', () => {
  it('spaces card groups by the group gap', async () => {
    const gap = light.layout.groupGap;
    await render(
      <ListSection inset stack>
        <View testID="a" />
        <View testID="b" />
      </ListSection>
    );
    const holder = StyleSheet.flatten(
      (screen.getByTestId('a') as never as Host).parent!.props.style as never
    );
    expect(holder).toMatchObject({
      gap,
      paddingHorizontal: light.layout.screenX,
    });
    const section = StyleSheet.flatten(
      (screen.getByTestId('a') as never as Host).parent!.parent!.props
        .style as never
    );
    expect(section).toMatchObject({ paddingBottom: gap });
  });
});
