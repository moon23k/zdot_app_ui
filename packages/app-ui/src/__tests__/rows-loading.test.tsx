import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Dimensions, StyleSheet, type ViewStyle } from 'react-native';
import { BundleRow, DeskRow } from '../blocks/desk/desk-row';
import { DeskMessage } from '../blocks/desk/desk-message';
import { PinnedRow } from '../blocks/desk/pinned-row';
import { FeedRow } from '../blocks/feed-row/feed-row';
import { CountTabs } from '../components/count-tabs/count-tabs';
import { LedgerRow } from '../components/ledger-row/ledger-row';
import { ListRow } from '../components/list-row/list-row';
import { OrderCard } from '../components/order-card/order-card';
import { PreviewRow, SwatchStack } from '../components/preview-row/preview-row';
import { Text } from '../components/text/text';
import { defaultThemes } from '../index';
import { CardGlyph } from '../internal/glyphs';

const t = defaultThemes.light;
const noop = () => {};

type Json = NonNullable<ReturnType<typeof screen.toJSON>>;
type Node = Json extends (infer N)[] ? N : Json;
type Style = ViewStyle & { lineHeight?: number };

function styleOf(node: Node): Style {
  return (StyleSheet.flatten(node.props.style) ?? {}) as Style;
}

function px(value: unknown) {
  return typeof value === 'number' ? value : 0;
}

function textOf(node: Node | string): string {
  if (typeof node === 'string') return node;
  return (node.children ?? []).map(textOf).join('');
}

function heightOf(node: Node | string): number {
  if (typeof node === 'string') return 0;
  const style = styleOf(node);
  if (style.display === 'none') return 0;
  if (typeof style.height === 'number') return style.height;
  if (typeof style.width === 'number' && typeof style.aspectRatio === 'number')
    return style.width / style.aspectRatio;
  const top = px(style.paddingTop ?? style.paddingVertical ?? style.padding);
  const bottom = px(
    style.paddingBottom ?? style.paddingVertical ?? style.padding
  );
  const border =
    px(style.borderTopWidth ?? style.borderWidth) +
    px(style.borderBottomWidth ?? style.borderWidth);
  let inner = 0;
  if (node.type === 'Text') {
    const lines = textOf(node).split('\n').length;
    const max = node.props.numberOfLines ?? lines;
    const { fontScale } = Dimensions.get('window');
    const cap = node.props.maxFontSizeMultiplier ?? fontScale;
    inner =
      px(style.lineHeight) * Math.min(fontScale, cap) * Math.min(lines, max);
  } else {
    const kids = (node.children ?? []).filter(
      (kid): kid is Node =>
        typeof kid !== 'string' && styleOf(kid).position !== 'absolute'
    );
    const outer = kids.map((kid) => {
      const k = styleOf(kid);
      return (
        heightOf(kid) +
        px(k.marginTop ?? k.marginVertical ?? k.margin) +
        px(k.marginBottom ?? k.marginVertical ?? k.margin)
      );
    });
    const row =
      style.flexDirection === 'row' || style.flexDirection === 'row-reverse';
    const gap = px(style.rowGap ?? style.gap);
    inner = row
      ? Math.max(0, ...outer)
      : outer.reduce((sum, h) => sum + h, 0) +
        gap * Math.max(0, kids.length - 1);
  }
  return Math.max(inner + top + bottom + border, px(style.minHeight));
}

async function measure(element: ReactElement) {
  const view = await render(element);
  const json = view.toJSON() as Json;
  const root = Array.isArray(json) ? json[0]! : json;
  const height = heightOf(root);
  await view.unmount();
  return height;
}

function strings(node: Node | string | null): string[] {
  if (node === null) return [];
  if (typeof node === 'string') return [node];
  if (node.type === 'Text') {
    const text = textOf(node);
    return text ? [text] : [];
  }
  return (node.children ?? []).flatMap(strings);
}

function shownText() {
  const json = screen.toJSON() as Json | null;
  return (Array.isArray(json) ? json : [json]).flatMap(strings);
}

