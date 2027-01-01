import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StyleSheet, Text, View, processColor } from 'react-native';
import { ChoiceChips } from '../blocks/choice-art/choice-art';
import { NumberTabs } from '../blocks/detail-studio/outline-card';
import { SectionSettings } from '../blocks/detail-studio/section-settings';
import { StudioTools } from '../blocks/detail-studio/studio-tools';
import { ThumbRow } from '../blocks/detail-studio/thumb-row';
import { RoundTools } from '../blocks/photo-edit/edit-parts';
import { Button } from '../components/button/button';
import { RowAction } from '../components/button/row-action';
import { Calendar } from '../components/calendar/calendar';
import { CountBadge } from '../components/count-badge/count-badge';
import { CountTabs } from '../components/count-tabs/count-tabs';
import { DayToggleRow } from '../components/day-toggle-row/day-toggle-row';
import { Dialog } from '../components/dialog/dialog';
import {
  FloatingTabBar,
  floatingTabBarHeight,
  floatingTabBarSpace,
  type FloatingTabGlassProps,
} from '../components/floating-tab-bar/floating-tab-bar';
import { HeaderIcon, NavHeader } from '../components/page-header/nav-header';
import { SortMenu } from '../components/sort-menu/sort-menu';
import { TextActions } from '../components/text-actions/text-actions';
import { WeekStrip } from '../components/week-strip/week-strip';
import { BellGlyph, SearchGlyph, ShareGlyph } from '../internal/glyphs';
import { defaultThemes } from '../theme/create-theme';
import { ListTemplate } from '../templates/list-template';
import { BottomBar } from '../templates/parts';

const t = defaultThemes.light;

type Host = {
  type: unknown;
  props: { style?: unknown; testID?: string };
  parent: Host | null;
};

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) ?? {};

const brush = (node: { props: Record<string, unknown> }) =>
  (node.props.fill as { payload?: unknown } | undefined)?.payload;

const marker = {
  backgroundColor: t.colors.surface,
  borderColor: t.colors.primary,
  borderWidth: t.lineWidth.focus,
};

