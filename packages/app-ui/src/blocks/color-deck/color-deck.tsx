import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PanResponder, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { timing } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { pickForeground } from '../../utils/color';
import { makeStyles } from '../../utils/styles';
import { ColorDial, type ColorDialItem } from './color-dial';
import { balanceLines, fitTextStep } from './measure';

export type ColorNoteCard = {
  key: string;
  color: string;
  name: string;
  words: readonly string[];
  modifier: string;
  noun: string;
  nameKo: string;
  mood: string;
  line: string;
  shade: string;
  tone: string;
  light?: readonly [string, string];
};

export type ColorDeckProps = {
  items: readonly ColorNoteCard[];
  value: string | null;
  onValueChange: (key: string) => void;
  families: readonly ColorDialItem[];
  family: string;
  onFamilyChange: (value: string) => void;
  action?: ReactNode;
  inset?: boolean;
};

export type DeckGeometry = {
  height: number;
  side: number;
  card: number;
  face: number;
  front: number;
  open: number;
};

const RATIO = 1.586;
const TOP = 24;
const ROW = 56;
const FRONT_GAP = 8;
const OPEN_GAP = 8;
const OPEN_ROOM = 64;
const END_ROOM = 28;
const PASSED = 3;
const PASSED_PEEK = 7;
const PASSED_INSET = 9;
const PASSED_SHADE = 0.2;
const RULE = 0.32;
const MOOD = 28;
const LINE = 44;
const FOOT = 80;
const DRAG = 8;
const RUBBER = 0.3;
const FLING = 110;
const OPEN_FLING = 60;
const STAGGER = 30;

function clamp(v: number, min: number, max: number) {
  'worklet';
  return Math.min(max, Math.max(min, v));
}

export function deckGeometry(
  width: number,
  height: number,
  side: number
): DeckGeometry {
  const card = Math.max(width - side * 2, 0);
  const face = card / RATIO;
  return {
    height,
    side,
    card,
    face,
    front: face + FRONT_GAP,
    open: Math.max(face, height - TOP - OPEN_ROOM),
  };
}

export function deckEnd(count: number, g: DeckGeometry, opened: boolean) {
  const extra = opened ? g.open + OPEN_GAP - g.front : 0;
  const rows = Math.floor((g.height - TOP - g.front - extra - END_ROOM) / ROW);
  return clamp(count - 1 - rows, 0, Math.max(count - 1, 0));
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1 },
  stage: { flex: 1, overflow: 'hidden' },
  foot: {
    height: FOOT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingRight: t.space[4],
  },
  inset: { paddingLeft: t.space[4] },
  dial: { flex: 1, minWidth: 0 },
  card: {
    position: 'absolute',
    top: 0,
    borderRadius: t.radius['2xl'],
    boxShadow: t.shadow.rise,
  },
  light: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: t.radius['2xl'],
  },
  shade: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: t.radius['2xl'],
    backgroundColor: t.colors.scrim,
  },
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  face: { flex: 1 },
  head: {
    position: 'absolute',
    top: 0,
    left: t.space[5],
    right: t.space[5],
    height: ROW,
    justifyContent: 'center',
  },
  tail: {
    position: 'absolute',
    left: t.space[5],
    right: t.space[5],
    bottom: t.space[5],
  },
  label: {
    position: 'absolute',
    top: t.space[6],
    left: t.space[5],
    right: t.space[5],
  },
  notes: {
    position: 'absolute',
    left: t.space[5],
    right: t.space[5],
    bottom: t.space[5],
  },
  caps: { ...t.typography.caps },
  picked: { fontWeight: t.weight.medium },
  noun: { ...t.typography.posterXs, marginTop: t.space[2] },
  nameKo: { ...t.typography.subhead, marginTop: t.space[2] },
  mood: { height: MOOD, justifyContent: 'center' },
  line: { height: LINE, marginTop: t.space[2] },
  body: { ...t.typography.subhead },
  rule: {
    height: t.lineWidth.hairline,
    marginTop: t.space[4],
    marginBottom: t.space[3],
    opacity: RULE,
  },
  small: { ...t.typography.caption },
}));

type Slots = {
  pos: SharedValue<number>;
  slotA: SharedValue<number>;
  growA: SharedValue<number>;
  slotB: SharedValue<number>;
  growB: SharedValue<number>;
  enter: SharedValue<number>;
};

type Rise = { each: number; total: number };

type CardProps = {
  item: ColorNoteCard;
  index: number;
  picked: boolean;
  opened: boolean;
  slots: Slots;
  g: DeckGeometry;
  rise: Rise;
  onPress: (index: number) => void;
};

