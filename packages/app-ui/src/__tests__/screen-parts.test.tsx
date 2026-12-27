import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text, View } from 'react-native';
import {
  ActionRow,
  Button,
  CircleActions,
  CountTabs,
  createTheme,
  CouponTicket,
  defaultThemes,
  Face,
  FormCard,
  GridBars,
  Group,
  Sheet,
  SheetOptions,
  ListRow,
  ListSection,
  MemberRow,
  OrderPhotoCard,
  PhotoSlots,
  PlusGlyph,
  SiteCard,
  SlotRow,
  StepRing,
  StoreCard,
  TotalBar,
  ThemeProvider,
  WeekStrip,
  WizardSteps,
  compactWon,
} from '../index';

const light = defaultThemes.light;

describe('CountTabs', () => {
  const items = [
    { value: 'new', label: '신규 주문' },
    { value: 'claim', label: '취소 · 반품 · 교환' },
  ] as const;

  it('shows labels only and reports only a new tab', async () => {
    const onValueChange = jest.fn();
    await render(
      <CountTabs items={items} value="new" onValueChange={onValueChange} />
    );
    expect(screen.getByLabelText('신규 주문')).toBeTruthy();
    expect(screen.queryByText(/\d/)).toBeNull();
    await fireEvent.press(screen.getByText('신규 주문'));
    await fireEvent.press(screen.getByText('취소 · 반품 · 교환'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('claim');
  });

  it('reaches the minimum touch height without growing the row', async () => {
    const min = 48;
    await render(
      <ThemeProvider themes={createTheme({ minTouchSize: min })}>
        <CountTabs items={items} value="new" onValueChange={() => {}} />
      </ThemeProvider>
    );
    const tab = screen.getByRole('tab', { name: '신규 주문' });
    const { paddingTop, paddingBottom } = StyleSheet.flatten(tab.props.style);
    const slop = tab.props.hitSlop;
    const height =
      paddingTop + light.typography.body.lineHeight + paddingBottom;
    expect(height + slop.top + slop.bottom).toBeGreaterThanOrEqual(min);
    let scroll = tab.parent;
    while (scroll && !scroll.props.contentContainerStyle)
      scroll = scroll.parent;
    const { marginVertical } = StyleSheet.flatten(scroll?.props.style);
    const { paddingVertical } = StyleSheet.flatten(
      scroll?.props.contentContainerStyle
    );
    expect(paddingVertical).toBe(slop.top);
    expect(marginVertical).toBe(-paddingVertical);
  });
});

describe('CircleActions', () => {
  it('fires the pressed shortcut', async () => {
    const onPress = jest.fn();
    await render(
      <CircleActions
        items={[
          {
            key: 'a',
            icon: PlusGlyph,
            label: '발주 확인',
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

describe('OrderPhotoCard', () => {
  it('runs the in-card action without opening the card', async () => {
    const onAction = jest.fn();
    await render(
      <OrderPhotoCard
        title="한정 수제 화병"
        amount="68,000원"
        actionLabel="발주 확인"
        onAction={onAction}
      />
    );
    expect(screen.getByText('한정 수제 화병')).toBeTruthy();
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

  it('fills four fifths of a 4 wide ring', async () => {
    await render(<StepRing done={4} total={5} />);
    const turns: string[] = [];
    const widths: number[] = [];
    const walk = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) return node.forEach(walk);
      const host = node as { props: { style?: unknown }; children?: unknown };
      const style = StyleSheet.flatten(host.props.style as object) as {
        borderWidth?: number;
        transform?: { rotate?: string }[];
      } | null;
      if (typeof style?.borderWidth === 'number')
        widths.push(style.borderWidth);
      style?.transform?.forEach(
        (item) => item.rotate && turns.push(item.rotate)
      );
      walk(host.children);
    };
    walk(screen.toJSON());
    expect(turns).toEqual(['45deg', '153deg']);
    expect(new Set(widths)).toEqual(new Set([4]));
    const label = StyleSheet.flatten(screen.getByText('4/5').props.style);
    expect(label.fontSize).toBe(
      defaultThemes.light.typography.caption.fontSize
    );
    expect(label.lineHeight).toBe(16);
    expect(label.fontWeight).toBe('400');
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

  it('keeps one camera tile with the count when empty', async () => {
    const onAdd = jest.fn();
    await render(<PhotoSlots photos={[]} onAdd={onAdd} />);
    expect(screen.getByText('0 / 10')).toBeTruthy();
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
        <MemberRow name="김매니저" />
        <SlotRow time="14:00" booked={2} capacity={10} />
      </>
    );
    const view = await render(rows);
    for (const name of ['김매니저', '14:00']) {
      expect(rowOf(screen.getByText(name) as never)?.paddingHorizontal).toBe(
        light.layout.screenX
      );
    }
    await view.rerender(<FormCard>{rows}</FormCard>);
    for (const name of ['김매니저', '14:00']) {
      expect(rowOf(screen.getByText(name) as never)?.paddingHorizontal).toBe(0);
    }
  });
});

describe('sheet opened from a row inside FormCard', () => {
  it('keeps the screen side padding on its option rows', async () => {
    await render(
      <FormCard>
        <ListRow title="택배사" value="선택" />
        <Sheet open onOpenChange={() => {}} title="택배사 선택">
          <SheetOptions
            items={[{ value: 'cj', label: 'CJ대한통운' }]}
            value={null}
            onValueChange={() => {}}
          />
        </Sheet>
      </FormCard>
    );
    expect(rowOf(screen.getByText('택배사') as never)?.paddingHorizontal).toBe(
      0
    );
    expect(
      rowOf(screen.getByText('CJ대한통운') as never)?.paddingHorizontal
    ).toBe(light.layout.screenX);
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
        <MemberRow name="브랜드" />
        <MemberRow name="배송" />
        <Sheet open={false} onOpenChange={() => {}} title="시트">
          <MemberRow name="안" />
        </Sheet>
      </FormCard>
    );
    expect(pad()).toMatchObject({ paddingTop: 4, paddingBottom: 4 });
  });

  it('keeps 12 above a title and the full inset around other content', async () => {
    const view = await render(
      <FormCard title="구성원">
        <MemberRow name="김매니저" />
      </FormCard>
    );
    expect(pad()).toMatchObject({ paddingTop: 12, paddingBottom: 4 });
    await view.rerender(
      <FormCard>
        <Text>안내</Text>
        <MemberRow name="배송" />
      </FormCard>
    );
    expect(pad()).toMatchObject({ paddingTop: 16, paddingBottom: 4 });
    await view.rerender(
      <FormCard>
        <Group>
          <MemberRow name="배송" />
          <Text>안내</Text>
        </Group>
      </FormCard>
    );
    expect(pad()).toMatchObject({ paddingTop: 16, paddingBottom: 16 });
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
    expect(
      screen.getByLabelText('14:00 판매').props.accessibilityState
    ).toMatchObject({ disabled: true });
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

describe('ListSection stack', () => {
  it('spaces card groups by the group gap', async () => {
    const gap = light.layout.groupGap;
    await render(
      <ListSection stack>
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

  it('insets by default and drops it with inset={false}', async () => {
    await render(
      <>
        <ListSection>
          <View testID="in" />
        </ListSection>
        <ListSection inset={false}>
          <View testID="out" />
        </ListSection>
      </>
    );
    const holder = (id: string) =>
      StyleSheet.flatten(
        (screen.getByTestId(id) as never as Host).parent!.props.style as never
      ) ?? {};
    expect(holder('in')).toMatchObject({
      paddingHorizontal: light.layout.screenX,
    });
    expect(holder('out')).not.toHaveProperty('paddingHorizontal');
  });
});

describe('Sheet back', () => {
  it('shows a back button in the head and calls it', async () => {
    const onBack = jest.fn();
    await render(
      <Sheet open onOpenChange={() => {}} title="기본 사진" onBack={onBack}>
        <Text>안</Text>
      </Sheet>
    );
    await fireEvent.press(screen.getByLabelText('뒤로'));
    expect(onBack).toHaveBeenCalled();
    expect(screen.getByText('기본 사진')).toBeTruthy();
  });
});
