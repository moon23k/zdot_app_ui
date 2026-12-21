import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text as RNText } from 'react-native';
import {
  Bubble,
  CountTabs,
  defaultThemes,
  DetailTemplate,
  FigureHead,
  InlineField,
  ListTemplate,
  MenuTemplate,
  ReviewDraftCard,
  SegmentedControl,
  SelectionBar,
  ServiceStateBanner,
  StatStrip,
  SwipeAction,
  SWIPE_ACTION_WIDTH,
  ValueSheet,
  EmptyState,
  FormTemplate,
  useRefreshSource,
} from '../index';

const t = defaultThemes.light;

type Host = {
  type: string;
  props: Record<string, unknown> & { style?: unknown };
  children: (Host | string)[] | null;
};

function hosts(match: (node: Host) => boolean): Host[] {
  const out: Host[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    const host = node as Host;
    if (match(host)) out.push(host);
    (host.children ?? []).forEach(walk);
  };
  walk(screen.toJSON());
  return out;
}

function fill(node: Host) {
  return StyleSheet.flatten(node.props.style as never) ?? {};
}

function refresher() {
  const node = hosts((n) => !!n.props.refreshControl)[0];
  return node?.props.refreshControl as
    { props: Record<string, unknown> & { onRefresh: () => void } } | undefined;
}

function styleOf(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style);
}

describe('pull to refresh', () => {
  it('MenuTemplate and ListTemplate refresh with the faint spinner', async () => {
    const onRefresh = jest.fn();
    await render(
      <MenuTemplate refreshing onRefresh={onRefresh}>
        <RNText>메뉴</RNText>
      </MenuTemplate>
    );
    const menu = refresher()!;
    expect(menu.props.refreshing).toBe(true);
    expect(menu.props.tintColor).toBe(t.icon.muted);
    expect(menu.props.colors).toEqual([t.icon.muted]);
    menu.props.onRefresh();
    expect(onRefresh).toHaveBeenCalledTimes(1);
    await render(
      <ListTemplate
        data={['a']}
        keyExtractor={(item) => item}
        renderItem={({ item }) => <RNText>{item}</RNText>}
        onRefresh={onRefresh}
      />
    );
    expect(refresher()!.props.tintColor).toBe(t.icon.muted);
  });

  it('leaves the scroll without a refresh control when not asked', async () => {
    await render(
      <MenuTemplate>
        <RNText>메뉴</RNText>
      </MenuTemplate>
    );
    expect(refresher()).toBeUndefined();
  });
});

function Source({ onPull }: { onPull: () => Promise<unknown> }) {
  useRefreshSource(onPull);
  return <RNText>내용</RNText>;
}

describe('pull to refresh by default', () => {
  it('pulls server values registered inside a scroll template, even on an error state', async () => {
    const onPull = jest.fn(() => Promise.resolve());
    await render(
      <FormTemplate>
        <Source onPull={onPull} />
        <EmptyState variant="error" title="불러오지 못했어요" />
      </FormTemplate>
    );
    await act(async () => refresher()!.props.onRefresh());
    expect(onPull).toHaveBeenCalledTimes(1);
  });

  it('keeps pull on an empty list', async () => {
    const onRefresh = jest.fn();
    await render(
      <ListTemplate
        data={[] as string[]}
        keyExtractor={(item) => item}
        renderItem={({ item }) => <RNText>{item}</RNText>}
        empty={{ title: '주문이 없어요' }}
        onRefresh={onRefresh}
      />
    );
    refresher()!.props.onRefresh();
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(screen.getByText('주문이 없어요')).toBeTruthy();
  });
});