describe('bottom tab bar', () => {
  const items = [
    { key: 'home', label: '홈', icon: 'home' },
    { key: 'orders', label: '주문', icon: 'orders' },
    { key: 'neighbor', label: '동네', icon: 'neighbor' },
    { key: 'products', label: '상품', icon: 'products' },
    { key: 'desk', label: '응대', icon: 'desk' },
  ] as const;

  it('renders every label under its icon', async () => {
    await render(
      <FloatingTabBar items={items} value="home" onValueChange={() => {}} />
    );
    expect(screen.getAllByTestId('tab-label')).toHaveLength(5);
    for (const item of items) expect(screen.getByText(item.label)).toBeTruthy();
  });

  it('marks the chosen tab with a filled icon in the label color and a regular label', async () => {
    await render(
      <FloatingTabBar items={items} value="orders" onValueChange={() => {}} />
    );
    expect(screen.getAllByTestId('tab-icon-fill')).toHaveLength(1);
    expect(screen.getAllByTestId('tab-icon-line')).toHaveLength(4);
    expect(flat(screen.getByText('주문'))).toMatchObject({
      color: t.colors.title,
      fontWeight: t.weight.regular,
    });
    expect(flat(screen.getByText('홈'))).toMatchObject({
      color: t.colors.secondaryForeground,
      fontWeight: t.weight.regular,
    });
    expect(brush(screen.getByTestId('tab-icon-fill'))).toBe(
      processColor(t.colors.title)
    );
    for (const line of screen.getAllByTestId('tab-icon-line'))
      expect(brush(line)).toBe(processColor(t.colors.secondaryForeground));
  });

  it('keeps orange for badges only', async () => {
    await render(
      <FloatingTabBar
        items={[
          { key: 'home', label: '홈', icon: 'home', badge: 12 },
          { key: 'orders', label: '주문', icon: 'orders' },
        ]}
        value="home"
        onValueChange={() => {}}
      />
    );
    const tree = JSON.stringify(screen.toJSON());
    const orange = new RegExp(
      `${t.colors.primary}|"payload":${String(processColor(t.colors.primary))}`,
      'g'
    );
    expect(tree.match(orange)).toHaveLength(1);
    expect(flat(screen.getByTestId('tab-count')).backgroundColor).toBe(
      t.colors.primary
    );
  });

  it('floats above the bottom edge as a rounded raised bar without a border', async () => {
    await render(
      <FloatingTabBar
        items={items}
        value="home"
        onValueChange={() => {}}
        bottomInset={24}
      />
    );
    expect(flat(screen.getByTestId('tab-bar-ground'))).toMatchObject({
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: t.space[5],
      paddingBottom: 24 + t.space[2],
      backgroundColor: t.colors.background,
    });
    const bar = flat(screen.getByTestId('tab-bar'));
    expect(bar).toMatchObject({
      borderRadius: t.radius.full,
      boxShadow: t.shadow.softUp,
    });
    expect(flat(screen.getByTestId('tab-bar-row')).padding).toBe(t.space[1]);
    expect(screen.getByTestId('tab-bar-row').props.collapsable).toBe(false);
    expect(flat(screen.getAllByRole('tab')[0]!).height).toBe(
      t.tabBarHeight - t.space[1] * 2
    );
    expect(bar.borderWidth).toBeUndefined();
    expect(bar.borderColor).toBeUndefined();
    expect(bar.backgroundColor).toBeUndefined();
    expect(bar.borderTopWidth).toBeUndefined();
    expect(flat(screen.getByTestId('tab-bar-tint')).backgroundColor).toBe(
      t.colors.background
    );
    expect(flat(screen.getByTestId('tab-highlight')).backgroundColor).toBe(
      t.colors.glassSelect
    );
  });

  it('puts the tabs inside an injected glass surface under a lighter tint', async () => {
    const Glass = ({ style, children }: FloatingTabGlassProps) => (
      <View testID="glass" style={style}>
        {children}
      </View>
    );
    await render(
      <FloatingTabBar
        items={items}
        value="home"
        onValueChange={() => {}}
        glass={Glass}
      />
    );
    const glass = screen.getByTestId('glass');
    expect(flat(glass)).toMatchObject({
      overflow: 'hidden',
      borderRadius: t.radius.full,
    });
    expect(screen.queryByTestId('tab-bar-surface')).toBeNull();
    expect(
      within(within(glass).getByTestId('tab-bar-row')).getAllByTestId(
        'tab-label'
      )
    ).toHaveLength(5);
    expect(flat(screen.getByTestId('tab-bar-tint')).backgroundColor).toBe(
      t.colors.glassTint
    );
    expect(screen.getByTestId('tab-bar-tint').props.pointerEvents).toBe('none');
  });

  it('reserves the bar height and both gaps for content underneath', () => {
    expect(floatingTabBarHeight(t)).toBe(t.tabBarHeight);
    expect(t.tabBarHeight).toBe(60);
    expect(t.iconFixed.tab).toBe(26);
    expect(
      (t.tabBarHeight -
        t.space[1] * 2 -
        t.iconFixed.tab -
        t.typography.caption.lineHeight) /
        2
    ).toBe(5);
    expect(floatingTabBarSpace(t, 24)).toBe(
      24 + t.space[2] * 2 + floatingTabBarHeight(t)
    );
  });
});

describe('count badge', () => {
  it('hides zero', async () => {
    await render(<CountBadge count={0} testID="zero" />);
    expect(screen.queryByTestId('zero')).toBeNull();
  });

  it('shows 99 and caps anything above at 99+', async () => {
    await render(
      <>
        <CountBadge count={99} />
        <CountBadge count={100} />
      </>
    );
    expect(screen.getByText('99')).toBeTruthy();
    expect(screen.getByText('99+')).toBeTruthy();
  });

  it('fills with primary and writes white medium digits', async () => {
    await render(<CountBadge count={3} testID="badge" />);
    expect(flat(screen.getByTestId('badge')).backgroundColor).toBe(
      t.colors.primary
    );
    expect(flat(screen.getByText('3'))).toMatchObject({
      color: t.colors.primaryForeground,
      fontWeight: t.weight.medium,
    });
  });
});

