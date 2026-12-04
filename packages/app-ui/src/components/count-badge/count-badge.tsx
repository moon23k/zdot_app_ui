import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type CountBadgeProps = {
  count: number;
  max?: number;
  ring?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const SIZE = 18;
const RING_SIZE = 22;
const MAX = 99;

export function countBadgeText(count: number, max = MAX) {
  const whole = Math.floor(count);
  return whole > max ? `${max}+` : String(whole);
}

const useStyles = makeStyles((t) => ({
  badge: {
    minWidth: SIZE,
    height: SIZE,
    paddingHorizontal: t.space[1],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
  },
  ring: {
    minWidth: RING_SIZE,
    height: RING_SIZE,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.surface,
  },
}));

export function CountBadge({
  count,
  max = MAX,
  ring = false,
  testID,
  style,
}: CountBadgeProps) {
  const s = useStyles();
  if (!(Math.floor(count) > 0)) return null;
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${Math.floor(count)}건`}
      style={[s.badge, ring && s.ring, style]}
    >
      <Text variant="micro" tone="onPrimary" weight="medium">
        {countBadgeText(count, max)}
      </Text>
    </View>
  );
}
