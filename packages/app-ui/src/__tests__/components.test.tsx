import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Keyboard, StyleSheet, View } from 'react-native';
import {
  Button,
  defaultThemes,
  FINISH_HOLD,
  useFinish,
  Calendar,
  Checkbox,
  Dialog,
  EmptyState,
  FormTemplate,
  FloatingTabBar,
  Switch,
  ToastProvider,
  useToast,
  Field,
  ListRow,
  ScanGlyph,
  Slider,
} from '../index';

describe('Button', () => {
  it('does not fire onPress while loading or disabled', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <Button onPress={onPress} loading>
          로딩
        </Button>
        <Button onPress={onPress} disabled>
          비활성
        </Button>
      </>
    );
    await fireEvent.press(screen.getByText('로딩'));
    await fireEvent.press(screen.getByText('비활성'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('greys out a disabled primary button without dimming it', async () => {
    const { disabledSurface, disabledForeground } = defaultThemes.light.colors;
    await render(
      <Button onPress={jest.fn()} disabled>
        다음
      </Button>
    );
    const face = StyleSheet.flatten(screen.getByRole('button').props.style);
    expect(face.backgroundColor).toBe(disabledSurface);
    expect(face.opacity).toBeUndefined();
    expect(screen.getByText('다음')).toHaveStyle({ color: disabledForeground });
  });

  it('fills a small primary button', async () => {
    const { primary, primaryForeground } = defaultThemes.light.colors;
    await render(
      <Button size="sm" onPress={jest.fn()}>
        완료
      </Button>
    );
    const face = StyleSheet.flatten(screen.getByRole('button').props.style);
    expect(face.backgroundColor).toBe(primary);
    expect(screen.getByText('완료')).toHaveStyle({ color: primaryForeground });
  });

  it('keeps its rounded corners in every size', async () => {
    const { radius } = defaultThemes.light;
    await render(
      <>
        <Button onPress={jest.fn()}>기본</Button>
        <Button size="lg" onPress={jest.fn()}>
          크게
        </Button>
      </>
    );
    const [plain, large] = screen
      .getAllByRole('button')
      .map((b) => StyleSheet.flatten(b.props.style));
    expect(plain!.borderRadius).toBe(radius.full);
    expect(large!.borderRadius).toBe(radius.full);
  });

  it('keeps the disabled state for assistive tech while it can be nudged', async () => {
    await render(
      <Button onPress={jest.fn()} disabled>
        다음
      </Button>
    );
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('moves on only after the finish hold', async () => {
    jest.useFakeTimers();
    const next = jest.fn();
    function Finish() {
      const { done, finish } = useFinish();
      return (
        <Button done={done} onPress={() => finish(next)}>
          발송 처리
        </Button>
      );
    }
    await render(<Finish />);
    await fireEvent.press(screen.getByText('발송 처리'));
    await act(() => jest.advanceTimersByTime(FINISH_HOLD - 1));
    expect(next).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTime(1));
    expect(next).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});

describe('Checkbox', () => {
  it('reports the toggled value', async () => {
    const onValueChange = jest.fn();
    await render(
      <Checkbox value={false} onValueChange={onValueChange} label="약관 동의" />
    );
    await fireEvent.press(screen.getByRole('checkbox'));
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it('raises the empty box off the screen face', async () => {
    await render(
      <Checkbox value={false} onValueChange={() => {}} label="약관 동의" />
    );
    const [box] = screen.getByTestId('lead-slot').children;
    expect(box).toHaveStyle({
      backgroundColor: defaultThemes.light.colors.surface,
      boxShadow: defaultThemes.light.shadow.softUpSm,
    });
  });

  it('lets a long label shrink inside the row', async () => {
    await render(
      <Checkbox value={false} onValueChange={() => {}} label="긴 약관 동의" />
    );
    expect(screen.getByText('긴 약관 동의')).toHaveStyle({ flexShrink: 1 });
  });
});

describe('Switch', () => {
  it('reports the new value', async () => {
    const onValueChange = jest.fn();
    await render(
      <Switch
        value={false}
        onValueChange={onValueChange}
        accessibilityLabel="알림"
      />
    );
    await fireEvent.press(screen.getByLabelText('알림'));
    expect(onValueChange).toHaveBeenCalledWith(true);
  });
});

describe('Dialog', () => {
  it('calls onConfirm and closes on cancel', async () => {
    const onConfirm = jest.fn();
    const onOpenChange = jest.fn();
    await render(
      <Dialog
        open
        onOpenChange={onOpenChange}
        title="삭제할까요?"
        onConfirm={onConfirm}
        confirmLabel="삭제"
      />
    );
    await fireEvent.press(screen.getByText('삭제'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText('닫기'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('shows up to three images above the title', async () => {
    await render(
      <Dialog
        open
        onOpenChange={jest.fn()}
        title="로고 무료 생성권이 생겼어요"
        onConfirm={jest.fn()}
        confirmLabel="로고 만들기"
        images={[
          'https://a.test/1.png',
          'https://a.test/2.png',
          'https://a.test/3.png',
          'https://a.test/4.png',
        ]}
      />
    );
    const tree = JSON.stringify(screen.toJSON());
    expect(tree).toContain('https://a.test/3.png');
    expect(tree).not.toContain('https://a.test/4.png');
  });

  it('lists label and value rows under the title', async () => {
    await render(
      <Dialog
        open
        onOpenChange={jest.fn()}
        title="구독할까요?"
        onConfirm={jest.fn()}
        confirmLabel="구독하기"
        rows={[
          { label: '결제 카드', value: '신한카드 1234' },
          { label: '결제일', value: '매월 2일' },
        ]}
      />
    );
    expect(screen.getByText('결제 카드')).toBeTruthy();
    expect(screen.getByText('매월 2일')).toBeTruthy();
  });
});

describe('FloatingTabBar', () => {
  const items = [
    { key: 'home', label: '홈', icon: 'home' },
    { key: 'orders', label: '주문', icon: 'orders', badge: '신규 주문 1건' },
  ] as const;

  it('reports the pressed tab only when it changes', async () => {
    const onValueChange = jest.fn();
    await render(
      <FloatingTabBar
        items={items}
        value="home"
        onValueChange={onValueChange}
      />
    );
    await fireEvent.press(screen.getByLabelText('홈'));
    await fireEvent.press(screen.getByLabelText('주문, 신규 주문 1건'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('orders');
  });

  it('reports a press on the tab already open', async () => {
    const onValueChange = jest.fn();
    const onReselect = jest.fn();
    await render(
      <FloatingTabBar
        items={[
          { key: 'home', label: '홈', icon: 'home' },
          { key: 'orders', label: '주문', icon: 'orders' },
        ]}
        value="home"
        onValueChange={onValueChange}
        onReselect={onReselect}
      />
    );
    await fireEvent.press(screen.getByText('홈'));
    expect(onReselect).toHaveBeenCalledWith('home');
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('주문'));
    expect(onReselect).toHaveBeenCalledTimes(1);
  });

  it('marks the selected tab and shows a dot only for badged tabs', async () => {
    await render(
      <FloatingTabBar items={items} value="home" onValueChange={() => {}} />
    );
    expect(screen.getByLabelText('홈').props.accessibilityState).toMatchObject({
      selected: true,
    });
    expect(screen.getAllByTestId('tab-badge')).toHaveLength(1);
  });
});

describe('Toast', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function Trigger() {
    const toast = useToast();
    return (
      <Button onPress={() => toast.show({ message: '저장했어요' })}>
        저장
      </Button>
    );
  }

  it('shows a message and hides it after the duration', async () => {
    await render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>
    );
    await fireEvent.press(screen.getByText('저장'));
    expect(screen.getByText('저장했어요')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(2500);
    });
    await act(async () => {
      jest.advanceTimersByTime(defaultThemes.light.motion.duration.short);
    });
    expect(screen.queryByText('저장했어요')).toBeNull();
  });

  it('rises above the keyboard while it is open', async () => {
    const handlers: Record<string, (e?: unknown) => void> = {};
    const spy = jest
      .spyOn(Keyboard, 'addListener')
      .mockImplementation((name, handler) => {
        handlers[name] = handler as (e?: unknown) => void;
        return { remove: () => {} } as ReturnType<typeof Keyboard.addListener>;
      });
    const layer = () => {
      let node = screen.getByText('저장했어요').parent;
      while (node && StyleSheet.flatten(node.props.style)?.bottom === undefined)
        node = node.parent;
      return StyleSheet.flatten(node?.props.style) as { bottom: number };
    };
    await render(
      <ToastProvider bottomInset={40}>
        <Trigger />
      </ToastProvider>
    );
    await fireEvent.press(screen.getByText('저장'));
    const base = layer().bottom;
    await act(async () => {
      (handlers.keyboardWillShow ?? handlers.keyboardDidShow)?.({
        endCoordinates: { height: 300 },
      });
    });
    expect(layer().bottom).toBe(300 + defaultThemes.light.space[4]);
    await act(async () => {
      (handlers.keyboardWillHide ?? handlers.keyboardDidHide)?.();
    });
    expect(layer().bottom).toBe(base);
    spy.mockRestore();
  });
});

describe('EmptyState', () => {
  it('announces errors and shows one action', async () => {
    const onPress = jest.fn();
    await render(
      <EmptyState
        variant="error"
        title="리뷰를 불러오지 못했어요"
        action={{ label: '다시 불러오기', onPress }}
      />
    );
    expect(screen.toJSON()).toMatchObject({
      props: { accessibilityRole: 'alert' },
    });
    await fireEvent.press(screen.getByText('다시 불러오기'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('fills only the room above the fixed button when it is the last content', async () => {
    type Measured = (x: number, y: number, w: number, h: number) => void;
    type Host = {
      type: unknown;
      props: Record<string, unknown>;
      children: readonly (Host | string)[];
    };
    const find = (n: Host, hit: (h: Host) => boolean): Host | undefined => {
      if (hit(n)) return n;
      for (const c of n.children) {
        const got = typeof c === 'string' ? undefined : find(c, hit);
        if (got) return got;
      }
      return undefined;
    };
    const measure = async (contentEnd: number) => {
      const spy = jest
        .spyOn(View.prototype, 'measureInWindow')
        .mockImplementation(function (
          this: { props: Record<string, unknown> },
          ...args: unknown[]
        ) {
          const done = args[0] as Measured;
          if (this.props.keyboardShouldPersistTaps) done(0, 100, 360, 600);
          else if (this.props.accessibilityRole === 'alert')
            done(0, 200, 360, 120);
          else if (!this.props.style && !this.props.children)
            done(0, contentEnd, 360, 0);
        });
      await render(
        <FormTemplate saveAction={{ label: '저장', onPress: () => {} }}>
          <EmptyState variant="error" title="요금제를 불러오지 못했어요" />
        </FormTemplate>
      );
      const root = screen.root as unknown as Host;
      const layout = {
        nativeEvent: { layout: { x: 0, y: 0, width: 360, height: 1 } },
      };
      const scroll = find(root, (h) => h.type === 'RCTScrollView');
      const end = find(
        root,
        (h) =>
          h.type === 'View' &&
          typeof h.props.onLayout === 'function' &&
          !h.props.style &&
          h.children.length === 0
      );
      const box = find(
        root,
        (h) => h.props.accessibilityRole === 'alert'
      ) as Host;
      for (const h of [scroll, end, box])
        await fireEvent(h as never, 'layout', layout);
      spy.mockRestore();
      return (
        StyleSheet.flatten(box.props.style as never) as
          { minHeight?: number } | undefined
      )?.minHeight;
    };
    expect(await measure(320)).toBe(500);
    expect(200 + 500).toBeLessThanOrEqual(100 + 600);
    expect(await measure(420)).toBeUndefined();
  });

  it('draws empty and failed screens in one grammar, warning glyph only on failure', async () => {
    for (const variant of ['default', 'error', 'inline'] as const) {
      await render(<EmptyState variant={variant} title="주문이 없어요" />);
      const root = screen.toJSON() as unknown as {
        props: { style: unknown };
        children: unknown[];
      };
      expect(root.children).toHaveLength(variant === 'error' ? 2 : 1);
      if (variant !== 'inline') {
        expect(
          StyleSheet.flatten(root.props.style as never).backgroundColor
        ).toBeUndefined();
      }
    }
  });

  it('draws the screen action as the filled primary button', async () => {
    const { colors } = defaultThemes.light;
    await render(
      <EmptyState
        title="자주 묻는 질문이 없어요"
        action={{ label: '질문 추가', onPress: () => {} }}
      />
    );
    const button = screen.getByRole('button', { name: '질문 추가' });
    expect(StyleSheet.flatten(button.props.style).backgroundColor).toBe(
      colors.primary
    );
    expect(screen.getByText('질문 추가')).toHaveStyle({
      color: colors.primaryForeground,
    });
  });

  it('renders the section variant action as a link', async () => {
    await render(
      <EmptyState
        variant="section"
        title="아직 없어요"
        action={{ label: '링크 공유', onPress: () => {} }}
      />
    );
    expect(screen.getByRole('link')).toBeTruthy();
  });

  it('centers a section title that has no icon or action', async () => {
    await render(<EmptyState variant="section" title="회차 없음" />);
    expect(screen.getByText('회차 없음')).toHaveStyle({ textAlign: 'center' });
  });
});

describe('Field unit', () => {
  it('right-aligns the value and shows the unit after it', async () => {
    const { colors } = defaultThemes.light;
    await render(
      <Field accessibilityLabel="최소 주문 금액" unit="원" value="30,000" />
    );
    expect(
      StyleSheet.flatten(screen.getByLabelText('최소 주문 금액').props.style)
        .textAlign
    ).toBe('right');
    expect(screen.getByText('원')).toHaveStyle({
      color: colors.mutedForeground,
    });
  });
});

describe('Calendar', () => {
  const days = ['2026-11-06', '2026-11-07', '2026-11-08', '2026-11-09'].map(
    (date, i) => ({
      date,
      label: '12만',
      disabled: i === 2,
    })
  );

  it('draws the whole month as skeleton cells when it has no days', async () => {
    await render(
      <Calendar
        stacked
        days={[]}
        today="2026-11-03"
        value={{}}
        onValueChange={() => {}}
      />
    );
    const cells = JSON.stringify(screen.toJSON()).match(
      /"width":40,"height":40/g
    );
    expect(cells?.length).toBeGreaterThanOrEqual(30);
  });

  it('ends a range on a closed night but not across one', async () => {
    const onValueChange = jest.fn();
    const view = await render(
      <Calendar
        days={days}
        mode="range"
        value={{ start: '2026-11-06' }}
        onValueChange={onValueChange}
      />
    );
    await fireEvent.press(screen.getByLabelText('11월 8일 일요일 12만'));
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: '2026-11-06',
      end: '2026-11-08',
    });
    await view.rerender(
      <Calendar
        days={days}
        mode="range"
        value={{ start: '2026-11-06' }}
        onValueChange={onValueChange}
      />
    );
    await fireEvent.press(screen.getByLabelText('11월 9일 월요일 12만'));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-11-09' });
  });

  it('clears a lone start when it is pressed again', async () => {
    const onValueChange = jest.fn();
    await render(
      <Calendar
        days={days}
        mode="range"
        value={{ start: '2026-11-06' }}
        onValueChange={onValueChange}
      />
    );
    await fireEvent.press(screen.getByLabelText('11월 6일 금요일 12만'));
    expect(onValueChange).toHaveBeenLastCalledWith({});
  });

  it('outlines the chosen day and keeps today plain', async () => {
    const { colors, lineWidth } = defaultThemes.light;
    await render(
      <Calendar
        days={days}
        value={{ start: '2026-11-06' }}
        today="2026-11-07"
        onValueChange={() => {}}
      />
    );
    const day = (name: string) =>
      StyleSheet.flatten(screen.getByLabelText(name).props.style);
    expect(day('11월 6일 금요일 12만')).toMatchObject({
      backgroundColor: colors.surface,
      borderColor: colors.primary,
      borderWidth: lineWidth.focus,
    });
    expect(day('11월 6일 금요일 12만').boxShadow).toBeUndefined();
    expect(day('11월 7일 토요일 12만').borderWidth).toBeUndefined();
    expect(screen.getByText('6')).toHaveStyle({ color: colors.primary });
    expect(screen.getByText('7')).toHaveStyle({ color: colors.foreground });
  });

  it('bridges a range with a neutral band between filled ends', async () => {
    const { colors } = defaultThemes.light;
    await render(
      <Calendar
        days={days.map((d) => ({ date: d.date }))}
        mode="range"
        value={{ start: '2026-11-06', end: '2026-11-08' }}
        onValueChange={() => {}}
      />
    );
    const day = (name: string) =>
      StyleSheet.flatten(screen.getByLabelText(name).props.style);
    expect(day('11월 6일 금요일').backgroundColor).toBe(colors.primary);
    expect(screen.getByText('6')).toHaveStyle({
      color: colors.primaryForeground,
    });
    expect(day('11월 8일 일요일').backgroundColor).toBe(colors.primary);
    expect(day('11월 7일 토요일').backgroundColor).toBeUndefined();
    expect(screen.getByText('7')).toHaveStyle({ color: colors.foreground });
  });
});

describe('selection and trailing action', () => {
  it('marks list rows as radio or checkbox', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <ListRow
          title="상품 품절"
          selection="radio"
          selected
          onPress={onPress}
        />
        <ListRow title="전체 선택" selection="check" onPress={onPress} />
      </>
    );
    expect(screen.getByRole('radio', { checked: true })).toBeTruthy();
    expect(screen.getByRole('checkbox', { checked: false })).toBeTruthy();
    await fireEvent.press(screen.getByText('상품 품절'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('marks a warning value in danger and waits on the value without a spinner', async () => {
    const { colors } = defaultThemes.light;
    await render(
      <>
        <ListRow
          title="상품정보제공고시"
          value="빠진 항목 2개"
          valueTone="danger"
          onPress={() => {}}
        />
        <ListRow title="배경 지우기" loading onPress={() => {}} />
      </>
    );
    expect(screen.getByText('빠진 항목 2개')).toHaveStyle({
      color: colors.danger,
    });
    expect(screen.getByText('배경 지우기')).toBeTruthy();
    expect(screen.queryByTestId('list-row-loading')).toBeNull();
  });

  it('keeps the trailing action available beside an error', async () => {
    const onScan = jest.fn();
    await render(
      <Field
        label="송장 번호"
        error="숫자만 입력해 주세요"
        trailing={ScanGlyph}
        onTrailingPress={onScan}
        trailingLabel="송장 스캔"
      />
    );
    await fireEvent.press(screen.getByLabelText('송장 스캔'));
    expect(onScan).toHaveBeenCalledTimes(1);
  });

  it('shows the dialog notice', async () => {
    await render(
      <Dialog
        open
        onOpenChange={() => {}}
        title="주문을 취소할까요?"
        notice={{
          reason: 'irreversible',
          text: '취소하면 되돌릴 수 없어요.',
        }}
        onConfirm={() => {}}
        confirmLabel="취소"
      />
    );
    expect(screen.getByText('취소하면 되돌릴 수 없어요.')).toBeTruthy();
  });
});

describe('Slider', () => {
  it('moves by fractions and stays within range', async () => {
    const onChange = jest.fn();
    const onSlidingStart = jest.fn();
    await render(
      <Slider
        value={1.95}
        min={-2}
        max={2}
        onChange={onChange}
        onSlidingStart={onSlidingStart}
        accessibilityLabel="온도"
      />
    );
    const slider = screen.getByLabelText('온도');
    await fireEvent(slider, 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(onChange).toHaveBeenLastCalledWith(expect.closeTo(1.55, 5));
    await fireEvent(slider, 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(onSlidingStart).toHaveBeenCalledTimes(2);
  });
  it('fills from zero and marks it when the range spans both sides', async () => {
    await render(
      <Slider
        value={-2}
        min={-5}
        max={10}
        onChange={jest.fn()}
        accessibilityLabel="자간"
      />
    );
    await fireEvent(screen.getByLabelText('자간'), 'layout', {
      nativeEvent: { layout: { width: 328 } },
    });
    const fill = StyleSheet.flatten(
      screen.getByTestId('slider-fill').props.style
    );
    expect(fill.left).toBeCloseTo(74);
    expect(fill.width).toBeCloseTo(40);
    expect(screen.getByTestId('slider-origin')).toBeTruthy();
  });

  it('fills from the start without a mark when zero is an end', async () => {
    await render(
      <Slider
        value={5}
        min={0}
        max={10}
        onChange={jest.fn()}
        accessibilityLabel="위 여백"
      />
    );
    await fireEvent(screen.getByLabelText('위 여백'), 'layout', {
      nativeEvent: { layout: { width: 328 } },
    });
    const fill = StyleSheet.flatten(
      screen.getByTestId('slider-fill').props.style
    );
    expect(fill.left).toBe(0);
    expect(fill.width).toBeCloseTo(164);
    expect(screen.queryByTestId('slider-origin')).toBeNull();
  });
});
