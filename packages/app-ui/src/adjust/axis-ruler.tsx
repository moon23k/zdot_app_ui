import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Platform,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { Text } from '../components/text/text';
import { haptic } from '../internal/haptics';
import { useReducedMotion } from '../internal/use-reduced-motion';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { AXIS_TAB_SIZE } from './axis-tabs';
import { clamp } from './hsl';

export const AXIS_MIN = 1;
export const AXIS_MAX = 100;
export const AXIS_MID = 50;

export type AxisRulerProps = {
  value: number;
  onChange: (value: number) => void;
  accessibilityLabel: string;
  figure?: boolean;
  style?: StyleProp<ViewStyle>;
};

const STAGE = 42;
const MID = STAGE / 2;
const EVERY = 5;
const TICK = 1.4;
const TICK_REST = 14;
const NEEDLE = 2.6;
const NEEDLE_REST = 30;
const DOT = 1.6;
const DOT_AT = 17;
const QUIET = 0.4;
const LOUD = 0.9;
const HIDE = 0.12;
const REACH = 5.5;
const SPREAD = 4.5;
const BUMP = 4;
const FINE = 11;
const SWIFT = 0.2;
const SWIFT_RANGE = 0.8;
const GRAB = 22;
const NEAR = 3;

const steps = AXIS_MAX - AXIS_MIN;

const useStyles = makeStyles((t) => ({
  root: { height: t.typography.display.lineHeight + t.space[2] + STAGE },
  bare: { height: STAGE },
  figure: {
    position: 'absolute',
    top: 0,
    width: t.space[16],
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  stage: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: STAGE,
  },
}));

const grab = (
  Platform.OS === 'web' ? { touchAction: 'none', cursor: 'grab' } : null
) as ViewStyle | null;

const weights = (n: number) =>
  Array.from(
    { length: n },
    (_, k) => 1 + BUMP * Math.exp(-(((k + 0.5) / SPREAD) ** 2))
  );

