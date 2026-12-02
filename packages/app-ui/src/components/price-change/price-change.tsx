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
const NEW_LEADING = 30;
const NEW_TRACKING = -0.4;
const GAP = 10;

const useStyles = makeStyles(() => ({
  root: { flexDirection: 'row', alignItems: 'center', gap: GAP },
  from: { textDecorationLine: 'line-through' },
  to: { lineHeight: NEW_LEADING, letterSpacing: NEW_TRACKING },
  unit: { letterSpacing: 0 },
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
      <Text numberOfLines={1} variant="bodyLg" tone="muted" style={s.from}>
        {from}
      </Text>
      <ChevronGlyph size={ARROW} color={t.icon.muted} />
      <Text
        numberOfLines={1}
        variant="screenTitle"
        tone="title"
        weight="strong"
        style={s.to}
      >
        {to}
        {unit ? (
          <Text variant="label" tone="title" weight="medium" style={s.unit}>
            {unit}
          </Text>
        ) : null}
      </Text>
    </View>
  );
}
