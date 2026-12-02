import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Text } from '../components/text/text';
import type {
  DetailCanvasEdge,
  DetailCanvasEdgeKind,
} from '../blocks/detail-editor/detail-canvas';
import { detailBlockSpace } from '../blocks/detail-editor/detail-types';
import { haptic } from '../internal/haptics';
import { useReducedMotion } from '../internal/use-reduced-motion';
import { useTheme } from '../theme/theme-provider';
import { withAlpha } from '../utils/color';
import { makeStyles } from '../utils/styles';

export type SpaceHandleProps = {
  edge: DetailCanvasEdge;
  onChange: (value: number) => void;
  onStart?: () => void;
  onEnd?: (value: number) => void;
  label?: string;
  max?: number;
};

const LABELS: Record<DetailCanvasEdgeKind, string> = {
  top: '위 여백',
  bottom: '아래 여백',
  gap: '항목 사이 간격',
};

const MAX = 10;
const ACTIVE_FACE = 0.07;
const IDLE_FACE = 0.05;
const MEASURE = 0.7;
const HALO = 0.1;
const HALO_EDGE = 0.8;
const LINE = 0.75;
const GLOW = 0.3;
const LIFT = 0.12;

export function spaceStep(
  start: number,
  travel: number,
  unit: number,
  max = MAX
): number {
  if (unit <= 0) return start;
  return Math.max(0, Math.min(max, Math.round(start + travel / unit)));
}

const useStyles = makeStyles((t) => ({
  face: { position: 'absolute', left: 0, right: 0 },
  measure: {
    position: 'absolute',
    left: t.space[4],
    width: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cap: { width: t.space[2], height: 1 },
  halo: {
    position: 'absolute',
    width: t.minTouchSize,
    height: t.minTouchSize,
    borderRadius: t.radius.full,
    borderWidth: 1,
  },
  target: {
    width: t.minTouchSize + t.space[4],
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capsule: {
    width: t.space[8] + t.space[1],
    height: t.space[3],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.liftSm,
  },
  line: { width: t.space[3], height: 1, borderRadius: t.radius.full },
  bubble: {
    position: 'absolute',
    bottom: t.minTouchSize + t.space[2],
    minWidth: t.space[10],
    height: t.space[8],
    paddingHorizontal: t.space[3],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.md,
    backgroundColor: t.colors.primary,
  },
  tail: {
    position: 'absolute',
    bottom: -t.space[1],
    width: t.space[2] + t.space[1],
    height: t.space[2] + t.space[1],
    borderRadius: t.radius.sm / 2,
    backgroundColor: t.colors.primary,
    transform: [{ rotate: '45deg' }],
  },
  number: { fontVariant: ['tabular-nums'] },
}));

export function SpaceHandle({
  edge,
  onChange,
  onStart,
  onEnd,
  label,
  max = MAX,
}: SpaceHandleProps) {
  const t = useTheme();
  const s = useStyles();
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);
  const latest = useRef({ edge, onChange, onStart, onEnd, max });
  latest.current = { edge, onChange, onStart, onEnd, max };
  const from = useRef(edge.value);
  const now = useRef(edge.value);
  const lift = useSharedValue(0);

  useEffect(() => {
    lift.value = withTiming(active ? 1 : 0, {
      duration: reduced ? 0 : t.motion.duration.press,
    });
  }, [active, lift, reduced, t]);

  const grow = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + LIFT * lift.value }],
  }));

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .withTestId(`space-gesture-${latest.current.edge.key}`)
        .runOnJS(true)
        .minDistance(1)
        .onBegin(() => {
          const at = latest.current.edge.value;
          from.current = at;
          now.current = at;
          setActive(true);
          latest.current.onStart?.();
        })
        .onUpdate((e) => {
          const { edge: last, max: top, onChange: change } = latest.current;
          const next = spaceStep(from.current, e.translationY, last.unit, top);
          if (next === now.current) return;
          now.current = next;
          haptic('select');
          change(next);
        })
        .onFinalize(() => {
          setActive(false);
          latest.current.onEnd?.(now.current);
        }),
    []
  );

  const center = t.minTouchSize / 2;
  const top =
    edge.kind === 'top'
      ? center
      : edge.kind === 'bottom'
        ? center - edge.band
        : center - edge.band / 2;
  const showFace = active || edge.kind === 'gap';
  const ink = withAlpha(t.colors.primary, MEASURE);
  const name = label ?? LABELS[edge.kind];

  const nudge = (step: number) => {
    const next = Math.max(0, Math.min(max, edge.value + step));
    if (next === edge.value) return;
    onStart?.();
    onChange(next);
    onEnd?.(next);
  };

  return (
    <>
      {showFace ? (
        <View
          pointerEvents="none"
          testID={active ? 'space-face-active' : 'space-face'}
          style={[
            s.face,
            {
              top,
              height: edge.band,
              backgroundColor: active
                ? withAlpha(t.colors.primary, ACTIVE_FACE)
                : withAlpha(t.colors.title, IDLE_FACE),
            },
          ]}
        />
      ) : null}
      {active && edge.band > 0 ? (
        <View
          pointerEvents="none"
          style={[s.measure, { top, height: edge.band, backgroundColor: ink }]}
        >
          <View style={[s.cap, { backgroundColor: ink }]} />
          <View style={[s.cap, { backgroundColor: ink }]} />
        </View>
      ) : null}
      {active ? (
        <View
          pointerEvents="none"
          style={[
            s.halo,
            {
              backgroundColor: withAlpha(t.colors.primary, HALO),
              borderColor: withAlpha(t.colors.surface, HALO_EDGE),
            },
          ]}
        />
      ) : null}
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={name}
          accessibilityValue={{ min: 0, max, now: edge.value }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)
          }
          testID={`space-handle-${edge.key}`}
          style={s.target}
        >
          <Animated.View
            style={[
              s.capsule,
              active && {
                backgroundColor: t.colors.primary,
                boxShadow: `0px 0px 0px ${t.space[1] - 1}px ${t.colors.surface}, 0px 2px 8px ${withAlpha(t.colors.primary, GLOW)}`,
              },
              grow,
            ]}
          >
            <View
              style={[
                s.line,
                {
                  backgroundColor: active
                    ? withAlpha(t.colors.primaryForeground, LINE)
                    : t.colors.arcMuted,
                },
              ]}
            />
            <View
              style={[
                s.line,
                {
                  backgroundColor: active
                    ? withAlpha(t.colors.primaryForeground, LINE)
                    : t.colors.arcMuted,
                },
              ]}
            />
          </Animated.View>
        </View>
      </GestureDetector>
      {active ? (
        <View pointerEvents="none" style={s.bubble}>
          <View style={s.tail} />
          <Text
            variant="label"
            tone="onPrimary"
            weight="medium"
            style={s.number}
          >
            {String(detailBlockSpace(edge.value))}
          </Text>
        </View>
      ) : null}
    </>
  );
}