function barsIn(node: Node | string | null): number {
  if (node === null || typeof node === 'string') return 0;
  const own = styleOf(node).backgroundColor === t.colors.skeleton ? 1 : 0;
  return own + (node.children ?? []).reduce((sum, kid) => sum + barsIn(kid), 0);
}

function bars() {
  const json = screen.toJSON() as Json | null;
  return (Array.isArray(json) ? json : [json]).reduce(
    (sum, node) => sum + barsIn(node),
    0
  );
}

const cases: [string, ReactElement, ReactElement][] = [
  [
    'ListRow',
    <ListRow
      title="린넨 셔츠"
      description="김민지 · 11월 3일"
      image={null}
      value="42,000원"
      onPress={noop}
    />,
    <ListRow loading description image value chevron />,
  ],
  [
    'ListRow fixed label',
    <ListRow title="적립금" value="3,000원" onPress={noop} />,
    <ListRow loading title="적립금" onPress={noop} />,
  ],
  [
    'OrderCard',
    <OrderCard
      title="한정 수제 화병"
      caption="단골 손님 · 1개"
      amount="68,000원"
      flag="3일 남음"
      footnote="12월 4일까지 발송"
      actionLabel="발주 확인"
      onAction={noop}
      onPress={noop}
    />,
    <OrderCard loading caption amount flag footnote actionLabel="발주 확인" />,
  ],
  [
    'OrderCard picking',
    <OrderCard
      title="우드 트레이"
      caption="단골 손님 · 1개"
      amount="35,000원"
      selected={false}
      onPress={noop}
    />,
    <OrderCard loading caption amount picking />,
  ],
  [
    'DeskRow',
    <DeskRow
      name="이도윤"
      time="08:50"
      title="배송이 하루 늦었어요"
      preview="기다리게 해 죄송해요"
      onPress={noop}
    />,
    <DeskRow loading time preview />,
  ],
  [
    'BundleRow',
    <BundleRow
      title="AI가 보낸 답변"
      summary="머그 용량 · 주말 발송"
      count={12}
      onPress={noop}
    />,
    <BundleRow loading summary count />,
  ],
  [
    'PinnedRow',
    <PinnedRow
      title="우드 트레이 외 1개"
      caption="32,000원 · 배송 완료"
      image=""
      onPress={noop}
    />,
    <PinnedRow loading image caption chevron />,
  ],
  [
    'DeskMessage',
    <DeskMessage
      body={'내일까지 받을 수 있게\n급하게 보내 주실 수 있나요?'}
      time="09:35"
    />,
    <DeskMessage loading time />,
  ],
  [
    'DeskMessage mine',
    <DeskMessage mine body={'무료 배송이에요.\n안내드릴게요.'} time="09:35" />,
    <DeskMessage loading mine time />,
  ],
  [
    'FeedRow',
    <FeedRow
      overline="주문 · 12분 전"
      title="새 주문"
      body="이도윤 · 58,000원"
      note={{ text: '내일 18:00까지 응답' }}
      image="a"
    />,
    <FeedRow loading body note />,
  ],
  [
    'LedgerRow',
    <LedgerRow
      icon={CardGlyph}
      title="구독 포함"
      caption="09:35"
      amount="+3,000"
    />,
    <LedgerRow loading icon caption />,
  ],
  [
    'PreviewRow',
    <PreviewRow
      title="브랜드"
      caption="로고 · 컬러 · 글꼴"
      preview={<SwatchStack colors={['red', 'blue', 'green']} />}
      onPress={noop}
    />,
    <PreviewRow
      loading
      title="브랜드"
      caption="로고 · 컬러 · 글꼴"
      preview="swatches"
      onPress={noop}
    />,
  ],
  [
    'PreviewRow value',
    <PreviewRow
      title="매출"
      caption="최근 30일 순매출"
      preview={<Text>833,000원</Text>}
      onPress={noop}
    />,
    <PreviewRow
      loading
      title="매출"
      caption="최근 30일 순매출"
      preview="value"
      onPress={noop}
    />,
  ],
  [
    'CountTabs',
    <CountTabs
      value="new"
      onValueChange={noop}
      items={[
        { value: 'new', label: '신규 주문', count: 2 },
        { value: 'ready', label: '배송 준비', count: 1 },
      ]}
    />,
    <CountTabs
      loading
      value="new"
      onValueChange={noop}
      items={[
        { value: 'new', label: '신규 주문' },
        { value: 'ready', label: '배송 준비' },
      ]}
    />,
  ],
];

