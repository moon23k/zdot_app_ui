import { useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Image,
  PanResponder,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Rect,
  Stop,
  ClipPath,
  G,
} from 'react-native-svg';
import { haptic } from '../../internal/haptics';
import { makeStyles } from '../../utils/styles';
import { DeskButton } from './desk-screen';
import { FloatingCard } from './floating-card';
import { useUnit } from './stage';
import { TintedLogo, type Recolor } from './tinted-logo';

export type TuneSliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  colors: readonly string[];
  knob: string;
  onChange: (value: number) => void;
};

const TRACK = 10;
const KNOB = 28;
const KNOB_DOT = 18;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

const useSliderStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  body: { flex: 1 },
  track: { height: KNOB, justifyContent: 'center' },
  knob: {
    position: 'absolute',
    top: 0,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.raised,
    boxShadow: t.shadow.liftSm,
  },
  dot: { width: KNOB_DOT, height: KNOB_DOT, borderRadius: KNOB_DOT / 2 },
}));

export function TuneSlider({
  label,
  value,
  min,
  max,
  unit = '',
  colors,
  knob,
  onChange,
}: TuneSliderProps) {
  const s = useSliderStyles();
  const [width, setWidth] = useState(0);
  const span = Math.max(1, width - KNOB);
  const latest = useRef({ width, value, min, max, onChange });
  latest.current = { width, value, min, max, onChange };
  const id = `tune${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const pan = useMemo(() => {
    let start = 0;
    const at = (x: number) => {
      const l = latest.current;
      const room = Math.max(1, l.width - KNOB);
      return Math.round(
        l.min + clamp((x - KNOB / 2) / room, 0, 1) * (l.max - l.min)
      );
    };
    const send = (v: number) => {
      if (v !== latest.current.value) {
        haptic('select');
        latest.current.value = v;
        latest.current.onChange(v);
      }
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        start = e.nativeEvent.locationX;
        send(at(start));
      },
      onPanResponderMove: (_, g) => send(at(start + g.dx)),
    });
  }, []);

  const step = (dir: 1 | -1) => {
    const next = clamp(value + dir, min, max);
    if (next !== value) {
      haptic('select');
      onChange(next);
    }
  };

  const x = (v: number) => ((v - min) / (max - min)) * span;
  const stops = colors.map((c, i) => (
    <Stop
      key={`${c}-${i}`}
      offset={colors.length > 1 ? i / (colors.length - 1) : 0}
      stopColor={c}
    />
  ));
  const shown = `${value}${unit}`;

  return (
    <View style={s.row}>
      <DeskButton
        icon="minus"
        label={`${label} 낮추기`}
        onPress={() => step(-1)}
      />
      <View style={s.body}>
        <View
          {...pan.panHandlers}
          onLayout={(e: LayoutChangeEvent) =>
            setWidth(e.nativeEvent.layout.width)
          }
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ min, max, now: value, text: shown }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            step(e.nativeEvent.actionName === 'increment' ? 1 : -1)
          }
          style={s.track}
        >
          {width > 0 ? (
            <Svg width={width} height={TRACK}>
              <Defs>
                <LinearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0">
                  {stops}
                </LinearGradient>
                <ClipPath id={`${id}c`}>
                  <Rect
                    x={0}
                    y={0}
                    width={width}
                    height={TRACK}
                    rx={TRACK / 2}
                  />
                </ClipPath>
              </Defs>
              <G clipPath={`url(#${id}c)`}>
                <Rect
                  x={0}
                  y={0}
                  width={width}
                  height={TRACK}
                  fill={`url(#${id}g)`}
                />
              </G>
            </Svg>
          ) : null}
          {width > 0 ? (
            <View pointerEvents="none" style={[s.knob, { left: x(value) }]}>
              <View style={[s.dot, { backgroundColor: knob }]} />
            </View>
          ) : null}
        </View>
      </View>
      <DeskButton
        icon="plus"
        label={`${label} 높이기`}
        onPress={() => step(1)}
      />
    </View>
  );
}

export type ToneChip = Recolor & { key: string; label: string };

export type TuneBoardProps = {
  uri: string;
  current: { label: string; color: string; tint?: string | null };
  chosen: Recolor & { label: string; color: string };
  hue: Omit<TuneSliderProps, 'min' | 'max' | 'unit'>;
  tone: Omit<TuneSliderProps, 'min' | 'max' | 'unit'>;
  tones: readonly ToneChip[];
  toneKey: string | null;
  onTone: (key: string) => void;
  action: ReactNode;
};

const CURRENT = { width: 150, height: 100 };
const CHOSEN = { width: 176, height: 116 };
const CHIP = { width: 60, height: 40 };
const SWATCH = 12;

const useBoardStyles = makeStyles((t) => ({
  fill: { flex: 1 },
  cards: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[4],
    paddingHorizontal: t.space[4],
  },
  column: { gap: t.space[3] },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: SWATCH / 2 },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[3] },
  image: { width: '100%', height: '100%' },
  panel: {
    overflow: 'hidden',
    borderTopLeftRadius: t.radius['2xl'],
    borderTopRightRadius: t.radius['2xl'],
    paddingHorizontal: t.space[4],
    paddingTop: t.space[5],
    paddingBottom: t.space[2],
    gap: t.space[4],
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.float,
  },
  chips: { flexDirection: 'row', justifyContent: 'center', gap: t.space[2] },
  logo: { flex: 1, alignSelf: 'stretch' },
}));

export function TuneBoard({
  uri,
  current,
  chosen,
  hue,
  tone,
  tones,
  toneKey,
  onTone,
  action,
}: TuneBoardProps) {
  const s = useBoardStyles();
  const u = useUnit();
  return (
    <View style={s.fill}>
      <View style={s.cards}>
        <View style={s.column}>
          <FloatingCard
            width={CURRENT.width * u}
            height={CURRENT.height * u}
            radius="xl"
            tint={current.tint}
            accessibilityLabel={current.label}
          >
            <View style={s.pad}>
              <Image source={{ uri }} resizeMode="contain" style={s.image} />
            </View>
          </FloatingCard>
          <View style={[s.swatch, { backgroundColor: current.color }]} />
        </View>
        <View style={s.column}>
          <FloatingCard
            width={CHOSEN.width * u}
            height={CHOSEN.height * u}
            radius="xl"
            tint={chosen.ground}
            ground={chosen.ground}
            selected
            accessibilityLabel={chosen.label}
          >
            <TintedLogo
              uri={uri}
              mark={current.tint}
              ink={chosen.ink}
              ground={chosen.ground}
              style={s.logo}
            />
          </FloatingCard>
          <View style={[s.swatch, { backgroundColor: chosen.color }]} />
        </View>
      </View>
      <View style={s.panel}>
        <TuneSlider {...hue} min={0} max={360} unit="°" />
        <TuneSlider {...tone} min={1} max={100} />
        <View style={s.chips}>
          {tones.map((chip) => (
            <FloatingCard
              key={chip.key}
              width={CHIP.width * u}
              height={CHIP.height * u}
              radius="lg"
              tint={chip.ground}
              ground={chip.ground}
              selected={chip.key === toneKey}
              onPress={() => onTone(chip.key)}
              accessibilityLabel={chip.label}
            >
              <TintedLogo
                uri={uri}
                mark={current.tint}
                ink={chip.ink}
                ground={chip.ground}
                style={s.logo}
              />
            </FloatingCard>
          ))}
        </View>
        {action}
      </View>
    </View>
  );
}
