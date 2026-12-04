import { type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from './pressable-base';
import { Text, type TextTone } from '../components/text/text';
import { useTheme } from '../theme/theme-provider';

export type TextAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  tone?: 'primary' | 'danger';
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

export type TextActionTone = Extract<
  TextTone,
  'muted' | 'primary' | 'danger' | 'secondary' | 'onDanger' | 'onWarning'
>;

export function TextActionButton({
  action,
  tone,
  style,
}: {
  action: TextAction;
  tone?: TextActionTone;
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
      <Text tone={tone ?? action.tone ?? 'muted'} weight="medium">
        {action.label}
      </Text>
    </PressableBase>
  );
}
