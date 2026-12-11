import { View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type StorageMeterTone =
  'primary' | 'primaryEdge' | 'primaryContainer' | 'arc' | 'arcMuted' | 'faint';

export type StorageMeterSegment = {
  key: string;
  label: string;
  value: number;
  display: string;
  tone: StorageMeterTone;
};

export type StorageMeterProps = {
  used: string;
  total: string;
  quota: number;
  segments: readonly StorageMeterSegment[];
  status?: 'warning' | 'danger';
  compact?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const BAR = 8;
const DOT = 8;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[3] },
  head: { flexDirection: 'row', alignItems: 'baseline', gap: t.space[1] },
  bar: {
    height: BAR,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  legend: { gap: t.space[3], paddingTop: t.space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  dot: { width: DOT, height: DOT, borderRadius: t.radius.full },
  label: { flex: 1 },
}));

export function StorageMeter({
  used,
  total,
  quota,
  segments,
  status,
  compact,
  onPress,
  accessibilityLabel,
  style,
}: StorageMeterProps) {
  const t = useTheme();
  const s = useStyles();
  const shown = segments.filter((seg) => seg.value > 0);
  const sum = shown.reduce((acc, seg) => acc + seg.value, 0);
  const scale = quota > 0 ? Math.min(1, quota / Math.max(sum, quota)) : 0;
  const body = (
    <View style={[s.root, style]}>
      <View style={s.head}>
        <Text
          variant={compact ? 'label' : 'title'}
          tone={status ?? 'title'}
          weight="medium"
        >
          {used}
        </Text>
        <Text variant={compact ? 'label' : 'body'} tone="muted">
          / {total}
        </Text>
      </View>
      <View
        style={s.bar}
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(quota > 0 ? Math.min(1, sum / quota) * 100 : 0),
        }}
      >
        {shown.map((seg) => (
          <View
            key={seg.key}
            style={{
              width: `${quota > 0 ? (seg.value / quota) * 100 * scale : 0}%`,
              backgroundColor: t.colors[seg.tone],
            }}
          />
        ))}
      </View>
      {compact ? null : (
        <View style={s.legend}>
          {segments.map((seg) => (
            <View key={seg.key} style={s.row}>
              <View style={[s.dot, { backgroundColor: t.colors[seg.tone] }]} />
              <Text variant="body" tone="foreground" style={s.label}>
                {seg.label}
              </Text>
              <Text variant="body" tone="muted">
                {seg.display}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
  if (!onPress) return body;
  return (
    <PressableBase
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${used} / ${total}`}
    >
      {body}
    </PressableBase>
  );
}
