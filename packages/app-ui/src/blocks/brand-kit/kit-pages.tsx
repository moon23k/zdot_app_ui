import type { ReactNode } from 'react';
import {
  Text as RNText,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Photo } from '../../components/photo/photo';
import type { TypographyKey } from '../../types';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type KitRole = { hex: string; name?: string };

export type KitFont = { family?: string; label: string };

export type KitBrand = {
  name: string;
  logo?: string | null;
  colors: {
    main: KitRole;
    accent: KitRole;
    secondary: KitRole;
    background: KitRole;
    text: KitRole;
  };
  fonts: { title: KitFont; body: KitFont };
  photos: readonly ImageSourcePropType[];
  copy: {
    title: string;
    subtitle: string;
    body: string;
    rows: readonly { title: string; meta: string }[];
  };
  corner: { radius: number; label: string };
  gutter: number;
};

const EDGE = 0.26;
const MARK = 7;
const GAPS = [
  { value: 4, label: '촘촘' },
  { value: 8, label: '기본' },
  { value: 16, label: '넉넉' },
] as const;
const PADS = [
  { value: 6, label: '좁게' },
  { value: 12, label: '기본' },
  { value: 20, label: '넉넉' },
] as const;
const ICONS = [
  'M4 11l8-7 8 7v9H4z',
  'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
  'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4.5-6 8-6s7 2 8 6',
];

const useStyles = makeStyles((t) => ({
  page: { flex: 1, gap: t.space[2] },
  row: { flex: 1, flexDirection: 'row', gap: t.space[2] },
  col: { flex: 1, gap: t.space[2] },
  module: {
    flex: 1,
    overflow: 'hidden',
    padding: t.space[3],
    gap: t.space[2],
    borderRadius: t.radius.sm,
    backgroundColor: t.colors.surface,
  },
  label: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.space[2],
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  icons: { flexDirection: 'row', gap: t.space[4] },
  photo: { flex: 1, borderRadius: t.radius.sm, overflow: 'hidden' },
  fill: { flex: 1 },
  end: { marginLeft: 'auto' },
  f2: { flex: 2 },
  f3: { flex: 3 },
  across: { flexDirection: 'row' },
  down: { flexDirection: 'column' },
  square: { borderRadius: 0 },
  centered: { flex: 1, justifyContent: 'center', gap: t.space[1] },
  spread: { justifyContent: 'space-between' },
  corner: { alignItems: 'flex-end', alignSelf: 'stretch' },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: t.space[1] / 2,
    height: MARK,
  },
  cell: {
    flexBasis: '40%',
    flexGrow: 1,
    height: '45%',
    borderRadius: t.radius.sm / 2,
  },
  list: { flex: 1.2, gap: t.space[3] },
  pill: { height: t.lineWidth.focus },
  stack: { flex: 1, justifyContent: 'space-around' },
  between: { flex: 1, justifyContent: 'space-between' },
  sizes: { flexDirection: 'row', alignItems: 'flex-end', gap: t.space[3] },
  divider: { width: t.lineWidth.hairline, height: t.space[6] },
  deck: {
    flex: 1,
    flexDirection: 'row',
    gap: t.space[3],
    paddingBottom: t.space[2],
  },
  card: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: t.radius.sm,
    borderWidth: t.lineWidth.hairline,
    boxShadow: t.shadow.float,
  },
  head: { paddingBottom: t.space[2] },
  tiles: { flexDirection: 'row', gap: t.space[2] },
  tile: { flex: 1, gap: t.space[2] },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'space-between',
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  thumb: {
    width: t.space[8] + t.space[1],
    height: t.space[8] + t.space[1],
    borderRadius: t.radius.sm,
    overflow: 'hidden',
  },
}));

function useEdge(brand: KitBrand) {
  return withAlpha(brand.colors.main.hex, EDGE);
}

