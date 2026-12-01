import {
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type SegmentedControlItem<T extends string> = {
  value: T;
  label: string;
  icon?: IconSlot;
  weight?: TextStyle['fontWeight'];
  count?: number;
};

export type SegmentedControlProps<T extends string> = {
  items: readonly SegmentedControlItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  size?: 'md' | 'lg';
  tone?: 'neutral' | 'primary';
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    padding: t.space[1] - 1,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.recess,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    gap: t.space[1],
    height: t.space[8] + t.space[1],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg - t.space[1] / 2,
  },
  on: { backgroundColor: t.colors.surface, boxShadow: t.shadow.sm },
  label: {
    fontSize: t.typography.label.fontSize,
    fontFamily: t.fontFamily,
    letterSpacing: t.typography.label.letterSpacing,
    lineHeight: t.typography.label.lineHeight,
    color: t.colors.mutedForeground,
  },
  labelOn: { color: t.colors.title, fontWeight: '600' },
  labelPrimary: { color: t.colors.primary },
  lgRoot: {
    padding: t.space[1],
    borderRadius: t.radius.xl,
  },
  lgItem: {
    height: t.controlSize.sm,
    borderRadius: t.radius.xl - t.space[1],
  },
  lgLabel: {
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    lineHeight: t.typography.body.lineHeight,
  },
  count: { color: t.colors.faint },
}));

export function SegmentedControl<T extends string>({
  items,
  value,
  onValueChange,
  size = 'md',
  tone = 'neutral',
  style,
}: SegmentedControlProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const lg = size === 'lg';
  const primary = tone === 'primary';
  const onColor = primary ? t.colors.primary : t.colors.title;
  const height = lg ? t.controlSize.sm : t.space[8] + t.space[1];
  return (
    <View accessibilityRole="tablist" style={[s.root, lg && s.lgRoot, style]}>
      {items.map((item) => {
        const on = item.value === value;
        const count = item.count ? item.count : null;
        return (
          <PressableBase
            key={item.value}
            feedback="none"
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={
              count === null ? item.label : `${item.label} ${count}`
            }
            touchHeight={height}
            onPress={() => {
              if (!on) onValueChange(item.value);
            }}
            style={[s.item, lg && s.lgItem, on && s.on]}
          >
            {item.icon ? (
              renderIcon(item.icon, {
                color: on ? onColor : t.colors.mutedForeground,
                size: t.iconSize.md,
              })
            ) : (
              <>
                <Text
                  numberOfLines={1}
                  style={[
                    s.label,
                    lg && s.lgLabel,
                    on && s.labelOn,
                    on && primary && s.labelPrimary,
                    item.weight ? { fontWeight: item.weight } : null,
                  ]}
                >
                  {item.label}
                </Text>
                {count === null ? null : (
                  <Text style={[s.label, lg && s.lgLabel, s.count]}>
                    {String(count)}
                  </Text>
                )}
              </>
            )}
          </PressableBase>
        );
      })}
    </View>
  );
}
