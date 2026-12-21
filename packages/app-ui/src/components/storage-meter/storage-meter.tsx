import { View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type StorageMeterProps = {
  used: string;
  total: string;
  status?: 'danger';
  compact?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  head: { flexDirection: 'row', alignItems: 'baseline', gap: t.space[1] },
}));

export function StorageMeter({
  used,
  total,
  status,
  compact,
  onPress,
  accessibilityLabel,
  style,
}: StorageMeterProps) {
  const s = useStyles();
  const body = (
    <View style={[s.head, style]}>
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
