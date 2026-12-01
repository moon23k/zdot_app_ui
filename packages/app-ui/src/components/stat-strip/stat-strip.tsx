import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type StatStripItem = { label: string; value: string };

export type StatStripProps = {
  items: readonly StatStripItem[];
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
}));

export function StatStrip({ items, style }: StatStripProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      {items.slice(0, MAX).map((item, i) => (
        <View
          key={item.label}
          accessible
          accessibilityLabel={`${item.label} ${item.value}`}
          style={[s.cell, i > 0 && s.line]}
        >
          <RNText
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={t.maxFontScale}
            style={s.value}
          >
            {item.value}
          </RNText>
          <RNText
            numberOfLines={1}
            maxFontSizeMultiplier={t.maxFontScale}
            style={s.label}
          >
            {item.label}
          </RNText>
        </View>
      ))}
    </View>
  );
}