describe('header surface', () => {
  const list = (fill: 'background' | 'surface') => (
    <ListTemplate
      fill={fill}
      header={<NavHeader title="목록" />}
      data={[]}
      renderItem={() => null}
      keyExtractor={(item: string) => item}
    />
  );

  it('takes the screen face on a plain template', async () => {
    await render(list('surface'));
    expect(flat(screen.getByTestId('nav-header')).backgroundColor).toBe(
      t.colors.background
    );
  });

  it('turns gray on a gray template', async () => {
    await render(list('background'));
    expect(flat(screen.getByTestId('nav-header')).backgroundColor).toBe(
      t.colors.background
    );
  });

  it('takes an explicit surface and defaults to the screen face', async () => {
    await render(
      <>
        <NavHeader title="기본" />
        <NavHeader title="요약" surface="card" />
      </>
    );
    const [plain, card] = screen.getAllByTestId('nav-header');
    expect(flat(plain!).backgroundColor).toBe(t.colors.background);
    expect(flat(card!).backgroundColor).toBe(t.colors.background);
  });

  it('keeps two right items and moves the rest into more', async () => {
    await render(
      <NavHeader
        title="상세"
        right={
          <>
            <HeaderIcon icon={SearchGlyph} label="검색" onPress={() => {}} />
            <HeaderIcon icon={ShareGlyph} label="공유" onPress={() => {}} />
            <HeaderIcon icon={BellGlyph} label="알림" onPress={() => {}} />
          </>
        }
      />
    );
    expect(screen.getByRole('button', { name: '검색' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '공유' })).toBeNull();
    expect(screen.getByRole('button', { name: '더보기' })).toBeTruthy();
  });

  it('paints header icons in the back icon color', async () => {
    await render(
      <NavHeader
        title="상세"
        leading="back"
        onLeadingPress={() => {}}
        right={
          <HeaderIcon icon={SearchGlyph} label="검색" onPress={() => {}} />
        }
      />
    );
    const tree = JSON.stringify(screen.toJSON());
    expect(tree).toContain(t.icon.strong);
    expect(tree).not.toContain(t.icon.default);
  });
});

describe('list tabs slot', () => {
  it('stays fixed above the scrolling list', async () => {
    await render(
      <ListTemplate
        tabs={
          <CountTabs
            items={[
              { value: 'a', label: '전체' },
              { value: 'b', label: '완료' },
            ]}
            value="a"
            onValueChange={() => {}}
          />
        }
        data={['x']}
        renderItem={() => <Text>줄</Text>}
        keyExtractor={(item: string) => item}
      />
    );
    let node = screen.getByTestId('list-tabs') as unknown as Host | null;
    const kinds: unknown[] = [];
    while (node) {
      kinds.push(node.type);
      node = node.parent;
    }
    expect(kinds).not.toContain('RCTScrollView');
  });
});

describe('list bottom space', () => {
  it('lifts the selection bar above the floating tab bar space', async () => {
    await render(
      <ListTemplate
        data={['x']}
        renderItem={() => <Text>줄</Text>}
        keyExtractor={(item: string) => item}
        bottomInset={96}
        selectionBar={<Text testID="selection">선택</Text>}
      />
    );
    expect(flat(screen.getByTestId('list-selection')).paddingBottom).toBe(96);
    expect(screen.getByTestId('selection')).toBeTruthy();
  });
});