function DeckCard({
  item,
  index,
  picked,
  opened,
  slots,
  g,
  rise,
  onPress,
}: CardProps) {
  const t = useTheme();
  const s = useStyles();
  const ink = pickForeground(item.color, t.colors.foreground, t.colors.surface);
  const inner = g.card - t.space[5] * 2;
  const text = useMemo(() => {
    const mood = fitTextStep([item.mood], inner, [
      t.typography.title,
      t.typography.question,
      t.typography.body,
    ]);
    return {
      name: fitTextStep(item.words, inner, [
        t.typography.poster,
        t.typography.posterMd,
        t.typography.posterSm,
      ]),
      mood: { ...mood, fontWeight: t.weight.regular },
      line: balanceLines(item.line, inner, t.typography.subhead),
    };
  }, [item.words, item.mood, item.line, inner, t]);

  const { pos, slotA, growA, slotB, growB, enter } = slots;

  const grown = useDerivedValue(
    () =>
      (slotA.value === index ? growA.value : 0) +
      (slotB.value === index ? growB.value : 0)
  );

  const moved = useAnimatedStyle(() => {
    const rel = index - pos.value;
    let y = TOP + rel * ROW + (g.front - ROW) * Math.min(rel, 1);
    let inset = 0;
    let opacity = 1;
    if (rel < 0) {
      const k = Math.min(-rel, PASSED);
      y = TOP - k * PASSED_PEEK;
      inset = k * PASSED_INSET;
      opacity = clamp(PASSED + 1 + rel, 0, 1);
    }
    const grow = grown.value;
    const push =
      (slotA.value >= 0 && index > slotA.value ? growA.value : 0) +
      (slotB.value >= 0 && index > slotB.value ? growB.value : 0);
    y += push * (g.open + OPEN_GAP - g.front);
    const e = clamp(
      (enter.value * rise.total - index * STAGGER) / rise.each,
      0,
      1
    );
    y += (1 - e) ** 3 * (g.height + ROW);
    return {
      left: g.side + inset,
      width: g.card - inset * 2,
      height: g.face + (g.open - g.face) * grow,
      opacity,
      transform: [{ translateY: y }],
    };
  });

  const shaded = useAnimatedStyle(() => {
    const rel = index - pos.value;
    const k = rel < 0 ? Math.min(-rel, PASSED) : 0;
    return { opacity: k * PASSED_SHADE * (1 - grown.value) };
  });

  const headed = useAnimatedStyle(() => {
    const front = clamp(1 - Math.abs(index - pos.value) * 2, 0, 1);
    return { opacity: (1 - front) * clamp(1 - grown.value * 2, 0, 1) };
  });

  const tailed = useAnimatedStyle(() => {
    const front = clamp(1 - Math.abs(index - pos.value) * 2, 0, 1);
    return { opacity: front * clamp(1 - grown.value * 2, 0, 1) };
  });

  const bodied = useAnimatedStyle(() => ({
    opacity: clamp(grown.value * 2 - 1, 0, 1),
  }));

  const color = { color: ink };

  return (
    <Animated.View style={[s.card, { backgroundColor: item.color }, moved]}>
      {item.light ? (
        <View
          pointerEvents="none"
          style={[
            s.light,
            {
              experimental_backgroundImage: `linear-gradient(155deg, ${item.light[0]}4d 0%, transparent 45%, transparent 55%, ${item.light[1]}5e 100%)`,
            },
          ]}
        />
      ) : null}
      <PressableBase
        accessibilityRole="radio"
        accessibilityLabel={`${item.name}, ${item.nameKo}`}
        accessibilityState={{ selected: picked, expanded: opened }}
        feedback="none"
        onPress={() => onPress(index)}
        style={s.face}
      >
        <Animated.View pointerEvents="none" style={[s.layer, headed]}>
          <View style={s.head}>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[s.caps, picked && !opened && s.picked, color]}
            >
              {item.name}
            </Text>
          </View>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[s.layer, tailed]}>
          <View style={s.tail}>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[s.caps, color]}
            >
              {item.modifier}
            </Text>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[s.noun, color]}
            >
              {item.noun}
            </Text>
          </View>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[s.layer, bodied]}>
          <View style={s.label}>
            {item.words.map((word, i) => (
              <Text
                key={`${i}-${word}`}
                allowFontScaling={false}
                numberOfLines={1}
                style={[text.name, color]}
              >
                {word}
              </Text>
            ))}
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[s.nameKo, color]}
            >
              {item.nameKo}
            </Text>
          </View>
          <View style={s.notes}>
            <View style={s.mood}>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={[text.mood, color]}
              >
                {item.mood}
              </Text>
            </View>
            <View style={s.line}>
              <Text
                allowFontScaling={false}
                numberOfLines={2}
                style={[s.body, color]}
              >
                {text.line}
              </Text>
            </View>
            <View style={[s.rule, { backgroundColor: ink }]} />
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[s.small, color]}
            >
              {item.shade}
            </Text>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[s.small, color]}
            >
              {item.tone}
            </Text>
          </View>
        </Animated.View>
      </PressableBase>
      <Animated.View pointerEvents="none" style={[s.shade, shaded]} />
    </Animated.View>
  );
}

