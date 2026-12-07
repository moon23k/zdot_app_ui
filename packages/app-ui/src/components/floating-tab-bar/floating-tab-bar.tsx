import type { ComponentType, ReactNode } from 'react';
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';
import {
  CutBadge,
  CutMask,
  useBadgeCut,
  type BadgeCut,
} from '../../internal/cut-badge';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { TAB_ICONS, TAB_ICON_VIEW } from '../../internal/tab-icon-pairs';
import { useSlide } from '../../internal/use-slide';
import { useTheme } from '../../theme/theme-provider';
import type { Theme } from '../../types';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type FloatingTabIcon = keyof typeof TAB_ICONS;

export type FloatingTabBarItem<K extends string> = {
  key: K;
  label: string;
  icon: FloatingTabIcon;
  badge?: string | number;
};

export type FloatingTabGlassProps = {
  style: StyleProp<ViewStyle>;
  children: ReactNode;
};

export type FloatingTabBarProps<K extends string> = {
  items: readonly FloatingTabBarItem<K>[];
  value: K;
  onValueChange: (key: K) => void;
  bottomInset?: number;
  glass?: ComponentType<FloatingTabGlassProps>;
  style?: StyleProp<ViewStyle>;
};

function tabHeight(t: Theme) {
  return t.space[2] * 2 + t.iconSize.lg + t.typography.caption.lineHeight;
}

export function floatingTabBarHeight(t: Theme) {
  return tabHeight(t) + t.space[1] * 2;
}

export function floatingTabBarSpace(t: Theme, bottomInset = 0) {
  return bottomInset + t.space[2] + floatingTabBarHeight(t) + t.space[2];
}

const useStyles = makeStyles((t) => ({
  bar: {
    position: 'absolute',
    left: t.space[4],
    right: t.space[4],
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.line,
    boxShadow: t.shadow.lift,
  },
  surface: {
    flexDirection: 'row',
    padding: t.space[1],
    overflow: 'hidden',
    borderRadius: t.radius.full,
  },
  pill: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.glassSelect,
  },
  tab: {
    flex: 1,
    height: tabHeight(t),
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: t.iconSize.lg, height: t.iconSize.lg },
}));

function PlainSurface({ style, children }: FloatingTabGlassProps) {
  return (
    <View testID="tab-bar-surface" style={style}>
      {children}
    </View>
  );
}

function badgeLabel(badge: string | number | undefined) {
  if (typeof badge === 'number') {
    return badge >= 1 ? `새 알림 ${Math.floor(badge)}건` : null;
  }
  return badge || null;
}

function TabGlyph({
  icon,
  selected,
  size,
  cut,
}: {
  icon: FloatingTabIcon;
  selected: boolean;
  size: number;
  cut?: BadgeCut;
}) {
  const t = useTheme();
  const shape = (
    <Path
      testID={selected ? 'tab-icon-fill' : 'tab-icon-line'}
      d={TAB_ICONS[icon][selected ? 'fill' : 'line']}
      fill={selected ? t.colors.secondaryForeground : t.icon.muted}
      transform={`scale(${size / TAB_ICON_VIEW})`}
    />
  );
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {cut ? (
        <>
          <CutMask cut={cut} extent={size} />
          <G mask={`url(#${cut.id})`}>{shape}</G>
        </>
      ) : (
        shape
      )}
    </Svg>
  );
}

function Tab<K extends string>({
  item,
  selected,
  onPress,
  onLayout,
}: {
  item: FloatingTabBarItem<K>;
  selected: boolean;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const note = badgeLabel(item.badge);
  const { shape, cut } = useBadgeCut(item.badge, t.iconSize.lg);
  return (
    <PressableBase
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={note ? `${item.label}, ${note}` : item.label}
      touchHeight={t.minTouchSize}
      feedback="small"
      onPress={onPress}
      onLayout={onLayout}
      style={s.tab}
    >
      <View style={s.icon}>
        <TabGlyph
          icon={item.icon}
          selected={selected}
          size={t.iconSize.lg}
          cut={cut}
        />
        <CutBadge shape={shape} testID="tab-count" dotTestID="tab-badge" />
      </View>
      <Text
        testID="tab-label"
        variant="caption"
        tone={selected ? 'title' : 'secondary'}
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
  glass: Glass,
  style,
}: FloatingTabBarProps<K>) {
  const t = useTheme();
  const s = useStyles();
  const slide = useSlide(value);
  const Surface = Glass ?? PlainSurface;
  return (
    <View
      testID="tab-bar"
      accessibilityRole="tablist"
      style={[s.bar, { bottom: bottomInset + t.space[2] }, style]}
    >
      <Surface style={s.surface}>
        <View
          testID="tab-bar-tint"
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: Glass ? t.colors.glassTint : t.colors.glass },
          ]}
        />
        <Animated.View
          testID="tab-highlight"
          pointerEvents="none"
          style={[s.pill, slide.box]}
        />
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
              onLayout={slide.measure(item.key)}
            />
          );
        })}
      </Surface>
    </View>
  );
}
