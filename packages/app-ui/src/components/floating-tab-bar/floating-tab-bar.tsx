import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { TAB_ICONS } from '../../internal/tab-icon-pairs';
import { useTheme } from '../../theme/theme-provider';
import type { Theme } from '../../types';
import { makeStyles } from '../../utils/styles';
import { CountBadge } from '../count-badge/count-badge';
import { Text } from '../text/text';

export type FloatingTabIcon = keyof typeof TAB_ICONS;

export type FloatingTabBarItem<K extends string> = {
  key: K;
  label: string;
  icon: FloatingTabIcon;
  badge?: string | number;
};

export type FloatingTabBarProps<K extends string> = {
  items: readonly FloatingTabBarItem<K>[];
  value: K;
  onValueChange: (key: K) => void;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
};

export function floatingTabBarSpace(t: Theme, bottomInset = 0) {
  return (
    bottomInset +
    t.lineWidth.hairline +
    t.space[2] * 2 +
    t.iconSize.lg +
    t.space[1] +
    t.typography.caption.lineHeight
  );
}

const useStyles = makeStyles((t) => ({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    paddingTop: t.space[2],
    borderTopWidth: t.lineWidth.hairline,
    borderTopColor: t.colors.line,
    backgroundColor: t.colors.surface,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
  },
  icon: { width: t.iconSize.lg, height: t.iconSize.lg },
  dot: {
    position: 'absolute',
    top: 0,
    right: -t.space[1],
    width: t.space[1] + t.space[1] / 2,
    height: t.space[1] + t.space[1] / 2,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
  },
  count: {
    position: 'absolute',
    top: -t.space[2],
    left: t.iconSize.lg / 2,
  },
}));

function badgeLabel(badge: string | number | undefined) {
  if (typeof badge === 'number') {
    return badge >= 1 ? `새 알림 ${Math.floor(badge)}건` : null;
  }
  return badge || null;
}

function Tab<K extends string>({
  item,
  selected,
  onPress,
}: {
  item: FloatingTabBarItem<K>;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const note = badgeLabel(item.badge);
  return (
    <PressableBase
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={note ? `${item.label}, ${note}` : item.label}
      touchHeight={t.minTouchSize}
      feedback="small"
      onPress={onPress}
      style={s.tab}
    >
      <View style={s.icon}>
        <Image
          testID={selected ? 'tab-icon-fill' : 'tab-icon-line'}
          source={{ uri: TAB_ICONS[item.icon][selected ? 'fill' : 'line'] }}
          style={[
            s.icon,
            {
              tintColor: selected ? t.colors.primary : t.colors.mutedForeground,
            },
          ]}
        />
        {typeof item.badge === 'number' ? (
          <CountBadge
            ring
            count={item.badge}
            testID="tab-count"
            style={s.count}
          />
        ) : item.badge ? (
          <View testID="tab-badge" style={s.dot} />
        ) : null}
      </View>
      <Text
        testID="tab-label"
        variant="caption"
        tone={selected ? 'primary' : 'muted'}
        weight={selected ? 'medium' : 'regular'}
        numberOfLines={1}
      >
        {item.label}
      </Text>
    </PressableBase>
  );
}

export function FloatingTabBar<K extends string>({
  items,
  value,
  onValueChange,
  bottomInset = 0,
  style,
}: FloatingTabBarProps<K>) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      testID="tab-bar"
      accessibilityRole="tablist"
      style={[s.bar, { paddingBottom: t.space[2] + bottomInset }, style]}
    >
      {items.map((item) => {
        const selected = item.key === value;
        return (
          <Tab
            key={item.key}
            item={item}
            selected={selected}
            onPress={() => {
              if (selected) return;
              haptic('select');
              onValueChange(item.key);
            }}
          />
        );
      })}
    </View>
  );
}
