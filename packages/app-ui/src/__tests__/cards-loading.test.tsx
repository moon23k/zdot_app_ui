import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Dimensions, StyleSheet, type TextStyle } from 'react-native';
import {
  BalanceHero,
  FigureHead,
  GridBars,
  ItemLine,
  OrderPhotoCard,
  PencilGlyph,
  ProductTile,
  ShareGlyph,
  SiteCard,
  SiteThumb,
  StatusHead,
  StatusSteps,
  Text,
  ValueRows,
  ValueTiles,
  defaultThemes,
} from '../index';

const t = defaultThemes.light;
const noop = () => {};

type Json = ReturnType<typeof screen.toJSON>;
type HostNode = {
  type: string;
  props: Record<string, unknown> & { style?: unknown };
  children: (HostNode | string)[] | null;
};

function flat(node: HostNode) {
  return (StyleSheet.flatten(node.props.style as TextStyle) ?? {}) as TextStyle;
}

function textScale(node: HostNode) {
  if (node.props.allowFontScaling === false) return 1;
  const cap = node.props.maxFontSizeMultiplier;
  const scale = Dimensions.get('window').fontScale || 1;
  return typeof cap === 'number' ? Math.min(scale, cap) : scale;
}

function boxes(json: Json): string[] {
  const out: string[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    const host = node as HostNode;
    const style = flat(host);
    if (style.position === 'absolute') return;
    if (host.type === 'Text') {
      out.push(((style.lineHeight ?? 0) * textScale(host)).toFixed(2));
      return;
    }
    if (
      host.props.importantForAccessibility === 'no-hide-descendants' &&
      style.overflow !== 'hidden'
    ) {
      (host.children ?? []).forEach((line) => {
        if (typeof line !== 'string')
          out.push(Number(flat(line).height).toFixed(2));
      });
      return;
    }
    if (typeof style.height === 'number') {
      out.push(style.height.toFixed(2));
      return;
    }
    if (style.overflow === 'hidden' && style.aspectRatio) {
      out.push(`ar${Number(style.aspectRatio).toFixed(3)}`);
      return;
    }
    walk(host.children);
  };
  walk(json);
  return out;
}

function texts(json: Json): string[] {
  const out: string[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    const host = node as HostNode;
    if (host.type === 'Text') {
      const words: string[] = [];
      const collect = (child: unknown) => {
        if (typeof child === 'string') words.push(child);
        else if (child && typeof child === 'object')
          ((child as HostNode).children ?? []).forEach(collect);
      };
      (host.children ?? []).forEach(collect);
      out.push(words.join(''));
      return;
    }
    walk(host.children);
  };
  walk(json);
  return out;
}

async function shape(element: ReactElement) {
  await render(element);
  const json = screen.toJSON();
  return { boxes: boxes(json), texts: texts(json) };
}

const status = (
  <Text variant="label" tone="muted">
    영업 중
  </Text>
);

const rows = [
  { label: '결제 완료', value: '12월 1일 09:35' },
  { label: '주문번호', value: '20261201-00032' },
];

const steps = ['결제 완료', '발주 확인', '배송 준비', '배송 중', '배송 완료'];

