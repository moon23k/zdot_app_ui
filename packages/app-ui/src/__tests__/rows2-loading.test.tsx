import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Dimensions, StyleSheet, type ViewStyle } from 'react-native';
import { SetupGuide } from '../blocks/setup-guide/setup-guide';
import { BalanceHero } from '../components/balance-hero/balance-hero';
import { InfoBlock } from '../components/info-block/info-block';
import { ListRow } from '../components/list-row/list-row';
import { MemberRow } from '../components/member-row/member-row';
import { NavHeader } from '../components/page-header/nav-header';
import { SegmentedTabs } from '../components/segmented-tabs/segmented-tabs';
import { StepRing } from '../components/site-card/step-ring';
import { StatStrip } from '../components/stat-strip/stat-strip';
import { defaultThemes } from '../index';
import { PhoneGlyph, TruckGlyph } from '../internal/glyphs';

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
  if (node.props.importantForAccessibility === 'no-hide-descendants') return [];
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

const tabs = [
  { value: 'all', label: '전체 리뷰', count: 128 },
  { value: 'photo', label: '사진 리뷰', count: 42 },
] as const;

const cases: [string, ReactElement, ReactElement][] = [
  [
    'ListRow fixed title',
    <ListRow title="발급 방법" value="자동 발급" />,
    <ListRow title="발급 방법" loading />,
  ],
  [
    'ListRow fixed title with circle icon',
    <ListRow
      leading={TruckGlyph}
      leadingCircle
      title="택배"
      value="3,000원"
      chevron={false}
    />,
    <ListRow
      leading={TruckGlyph}
      leadingCircle
      title="택배"
      chevron={false}
      loading
    />,
  ],
  [
    'ListRow icon tile',
    <ListRow
      leading={PhoneGlyph}
      leadingTile
      title="휴대폰 번호"
      value="010-9000-0000"
      onPress={noop}
    />,
    <ListRow
      leading={PhoneGlyph}
      leadingTile
      title="휴대폰 번호"
      onPress={noop}
      loading
    />,
  ],
  [
    'ListRow value tile',
    <ListRow
      leadingValue="2,000"
      title="가입 축하 2천원"
      description="10,000원 이상"
      onPress={noop}
    />,
    <ListRow leadingValue description onPress={noop} loading />,
  ],
  [
    'ListRow total',
    <ListRow tone="total" title="결제 금액" value="48,000원" />,
    <ListRow tone="total" title="결제 금액" loading />,
  ],
  [
    'ListRow contact buttons',
    <ListRow
      title="김민지"
      description="010-3100-0001"
      iconActions={[{ icon: PhoneGlyph, label: '전화', onPress: noop }]}
    />,
    <ListRow
      description
      iconActions={[{ icon: PhoneGlyph, label: '전화', onPress: noop }]}
      loading
    />,
  ],
  [
    'InfoBlock',
    <InfoBlock
      label="받는 곳"
      value="서울 강남구 테헤란로 152"
      caption="06236 · 단골 손님"
    />,
    <InfoBlock loading label="받는 곳" caption />,
  ],
  [
    'InfoBlock lines',
    <InfoBlock
      label="배송 메모"
      value={'문 앞에 놓아 주세요\n벨은 누르지 마세요'}
    />,
    <InfoBlock loading label="배송 메모" lines={2} />,
  ],
  [
    'NavHeader subtitle',
    <NavHeader
      title="주문 상세"
      subtitle="#20261023-0012"
      leading="back"
      onLeadingPress={noop}
    />,
    <NavHeader
      title="주문 상세"
      subtitleLoading
      leading="back"
      onLeadingPress={noop}
    />,
  ],
  [
    'NavHeader title',
    <NavHeader title="린넨 셔츠" leading="back" onLeadingPress={noop} />,
    <NavHeader titleLoading leading="back" onLeadingPress={noop} />,
  ],
  [
    'SegmentedTabs',
    <SegmentedTabs items={tabs} value="all" onValueChange={noop} />,
    <SegmentedTabs loading items={tabs} value="all" onValueChange={noop} />,
  ],
  [
    'StatStrip',
    <StatStrip
      items={[
        { label: '발급', value: '2' },
        { label: '사용', value: '1' },
        { label: '사용률', value: '50%' },
      ]}
    />,
    <StatStrip loading items={['발급', '사용', '사용률']} />,
  ],
  [
    'StatStrip start',
    <StatStrip
      layout="start"
      items={[
        { label: '이번 주 AI 답변', value: '84', unit: '건' },
        { label: '직접 답변', value: '15', unit: '건' },
      ]}
    />,
    <StatStrip
      loading
      layout="start"
      items={['이번 주 AI 답변', '직접 답변']}
    />,
  ],
  [
    'MemberRow',
    <MemberRow
      name="김매니저"
      caption="f15-manager@demo.zdot"
      role="매니저"
      onRolePress={noop}
    />,
    <MemberRow loading caption role />,
  ],
  [
    'BalanceHero without label',
    <BalanceHero
      label="자사닷 구독"
      status={{ label: '이용 중' }}
      value="9,900"
      unit="원 / 월"
      caption="다음 결제 12월 24일"
    />,
    <BalanceHero loading status unit="원 / 월" />,
  ],
  [
    'SetupGuide',
    <SetupGuide
      title="개점 준비"
      steps={[
        { key: 'business', label: '사업자 정보', done: true },
        { key: 'shipping', label: '배송비', done: false, onPress: noop },
        { key: 'plan', label: '구독', done: false, onPress: noop },
      ]}
    />,
    <SetupGuide
      loading
      title="개점 준비"
      steps={['사업자 정보', '배송비', '구독']}
    />,
  ],
  ['StepRing', <StepRing done={3} total={5} />, <StepRing loading />],
];