describe('button scale', () => {
  it('uses 32, 40 and 52 with pill corners', async () => {
    await render(
      <>
        <Button size="sm" onPress={() => {}}>
          작게
        </Button>
        <Button size="md" onPress={() => {}}>
          보통
        </Button>
        <Button size="lg" onPress={() => {}}>
          크게
        </Button>
      </>
    );
    const [sm, md, lg] = screen.getAllByRole('button').map(flat);
    expect(sm).toMatchObject({
      height: t.buttonSize.sm,
      borderRadius: t.radius.full,
    });
    expect(md).toMatchObject({
      height: t.buttonSize.md,
      borderRadius: t.radius.full,
    });
    expect(lg).toMatchObject({
      height: t.buttonSize.lg,
      borderRadius: t.radius.full,
    });
    expect([sm.height, md.height, lg.height]).toEqual([32, 40, 52]);
  });

  it('draws a row action as a gray 40 button', async () => {
    await render(<RowAction label="발주 확인" onPress={() => {}} />);
    expect(
      flat(screen.getByRole('button', { name: '발주 확인' }))
    ).toMatchObject({
      height: t.buttonSize.md,
      backgroundColor: t.colors.background,
    });
    expect(t.buttonSize.md).toBe(40);
  });

  it('gives the dialog a gray secondary button', async () => {
    await render(
      <Dialog
        open
        onOpenChange={() => {}}
        title="삭제할까요?"
        confirmLabel="삭제"
        onConfirm={() => {}}
      />
    );
    const faces = screen
      .getAllByRole('button', { name: '닫기' })
      .map((node) => flat(node).backgroundColor);
    expect(faces).toContain(t.colors.background);
  });

  it('writes text actions in gray unless a tone is passed', async () => {
    await render(
      <TextActions
        items={[
          { label: '전체 켜기', onPress: () => {} },
          { label: '보내기', tone: 'primary', onPress: () => {} },
          { label: '삭제', tone: 'danger', onPress: () => {} },
        ]}
      />
    );
    expect(flat(screen.getByText('전체 켜기')).color).toBe(
      t.colors.mutedForeground
    );
    expect(flat(screen.getByText('보내기')).color).toBe(t.colors.primary);
    expect(flat(screen.getByText('삭제')).color).toBe(t.colors.danger);
  });
});

describe('bottom bar', () => {
  it('puts a summary line above the action', async () => {
    await render(
      <BottomBar
        summary={{ from: '12월 8일(월)', to: '12월 11일(목)', value: '4일' }}
        primaryAction={{ label: '성수기로 지정', onPress: () => {} }}
      />
    );
    expect(screen.getByText('12월 8일(월) → 12월 11일(목)')).toBeTruthy();
    expect(flat(screen.getByText('4일')).color).toBe(t.colors.mutedForeground);
    expect(flat(screen.getByTestId('bottom-bar')).flexWrap).toBe('wrap');
  });

  it('splits two actions 1:1 with gray on the left and primary on the right', async () => {
    await render(
      <BottomBar
        secondaryAction={{ label: '거절', onPress: () => {} }}
        primaryAction={{ label: '승인', onPress: () => {} }}
      />
    );
    expect(flat(screen.getByTestId('bottom-bar'))).toMatchObject({
      flexDirection: 'row',
      backgroundColor: t.colors.background,
    });
    const [left, right] = screen.getAllByRole('button');
    expect(left).toBe(screen.getByRole('button', { name: '거절' }));
    expect(right).toBe(screen.getByRole('button', { name: '승인' }));
    expect(flat(left!).backgroundColor).toBe(t.colors.background);
    expect(flat(right!).backgroundColor).toBe(t.colors.primary);
    for (const button of [left!, right!]) {
      const half = (button as unknown as Host).parent!;
      expect(flat(half as never).flex).toBe(1);
    }
  });
});

