import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Platform,
  StyleSheet,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useTheme } from '../theme/theme-provider';
import { useSwitch } from './motion';
import type { Surface } from './surface';

export type ScrollEdge = { atTop: boolean; more: boolean; down: boolean };

type ScrollState = ScrollEdge & {
  measured: boolean;
  surface?: Surface;
  heading: string;
  headingGone: boolean;
};

export type Scroller =
  | { scrollTo: (to: { y: number; animated: boolean }) => void }
  | { scrollToOffset: (to: { offset: number; animated: boolean }) => void };

export type ScrollReportOptions = {
  surface?: Surface;
  heading?: string;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onContentSizeChange?: (width: number, height: number) => void;
  onLayout?: (event: LayoutChangeEvent) => void;
};

export const DRAG_DISMISS = Platform.OS === 'ios' ? 'interactive' : 'on-drag';

const REST: ScrollState = {
  measured: false,
  atTop: true,
  more: false,
  down: false,
  heading: '',
  headingGone: false,
};

const states = new Map<string, ScrollState>();
const tops = new Map<string, () => void>();
const listeners = new Map<string, Set<() => void>>();

function publish(key: string, next: ScrollState | undefined) {
  const was = states.get(key) ?? REST;
  const now = next ?? REST;
  if (next) states.set(key, next);
  else states.delete(key);
  const same =
    was.measured === now.measured &&
    was.atTop === now.atTop &&
    was.more === now.more &&
    was.down === now.down &&
    was.surface === now.surface &&
    was.heading === now.heading &&
    was.headingGone === now.headingGone;
  if (same) {
    if (next) states.set(key, was);
    return;
  }
  listeners.get(key)?.forEach((listener) => listener());
}

const ScrollKeyContext = createContext<string | null>(null);

export function useScrollKey(): string | null {
  return useContext(ScrollKeyContext);
}

export function ScrollScope({
  scrollKey,
  children,
}: {
  scrollKey: string | null;
  children: ReactNode;
}) {
  return (
    <ScrollKeyContext.Provider value={scrollKey}>
      {children}
    </ScrollKeyContext.Provider>
  );
}

export function scrollToTop(key: string) {
  tops.get(key)?.();
}

export function useScrollState(given?: string): ScrollState {
  const scope = useScrollKey();
  const key = given ?? scope;
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!key) return () => {};
      const set = listeners.get(key) ?? new Set();
      listeners.set(key, set.add(listener));
      return () => {
        set.delete(listener);
        if (!set.size && listeners.get(key) === set) listeners.delete(key);
      };
    },
    [key]
  );
  return useSyncExternalStore(
    subscribe,
    () => (key && states.get(key)) || REST
  );
}

export function useScrollEdge(key?: string): ScrollEdge {
  return useScrollState(key);
}

export function useScrollReport(
  scroller: RefObject<Scroller | null>,
  {
    surface,
    heading = '',
    onScroll,
    onContentSizeChange,
    onLayout,
  }: ScrollReportOptions = {},
  given?: string | null
) {
  const scope = useScrollKey();
  const key = given ?? scope;
  const at = useRef({
    y: 0,
    height: 0,
    content: 0,
    down: false,
    headingEnd: Infinity,
  });
  const report = useCallback(() => {
    if (!key) return;
    const { y, height, content, down, headingEnd } = at.current;
    publish(key, {
      measured: height > 0 && content > 0,
      atTop: y <= 0,
      more: height > 0 && content - height - y > 1,
      down,
      surface,
      heading,
      headingGone: !!heading && y >= headingEnd,
    });
  }, [key, surface, heading]);
  const setHeadingEnd = useCallback(
    (end: number) => {
      at.current.headingEnd = end;
      report();
    },
    [report]
  );
  const restart = useCallback(() => {
    at.current.y = 0;
    at.current.down = false;
    report();
  }, [report]);
  useLayoutEffect(report, [report]);
  useLayoutEffect(() => {
    if (!key) return undefined;
    const toTop = () => {
      const node = scroller.current;
      if (!node) return;
      if ('scrollToOffset' in node) {
        node.scrollToOffset({ offset: 0, animated: true });
      } else node.scrollTo({ y: 0, animated: true });
    };
    tops.set(key, toTop);
    return () => {
      if (tops.get(key) !== toTop) return;
      tops.delete(key);
      publish(key, undefined);
    };
  }, [key, scroller]);
  if (!key) {
    return {
      scrollProps: { onScroll, onContentSizeChange, onLayout },
      setHeadingEnd,
      restart,
    };
  }
  return {
    scrollProps: {
      scrollEventThrottle: 16,
      onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const { contentOffset, contentSize, layoutMeasurement } =
          event.nativeEvent;
        const now = at.current;
        now.height = layoutMeasurement.height;
        now.content = contentSize.height;
        const end = Math.max(0, now.content - now.height);
        const y = Math.min(Math.max(contentOffset.y, 0), end);
        if (y !== now.y) now.down = y > now.y;
        now.y = y;
        report();
        onScroll?.(event);
      },
      onContentSizeChange: (width: number, height: number) => {
        at.current.content = height;
        report();
        onContentSizeChange?.(width, height);
      },
      onLayout: (event: LayoutChangeEvent) => {
        at.current.height = event.nativeEvent.layout.height;
        report();
        onLayout?.(event);
      },
    },
    setHeadingEnd,
    restart,
  };
}

export function ScrolledFill({ scrollKey }: { scrollKey?: string }) {
  const t = useTheme();
  const { atTop } = useScrollState(scrollKey);
  const on = useSwitch(!atTop);
  const fade = useAnimatedStyle(() => ({ opacity: on.value }));
  return (
    <Animated.View
      testID="scrolled-fill"
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: t.colors.muted },
        fade,
      ]}
    />
  );
}
