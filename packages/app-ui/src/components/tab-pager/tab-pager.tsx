import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { ScrollScope, useScrollKey } from '../../internal/scroll-signal';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { makeStyles } from '../../utils/styles';
import { CountTabs, type CountTabsItem } from '../count-tabs/count-tabs';

export type TabPagerProps<T extends string> = {
  items: readonly CountTabsItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  renderPage: (value: T) => ReactNode;
  header?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  pager: { flex: 1 },
}));

export function TabPager<T extends string>({
  items,
  value,
  onValueChange,
  renderPage,
  header,
  style,
}: TabPagerProps<T>) {
  const s = useStyles();
  const reduced = useReducedMotion();
  const scrollKey = useScrollKey();
  const screen = useWindowDimensions();
  const [width, setWidth] = useState(screen.width);
  const index = Math.max(
    0,
    items.findIndex((item) => item.value === value)
  );
  const [start] = useState(() => ({ x: index * screen.width, y: 0 }));
  const pager = useAnimatedRef<Animated.ScrollView>();
  const progress = useSharedValue(index);
  const span = useSharedValue(width);
  const shown = useSharedValue(index);
  const aim = useSharedValue(-1);
  const [seen, setSeen] = useState<ReadonlySet<T>>(() => new Set([value]));
  const latest = useRef({ items, onValueChange, index });
  latest.current = { items, onValueChange, index };
  const placed = useRef(false);

  const land = (next: number) => {
    const item = latest.current.items[next];
    if (item) latest.current.onValueChange(item.value);
  };

  const onScroll = useAnimatedScrollHandler({
    onBeginDrag: () => {
      aim.value = -1;
    },
    onScroll: (event) => {
      if (span.value <= 0) return;
      const at = event.contentOffset.x / span.value;
      progress.value = at;
      if (aim.value >= 0 && Math.abs(at - aim.value) < 0.01) aim.value = -1;
    },
    onEndDrag: (event) => {
      if (span.value <= 0 || aim.value >= 0) return;
      const at = event.contentOffset.x / span.value;
      const near = Math.round(at);
      if (Math.abs(at - near) > 0.01 || near === shown.value) return;
      shown.value = near;
      runOnJS(land)(near);
    },
    onMomentumEnd: (event) => {
      if (span.value <= 0 || aim.value >= 0) return;
      const near = Math.round(event.contentOffset.x / span.value);
      if (near === shown.value) return;
      shown.value = near;
      runOnJS(land)(near);
    },
  });

  useEffect(() => {
    setSeen((now) => (now.has(value) ? now : new Set(now).add(value)));
    if (shown.value === index) return;
    shown.value = index;
    aim.value = index;
    pager.current?.scrollTo({ x: index * span.value, animated: !reduced });
  }, [value, index, reduced, pager, shown, aim, span]);

  const settle = (contentWidth: number) => {
    const now = latest.current.index;
    if (placed.current || contentWidth < (now + 1) * span.value - 1) return;
    placed.current = true;
    shown.value = now;
    progress.value = now;
    pager.current?.scrollTo({ x: now * span.value, animated: false });
  };

  const place = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (next <= 0 || next === span.value) return;
    span.value = next;
    placed.current = false;
    setWidth(next);
  };

  return (
    <View style={[s.root, style]}>
      {header}
      <CountTabs
        items={items}
        value={value}
        onValueChange={onValueChange}
        progress={progress}
      />
      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        bounces={false}
        overScrollMode="never"
        decelerationRate="fast"
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentOffset={start}
        onScroll={onScroll}
        onLayout={place}
        onContentSizeChange={settle}
        style={s.pager}
      >
        {items.map((item, i) => {
          const current = i === index;
          const near = Math.abs(i - index) <= 1 || seen.has(item.value);
          return (
            <View
              key={item.value}
              testID={`tab-page-${item.value}`}
              accessibilityElementsHidden={!current}
              importantForAccessibility={
                current ? 'auto' : 'no-hide-descendants'
              }
              style={{ width }}
            >
              {near ? (
                <ScrollScope
                  scrollKey={
                    current || !scrollKey
                      ? scrollKey
                      : `${scrollKey}/${item.value}`
                  }
                >
                  {renderPage(item.value)}
                </ScrollScope>
              ) : null}
            </View>
          );
        })}
      </Animated.ScrollView>
    </View>
  );
}