const cases: [string, ReactElement, ReactElement, string[]][] = [
  [
    'ProductTile',
    <ProductTile
      name="패브릭 무드등"
      price="45,000원"
      state="판매 중"
      onPress={noop}
    />,
    <ProductTile loading />,
    [],
  ],
  [
    'OrderPhotoCard',
    <OrderPhotoCard
      title="한정 수제 화병"
      caption="단골 손님 · 1개"
      amount="68,000원"
      actionLabel="발주 확인"
      onAction={noop}
      onPress={noop}
    />,
    <OrderPhotoCard loading actionLabel="발주 확인" />,
    ['발주 확인'],
  ],
  [
    'SiteCard md',
    <SiteCard
      title="내 사이트"
      caption="메인 배너 1개 남음"
      progress={{ done: 4, total: 5 }}
      onPress={noop}
    />,
    <SiteCard loading title="내 사이트" progress />,
    ['내 사이트'],
  ],
  [
    'SiteCard lg',
    <SiteCard
      size="lg"
      title="주문 데모 리빙"
      caption="f6-orders.zdot.kr"
      status={status}
      actions={[
        { key: 'edit', icon: PencilGlyph, label: '수정', onPress: noop },
        { key: 'share', icon: ShareGlyph, label: '공유', onPress: noop },
      ]}
    />,
    <SiteCard
      loading
      size="lg"
      status
      actions={[
        { key: 'edit', icon: PencilGlyph, label: '수정' },
        { key: 'share', icon: ShareGlyph, label: '공유' },
      ]}
    />,
    [],
  ],
  [
    'SiteThumb',
    <SiteThumb height={62} width={92} radius={10} />,
    <SiteThumb loading height={62} width={92} radius={10} />,
    [],
  ],
  [
    'ItemLine lg',
    <ItemLine size="lg" title="우드 트레이" caption="1개" amount="32,000원" />,
    <ItemLine loading size="lg" />,
    [],
  ],
  [
    'ItemLine flag',
    <ItemLine
      title="한정 수제 화병"
      caption="단골 손님 · 1개"
      amount="68,000원"
      flag="3일 남음"
      onPress={noop}
    />,
    <ItemLine loading flag />,
    [],
  ],
  [
    'FigureHead',
    <FigureHead
      label="오늘 순매출"
      value="225,000원"
      trailing={
        <Text variant="label" tone="muted">
          주문 8건
        </Text>
      }
    />,
    <FigureHead loading label="오늘 순매출" trailing />,
    ['오늘 순매출'],
  ],
  [
    'FigureHead lg',
    <FigureHead size="lg" label="환불 금액" value="35,000원" />,
    <FigureHead loading size="lg" label="환불 금액" />,
    ['환불 금액'],
  ],
  [
    'StatusHead',
    <StatusHead eyebrow="신규 주문" title="12월 4일까지 발송" />,
    <StatusHead loading />,
    [],
  ],
  [
    'StatusHead bare',
    <StatusHead title="12월 3일 도착" />,
    <StatusHead loading eyebrow={false} />,
    [],
  ],
  [
    'BalanceHero',
    <BalanceHero
      label="잔액"
      value="2,350"
      caption="12월 31일에 2,350 소멸 예정"
      actions={[
        { label: '충전', onPress: noop },
        { label: '내역', onPress: noop },
      ]}
    />,
    <BalanceHero
      loading
      label="잔액"
      actions={[{ label: '충전', onPress: noop }, { label: '내역' }]}
    />,
    ['잔액', '충전', '내역'],
  ],
  [
    'BalanceHero unit',
    <BalanceHero
      label="몰닷 구독"
      status={{ label: '이용 중' }}
      value="9,900"
      unit="원 / 월"
      caption="다음 결제 12월 31일"
    />,
    <BalanceHero loading label="몰닷 구독" status unit="원 / 월" />,
    ['몰닷 구독', '원 / 월'],
  ],
  [
    'ValueTiles',
    <ValueTiles
      items={[
        { key: 'orders', label: '주문', value: '8건' },
        { key: 'average', label: '객단가', value: '28,125원' },
      ]}
    />,
    <ValueTiles
      loading
      items={[
        { key: 'orders', label: '주문' },
        { key: 'average', label: '객단가' },
      ]}
    />,
    ['주문', '객단가'],
  ],
  [
    'ValueRows',
    <ValueRows rows={rows} />,
    <ValueRows loading rows={rows.map((row) => row.label)} />,
    ['결제 완료', '주문번호'],
  ],
  [
    'ValueRows count',
    <ValueRows rows={rows} />,
    <ValueRows loading rows={2} />,
    [],
  ],
  [
    'StatusSteps',
    <StatusSteps steps={steps} current={1} />,
    <StatusSteps loading steps={steps} />,
    steps,
  ],
  [
    'StatusSteps vertical',
    <StatusSteps
      orientation="vertical"
      steps={steps}
      times={['11월 8일 01:00', '11월 8일 09:12', '11월 11일까지']}
      current={2}
    />,
    <StatusSteps loading orientation="vertical" steps={steps} times={3} />,
    steps,
  ],
  [
    'GridBars',
    <GridBars
      data={[22, 40, 14, 52, 34, 46, 30]}
      ticks={3}
      axisLabels={['월', '화', '수', '목', '금', '토', '일']}
    />,
    <GridBars
      loading
      ticks={3}
      axisLabels={['월', '화', '수', '목', '금', '토', '일']}
    />,
    ['월', '화', '수', '목', '금', '토', '일'],
  ],
];

describe('card loading layout', () => {
  it.each(cases)(
    '%s keeps the same line boxes and only fixed words',
    async (_, real, loading, fixed) => {
      const shown = await shape(real);
      const wait = await shape(loading);
      expect(wait.boxes).toEqual(shown.boxes);
      expect(wait.texts).toEqual(fixed);
    }
  );

  it('keeps the action button real without a data handler', async () => {
    const onAction = jest.fn();
    await render(<OrderPhotoCard loading actionLabel="발주 확인" />);
    expect(screen.getByText('발주 확인')).toBeTruthy();
    await render(
      <BalanceHero
        loading
        label="잔액"
        actions={[{ label: '충전', onPress: onAction }, { label: '내역' }]}
      />
    );
    await fireEvent.press(screen.getByText('충전'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('draws no current step emphasis while loading', async () => {
    await render(<StatusSteps loading steps={steps} />);
    const colors = steps.map((label) =>
      StyleSheet.flatten(screen.getByText(label).props.style)
    );
    expect(new Set(colors.map((c) => c.color)).size).toBe(1);
    expect(colors[0]?.color).not.toBe(t.colors.primary);
  });

  it('keeps a blank axis row for unknown chart labels', async () => {
    const shown = await shape(
      <GridBars data={[1, 2, 3]} axisLabels={['11.2', '12.1']} />
    );
    const wait = await shape(<GridBars loading axisLabels />);
    expect(wait.texts).toEqual([]);
    expect(wait.boxes).toEqual([
      shown.boxes[0],
      t.typography.micro.lineHeight.toFixed(2),
    ]);
  });

  it('draws one resting bar per day while the chart loads', async () => {
    const view = await render(
      <GridBars loading barStyle="thin" axisLabels={['월', '화', '수']} />
    );
    expect(view.getAllByTestId('grid-bar-loading')).toHaveLength(3);
    await view.rerender(<GridBars loading axisLabels count={30} />);
    expect(view.getAllByTestId('grid-bar-loading')).toHaveLength(30);
    await view.rerender(<GridBars loading axisLabels />);
    expect(view.queryAllByTestId('grid-bar-loading')).toHaveLength(0);
  });
});