describe('row loading layout, second set', () => {
  it.each(cases)('%s keeps the real height', async (_, real, loading) => {
    const shown = await measure(real);
    expect(shown).toBeGreaterThan(0);
    expect(await measure(loading)).toBe(shown);
  });
});

describe('row loading content, second set', () => {
  it('keeps fixed labels real and draws no data', async () => {
    await render(
      <>
        <ListRow title="발급 방법" loading />
        <InfoBlock loading label="받는 곳" caption />
        <NavHeader
          title="주문 상세"
          subtitleLoading
          leading="back"
          onLeadingPress={noop}
        />
        <SegmentedTabs loading items={tabs} value="all" onValueChange={noop} />
        <StatStrip loading items={['발급', '사용']} />
        <MemberRow loading caption role />
        <BalanceHero loading unit="원 / 월" />
      </>
    );
    expect(shownText()).toEqual([
      '발급 방법',
      '받는 곳',
      '주문 상세',
      '전체 리뷰',
      '사진 리뷰',
      '발급',
      '사용',
      '원 / 월',
    ]);
    expect(bars()).toBe(1 + 2 + 1 + 2 + 2 + 4 + 3);
  });

  it('keeps a loading list row pressable with a real chevron', async () => {
    const press = jest.fn();
    await render(<ListRow title="쿠폰" loading onPress={press} />);
    fireEvent.press(screen.getByText('쿠폰'));
    expect(press).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('list-row-loading')).toBeNull();
  });

  it('keeps a busy action row from pressing again', async () => {
    const press = jest.fn();
    await render(
      <ListRow title="배경 지우기" loading disabled onPress={press} />
    );
    fireEvent.press(screen.getByText('배경 지우기'));
    expect(press).not.toHaveBeenCalled();
  });

  it('leaves the value bar out when asked', async () => {
    await render(<ListRow title="AI 자동 답변" value={false} loading />);
    expect(bars()).toBe(0);
  });

  it('keeps tabs switchable while counts load', async () => {
    const change = jest.fn();
    await render(
      <SegmentedTabs loading items={tabs} value="all" onValueChange={change} />
    );
    expect(screen.queryByText('128')).toBeNull();
    expect(screen.getByLabelText('사진 리뷰')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('사진 리뷰'));
    expect(change).toHaveBeenCalledWith('photo');
  });

  it('keeps the back button real in a loading header', async () => {
    const back = jest.fn();
    await render(
      <NavHeader titleLoading leading="back" onLeadingPress={back} />
    );
    fireEvent.press(screen.getByLabelText('뒤로'));
    expect(back).toHaveBeenCalledTimes(1);
    expect(bars()).toBe(1);
  });
});

describe('setup progress loading', () => {
  it('keeps the guide title and step labels real and draws no progress', async () => {
    await render(
      <SetupGuide loading title="개점 준비" steps={['사업자 정보', '구독']} />
    );
    expect(shownText()).toEqual(['개점 준비', '사업자 정보', '구독']);
    expect(bars()).toBe(2);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('draws only the empty ring track', async () => {
    await render(<StepRing loading />);
    expect(shownText()).toEqual([]);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});

describe('ListRow pending', () => {
  it('shows progress and blocks presses while an action runs', async () => {
    const onPress = jest.fn();
    await render(<ListRow title="배경 지우기" onPress={onPress} pending />);
    expect(screen.getByTestId('list-row-pending')).toBeTruthy();
    await fireEvent.press(screen.getByText('배경 지우기'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