export function AxisRuler({
  value: raw,
  onChange,
  accessibilityLabel,
  figure = true,
  style,
}: AxisRulerProps) {
  const t = useTheme();
  const s = useStyles();
  const value = clamp(Math.round(raw), AXIS_MIN, AXIS_MAX);
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [lift, setLift] = useState(0);
  const at = useRef(0);
  const frame = useRef(0);
  const edge = t.space[4] + AXIS_TAB_SIZE / 2;
  const span = Math.max(0, width - edge * 2);
  const latest = useRef({ value, onChange, span, edge, reduced });
  latest.current = { value, onChange, span, edge, reduced };

  const xOf = (u: number) => edge + ((u - AXIS_MIN) / steps) * span;

  const ease = (to: number, ms: number) => {
    cancelAnimationFrame(frame.current);
    if (latest.current.reduced) {
      at.current = to;
      setLift(to);
      return;
    }
    const from = at.current;
    const started = Date.now();
    const run = () => {
      const k = Math.min(1, (Date.now() - started) / ms);
      const next = from + (to - from) * (1 - Math.pow(1 - k, 3));
      at.current = next;
      setLift(next);
      if (k < 1) frame.current = requestAnimationFrame(run);
    };
    run();
  };
  const actions = useRef({ ease });
  actions.current = { ease };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const tell = (next: number) => {
    const { value: now, onChange: change } = latest.current;
    if (next === now) return;
    haptic('select');
    change(next);
  };
  const tellRef = useRef(tell);
  tellRef.current = tell;

  const pan = useMemo(() => {
    let held = 0;
    let moved = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { value: now, span: w, edge: e0 } = latest.current;
        held = now;
        moved = 0;
        if (w > 0) {
          const x = e.nativeEvent.locationX;
          const needle = e0 + ((now - AXIS_MIN) / steps) * w;
          if (Math.abs(x - needle) > GRAB) {
            held = clamp(
              Math.round(AXIS_MIN + ((x - e0) / w) * steps),
              AXIS_MIN,
              AXIS_MAX
            );
            tellRef.current(held);
          }
        }
        actions.current.ease(1, t.motion.duration.base);
      },
      onPanResponderMove: (_, g) => {
        const { span: w } = latest.current;
        const coarse = w > 0 ? w / steps : FINE;
        const k = clamp((Math.abs(g.vx) - SWIFT) / SWIFT_RANGE, 0, 1);
        const per = FINE + (coarse - FINE) * k;
        held = clamp(held + (g.dx - moved) / per, AXIS_MIN, AXIS_MAX);
        moved = g.dx;
        tellRef.current(Math.round(held));
      },
      onPanResponderRelease: () =>
        actions.current.ease(0, t.motion.duration.move),
      onPanResponderTerminate: () =>
        actions.current.ease(0, t.motion.duration.move),
    });
  }, [t.motion.duration.base, t.motion.duration.move]);

  const marks = [];
  let needleX = 0;
  if (span > 0) {
    needleX = xOf(value);
    const left = weights(value - AXIS_MIN);
    const right = weights(AXIS_MAX - value);
    const leftSum = left.reduce((a, b) => a + b, 0);
    const rightSum = right.reduce((a, b) => a + b, 0);
    const leftSpan = needleX - edge;
    const rightSpan = edge + span - needleX;
    const offsets = (list: number[], sum: number, room: number) => {
      const out = [0];
      for (const w of list) out.push(out[out.length - 1]! + (w / sum) * room);
      return out;
    };
    const leftAt = offsets(left, leftSum || 1, leftSpan);
    const rightAt = offsets(right, rightSum || 1, rightSpan);
    const warp = (u: number) =>
      u < value ? needleX - leftAt[value - u]! : needleX + rightAt[u - value]!;
    for (let u = AXIS_MIN; u <= AXIS_MAX; u += 1) {
      if (u === value) continue;
      const base = u % EVERY === 0 || u === AXIS_MIN;
      const near = Math.exp(-((Math.abs(u - value) / REACH) ** 2)) * lift;
      if (!base && near < HIDE) continue;
      const rest = xOf(u);
      const x = rest + (warp(u) - rest) * lift;
      if (base && lift === 0 && Math.abs(x - needleX) < NEAR) continue;
      const h = (TICK_REST * (1 + near)) / 2;
      const tone = QUIET + (LOUD - QUIET) * near;
      marks.push(
        <Line
          key={u}
          x1={x}
          x2={x}
          y1={MID - h}
          y2={MID + h}
          stroke={t.colors.arc}
          strokeOpacity={base ? tone : tone * Math.min(1, QUIET / 2 + near)}
          strokeWidth={TICK}
          strokeLinecap="round"
        />
      );
    }
    if (value !== AXIS_MID) {
      const rest = xOf(AXIS_MID);
      marks.push(
        <Circle
          key="mid"
          cx={rest + (warp(AXIS_MID) - rest) * lift}
          cy={MID + DOT_AT}
          r={DOT}
          fill={t.colors.arcMuted}
        />
      );
    }
  }
  const needle = (NEEDLE_REST + (STAGE - NEEDLE - NEEDLE_REST) * lift) / 2;
  const small =
    t.typography.screenTitle.fontSize / t.typography.display.fontSize;
  const scale = small + (1 - small) * lift;
  const box = t.typography.display.lineHeight;
  const figureLeft = clamp(needleX - t.space[16] / 2, 0, width - t.space[16]);

  return (
    <View
      style={[figure ? s.root : s.bare, style]}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      {figure && span > 0 ? (
        <Text
          variant="display"
          weight="regular"
          maxFontSizeMultiplier={1}
          style={[
            s.figure,
            {
              left: figureLeft,
              transform: [{ translateY: ((1 - scale) * box) / 2 }, { scale }],
            },
          ]}
        >
          {String(value)}
        </Text>
      ) : null}
      <View
        {...pan.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ min: AXIS_MIN, max: AXIS_MAX, now: value }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) =>
          tell(
            clamp(
              value + (e.nativeEvent.actionName === 'increment' ? 1 : -1),
              AXIS_MIN,
              AXIS_MAX
            )
          )
        }
        style={[s.stage, grab]}
      >
        {span > 0 ? (
          <Svg width={width} height={STAGE} pointerEvents="none">
            {marks}
            <Line
              x1={needleX}
              x2={needleX}
              y1={MID - needle}
              y2={MID + needle}
              stroke={t.colors.primary}
              strokeWidth={NEEDLE}
              strokeLinecap="round"
            />
          </Svg>
        ) : null}
      </View>
    </View>
  );
}
