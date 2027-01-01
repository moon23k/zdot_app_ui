import { useRef } from 'react';
import {
  ScrollView,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { SteadyText } from '../../internal/steady-text';
import { useSlide } from '../../internal/use-slide';
import { useTheme } from '../../theme/theme-provider';
import type { Theme } from '../../types';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type CountTabsItem<T extends string> = {
  value: T;
  label: string;
  count?: number;
  dot?: boolean;
};

export type CountTabsProps<T extends string> = {
  items: readonly CountTabsItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  progress?: SharedValue<number>;
  style?: StyleProp<ViewStyle>;
};

type Spot = { x: number; width: number } | null;

const LINE = 2;
const DOT = 6;
const DOT_SHIFT = -4;

const tabHeight = (t: Theme) => t.listRow.oneLine - t.lineWidth.hairline;
const tabTop = (t: Theme) =>
  Math.floor((tabHeight(t) - t.typography.body.lineHeight) / 2);
const tabBottom = (t: Theme) =>
  tabHeight(t) - t.typography.body.lineHeight - tabTop(t);
const touchReach = (t: Theme) =>
  Math.max(0, Math.ceil((t.minTouchSize - tabHeight(t)) / 2));

const useStyles = makeStyles((t) => ({
  root: {
    borderBottomWidth: t.lineWidth.hairline,
    borderBottomColor: t.colors.line,
  },
  scroll: { marginVertical: -touchReach(t) },
  content: {
    gap: t.space[4],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: touchReach(t),
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: tabTop(t),
    paddingBottom: tabBottom(t),
  },
  line: {
    position: 'absolute',
    left: 0,
    bottom: touchReach(t),
    height: LINE,
    borderRadius: LINE,
    backgroundColor: t.colors.primary,
  },
  dot: {
    position: 'absolute',
    top: tabTop(t),
    right: DOT_SHIFT,
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  label: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    lineHeight: t.typography.body.lineHeight,
    fontWeight: t.weight.regular,
    color: t.colors.mutedForeground,
  },
  labelOn: { color: t.colors.title },
  strong: { fontWeight: t.weight.medium },
  count: { marginLeft: t.space[1] },
}));

export function CountTabs<T extends string>({
  items,
  value,
  onValueChange,
  progress,
  style,
}: CountTabsProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const slide = useSlide(value);
  const placed = useRef<Spot[]>([]);
  const spots = useSharedValue<Spot[]>([]);
  const measure = (key: T, index: number) => (event: LayoutChangeEvent) => {
    slide.measure(key)(event);
    if (!progress) return;
    const { x, width } = event.nativeEvent.layout;
    placed.current[index] = { x, width };
    spots.value = items.map((_, k) => placed.current[k] ?? null);
  };
  const follow = useAnimatedStyle(() => {
    const list = spots.value;
    if (!progress || list.length === 0) return { opacity: 0 };
    const at = Math.min(Math.max(progress.value, 0), list.length - 1);
    const from = Math.floor(at);
    const a = list[from];
    const b = list[Math.min(from + 1, list.length - 1)];
    if (!a || !b) return { opacity: 0 };
    const f = at - from;
    return {
      opacity: 1,
      width: a.width + (b.width - a.width) * f,
      transform: [{ translateX: a.x + (b.x - a.x) * f }],
    };
  });
  return (
    <View style={[s.root, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        style={s.scroll}
        contentContainerStyle={s.content}
      >
        {items.map((item, index) => {
          const selected = item.value === value;
          const dot = !!item.dot;
          const count = item.count ?? 0;
          const name = count > 0 ? `${item.label} ${count}건` : item.label;
          return (
            <PressableBase
              key={item.value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={dot ? `${name}, 새 알림` : name}
              feedback={selected ? 'none' : 'row'}
              touchHeight={tabHeight(t)}
              onPress={() => {
                if (selected) return;
                haptic('select');
                onValueChange(item.value);
              }}
              onLayout={measure(item.value, index)}
              style={s.tab}
            >
              <SteadyText
                selected={selected}
                style={[s.label, selected && s.labelOn]}
                strongStyle={s.strong}
              >
                {item.label}
              </SteadyText>
              {count > 0 ? (
                <Text
                  testID="count-tabs-count"
                  numberOfLines={1}
                  variant="label"
                  tone="muted"
                  style={s.count}
                >
                  {String(count)}
                </Text>
              ) : null}
              {dot ? <View testID="count-tabs-dot" style={s.dot} /> : null}
            </PressableBase>
          );
        })}
        <Animated.View
          pointerEvents="none"
          style={[s.line, progress ? follow : slide.bar]}
        />
      </ScrollView>
    </View>
  );
}
