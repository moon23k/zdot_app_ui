import { render, screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { FloatingTabBar } from '../components/floating-tab-bar/floating-tab-bar';
import { HeaderIcon } from '../components/page-header/nav-header';
import { StoreHeader } from '../components/page-header/store-header';
import { CUT_BADGE, badgeShape } from '../internal/cut-badge';
import { BellGlyph } from '../internal/glyphs';
import { defaultThemes } from '../theme/create-theme';

const t = defaultThemes.light;
const icon = t.iconSize.lg;
const font = t.typography.micro.fontSize;

type Node = {
  type: string;
  props: Record<string, unknown>;
  children: Node[] | null;
};

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) ?? {};

function find(node: Node | Node[] | null, test: (n: Node) => boolean): Node[] {
  if (!node) return [];
  if (Array.isArray(node)) return node.flatMap((n) => find(n, test));
  if (typeof node !== 'object') return [];
  return [...(test(node) ? [node] : []), ...find(node.children, test)];
}

function holes(node: Node | Node[] | null) {
  return find(
    node,
    (n) => n.type === 'RNSVGRect' && n.props.testID === 'badge-cut-hole'
  ).map(({ props }) => ({
    x: props.x,
    y: props.y,
    width: props.width,
    height: props.height,
    rx: props.rx,
  }));
}

describe('cut-out badge geometry', () => {
  it('keeps the K2 numbers', () => {
    expect(CUT_BADGE).toMatchObject({
      height: 16,
      padX: 4.5,
      cut: 1,
      dot: 7,
      dotCut: 1,
    });
    expect(font).toBe(11);
  });

  it('centres a count at the icon top-right +1 · +3 and grows both ways', () => {
    const one = badgeShape(3, icon, font)!;
    const two = badgeShape(12, icon, font)!;
    const cap = badgeShape(120, icon, font)!;
    expect(one).toMatchObject({ text: '3', width: 16, height: 16 });
    expect(two).toMatchObject({ text: '12', width: 20 });
    expect(cap).toMatchObject({ text: '99+', width: 26.5 });
    for (const shape of [one, two, cap]) {
      expect(shape.left + shape.width / 2).toBe(icon + 1);
      expect(shape.top + shape.height / 2).toBe(3);
    }
  });

  it('cuts 1 around the badge, not a painted ring', () => {
    expect(badgeShape(12, icon, font)!.hole).toEqual({
      x: 14,
      y: -6,
      width: 22,
      height: 18,
      r: 9,
    });
    expect(badgeShape(true, icon, font)).toMatchObject({
      kind: 'dot',
      left: 18.5,
      top: -1.5,
      width: 7,
      hole: { x: 17.5, y: -2.5, width: 9, height: 9, r: 4.5 },
    });
  });

  it('hides zero and empty badges', () => {
    expect(badgeShape(0, icon, font)).toBeNull();
    expect(badgeShape(0.5, icon, font)).toBeNull();
    expect(badgeShape(undefined, icon, font)).toBeNull();
    expect(badgeShape('', icon, font)).toBeNull();
  });
});

