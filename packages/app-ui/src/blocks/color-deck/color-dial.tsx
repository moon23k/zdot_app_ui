import { useEffect, useRef, useState } from 'react';
import { PanResponder, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { timing } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ColorDialItem = { value: string; label: string; color: string };

export type ColorDialProps = {
  items: readonly ColorDialItem[];
  value: string;
  onValueChange: (value: string) => void;
};

const GAP = 40;
const DOT = 30;
const MARK = 4;
const HEIGHT = 56;
const SHOWN = 3;
const SHRINK = 0.17;
const FADE = 0.2;
const DRAG = 4;
const OVERSHOOT = 0.4;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export function dialPosition(start: number, dx: number, count: number) {
  return clamp(start - dx / GAP, -OVERSHOOT, count - 1 + OVERSHOOT);
}

const useStyles = makeStyles((t) => ({
  root: { height: HEIGHT, overflow: 'hidden' },
  mark: {
    position: 'absolute',
    top: t.space[1],
    width: MARK,
    height: MARK,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.title,
  },
  slot: {
    position: 'absolute',
    top: 0,
    width: GAP,
    height: HEIGHT,
  },
  hit: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: DOT, height: DOT, borderRadius: t.radius.full },
}));

function DialDot({
  item,
  index,
  selected,
  pos,
  center,
  onPress,
}: {
  item: ColorDialItem;
  index: number;
  selected: boolean;
  pos: SharedValue<number>;
  center: number;
  onPress: (index: number) => void;
}) {
  const s = useStyles();
  const moved = useAnimatedStyle(() => {
    const r = index - pos.value;
    const a = Math.min(Math.abs(r), SHOWN);
    return {
      opacity: Math.abs(r) > SHOWN + OVERSHOOT ? 0 : 1 - a * FADE,
      transform: [{ translateX: r * GAP }, { scale: 1 - a * SHRINK }],
    };
  });
  return (
    <Animated.View style={[s.slot, { left: center - GAP / 2 }, moved]}>
      <PressableBase
        accessibilityRole="tab"
        accessibilityLabel={item.label}
        accessibilityState={{ selected }}
        feedback="none"
        onPress={() => onPress(index)}
        style={s.hit}
      >
        <View style={[s.dot, { backgroundColor: item.color }]} />
      </PressableBase>
    </Animated.View>
  );
}

export function ColorDial({ items, value, onValueChange }: ColorDialProps) {
  const t = useTheme();
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    items.findIndex((item) => item.value === value)
  );
  const pos = useSharedValue(index);
  const start = useRef(index);
  const latest = useRef({ items, index, onValueChange, t });
  latest.current = { items, index, onValueChange, t };

  useEffect(() => {
    pos.value = withTiming(index, timing(t, 'move', 'decelerate'));
  }, [index, pos, t]);

  const choose = useRef((next: number) => {
    const now = latest.current;
    const target = clamp(next, 0, now.items.length - 1);
    pos.value = withTiming(target, timing(now.t, 'move', 'decelerate'));
    const item = now.items[target];
    if (item && target !== now.index) {
      haptic('select');
      now.onValueChange(item.value);
    }
  }).current;

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Math.abs(g.dx) > DRAG && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: () => {
        cancelAnimation(pos);
        start.current = pos.value;
      },
      onPanResponderMove: (_, g) => {
        pos.value = dialPosition(
          start.current,
          g.dx,
          latest.current.items.length
        );
      },
      onPanResponderRelease: () => choose(Math.round(pos.value)),
      onPanResponderTerminate: () => choose(Math.round(pos.value)),
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  const onLayout = (e: LayoutChangeEvent) =>
    setWidth(e.nativeEvent.layout.width);
  const center = width / 2;

  return (
    <View
      testID="color-dial"
      accessibilityRole="tablist"
      style={s.root}
      onLayout={onLayout}
      {...pan.panHandlers}
    >
      {width > 0
        ? items.map((item, i) => (
            <DialDot
              key={item.value}
              item={item}
              index={i}
              selected={i === index}
              pos={pos}
              center={center}
              onPress={choose}
            />
          ))
        : null}
      <View style={[s.mark, { left: center - MARK / 2 }]} />
    </View>
  );
}
