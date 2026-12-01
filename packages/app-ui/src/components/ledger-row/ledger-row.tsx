import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useRowEdge } from '../../internal/flush-row';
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
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const TILE = 36;
const TILE_RADIUS = 10;
const ICON = 18;
const ROW_Y = 11;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingVertical: ROW_Y,
  },
  tile: {
    width: TILE,
    height: TILE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: TILE_RADIUS,
    backgroundColor: t.colors.recess,
  },
  text: { flex: 1, minWidth: 0 },
  title: { ...t.typography.body, color: t.colors.title },
  caption: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
  amount: { ...t.typography.body, fontWeight: '600', color: t.colors.title },
  mutedAmount: { color: t.colors.mutedForeground },
}));

export function LedgerRow({
  icon,
  title,
  caption,
  amount,
  muted = false,
  onPress,
  style,
}: LedgerRowProps) {
  const t = useTheme();
  const s = useStyles();
  useRowEdge(t.space[1] + t.space[1] / 2);
  return (
    <PressableBase
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${title}${caption ? `, ${caption}` : ''}, ${amount}`}
      feedback="row"
      onPress={onPress}
      style={[s.row, style]}
    >
      {icon ? (
        <View style={s.tile}>
          {renderIcon(icon, { color: t.colors.mutedForeground, size: ICON })}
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
      <Text numberOfLines={1} style={[s.amount, muted && s.mutedAmount]}>
        {amount}
      </Text>
    </PressableBase>
  );
}
