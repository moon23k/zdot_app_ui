import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import { Won } from '../text/figures';
import { Text } from '../text/text';

export type TotalBarProps = {
  label: string;
  value: string;
  actionLabel: string;
  onAction: () => void;
  loading?: boolean;
  disabled?: boolean;
  onBlocked?: () => void;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingTop: t.layout.footerTop,
    paddingHorizontal: t.layout.screenX,
    borderTopWidth: 1,
    borderTopColor: t.colors.line,
    backgroundColor: t.colors.surface,
  },
  text: { flex: 1, minWidth: 0 },
  label: {
    ...t.typography.label,
    color: t.colors.mutedForeground,
  },
  value: {
    ...t.typography.title,
    fontWeight: '600',
    color: t.colors.title,
  },
}));

export function TotalBar({
  label,
  value,
  actionLabel,
  onAction,
  loading,
  disabled,
  onBlocked,
  bottomInset = 0,
  style,
}: TotalBarProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      style={[
        s.root,
        { paddingBottom: t.layout.footerBottom + bottomInset },
        style,
      ]}
    >
      <View accessible accessibilityLabel={`${label} ${value}`} style={s.text}>
        <Text numberOfLines={1} style={s.label}>
          {label}
        </Text>
        <Text numberOfLines={1} style={s.value}>
          <Won>{value}</Won>
        </Text>
      </View>
      <Button
        size="lg"
        onPress={onAction}
        loading={loading}
        disabled={disabled}
        onBlocked={onBlocked}
      >
        {actionLabel}
      </Button>
    </View>
  );
}
