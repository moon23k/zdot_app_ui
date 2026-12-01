import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type StatStripItem = { label: string; value: string; unit?: string };

export type StatStripProps = {
  items: readonly StatStripItem[];
  layout?: 'center' | 'start';
  style?: StyleProp<ViewStyle>;
};

const VALUE = 22;
const VALUE_LEADING = 28;
const PAD_Y = 18;
const MAX = 4;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    paddingVertical: PAD_Y,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  cell: { flex: 1, minWidth: 0, alignItems: 'center' },
  line: { borderLeftWidth: 1, borderLeftColor: t.colors.muted },
  value: {
    fontFamily: t.fontFamily,
    fontSize: VALUE,
    lineHeight: VALUE_LEADING,
    fontWeight: '600',
    color: t.colors.title,
  },
  label: {
    ...t.typography.eyebrow,
    fontFamily: t.fontFamily,
    fontWeight: '400',
    color: t.colors.mutedForeground,
  },
  startCell: { alignItems: 'flex-start', paddingHorizontal: t.layout.screenX },
  figure: { flexDirection: 'row', alignItems: 'baseline' },
  startValue: {
    fontSize: t.typography.display.fontSize,
    lineHeight: t.typography.display.lineHeight,
    letterSpacing: t.typography.display.letterSpacing,
  },
  unit: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    fontWeight: '500',
    marginLeft: t.space[1] / 2,
    color: t.colors.title,
  },
}));

export function StatStrip({ items, layout = 'center', style }: StatStripProps) {
  const t = useTheme();
  const s = useStyles();
  const start = layout === 'start';
  const label = (item: StatStripItem) => (
    <RNText
      numberOfLines={1}
      maxFontSizeMultiplier={t.maxFontScale}
      style={s.label}
    >
      {item.label}
    </RNText>
  );
  return (
    <View style={[s.root, style]}>
      {items.slice(0, MAX).map((item, i) => (
        <View
          key={item.label}
          accessible
          accessibilityLabel={`${item.label} ${item.value}${item.unit ?? ''}`}
          style={[s.cell, start && s.startCell, i > 0 && s.line]}
        >
          {start ? label(item) : null}
          <View style={s.figure}>
            <RNText
              numberOfLines={1}
              adjustsFontSizeToFit
              maxFontSizeMultiplier={t.maxFontScale}
              style={[s.value, start && s.startValue]}
            >
              {item.value}
            </RNText>
            {item.unit ? (
              <RNText maxFontSizeMultiplier={t.maxFontScale} style={s.unit}>
                {item.unit}
              </RNText>
            ) : null}
          </View>
          {start ? null : label(item)}
        </View>
      ))}
    </View>
  );
}
