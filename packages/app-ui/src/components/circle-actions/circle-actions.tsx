import { useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { FlushRowContext } from '../../internal/flush-row';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { OverlayShown } from '../../internal/overlay';
import { PressableBase } from '../../internal/pressable-base';
import { useSurface } from '../../internal/surface';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type CircleActionItem = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
};

export type CircleActionsProps = {
  items: readonly CircleActionItem[];
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', alignItems: 'flex-start' },
  item: { flex: 1, alignItems: 'center', gap: t.space[2] },
  circle: {
    width: t.buttonSize.lg,
    height: t.buttonSize.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUpSm,
  },
  onWhite: { backgroundColor: t.colors.tile },
  label: { letterSpacing: 0 },
}));

export function CircleActions({ items, style }: CircleActionsProps) {
  const t = useTheme();
  const s = useStyles();
  const sheet = useContext(OverlayShown) !== null;
  const inCard = useContext(FlushRowContext);
  const surface = useSurface();
  const white = sheet || inCard || surface === 'plain';
  return (
    <View style={[s.root, style]}>
      {items.map((item) => (
        <PressableBase
          key={item.key}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          feedback="small"
          onPress={item.onPress}
          disabled={item.disabled}
          style={s.item}
        >
          <View testID="circle-face" style={[s.circle, white && s.onWhite]}>
            {renderIcon(item.icon, {
              color: t.icon.default,
              size: t.iconSize.lg,
            })}
          </View>
          <Text
            numberOfLines={1}
            variant="caption"
            weight="regular"
            tone="muted"
            style={s.label}
          >
            {item.label}
          </Text>
        </PressableBase>
      ))}
    </View>
  );
}
