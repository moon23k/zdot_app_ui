import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type ProgressBarProps = {
  done: number;
  total: number;
  label?: string;
  plain?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[2] },
  head: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: t.space[2],
  },
  label: { flex: 1 },
  count: { marginLeft: 'auto', fontVariant: ['tabular-nums'] },
  track: {
    height: 6,
    borderRadius: t.radius.full,
    overflow: 'hidden',
    backgroundColor: t.colors.muted,
  },
  fill: {
    height: '100%',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
  },
}));

export function ProgressBar({
  done,
  total,
  label,
  plain = false,
  style,
}: ProgressBarProps) {
  const s = useStyles();
  const max = Math.max(0, total);
  const now = Math.min(Math.max(0, done), max);
  const ratio = max > 0 ? now / max : 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${label ? `${label}, ` : ''}${max}건 중 ${now}건`}
      accessibilityValue={{ min: 0, max, now }}
      style={[s.root, style]}
    >
      {plain ? null : (
        <View style={s.head}>
          {label ? (
            <Text
              numberOfLines={2}
              tone="title"
              weight="medium"
              style={s.label}
            >
              {label}
            </Text>
          ) : null}
          <Text tone="muted" style={s.count}>
            <Text tone="title" weight="medium">
              {now}
            </Text>
            /{max}
          </Text>
        </View>
      )}
      <View style={s.track}>
        <View style={[s.fill, { width: `${ratio * 100}%` }]} />
      </View>
    </View>
  );
}