describe('SwipeAction danger', () => {
  it('draws a red circle with a trash icon at the fixed width and fires', async () => {
    const onPress = jest.fn();
    await render(<SwipeAction label="삭제" tone="danger" onPress={onPress} />);
    const button = screen.getByRole('button', { name: '삭제' });
    expect(StyleSheet.flatten(button.props.style)).toMatchObject({
      width: SWIPE_ACTION_WIDTH,
      backgroundColor: t.colors.surface,
    });
    const circle = hosts(
      (n) => fill(n).backgroundColor === t.colors.dangerFill
    );
    expect(circle).toHaveLength(1);
    expect(fill(circle[0]!)).toMatchObject({
      width: t.controlSize.md,
      height: t.controlSize.md,
      borderRadius: t.radius.full,
      backgroundColor: t.colors.dangerFill,
    });
    expect(screen.queryByText('삭제')).toBeNull();
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('grows the circle on two-line rows', async () => {
    await render(<SwipeAction label="삭제" tone="danger" onPress={() => {}} />);
    await fireEvent(screen.getByRole('button', { name: '삭제' }), 'layout', {
      nativeEvent: { layout: { height: t.listRow.twoLine } },
    });
    const circle = hosts(
      (n) => fill(n).backgroundColor === t.colors.dangerFill
    );
    expect(fill(circle[0]!)).toMatchObject({
      width: t.controlSize.lg,
      height: t.controlSize.lg,
    });
  });
});

describe('SelectionBar text actions', () => {
  it('uses orange and red text instead of pill buttons', async () => {
    await render(
      <SelectionBar
        count={2}
        actions={[
          { label: '숨기기', onPress: () => {} },
          { label: '삭제', onPress: () => {}, tone: 'danger' },
        ]}
        onClear={() => {}}
      />
    );
    expect(styleOf('숨기기')).toMatchObject({
      color: t.colors.primary,
      fontWeight: t.weight.medium,
    });
    expect(styleOf('삭제').color).toBe(t.colors.danger);
    expect(styleOf('선택 취소').color).toBe(t.colors.secondaryForeground);
  });
});

describe('press feedback on choice controls', () => {
  it('SegmentedControl changes on release and shows a press layer on the others', async () => {
    const onValueChange = jest.fn();
    await render(
      <SegmentedControl
        items={[
          { value: 'a', label: '전체' },
          { value: 'b', label: '판매 중' },
        ]}
        value="a"
        onValueChange={onValueChange}
      />
    );
    const other = screen.getByRole('tab', { name: '판매 중' });
    await fireEvent(other, 'pressIn');
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent.press(other);
    expect(onValueChange).toHaveBeenCalledWith('b');
    expect(
      hosts(
        (node) =>
          node.props.pointerEvents === 'none' &&
          fill(node).backgroundColor === t.colors.title
      ).length
    ).toBe(1);
  });

  it('CountTabs keeps unselected labels regular and the selected one medium', async () => {
    await render(
      <CountTabs
        items={[
          { value: 'a', label: '신규' },
          { value: 'b', label: '배송 중' },
        ]}
        value="a"
        onValueChange={() => {}}
      />
    );
    expect(styleOf('신규').fontWeight).toBe(t.weight.medium);
    expect(styleOf('배송 중').fontWeight).toBe(t.weight.regular);
  });
});

describe('ValueSheet', () => {
  it('edits one amount with a number pad and submits the digits', async () => {
    const onSubmit = jest.fn();
    await render(
      <ValueSheet
        open
        onOpenChange={() => {}}
        title="기본 배송비"
        kind="amount"
        unit="원"
        value="3000"
        onSubmit={onSubmit}
      />
    );
    const input = screen.getByLabelText('기본 배송비');
    expect(input.props.keyboardType).toBe('number-pad');
    expect(input.props.value).toBe('3,000');
    expect(screen.getByText('원')).toBeTruthy();
    await fireEvent.changeText(input, '45,0a00');
    expect(screen.getByLabelText('기본 배송비').props.value).toBe('45,000');
    await fireEvent.press(screen.getByLabelText('저장'));
    expect(onSubmit).toHaveBeenCalledWith('45000');
  });

  it('blocks an empty value', async () => {
    const onSubmit = jest.fn();
    await render(
      <ValueSheet
        open
        onOpenChange={() => {}}
        title="객실 이름"
        value=""
        onSubmit={onSubmit}
      />
    );
    await fireEvent.press(screen.getByLabelText('저장'));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('InlineField plain row', () => {
  it('sits on the list row height', async () => {
    await render(
      <InlineField
        variant="plain"
        label="적립률"
        value="1"
        onChangeText={() => {}}
      />
    );
    const box = StyleSheet.flatten(
      screen.getByTestId('inline-field-box').props.style
    );
    expect(box.minHeight).toBe(t.listRow.oneLine);
  });
});

describe('DetailTemplate hero status tone', () => {
  it('colors the status dot by tone', async () => {
    await render(
      <DetailTemplate
        hero={{
          title: '42,000원',
          statusLine: '발송 기한 지남',
          statusTone: 'warning',
        }}
      >
        {null}
      </DetailTemplate>
    );
    expect(
      hosts((node) => fill(node).backgroundColor === t.colors.warning).length
    ).toBe(1);
  });

  it('shows the credit cost on the bottom bar action', async () => {
    await render(
      <DetailTemplate
        primaryAction={{ label: '초안 만들기', cost: 100, onPress: () => {} }}
      >
        {null}
      </DetailTemplate>
    );
    expect(screen.getByText('초안 만들기')).toBeTruthy();
    expect(screen.getByText(/100/)).toBeTruthy();
  });
});

describe('text actions instead of small pills', () => {
  it('ServiceStateBanner uses a text action in the banner ink', async () => {
    const onAction = jest.fn();
    await render(<ServiceStateBanner state="suspended" onAction={onAction} />);
    expect(styleOf('결제 수단 변경').color).toBe(t.colors.dangerForeground);
    await fireEvent.press(screen.getByText('결제 수단 변경'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('ReviewDraftCard skips and submits with text actions', async () => {
    await render(
      <ReviewDraftCard
        product={{ name: '머그' }}
        author="손님"
        date="오늘"
        rating={5}
        body="좋아요"
        draft="감사해요"
        onSkip={() => {}}
        onSubmit={() => {}}
      />
    );
    expect(styleOf('등록').color).toBe(t.colors.primary);
    expect(styleOf('건너뛰기').color).toBe(t.colors.secondaryForeground);
  });
});

describe('Bubble out', () => {
  it('stays flat with a hairline edge and no shadow', async () => {
    await render(<Bubble side="out">답장</Bubble>);
    const nodes = hosts(
      (node) => fill(node).backgroundColor === t.colors.raised
    );
    expect(nodes.length).toBe(1);
    expect(fill(nodes[0]!)).toMatchObject({
      borderWidth: t.lineWidth.hairline,
      borderColor: t.colors.line,
    });
    expect(fill(nodes[0]!).boxShadow).toBeUndefined();
  });
});

describe('FigureHead link', () => {
  it('opens on press and reads the label with the value', async () => {
    const onPress = jest.fn();
    await render(
      <FigureHead label="오늘 순매출" value="204,000원" onPress={onPress} />
    );
    await fireEvent.press(
      screen.getByRole('button', { name: '오늘 순매출 204,000원' })
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('StatStrip summary labels', () => {
  it('wrap to two centered lines and keep the cells stretched to one height', async () => {
    await render(
      <StatStrip
        variant="summary"
        items={[
          { label: '신규 주문', value: '5' },
          { label: '취소 · 반품 · 교환', value: '1' },
        ]}
      />
    );
    const label = screen.getByText('취소 · 반품 · 교환');
    expect(label.props.numberOfLines).toBe(2);
    expect(StyleSheet.flatten(label.props.style).textAlign).toBe('center');
    const row = fill(screen.toJSON() as unknown as Host);
    expect(row.flexDirection).toBe('row');
    expect(row.alignItems ?? 'stretch').toBe('stretch');
  });
});
