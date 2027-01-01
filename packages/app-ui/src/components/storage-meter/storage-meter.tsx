import { View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

const TONES = [
  'primary',
  'primaryEdge',
  'primaryContainer',
  'faint',
  'arcMuted',
  'input',
] as const;

export type StorageMeterProps = {
  used: string;
  total: string;
  status?: 'danger';
  parts?: readonly number[];
  compact?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[3] },
  head: { flexDirection: 'row', alignItems: 'baseline', gap: t.space[1] },
  track: {
    flexDirection: 'row',
    gap: t.lineWidth.hairline,
    height: t.space[2],
    borderRadius: t.radius.full,
    overflow: 'hidden',
    backgroundColor: t.colors.disabledSurface,
  },
  part: { height: '100%', minWidth: t.space[2] },
  dot: {
    width: t.space[2],
    height: t.space[2],
    borderRadius: t.radius.full,
  },
}));

export function StorageDot({ index }: { index: number }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      testID="storage-dot"
      style={[
        s.dot,
        { backgroundColor: t.colors[TONES[index % TONES.length]!] },
      ]}
    />
  );
}

export function StorageMeter({
  used,
  total,
  status,
  parts,
  compact,
  onPress,
  accessibilityLabel,
  style,
}: StorageMeterProps) {
  const t = useTheme();
  const s = useStyles();
  const head = (
    <View style={parts ? s.head : [s.head, style]}>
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
  );
  const body = parts ? (
    <View style={[s.root, style]}>
      {head}
      <View testID="storage-meter-track" style={s.track}>
        {parts.map((ratio, index) =>
          ratio > 0 ? (
            <View
              key={index}
              testID="storage-meter-part"
              style={[
                s.part,
                {
                  width: `${Math.min(1, ratio) * 100}%`,
                  backgroundColor: t.colors[TONES[index % TONES.length]!],
                },
              ]}
            />
          ) : null
        )}
      </View>
    </View>
  ) : (
    head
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
