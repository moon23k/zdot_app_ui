import { type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from './pressable-base';
import { Text } from '../components/text/text';
import { useTheme } from '../theme/theme-provider';

export type TextAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function isTextAction(value: unknown): value is TextAction {
  return (
    typeof value === 'object' &&
    value !== null &&
    !('$$typeof' in value) &&
    'label' in value &&
    'onPress' in value
  );
}

export function TextActionButton({
  action,
  style,
}: {
  action: TextAction;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const y = Math.ceil((t.minTouchSize - t.typography.body.lineHeight) / 2);
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={action.accessibilityLabel ?? action.label}
      disabled={action.disabled}
      hitSlop={{ top: y, bottom: y, left: t.space[2], right: t.space[2] }}
      feedback="small"
      onPress={action.onPress}
      style={style}
    >
      <Text tone="primary" weight="medium">
        {action.label}
      </Text>
    </PressableBase>
  );
}
