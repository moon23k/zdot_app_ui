import { View, type StyleProp, type ViewStyle } from 'react-native';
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
  caption: { marginTop: CAPTION_GAP },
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
            color: t.icon.default,
            size: t.iconSize.md,
          })}
        </View>
      ) : null}
      <View style={s.text}>
        <Text numberOfLines={1} tone="title">
          {title}
        </Text>
        {caption ? (
          <Text
            numberOfLines={1}
            variant="eyebrow"
            weight="regular"
            tone="muted"
            style={s.caption}
          >
            {caption}
          </Text>
        ) : null}
      </View>
      <Text
        numberOfLines={1}
        tone={plus ? 'success' : 'title'}
        weight={minus ? 'regular' : 'medium'}
      >
        {amount}
      </Text>
      {(chevron ?? !!onPress) ? (
        <ChevronGlyph color={t.icon.muted} size={t.iconSize.sm} />
      ) : null}
    </PressableBase>
  );
}
