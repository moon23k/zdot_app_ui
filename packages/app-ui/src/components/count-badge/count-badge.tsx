import { View, type StyleProp, type ViewStyle } from 'react-native';
import { COUNT_MAX, countBadgeText } from '../../internal/count-text';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export { countBadgeText };

export type CountBadgeProps = {
  count: number;
  max?: number;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const SIZE = 18;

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
}));

export function CountBadge({
  count,
  max = COUNT_MAX,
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
      style={[s.badge, style]}
    >
      <Text variant="micro" tone="onPrimary" weight="medium">
        {countBadgeText(count, max)}
      </Text>
    </View>
  );
}