describe('row loading layout', () => {
  it.each(cases)('%s keeps the real height', async (_, real, loading) => {
    const shown = await measure(real);
    expect(shown).toBeGreaterThan(0);
    expect(await measure(loading)).toBe(shown);
  });
});

describe('row loading content', () => {
  it('draws data rows with bars only', async () => {
    await render(
      <>
        <ListRow loading description image value chevron />
        <DeskRow loading time preview />
        <PinnedRow loading image caption chevron />
        <DeskMessage loading time />
        <FeedRow loading body note />
        <LedgerRow loading icon caption />
        <BundleRow loading summary count />
      </>
    );
    expect(shownText()).toEqual([]);
    expect(bars()).toBeGreaterThan(0);
  });

  it('keeps fixed labels and the action label real', async () => {
    await render(
      <>
        <ListRow loading title="적립금" onPress={noop} />
        <OrderCard loading caption amount footnote actionLabel="발주 확인" />
        <PreviewRow
          loading
          title="매출"
          caption="최근 30일 순매출"
          preview="value"
        />
        <PreviewRow loading title="요금제" caption preview="badge" />
        <BundleRow loading title="AI가 보낸 답변" />
      </>
    );
    expect(shownText()).toEqual([
      '적립금',
      '발주 확인',
      '매출',
      '최근 30일 순매출',
      '요금제',
      'AI가 보낸 답변',
    ]);
  });

  it('keeps the menu row pressable while loading', async () => {
    const press = jest.fn();
    await render(<PreviewRow loading title="배송" caption onPress={press} />);
    fireEvent.press(screen.getByText('배송'));
    expect(press).toHaveBeenCalledTimes(1);
  });

  it('keeps a titled row real with a value bar and a live chevron', async () => {
    const press = jest.fn();
    await render(<ListRow title="발급 방법" loading onPress={press} />);
    expect(shownText()).toEqual(['발급 방법']);
    expect(bars()).toBe(1);
    expect(screen.queryByTestId('list-row-loading')).toBeNull();
    fireEvent.press(screen.getByText('발급 방법'));
    expect(press).toHaveBeenCalledTimes(1);
  });

  it('keeps the sent bubble color and side', async () => {
    await render(<DeskMessage loading mine time />);
    const json = screen.toJSON() as Node;
    expect(styleOf(json).alignItems).toBe('flex-end');
    expect(styleOf(json.children![0] as Node).backgroundColor).toBe(
      t.colors.primaryEdge
    );
  });
});

describe('CountTabs loading', () => {
  const items = [
    { value: 'new', label: '신규 주문', count: 2 },
    { value: 'ready', label: '배송 준비', count: 1 },
    { value: 'claim', label: '클레임', count: 0 },
  ] as const;

  it('keeps labels real, hides counts, and still switches tabs', async () => {
    const change = jest.fn();
    await render(
      <CountTabs loading value="new" onValueChange={change} items={items} />
    );
    expect(screen.queryByText('2')).toBeNull();
    expect(screen.queryByText('1')).toBeNull();
    expect(screen.getByText('신규 주문')).toBeTruthy();
    expect(bars()).toBe(items.length);
    expect(screen.getByLabelText('배송 준비')).toBeTruthy();
    fireEvent.press(screen.getByText('배송 준비'));
    expect(change).toHaveBeenCalledWith('ready');
  });

  it('shows counts again once loaded', async () => {
    await render(<CountTabs value="new" onValueChange={noop} items={items} />);
    expect(screen.getByText('2')).toBeTruthy();
    expect(bars()).toBe(0);
  });
});
