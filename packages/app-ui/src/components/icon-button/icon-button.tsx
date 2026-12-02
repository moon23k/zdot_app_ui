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

const SIZE = 40;
const DOT = 8;

const useStyles = makeStyles((t) => ({
  root: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.tile,
  },
  lg: {
    width: t.controlSize.lg,
    height: t.controlSize.lg,
    borderRadius: t.controlSize.lg / 2,
  },
  dot: {
    position: 'absolute',
    top: t.space[2],
    right: t.space[2],
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.tile,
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
      touchHeight={large ? t.controlSize.lg : SIZE}
      onPress={onPress}
      disabled={disabled}
      disabledStyle={{}}
      feedback="small"
      style={[s.root, large && s.lg, style]}
    >
      {renderIcon(icon, {
        color: disabled ? t.icon.disabled : t.colors.secondaryForeground,
        size: large ? t.iconSize.md : (t.iconSize.sm + t.iconSize.md) / 2,
      })}
      {dot ? <View style={s.dot} /> : null}
    </PressableBase>
  );
}
