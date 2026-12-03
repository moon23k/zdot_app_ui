import { View, type StyleProp, type ViewStyle } from 'react-native';
import { haptic } from '../../internal/haptics';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { nextSingle } from '../../internal/selection';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type ChoiceCardsItem<T extends string> = {
  value: T;
  label: string;
  icon: IconSlot;
  tone?: 'primary' | 'danger';
};

export type ChoiceCardsProps<T extends string> = {
  items: readonly ChoiceCardsItem<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const CARD = 110;

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', gap: t.layout.groupGap },
  card: {
    flex: 1,
    height: CARD,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[3],
    borderRadius: t.radius.xl,
    borderWidth: t.lineWidth.selected,
    borderColor: 'transparent',
    backgroundColor: t.colors.surface,
  },
  primary: { borderColor: t.colors.primary },
  danger: { borderColor: t.colors.danger },
}));

export function ChoiceCards<T extends string>({
  items,
  value,
  onValueChange,
  disabled = false,
  style,
}: ChoiceCardsProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const press = (next: T) => {
    const picked = nextSingle(value, next);
    if (!picked) return;
    haptic('select');
    onValueChange(picked);
  };
  return (
    <View accessibilityRole="radiogroup" style={[s.root, style]}>
      {items.map((item) => {
        const on = item.value === value;
        const tone = item.tone ?? 'primary';
        return (
          <PressableBase
            key={item.value}
            feedback="surface"
            accessibilityRole="radio"
            accessibilityState={{ checked: on, disabled }}
            accessibilityLabel={item.label}
            disabled={disabled}
            onPress={() => press(item.value)}
            style={[s.card, on && s[tone]]}
          >
            {renderIcon(item.icon, {
              color: on
                ? tone === 'danger'
                  ? t.icon.danger
                  : t.icon.accent
                : t.icon.strong,
              size: t.iconSize.lg,
            })}
            <Text variant="bodyLg" tone="title" numberOfLines={1}>
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
