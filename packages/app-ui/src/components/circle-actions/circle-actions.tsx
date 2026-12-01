import { View, type StyleProp, type ViewStyle } from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type CircleActionItem = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress?: () => void;
  primary?: boolean;
  disabled?: boolean;
};

export type CircleActionsVariant = 'shortcut' | 'action';

export type CircleActionsProps = {
  items: readonly CircleActionItem[];
  variant?: CircleActionsVariant;
  style?: StyleProp<ViewStyle>;
};

const SHORTCUT = 52;
const ACTION = 56;
const ICON = 22;
const PRIMARY_ICON = 26;
const SHORTCUT_GAP = 7;

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', alignItems: 'flex-start' },
  item: { flex: 1, alignItems: 'center' },
  shortcutItem: { gap: SHORTCUT_GAP },
  actionItem: { gap: t.space[2] },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
  shortcut: {
    width: SHORTCUT,
    height: SHORTCUT,
    backgroundColor: t.colors.surface,
  },
  action: { width: ACTION, height: ACTION, backgroundColor: t.colors.recess },
  primary: { backgroundColor: t.colors.primary },
  shortcutLabel: {
    ...t.typography.caption,
    letterSpacing: 0,
    color: t.colors.mutedForeground,
  },
  actionLabel: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.mutedForeground,
  },
}));

export function CircleActions({
  items,
  variant = 'shortcut',
  style,
}: CircleActionsProps) {
  const t = useTheme();
  const s = useStyles();
  const shortcut = variant === 'shortcut';
  return (
    <View style={[s.root, style]}>
      {items.map((item) => {
        const primary = !shortcut && !!item.primary;
        return (
          <PressableBase
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            feedback="small"
            onPress={item.onPress}
            disabled={item.disabled}
            style={[s.item, shortcut ? s.shortcutItem : s.actionItem]}
          >
            <View
              style={[
                s.circle,
                shortcut ? s.shortcut : s.action,
                primary && s.primary,
              ]}
            >
              {renderIcon(item.icon, {
                color: primary ? t.colors.primaryForeground : t.colors.title,
                size: primary ? PRIMARY_ICON : ICON,
              })}
            </View>
            <Text
              numberOfLines={1}
              style={shortcut ? s.shortcutLabel : s.actionLabel}
            >
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
