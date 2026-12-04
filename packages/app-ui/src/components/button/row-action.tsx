import type { StyleProp, ViewStyle } from 'react-native';
import { Button } from './button';

export type RowActionProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function RowAction({
  label,
  onPress,
  disabled,
  loading,
  accessibilityLabel,
  testID,
  style,
}: RowActionProps) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onPress={onPress}
      disabled={disabled}
      loading={loading}
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      style={style}
    >
      {label}
    </Button>
  );
}
