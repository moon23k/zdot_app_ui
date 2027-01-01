import { View, type StyleProp, type ViewStyle } from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type IconButtonProps = {
  icon: IconSlot;
  accessibilityLabel: string;
  onPress?: () => void;
  dot?: boolean;
  size?: 'md' | 'lg';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const DOT = 8;

const useStyles = makeStyles((t) => ({
  root: {
    width: t.controlSize.md,
    height: t.controlSize.md,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUpSm,
  },
  lg: {
    width: t.controlSize.lg,
    height: t.controlSize.lg,
  },
  dot: {
    position: 'absolute',
    top: t.space[2],
    right: t.space[2],
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.background,
    backgroundColor: t.colors.primaryEdge,
  },
}));

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  dot,
  size = 'md',
  disabled,
  style,
}: IconButtonProps) {
  const t = useTheme();
  const s = useStyles();
  const large = size === 'lg';
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      touchHeight={large ? t.controlSize.lg : t.controlSize.md}
      onPress={onPress}
      disabled={disabled}
      disabledStyle={{}}
      feedback="small"
      style={[s.root, large && s.lg, style]}
    >
      {renderIcon(icon, {
        color: disabled ? t.icon.disabled : t.colors.secondaryForeground,
        size: large ? t.iconSize.lg : t.iconSize.md,
      })}
      {dot ? <View style={s.dot} /> : null}
    </PressableBase>
  );
}
