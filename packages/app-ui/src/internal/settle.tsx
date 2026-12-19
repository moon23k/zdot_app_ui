import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useTheme } from '../theme/theme-provider';
import type { ThemeTokens } from '../types';
import { curve } from './motion';
import { StackGapContext } from './surface';
import { useReducedMotion } from './use-reduced-motion';

export type LoadPhase = 'wait' | 'skeleton' | 'content';

export type LoadGate = { phase: LoadPhase; fresh: boolean };

type RevealQueue = { request: (reveal: () => void) => () => void };

const WAIT: LoadGate = { phase: 'wait', fresh: false };
const SKELETON: LoadGate = { phase: 'skeleton', fresh: false };
const SHOWN: LoadGate = { phase: 'content', fresh: false };
const REVEALED: LoadGate = { phase: 'content', fresh: true };

const RevealContext = createContext<RevealQueue | null>(null);

function revealQueue(span: number): RevealQueue {
  let last = Number.NEGATIVE_INFINITY;
  let queue: (() => void)[] = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  const flush = () => {
    timer = null;
    last = Date.now();
    const batch = queue;
    queue = [];
    batch.forEach((reveal) => reveal());
  };
  return {
    request(reveal) {
      queue.push(reveal);
      if (timer === null) {
        timer = setTimeout(flush, Math.max(0, last + span - Date.now()));
      }
      return () => {
        queue = queue.filter((item) => item !== reveal);
      };
    },
  };
}

export function RevealScope({ children }: { children: ReactNode }) {
  const t = useTheme();
  const span = t.motion.loading.window;
  const queue = useMemo(() => revealQueue(span), [span]);
  return (
    <RevealContext.Provider value={queue}>{children}</RevealContext.Provider>
  );
}

export function useLoadGate(loading: boolean): LoadGate {
  const t = useTheme();
  const { delay, hold } = t.motion.loading;
  const queue = useContext(RevealContext);
  const [gate, setGate] = useState<LoadGate>(loading ? WAIT : SHOWN);
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    if (loading) {
      shownAt.current = null;
      setGate(WAIT);
      const id = setTimeout(() => {
        shownAt.current = Date.now();
        setGate(SKELETON);
      }, delay);
      return () => clearTimeout(id);
    }
    const since = shownAt.current;
    if (since === null) {
      setGate(SHOWN);
      return;
    }
    let cancel = () => {};
    const reveal = () => {
      shownAt.current = null;
      setGate(REVEALED);
    };
    const settle = () => {
      if (queue) cancel = queue.request(reveal);
      else reveal();
    };
    const left = since + hold - Date.now();
    if (left <= 0) {
      settle();
      return () => cancel();
    }
    const id = setTimeout(settle, left);
    return () => {
      clearTimeout(id);
      cancel();
    };
  }, [loading, delay, hold, queue]);

  return gate;
}

export function revealIn(t: ThemeTokens) {
  return FadeIn.duration(t.motion.duration.long).easing(curve(t, 'decelerate'));
}

export function revealOut(t: ThemeTokens) {
  return FadeOut.duration(t.motion.duration.long).easing(
    curve(t, 'decelerate')
  );
}

const styles = StyleSheet.create({ hidden: { opacity: 0 }, fill: { flex: 1 } });

export function SkeletonSlot({
  gate,
  children,
  style,
}: {
  gate: LoadGate;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const shown = gate.phase === 'skeleton';
  return (
    <Animated.View
      testID={shown ? 'load-skeleton' : 'load-wait'}
      exiting={shown && !reduced ? revealOut(t) : undefined}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[style, shown ? null : styles.hidden]}
    >
      {children}
    </Animated.View>
  );
}

export function RevealSlot({
  gate,
  children,
  style,
}: {
  gate: LoadGate;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const reduced = useReducedMotion();
  return (
    <Animated.View
      testID="load-content"
      entering={gate.fresh && !reduced ? revealIn(t) : undefined}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export function Settle({
  loading,
  skeleton,
  children,
  fill = false,
  style: given,
}: {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  fill?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const gate = useLoadGate(loading);
  const gap = useContext(StackGapContext);
  const style = [fill ? styles.fill : null, gap ? { gap } : null, given];
  return gate.phase === 'content' ? (
    <RevealSlot key="content" gate={gate} style={style}>
      {children}
    </RevealSlot>
  ) : (
    <SkeletonSlot key="skeleton" gate={gate} style={style}>
      {skeleton}
    </SkeletonSlot>
  );
}