describe('tab bar cut-out', () => {
  const items = [
    { key: 'home', label: '홈', icon: 'home', badge: 12 },
    { key: 'orders', label: '주문', icon: 'orders', badge: 3 },
    { key: 'neighbor', label: '동네', icon: 'neighbor', badge: '받은 요청' },
    { key: 'products', label: '상품', icon: 'products', badge: 0 },
    { key: 'desk', label: '응대', icon: 'desk', badge: 120 },
  ] as const;

  it('masks each badged icon with the badge hole', async () => {
    await render(
      <FloatingTabBar items={items} value="home" onValueChange={() => {}} />
    );
    const tree = screen.toJSON() as unknown as Node;
    expect(holes(tree)).toEqual([
      { x: 14, y: -6, width: 22, height: 18, rx: 9 },
      { x: 16, y: -6, width: 18, height: 18, rx: 9 },
      { x: 17.5, y: -2.5, width: 9, height: 9, rx: 4.5 },
      { x: 10.75, y: -6, width: 28.5, height: 18, rx: 9 },
    ]);
    const masks = find(tree, (n) => n.type === 'RNSVGMask');
    const groups = find(
      tree,
      (n) => n.type === 'RNSVGGroup' && typeof n.props.mask === 'string'
    );
    expect(masks).toHaveLength(4);
    expect(groups.map((g) => g.props.mask)).toEqual(
      masks.map((m) => m.props.name)
    );
    expect(new Set(masks.map((m) => m.props.name)).size).toBe(4);
    for (const group of groups)
      expect(
        find(group, (n) => n.type === 'RNSVGPath').map((n) => n.props.testID)
      ).toHaveLength(1);
  });

  it('draws the badge box over the hole in primary with white tabular 600 digits', async () => {
    await render(
      <FloatingTabBar items={items} value="home" onValueChange={() => {}} />
    );
    const counts = screen.getAllByTestId('tab-count');
    expect(counts).toHaveLength(3);
    expect(flat(counts[0]!)).toMatchObject({
      left: 15,
      top: -5,
      width: 20,
      height: 16,
      borderRadius: t.radius.full,
      backgroundColor: t.colors.primary,
    });
    expect(flat(counts[0]!).borderWidth).toBeUndefined();
    expect(flat(within(counts[0]!).getByText('12'))).toMatchObject({
      fontSize: 11,
      fontWeight: t.weight.strong,
      fontVariant: ['tabular-nums'],
      color: t.colors.primaryForeground,
    });
    expect(screen.getByText('99+')).toBeTruthy();
    expect(flat(screen.getByTestId('tab-badge'))).toMatchObject({
      left: 18.5,
      top: -1.5,
      width: 7,
      height: 7,
      backgroundColor: t.colors.primary,
    });
  });

  it('leaves icons without a badge unmasked', async () => {
    await render(
      <FloatingTabBar
        items={[{ key: 'products', label: '상품', icon: 'products', badge: 0 }]}
        value="products"
        onValueChange={() => {}}
      />
    );
    const tree = screen.toJSON() as unknown as Node;
    expect(find(tree, (n) => n.type === 'RNSVGMask')).toHaveLength(0);
    expect(screen.queryByTestId('tab-count')).toBeNull();
  });
});

describe('header bell cut-out', () => {
  it('cuts the bell under the count', async () => {
    await render(
      <HeaderIcon icon={BellGlyph} label="알림" badge={7} onPress={() => {}} />
    );
    const tree = screen.toJSON() as unknown as Node;
    expect(holes(tree)).toEqual([
      { x: 16, y: -6, width: 18, height: 18, rx: 9 },
    ]);
    const group = find(
      tree,
      (n) => n.type === 'RNSVGGroup' && typeof n.props.mask === 'string'
    );
    expect(group).toHaveLength(1);
    expect(
      find(group[0]!, (n) => n.type === 'RNSVGPath').length
    ).toBeGreaterThan(0);
    expect(flat(screen.getByTestId('header-count'))).toMatchObject({
      left: 17,
      top: -5,
      width: 16,
      height: 16,
    });
  });

  it('uses the same cut on the store header bell and its dot', async () => {
    await render(
      <>
        <StoreHeader
          name="로마 베이커리"
          action={{
            icon: BellGlyph,
            label: '알림',
            badge: 23,
            onPress: () => {},
          }}
        />
        <HeaderIcon icon={BellGlyph} label="소식" badge onPress={() => {}} />
      </>
    );
    const tree = screen.toJSON() as unknown as Node;
    expect(holes(tree)).toEqual([
      { x: 14, y: -6, width: 22, height: 18, rx: 9 },
      { x: 17.5, y: -2.5, width: 9, height: 9, rx: 4.5 },
    ]);
    expect(screen.getByText('23')).toBeTruthy();
    expect(screen.getByTestId('header-dot')).toBeTruthy();
  });

  it('shows no hole without a badge', async () => {
    await render(
      <HeaderIcon icon={BellGlyph} label="알림" badge={0} onPress={() => {}} />
    );
    const tree = screen.toJSON() as unknown as Node;
    expect(find(tree, (n) => n.type === 'RNSVGMask')).toHaveLength(0);
  });
});