export function ColorDeck({
  items,
  value,
  onValueChange,
  families,
  family,
  onFamilyChange,
  action,
  inset = false,
}: ColorDeckProps) {
  const t = useTheme();
  const s = useStyles();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [out, setOut] = useState(-1);
  const pos = useSharedValue(0);
  const slotA = useSharedValue(-1);
  const growA = useSharedValue(0);
  const slotB = useSharedValue(-1);
  const growB = useSharedValue(0);
  const enter = useSharedValue(0);
  const slots: Slots = { pos, slotA, growA, slotB, growB, enter };
  const g = deckGeometry(size.width, size.height, inset ? t.space[4] : 0);
  const each = t.motion.duration.xlong;
  const rise: Rise = {
    each,
    total: each + STAGGER * Math.max(items.length - 1, 0),
  };
  const ready = size.width > 0 && size.height > 0;
  const signature = items.map((item) => item.key).join('|');
  const opened = useRef(-1);
  const start = useRef(0);
  const first = useRef(true);

  const glide = (target: number) => {
    pos.value = withTiming(target, timing(t, 'move', 'decelerate'));
  };

  const openAt = (index: number) => {
    const item = items[index];
    if (!item) return;
    if (item.key !== value) onValueChange(item.key);
    haptic('select');
    if (opened.current !== index) {
      slotB.value = slotA.value;
      growB.value = withTiming(0, timing(t, 'move'));
      slotA.value = index;
      growA.value = withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(1, timing(t, 'spring', 'decelerate'))
      );
    } else {
      growA.value = withTiming(1, timing(t, 'spring', 'decelerate'));
    }
    opened.current = index;
    setOut(index);
    glide(Math.min(index, deckEnd(items.length, g, true)));
  };

  const close = () => {
    growA.value = withTiming(0, timing(t, 'move'));
    growB.value = withTiming(0, timing(t, 'move'));
    opened.current = -1;
    setOut(-1);
    glide(Math.min(Math.round(pos.value), deckEnd(items.length, g, false)));
  };

  const press = (index: number) => {
    if (opened.current === index) close();
    else openAt(index);
  };

  const settle = (vy: number) => {
    const count = items.length;
    const end = deckEnd(count, g, opened.current >= 0);
    if (opened.current >= 0) {
      const from = Math.round(start.current);
      const step = clamp(
        Math.round(pos.value - (vy * OPEN_FLING) / ROW),
        from - 1,
        from + 1
      );
      const next = clamp(step, 0, count - 1);
      if (next !== opened.current) openAt(next);
      else glide(Math.min(next, end));
      return;
    }
    glide(clamp(Math.round(pos.value - (vy * FLING) / ROW), 0, end));
  };

  const drag = (dy: number) => {
    const end = deckEnd(items.length, g, opened.current >= 0);
    const next = start.current - dy / ROW;
    pos.value =
      next < 0
        ? next * RUBBER
        : next > end
          ? end + (next - end) * RUBBER
          : next;
  };

  const reset = () => {
    const found = items.findIndex((item) => item.key === value);
    cancelAnimation(growA);
    cancelAnimation(growB);
    slotA.value = -1;
    growA.value = 0;
    slotB.value = -1;
    growB.value = 0;
    opened.current = -1;
    setOut(-1);
    pos.value = Math.min(Math.max(found, 0), deckEnd(items.length, g, false));
    enter.value = withSequence(
      withTiming(0, { duration: 0 }),
      withTiming(1, {
        duration: rise.total,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.System,
      })
    );
    if (first.current) {
      first.current = false;
      if (items.length > 0 && (value === null || found >= 0)) {
        openAt(Math.max(found, 0));
      }
    }
  };

  const latest = useRef({ settle, drag, reset });
  latest.current = { settle, drag, reset };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: (_, gs) =>
        Math.abs(gs.dy) > DRAG && Math.abs(gs.dy) > Math.abs(gs.dx),
      onPanResponderGrant: () => {
        cancelAnimation(pos);
        start.current = pos.value;
      },
      onPanResponderMove: (_, gs) => latest.current.drag(gs.dy),
      onPanResponderRelease: (_, gs) => latest.current.settle(gs.vy),
      onPanResponderTerminate: (_, gs) => latest.current.settle(gs.vy),
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  useEffect(() => {
    if (ready) latest.current.reset();
  }, [signature, ready]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  };

  return (
    <View style={s.root}>
      <View
        testID="color-deck"
        accessibilityRole="radiogroup"
        style={s.stage}
        onLayout={onLayout}
        {...pan.panHandlers}
      >
        {ready
          ? items.map((item, index) => (
              <DeckCard
                key={item.key}
                item={item}
                index={index}
                picked={item.key === value}
                opened={index === out}
                slots={slots}
                g={g}
                rise={rise}
                onPress={press}
              />
            ))
          : null}
      </View>
      <View style={[s.foot, inset && s.inset]}>
        <View style={s.dial}>
          <ColorDial
            items={families}
            value={family}
            onValueChange={onFamilyChange}
          />
        </View>
        {action}
      </View>
    </View>
  );
}
