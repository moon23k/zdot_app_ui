import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type PriceChangeProps = {
  from: string;
  to: string;
  unit?: string;
  style?: StyleProp<ViewStyle>;
};

const ARROW = 18;
const NEW_SIZE = 24;
const NEW_LEADING = 30;
const NEW_TRACKING = -0.4;
const GAP = 10;

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', alignItems: 'center', gap: GAP },
  from: {
    ...t.typography.bodyLg,
    color: t.colors.mutedForeground,
    textDecorationLine: 'line-through',
  },
  to: {
    fontSize: NEW_SIZE,
    lineHeight: NEW_LEADING,
    letterSpacing: NEW_TRACKING,
    fontWeight: '600',
    color: t.colors.title,
  },
  unit: {
    ...t.typography.label,
    fontWeight: '500',
    letterSpacing: 0,
    color: t.colors.title,
  },
}));

export function PriceChange({ from, to, unit, style }: PriceChangeProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      accessible
      accessibilityLabel={`${from}에서 ${to}${unit ?? ''}로 변경`}
      style={[s.root, style]}
    >
      <Text numberOfLines={1} style={s.from}>
        {from}
      </Text>
      <ChevronGlyph size={ARROW} color={t.colors.faint} />
      <Text numberOfLines={1} style={s.to}>
        {to}
        {unit ? <Text style={s.unit}>{unit}</Text> : null}
      </Text>
    </View>
  );
}