describe('select marker', () => {
  it('DayToggleRow marks chosen days with a white face and primary border', async () => {
    await render(<DayToggleRow value={[0]} onValueChange={() => {}} />);
    expect(
      flat(screen.getByRole('checkbox', { name: '월요일' }))
    ).toMatchObject(marker);
    expect(flat(screen.getByText('월')).color).toBe(t.colors.primary);
  });

  it('NumberTabs marks the chosen number the same way', async () => {
    await render(<NumberTabs count={3} value={1} onValueChange={() => {}} />);
    expect(flat(screen.getByRole('tab', { name: '2' }))).toMatchObject(marker);
    expect(flat(screen.getByText('2')).color).toBe(t.colors.primary);
  });

  it('ChoiceChips marks the chosen chip the same way', async () => {
    await render(
      <ChoiceChips
        items={[
          { key: 'a', label: '고딕', selected: true, onPress: () => {} },
          { key: 'b', label: '명조', selected: false, onPress: () => {} },
        ]}
      />
    );
    expect(flat(screen.getByRole('checkbox', { name: '고딕' }))).toMatchObject(
      marker
    );
    expect(flat(screen.getByText('고딕')).color).toBe(t.colors.primary);
  });

  it('Calendar marks the chosen date the same way', async () => {
    await render(
      <Calendar
        days={[{ date: '2026-12-10' }, { date: '2026-12-11' }]}
        value={{ start: '2026-12-10' }}
        onValueChange={() => {}}
        today="2026-12-01"
      />
    );
    const day = screen.getByRole('button', { name: /12월 10일/ });
    expect(flat(day)).toMatchObject(marker);
    expect(flat(day).boxShadow).toBeUndefined();
    expect(flat(screen.getByText('10')).color).toBe(t.colors.primary);
  });

  it('WeekStrip marks the chosen day the same way', async () => {
    await render(
      <WeekStrip
        days={[
          { value: 'mon', weekday: '월', day: 8 },
          { value: 'tue', weekday: '화', day: 9 },
        ]}
        value="mon"
        onValueChange={() => {}}
      />
    );
    expect(flat(screen.getByRole('radio', { name: '월 8' }))).toMatchObject(
      marker
    );
    expect(flat(screen.getByText('8')).color).toBe(t.colors.primary);
  });
});

describe('select marker in the studios', () => {
  const marked = (node: unknown) => {
    const found: unknown[] = [];
    const walk = (at: unknown) => {
      const item = at as { props?: { style?: unknown }; children?: unknown[] };
      if (!item?.props) return;
      const style = flat(item as never) as Record<string, unknown>;
      if (style.borderColor === t.colors.primary) found.push(style);
      expect(style.backgroundColor).not.toBe(t.colors.primaryTint);
      item.children?.forEach(walk);
    };
    walk(node);
    return found;
  };

  it('RoundTools marks the chosen tool the same way', async () => {
    await render(
      <RoundTools
        items={[
          {
            key: 'a',
            icon: BellGlyph,
            label: '밝기',
            active: true,
            onPress: () => {},
          },
          { key: 'b', icon: BellGlyph, label: '대비', onPress: () => {} },
        ]}
      />
    );
    const found = marked(screen.toJSON());
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject(marker);
    expect(flat(screen.getByText('밝기')).color).toBe(t.colors.primary);
  });

  it('StudioTools marks the chosen tool the same way', async () => {
    await render(
      <StudioTools
        items={[
          {
            key: 'a',
            icon: BellGlyph,
            label: '글자',
            active: true,
            onPress: () => {},
          },
          { key: 'b', icon: BellGlyph, label: '사진', onPress: () => {} },
        ]}
      />
    );
    const found = marked(screen.toJSON());
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject(marker);
  });

  it('SectionSettings marks the chosen space the same way', async () => {
    await render(
      <SectionSettings
        background="#FFFFFF"
        onBackgroundChange={() => {}}
        space={{ top: 3, bottom: 3 }}
        onSpaceChange={() => {}}
      />
    );
    expect(
      flat(screen.getByRole('radio', { name: '여백 보통' }))
    ).toMatchObject(marker);
  });
});

describe('touch area', () => {
  it('ThumbRow keeps the remove button at the minimum touch size', async () => {
    await render(
      <ThumbRow
        items={[{ key: 'a', accessibilityLabel: '사진', onRemove: () => {} }]}
      />
    );
    const button = screen.getByRole('button', { name: '사진 삭제' });
    const { width } = flat(button) as { width: number };
    expect(width + button.props.hitSlop * 2).toBe(t.minTouchSize);
  });
});

describe('sort menu', () => {
  it('shows the current order in gray and picks another from a sheet', async () => {
    const change = jest.fn();
    await render(
      <SortMenu
        items={[
          { value: 'due', label: '발송 기한순' },
          { value: 'recent', label: '최근 주문순' },
        ]}
        value="due"
        onValueChange={change}
      />
    );
    expect(flat(screen.getByText('발송 기한순')).color).toBe(
      t.colors.mutedForeground
    );
    await fireEvent.press(
      screen.getByRole('button', { name: '정렬, 발송 기한순' })
    );
    await fireEvent.press(screen.getByText('최근 주문순'));
    expect(change).toHaveBeenCalledWith('recent');
  });
});