function Ink({
  variant = 'label',
  color,
  family,
  lines = 1,
  style,
  children,
}: {
  variant?: TypographyKey;
  color: string;
  family?: string;
  lines?: number;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
}) {
  const t = useTheme();
  const type = t.typography[variant];
  return (
    <RNText
      maxFontSizeMultiplier={t.maxFontScale}
      numberOfLines={lines}
      style={[
        {
          fontSize: type.fontSize,
          lineHeight: type.lineHeight,
          letterSpacing: type.letterSpacing,
          fontFamily: family ?? t.fontFamily,
          fontWeight: t.weight.regular,
          color,
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}

function Small({ children, color }: { children: ReactNode; color?: string }) {
  const t = useTheme();
  return (
    <Ink variant="caption" color={color ?? t.colors.faint}>
      {children}
    </Ink>
  );
}

function Label({ name, value }: { name: string; value?: string }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.label}>
      <Small color={t.colors.mutedForeground}>{name}</Small>
      {value ? <Small>{value}</Small> : null}
    </View>
  );
}

function Module({
  brand,
  style,
  children,
}: {
  brand: KitBrand;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const t = useTheme();
  const s = useStyles();
  const edge = useEdge(brand);
  return (
    <View
      style={[
        s.module,
        { boxShadow: `inset 0px 0px 0px ${t.lineWidth.hairline}px ${edge}` },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function KitMark({ brand, size }: { brand: KitBrand; size: number }) {
  const t = useTheme();
  if (brand.logo) {
    return (
      <Photo
        source={{ uri: brand.logo }}
        radius={0}
        resizeMode="contain"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <RNText
      maxFontSizeMultiplier={t.maxFontScale}
      numberOfLines={1}
      adjustsFontSizeToFit
      style={{
        maxWidth: size * 2,
        fontSize: size * 0.3,
        lineHeight: size * 0.4,
        fontFamily: brand.fonts.title.family ?? t.fontFamily,
        fontWeight: t.weight.regular,
        color: brand.colors.main.hex,
      }}
    >
      {brand.name}
    </RNText>
  );
}

function Icons({ color }: { color: string }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.icons}>
      {ICONS.map((d) => (
        <Svg
          key={d}
          width={t.iconSize.lg}
          height={t.iconSize.lg}
          viewBox="0 0 24 24"
        >
          <Path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={t.iconStroke.lg}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </Svg>
      ))}
    </View>
  );
}

function Marker({ brand }: { brand: KitBrand }) {
  const t = useTheme();
  const s = useStyles();
  const [head, ...rest] = brand.copy.subtitle.split(' ');
  return (
    <View style={s.line}>
      <View>
        <View
          style={[s.bar, { backgroundColor: brand.colors.secondary.hex }]}
        />
        <Ink variant="bodyLg" color={brand.colors.text.hex}>
          {head}
        </Ink>
      </View>
      {rest.length ? (
        <Ink
          variant="bodyLg"
          color={brand.colors.text.hex}
          style={{ marginLeft: -t.space[2] }}
        >
          {rest.join(' ')}
        </Ink>
      ) : null}
    </View>
  );
}

function Rule({ color }: { color: string }) {
  const s = useStyles();
  return <View style={[s.pill, { backgroundColor: color }]} />;
}

function Shot({
  source,
  style,
}: {
  source?: ImageSourcePropType;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  return (
    <View style={[s.photo, style]}>
      {source ? <Photo source={source} radius={0} style={s.fill} /> : null}
    </View>
  );
}

export function KitColorPage({ brand }: { brand: KitBrand }) {
  const t = useTheme();
  const s = useStyles();
  const { main, accent, secondary, background, text } = brand.colors;
  return (
    <View style={s.page}>
      <View style={s.row}>
        <Module brand={brand} style={s.between}>
          <KitMark brand={brand} size={t.space[16] + t.space[5]} />
          <View>
            {brand.logo ? (
              <Ink
                variant="title"
                color={main.hex}
                family={brand.fonts.title.family}
              >
                {brand.name}
              </Ink>
            ) : null}
            <Label name="메인" value={main.name} />
          </View>
        </Module>
        <View style={s.col}>
          <Module brand={brand} style={s.between}>
            <Label name="강조" value={accent.name} />
            <Icons color={accent.hex} />
          </Module>
          <Module brand={brand} style={s.between}>
            <Label name="보조" value={secondary.name} />
            <Marker brand={brand} />
          </Module>
        </View>
      </View>
      <Module
        brand={brand}
        style={[s.line, { backgroundColor: background.hex }]}
      >
        <View style={[s.fill, s.between]}>
          <View>
            <Ink
              variant="title"
              color={main.hex}
              family={brand.fonts.title.family}
            >
              {brand.copy.title}
            </Ink>
            <Ink variant="body" color={accent.hex}>
              {brand.copy.subtitle}
            </Ink>
          </View>
          <View style={{ gap: t.space[1] }}>
            {brand.copy.rows.slice(1, 2).map((row) => (
              <View key={row.title}>
                <Small color={accent.hex}>{row.meta}</Small>
                <Ink color={text.hex}>{row.title}</Ink>
              </View>
            ))}
          </View>
        </View>
        <View style={[s.between, s.corner]}>
          <Small>
            {background.name ? `배경 · ${background.name}` : '배경'}
          </Small>
          <KitMark brand={brand} size={t.space[16] + t.space[2]} />
        </View>
      </Module>
      <View style={s.row}>
        <Module brand={brand} style={s.between}>
          <Label name="글자" value={text.name} />
          <Ink color={text.hex} lines={3} family={brand.fonts.body.family}>
            {brand.copy.body}
          </Ink>
          <Icons color={text.hex} />
        </Module>
        <Module brand={brand} style={s.between}>
          <View style={{ gap: t.space[1] }}>
            <Ink
              variant="title"
              color={main.hex}
              family={brand.fonts.title.family}
            >
              {brand.copy.title}
            </Ink>
            <Ink variant="body" color={accent.hex}>
              {brand.copy.subtitle}
            </Ink>
            <Rule color={accent.hex} />
            <Ink color={text.hex} lines={2} family={brand.fonts.body.family}>
              {brand.copy.body}
            </Ink>
          </View>
          <Small>제목 · 부제 · 본문</Small>
        </Module>
      </View>
    </View>
  );
}

export function KitLogoPage({ brand }: { brand: KitBrand }) {
  const t = useTheme();
  const s = useStyles();
  const edge = useEdge(brand);
  return (
    <View style={s.page}>
      <Module brand={brand} style={s.f3}>
        <Label name="기본" value="흰 바탕" />
        <View style={s.center}>
          <KitMark brand={brand} size={t.space[16] * 2 + t.space[5]} />
        </View>
      </Module>
      <View style={[s.row, s.f2]}>
        <Module
          brand={brand}
          style={{ backgroundColor: brand.colors.background.hex }}
        >
          <Label name="배경 바탕" />
          <View style={s.center}>
            <KitMark brand={brand} size={t.space[16] + t.space[8]} />
          </View>
        </Module>
        <Module brand={brand} style={s.between}>
          <Label name="크기" />
          <View style={s.sizes}>
            <KitMark brand={brand} size={t.space[12] + t.space[3]} />
            <KitMark brand={brand} size={t.space[8] + t.space[1]} />
            <KitMark brand={brand} size={t.space[5] + t.space[1] / 2} />
          </View>
        </Module>
      </View>
      <Module brand={brand} style={[s.line, s.fill]}>
        <KitMark brand={brand} size={t.space[16]} />
        <View style={[s.divider, { backgroundColor: edge }]} />
        <Ink
          variant="title"
          color={brand.colors.main.hex}
          family={brand.fonts.title.family}
        >
          {brand.name}
        </Ink>
        <View style={s.end}>
          <Small>이름과 함께</Small>
        </View>
      </Module>
    </View>
  );
}

const LEVELS: readonly {
  role: string;
  variant: TypographyKey;
  title: boolean;
}[] = [
  { role: '제목', variant: 'title', title: true },
  { role: '부제', variant: 'bodyLg', title: true },
  { role: '본문', variant: 'label', title: false },
  { role: '보조', variant: 'caption', title: false },
];

export function KitFontPage({ brand }: { brand: KitBrand }) {
  const t = useTheme();
  const s = useStyles();
  const { title, body } = brand.fonts;
  const ink = brand.colors.text.hex;
  return (
    <View style={s.page}>
      <Module brand={brand}>
        <Label name="제목" value={title.label} />
        <View style={s.centered}>
          <Ink variant="screenTitle" color={ink} family={title.family}>
            {brand.copy.title}
          </Ink>
          <Ink variant="bodyLg" color={ink} family={title.family}>
            {brand.name}
          </Ink>
          <Ink variant="bodyLg" color={t.colors.faint} family={title.family}>
            가나다라마바사 ABCDEFG
          </Ink>
        </View>
      </Module>
      <View style={s.row}>
        <Module brand={brand}>
          <Label name="본문" value={body.label} />
          <Ink color={ink} family={body.family} lines={5}>
            {brand.copy.body}
          </Ink>
        </Module>
        <Module brand={brand}>
          <Label name="숫자" value={body.label} />
          <View style={s.centered}>
            <Ink variant="screenTitle" color={ink} family={body.family}>
              12,900원
            </Ink>
            <Ink color={t.colors.faint} family={body.family}>
              0123456789
            </Ink>
          </View>
        </Module>
      </View>
      <Module brand={brand} style={s.stack}>
        {LEVELS.map((level) => (
          <View key={level.role} style={[s.line, s.spread]}>
            <Ink
              variant={level.variant}
              color={ink}
              family={level.title ? title.family : body.family}
              style={s.fill}
            >
              {brand.copy.title}
            </Ink>
            <Small>{level.role}</Small>
          </View>
        ))}
      </Module>
    </View>
  );
}

export function KitMoodPage({ brand }: { brand: KitBrand }) {
  const t = useTheme();
  const s = useStyles();
  const edge = useEdge(brand);
  const [a, b, c, d] = brand.photos;
  const r = Math.min(brand.corner.radius, t.space[6]);
  const span = t.space[16] + t.space[12];
  return (
    <View style={[s.page, s.across]}>
      <View style={s.col}>
        <Shot source={a} style={s.f3} />
        <Module brand={brand} style={s.between}>
          <Label name="테두리" value="얇은 선" />
          <Svg width="100%" height={t.space[6] + t.space[1] / 2}>
            <Rect
              x={0.5}
              y={0.5}
              width={span}
              height={t.space[6]}
              rx={r}
              fill="none"
              stroke={edge}
              strokeWidth={t.lineWidth.hairline}
            />
          </Svg>
        </Module>
        <Shot source={c} style={s.f2} />
      </View>
      <View style={s.col}>
        <Shot source={b} style={s.f2} />
        <Module brand={brand} style={s.between}>
          <Label name="모서리" value={brand.corner.label} />
          <Svg width="100%" height={t.space[6] + t.space[1] / 2}>
            <Path
              d={`M1 ${t.space[6]}V${r + 1}${r > 0 ? `a${r} ${r} 0 0 1 ${r} -${r}` : ''}H${span}`}
              fill="none"
              stroke={brand.colors.main.hex}
              strokeWidth={t.lineWidth.focus}
            />
          </Svg>
        </Module>
        <Shot source={d ?? a} style={s.f3} />
      </View>
    </View>
  );
}

function Card({
  brand,
  source,
}: {
  brand: KitBrand;
  source?: ImageSourcePropType;
}) {
  const s = useStyles();
  const edge = useEdge(brand);
  return (
    <View style={[s.card, { borderColor: edge }]}>
      {source ? <Photo source={source} radius={0} style={s.fill} /> : null}
    </View>
  );
}

export function KitDepthPage({ brand }: { brand: KitBrand }) {
  const t = useTheme();
  const s = useStyles();
  const [a, b, c, d] = brand.photos;
  const ground = { backgroundColor: t.colors.kitBand };
  return (
    <View style={s.page}>
      <Module brand={brand} style={ground}>
        <Label name="선 + 부드러운 그림자" />
        <View style={s.deck}>
          <Card brand={brand} source={a} />
          <Card brand={brand} source={b} />
          <Card brand={brand} source={c} />
        </View>
      </Module>
      <View style={s.row}>
        <Module brand={brand} style={ground}>
          <View style={s.deck}>
            <Card brand={brand} source={d ?? a} />
          </View>
        </Module>
        <Module brand={brand} style={ground}>
          <View style={[s.deck, s.down]}>
            <Card brand={brand} source={b} />
            <Card brand={brand} source={c} />
          </View>
        </Module>
      </View>
    </View>
  );
}

function nearest(list: readonly { value: number }[], value: number) {
  return list.reduce(
    (best, item, i) =>
      Math.abs(item.value - value) < Math.abs((list[best]?.value ?? 0) - value)
        ? i
        : best,
    0
  );
}

function Check({ color, on }: { color: string; on: string }) {
  const t = useTheme();
  const size = t.iconSize.sm + t.space[1] / 2;
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Circle cx={10} cy={10} r={10} fill={color} />
      <Path
        d="M5.5 10.5l3 3 6-6.5"
        fill="none"
        stroke={on}
        strokeWidth={t.lineWidth.focus}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function Compare({
  brand,
  title,
  items,
  picked,
  render,
}: {
  brand: KitBrand;
  title: string;
  items: readonly { value: number; label: string }[];
  picked: number;
  render: (value: number) => ReactNode;
}) {
  const t = useTheme();
  const s = useStyles();
  const main = brand.colors.main.hex;
  return (
    <View style={s.fill}>
      <View style={s.head}>
        <Ink color={t.colors.title}>{title}</Ink>
      </View>
      <View style={[s.tiles, s.fill]}>
        {items.map((item, i) => (
          <Module key={item.value} brand={brand} style={s.tile}>
            {render(item.value)}
            <View style={s.foot}>
              <Small color={i === picked ? main : undefined}>
                {`${item.label} ${item.value}`}
              </Small>
              {i === picked ? (
                <Check color={main} on={brand.colors.background.hex} />
              ) : null}
            </View>
          </Module>
        ))}
      </View>
    </View>
  );
}

export function KitSpacePage({ brand }: { brand: KitBrand }) {
  const t = useTheme();
  const s = useStyles();
  const edge = useEdge(brand);
  const picked = nearest(GAPS, brand.gutter);
  const four = [0, 1, 2, 3].map(
    (i) => brand.photos[i % Math.max(1, brand.photos.length)]
  );
  return (
    <View style={s.page}>
      <Compare
        brand={brand}
        title="칸 사이"
        items={GAPS}
        picked={picked}
        render={(gap) => (
          <View style={[s.grid, { gap, rowGap: gap }]}>
            {four.map((src, i) => (
              <Shot key={i} source={src} style={s.cell} />
            ))}
          </View>
        )}
      />
      <Compare
        brand={brand}
        title="안쪽 여백"
        items={PADS}
        picked={picked}
        render={(pad) => (
          <View
            style={[
              s.fill,
              {
                padding: pad,
                gap: t.space[1],
                borderRadius: t.radius.sm,
                boxShadow: `inset 0px 0px 0px ${t.lineWidth.hairline}px ${edge}`,
              },
            ]}
          >
            <Shot
              source={brand.photos[0]}
              style={{ borderRadius: t.radius.sm / 2 }}
            />
            <Small color={brand.colors.text.hex}>
              {brand.copy.rows[0]?.title}
            </Small>
          </View>
        )}
      />
      <Module brand={brand} style={s.list}>
        <Label name="목록 줄 사이" value={`${t.space[3]}`} />
        {brand.copy.rows.slice(0, 3).map((row, i) => (
          <View key={row.title} style={s.line}>
            <View style={s.thumb}>
              <Shot
                source={brand.photos[i % Math.max(1, brand.photos.length)]}
                style={s.square}
              />
            </View>
            <View style={s.fill}>
              <Ink color={brand.colors.text.hex}>{row.title}</Ink>
            </View>
            <Small>{row.meta}</Small>
          </View>
        ))}
      </Module>
    </View>
  );
}
