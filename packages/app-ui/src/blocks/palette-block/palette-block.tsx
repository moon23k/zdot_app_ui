import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../../components/text/text';
import { makeStyles } from '../../utils/styles';

export type PaletteColors = {
  main: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
};

export type PaletteBlockProps = {
  colors: PaletteColors;
  height?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
};

export type ColorDotsProps = {
  colors: readonly string[];
  size?: 'md' | 'lg';
};

export type PaletteCardProps = {
  name: string;
  colors: readonly string[];
  style?: StyleProp<ViewStyle>;
};

const AREA = { main: 62, secondary: 26, accent: 12, upper: 78, lower: 22 };
const DOT = 20;
const DOT_LG = 32;
const LIGHT = 0.6;

const useStyles = makeStyles((t) => ({
  root: {
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  fill: { flex: 1 },
  upper: { flex: AREA.upper, flexDirection: 'row' },
  lower: { flex: AREA.lower, flexDirection: 'row' },
  main: { flex: AREA.main },
  secondary: { flex: AREA.secondary },
  accent: { flex: AREA.accent },
  background: { flex: AREA.main + AREA.secondary },
  dots: { flexDirection: 'row', gap: t.space[1] },
  dotsLg: { gap: t.space[2] },
  dotLg: { width: DOT_LG, height: DOT_LG },
  card: {
    gap: t.space[4],
    padding: t.space[5],
    borderRadius: t.radius['2xl'],
    backgroundColor: t.colors.tile,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
}));

export function PaletteBlock({
  colors,
  height,
  label = '팔레트',
  style,
}: PaletteBlockProps) {
  const s = useStyles();
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={label}
      style={[s.root, height === undefined ? s.fill : { height }, style]}
    >
      <View style={s.upper}>
        <View style={[s.main, { backgroundColor: colors.main }]} />
        <View style={[s.secondary, { backgroundColor: colors.secondary }]} />
        <View style={[s.accent, { backgroundColor: colors.accent }]} />
      </View>
      <View style={s.lower}>
        <View style={[s.background, { backgroundColor: colors.background }]} />
        <View style={[s.accent, { backgroundColor: colors.text }]} />
      </View>
    </View>
  );
}

export function ColorDots({ colors, size = 'md' }: ColorDotsProps) {
  const s = useStyles();
  const lg = size === 'lg';
  return (
    <View style={[s.dots, lg && s.dotsLg]}>
      {colors.map((color, i) => (
        <View
          key={`${i}-${color}`}
          style={[s.dot, lg && s.dotLg, { backgroundColor: color }]}
        />
      ))}
    </View>
  );
}

function lightness(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  const digits = m?.[1];
  if (!digits) return 0;
  const r = parseInt(digits.slice(0, 2), 16);
  const g = parseInt(digits.slice(2, 4), 16);
  const b = parseInt(digits.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function PaletteCard({ name, colors, style }: PaletteCardProps) {
  const s = useStyles();
  const tint = colors.find((c) => lightness(c) >= LIGHT);
  return (
    <View
      accessibilityRole="summary"
      accessibilityLabel={name}
      style={[s.card, tint ? { backgroundColor: tint } : null, style]}
    >
      <Text variant="display" tone="title" weight="regular" numberOfLines={1}>
        {name}
      </Text>
      <ColorDots colors={colors} size="lg" />
    </View>
  );
}
