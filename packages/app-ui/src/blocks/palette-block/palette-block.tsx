import { View, type StyleProp, type ViewStyle } from 'react-native';
import { CheckDisc } from '../../internal/check-disc';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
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

export type ColorDotsProps = { colors: readonly string[] };

export type PaletteThumb<T extends string = string> = {
  key: T;
  label: string;
  colors: PaletteColors;
};

export type PaletteStripsProps<T extends string = string> = {
  items: readonly PaletteThumb<T>[];
  value: T;
  onValueChange: (key: T) => void;
  style?: StyleProp<ViewStyle>;
};

const STRIP_W = 98;
const STRIP_H = 40;
const STRIP_RADIUS = 14;
const STRIP_RIM = 4;
const STRIP_CHECK = 20;
const STRIP_CHECK_RING = 2.5;
const STRIP_CHECK_OUT = -5 - STRIP_CHECK_RING;
const STRIP_SHARE = [
  ['main', 34],
  ['secondary', 20],
  ['accent', 16],
  ['background', 20],
  ['text', 10],
] as const;

const AREA = { main: 62, secondary: 26, accent: 12, upper: 78, lower: 22 };
const DOT = 20;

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
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  strips: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: t.space[2],
  },
  stripItem: {
    width: STRIP_W + STRIP_RIM * 2,
    flexShrink: 1,
    padding: STRIP_RIM,
    borderRadius: STRIP_RADIUS + STRIP_RIM,
  },
  stripOn: { backgroundColor: t.colors.raised, boxShadow: t.shadow.lift },
  strip: {
    height: STRIP_H,
    flexDirection: 'row',
    borderRadius: STRIP_RADIUS,
    overflow: 'hidden',
  },
  stripCheck: {
    position: 'absolute',
    top: STRIP_CHECK_OUT,
    right: STRIP_CHECK_OUT,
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

export function ColorDots({ colors }: ColorDotsProps) {
  const s = useStyles();
  return (
    <View style={s.dots}>
      {colors.map((color, i) => (
        <View
          key={`${i}-${color}`}
          style={[s.dot, { backgroundColor: color }]}
        />
      ))}
    </View>
  );
}

export function PaletteStrips<T extends string = string>({
  items,
  value,
  onValueChange,
  style,
}: PaletteStripsProps<T>) {
  const s = useStyles();
  return (
    <View accessibilityRole="radiogroup" style={[s.strips, style]}>
      {items.map((item) => {
        const selected = item.key === value;
        return (
          <PressableBase
            key={item.key}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={item.label}
            feedback="small"
            onPress={() => {
              if (selected) return;
              haptic('select');
              onValueChange(item.key);
            }}
            style={[s.stripItem, selected && s.stripOn]}
          >
            <View pointerEvents="none" style={s.strip}>
              {STRIP_SHARE.map(([role, share]) => (
                <View
                  key={role}
                  style={{ flex: share, backgroundColor: item.colors[role] }}
                />
              ))}
            </View>
            {selected ? (
              <CheckDisc
                size={STRIP_CHECK}
                ring={STRIP_CHECK_RING}
                style={s.stripCheck}
              />
            ) : null}
          </PressableBase>
        );
      })}
    </View>
  );
}
