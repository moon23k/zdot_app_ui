import { useEffect, useId, useRef, useState, type ComponentRef } from 'react';
import {
  ScrollView,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Text } from '../components/text/text';
import { haptic } from '../internal/haptics';
import {
  renderIcon,
  type IconRenderProps,
  type IconSlot,
} from '../internal/icon';
import { VIEW_BOX, viewStrokeOf } from '../internal/vector-glyph';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { clamp } from './hsl';

export type DialRulerProps = {
  value: number;
  min: number;
  max: number;
  step?: number;
  onValueChange: (value: number) => void;
  startGlyph?: IconSlot;
  endGlyph?: IconSlot;
  formatValue?: (value: number) => string;
  accessibilityLabel: string;
  fadeColor?: string;
  style?: StyleProp<ViewStyle>;
};

const GAP = 9;
const TICK = 1.5;
const SHORT = 11;
const LONG = 22;
const EVERY = 5;
const BAND = 30;
const NEEDLE = 2.5;
const NEEDLE_HEIGHT = 42;
const STAGE = 58;
const FADE = 0.14;

const useStyles = makeStyles((t) => ({
  top: {
    height: t.controlSize.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.layout.screenX,
  },
  figure: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  glyph: {
    width: t.iconSize.lg,
    height: t.iconSize.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: { height: STAGE, marginTop: t.space[2], overflow: 'hidden' },
  band: { height: BAND, marginTop: t.space[1], flexDirection: 'row' },
  cell: {
    width: GAP,
    height: BAND,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  tick: {
    width: TICK,
    height: SHORT,
    borderRadius: TICK / 2,
    backgroundColor: t.colors.input,
  },
  long: { height: LONG, backgroundColor: t.colors.faint },
  needle: {
    position: 'absolute',
    top: 0,
    left: '50%',
    width: NEEDLE,
    height: NEEDLE_HEIGHT,
    marginLeft: -NEEDLE / 2,
    borderRadius: NEEDLE,
    backgroundColor: t.colors.primaryEdge,
  },
  fade: { position: 'absolute', top: 0, left: 0 },
}));

export function CornerSharpGlyph({ color, size }: IconRenderProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}
      fill="none"
      stroke={color}
      strokeWidth={viewStrokeOf(size)}
      strokeLinecap="round"
    >
      <Path d="M5 20V5h15" />
    </Svg>
  );
}

export function CornerRoundGlyph({ color, size }: IconRenderProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}
      fill="none"
      stroke={color}
      strokeWidth={viewStrokeOf(size)}
      strokeLinecap="round"
    >
      <Path d="M5 20v-6a9 9 0 0 1 9-9h6" />
    </Svg>
  );
}

const indexOf = (value: number, min: number, step: number, count: number) =>
  clamp(Math.round((value - min) / step), 0, count - 1);

export function DialRuler({
  value,
  min,
  max,
  step = 1,
  onValueChange,
  startGlyph,
  endGlyph,
  formatValue = (v) => String(v),
  accessibilityLabel,
  fadeColor,
  style,
}: DialRulerProps) {
  const t = useTheme();
  const s = useStyles();
  const id = `dial${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [width, setWidth] = useState(0);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const count = Math.max(1, Math.round((max - min) / step) + 1);
  const at = indexOf(value, min, step, count);
  const told = useRef(at);
  const latest = useRef({ onValueChange, min, step, count });
  latest.current = { onValueChange, min, step, count };

  useEffect(() => {
    if (!width || told.current === at) return;
    told.current = at;
    scroller.current?.scrollTo({ x: at * GAP, animated: false });
  }, [at, width]);

  const onLayout = (e: LayoutChangeEvent) => {
    const next = e.nativeEvent.layout.width;
    if (next === width) return;
    setWidth(next);
    requestAnimationFrame(() =>
      scroller.current?.scrollTo({ x: told.current * GAP, animated: false })
    );
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const {
      onValueChange: change,
      min: lo,
      step: by,
      count: n,
    } = latest.current;
    const next = clamp(
      Math.round(e.nativeEvent.contentOffset.x / GAP),
      0,
      n - 1
    );
    if (next === told.current) return;
    told.current = next;
    haptic('select');
    change(lo + next * by);
  };

  const nudge = (dir: 1 | -1) => {
    const next = clamp(at + dir, 0, count - 1);
    if (next === at) return;
    onValueChange(min + next * step);
  };

  const glyph = (slot: IconSlot | undefined) => (
    <View style={s.glyph}>
      {slot
        ? renderIcon(slot, { color: t.icon.default, size: t.iconSize.lg })
        : null}
    </View>
  );

  const ticks = [];
  for (let i = 0; i < count; i += 1) {
    const major = Math.round((min + i * step) / step) % EVERY === 0;
    ticks.push(
      <View key={i} style={s.cell}>
        <View style={[s.tick, major && s.long]} />
      </View>
    );
  }
  const edge = Math.max(0, width / 2 - GAP / 2);
  const fade = Math.round(width * FADE);
  const tint = fadeColor ?? t.colors.surface;

  return (
    <View style={style}>
      <View style={s.top}>
        {glyph(startGlyph)}
        <Text
          variant="display"
          weight="medium"
          tone="title"
          maxFontSizeMultiplier={1}
          style={s.figure}
        >
          {formatValue(min + at * step)}
        </Text>
        {glyph(endGlyph)}
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{
          min,
          max,
          now: min + at * step,
          text: formatValue(min + at * step),
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) =>
          nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)
        }
        onLayout={onLayout}
        style={s.stage}
      >
        {width > 0 ? (
          <ScrollView
            ref={scroller}
            testID="dial-ruler-track"
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={GAP}
            decelerationRate="fast"
            scrollEventThrottle={16}
            contentOffset={{ x: at * GAP, y: 0 }}
            onScroll={onScroll}
            contentContainerStyle={{ paddingHorizontal: edge }}
          >
            <View style={s.band}>{ticks}</View>
          </ScrollView>
        ) : null}
        {width > 0 ? (
          <Svg width={width} height={STAGE} pointerEvents="none" style={s.fade}>
            <Defs>
              <LinearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0">
                <Stop offset={0} stopColor={tint} stopOpacity={1} />
                <Stop offset={1} stopColor={tint} stopOpacity={0} />
              </LinearGradient>
              <LinearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="0">
                <Stop offset={0} stopColor={tint} stopOpacity={0} />
                <Stop offset={1} stopColor={tint} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect
              x={0}
              y={0}
              width={fade}
              height={STAGE}
              fill={`url(#${id}l)`}
            />
            <Rect
              x={width - fade}
              y={0}
              width={fade}
              height={STAGE}
              fill={`url(#${id}r)`}
            />
          </Svg>
        ) : null}
        <View pointerEvents="none" style={s.needle} />
      </View>
    </View>
  );
}
