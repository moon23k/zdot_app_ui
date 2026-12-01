import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useRowEdge } from '../../internal/flush-row';
import { ChevronGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type LedgerRowProps = {
  icon?: IconSlot;
  title: string;
  caption?: string;
  amount: string;
  muted?: boolean;
  chevron?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const CIRCLE = 40;
const ROW_ONE = 56;
const ROW_TWO = 64;
const ROW_Y = 10;
const TITLE = 16;
const LEADING = 22;
const CAPTION_GAP = 1;
const PLUS = /^\+/;
const MINUS = /^[-−]/;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: ROW_ONE,
    paddingVertical: ROW_Y,
  },
  two: { minHeight: ROW_TWO },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  text: { flex: 1, minWidth: 0 },
  title: {
    ...t.typography.body,
    fontSize: TITLE,
    lineHeight: LEADING,
    color: t.colors.title,
  },
  caption: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    marginTop: CAPTION_GAP,
    color: t.colors.faint,
  },
  amount: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    fontSize: TITLE,
    lineHeight: LEADING,
    fontWeight: '600',
    color: t.colors.title,
  },
  plus: { color: t.colors.success },
  minus: { fontWeight: '500' },
}));

export function LedgerRow({
  icon,
  title,
  caption,
  amount,
  muted = false,
  chevron,
  onPress,
  style,
}: LedgerRowProps) {
  const t = useTheme();
  const s = useStyles();
  useRowEdge(t.space[1] + t.space[1] / 2);
  const plus = PLUS.test(amount.trim());
  const minus = !plus && (muted || MINUS.test(amount.trim()));
  return (
    <PressableBase
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${title}${caption ? `, ${caption}` : ''}, ${amount}`}
      feedback="row"
      onPress={onPress}
      style={[s.row, !!caption && s.two, style]}
    >
      {icon ? (
        <View style={s.circle}>
          {renderIcon(icon, {
            color: t.colors.mutedForeground,
            size: t.iconSize.md,
          })}
        </View>
      ) : null}
      <View style={s.text}>
        <Text numberOfLines={1} style={s.title}>
          {title}
        </Text>
        {caption ? (
          <Text numberOfLines={1} style={s.caption}>
            {caption}
          </Text>
        ) : null}
      </View>
      <RNText
        numberOfLines={1}
        maxFontSizeMultiplier={t.maxFontScale}
        style={[s.amount, plus && s.plus, minus && s.minus]}
      >
        {amount}
      </RNText>
      {(chevron ?? !!onPress) ? (
        <ChevronGlyph color={t.colors.arcMuted} size={t.iconSize.sm} />
      ) : null}
    </PressableBase>
  );
}
