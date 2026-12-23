import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { Text } from '../text/text';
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
  const t = useTheme();
  return (
    <Button
      variant="secondary"
      size="md"
      onPress={onPress}
      disabled={disabled}
      loading={loading}
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      style={[{ paddingHorizontal: t.space[3] + t.space[1] / 2 }, style]}
    >
      <Text numberOfLines={1} variant="label" tone="title" weight="medium">
        {label}
      </Text>
    </Button>
  );
}
