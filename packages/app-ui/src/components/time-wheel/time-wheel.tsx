import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  ScrollView,
  View,
  type AccessibilityActionEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type TimeRange = { start: string; end: string };

export type TimeSide = 'start' | 'end';

export type TimeWheelProps = {
  value: TimeRange;
  active: TimeSide;
  onActiveChange: (side: TimeSide) => void;
  onValueChange: (value: TimeRange) => void;
  minuteStep?: number;
  startLabel?: string;
  endLabel?: string;
  hourLabel?: string;
  minuteLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const ROW = 40;
const VISIBLE = 3;
const COLUMN = 60;
const HOURS = 24;
const MINUTES = 60;

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[3],
    marginBottom: t.space[3],
  },
  side: { alignItems: 'center' },
  dash: { marginTop: t.typography.caption.lineHeight },
  box: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: t.space[1],
    paddingVertical: t.space[4],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.background,
    overflow: 'hidden',
  },
  band: {
    position: 'absolute',
    left: t.space[2],
    right: t.space[2],
    top: t.space[4] + ROW,
    height: ROW,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.recess,
    boxShadow: t.shadow.softIn,
  },
  wheel: { width: COLUMN, height: ROW * VISIBLE },
  track: { paddingVertical: ROW * ((VISIBLE - 1) / 2) },
  cell: { height: ROW, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: t.opacity.disabled },
}));

const pad = (n: number) => String(n).padStart(2, '0');

function parse(time: string): [number, number] {
  const [h, m] = time.split(':').map((part) => Number(part));
  const hour = Number.isFinite(h) ? Math.min(Math.max(h!, 0), HOURS - 1) : 0;
  const minute = Number.isFinite(m)
    ? Math.min(Math.max(m!, 0), MINUTES - 1)
    : 0;
  return [hour, minute];
}

function Wheel({
  values,
  index,
  onIndexChange,
  label,
}: {
  values: readonly string[];
  index: number;
  onIndexChange: (index: number) => void;
  label: string;
}) {
  const s = useStyles();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const at = useRef<number | null>(null);
  const moving = useRef(false);
  const start = useRef({ x: 0, y: index * ROW }).current;
  const [drag, setDrag] = useState<number | null>(null);
  const last = values.length - 1;
  const focus = drag ?? index;

  useEffect(() => {
    if (at.current === index) return;
    moving.current = at.current !== null;
    scroller.current?.scrollTo({
      x: 0,
      y: index * ROW,
      animated: at.current !== null,
    });
    at.current = index;
  }, [index]);

  const indexOf = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    Math.min(
      Math.max(Math.round(e.nativeEvent.contentOffset.y / ROW), 0),
      last
    );

  const track = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = indexOf(e);
    if (next === focus) return;
    if (!moving.current) haptic('select');
    setDrag(next);
  };

  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = indexOf(e);
    at.current = next;
    setDrag(null);
    if (next !== index) onIndexChange(next);
  };

  const act = (e: AccessibilityActionEvent) => {
    const name = e.nativeEvent.actionName;
    if (name === 'increment' && index < last) onIndexChange(index + 1);
    if (name === 'decrement' && index > 0) onIndexChange(index - 1);
  };

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: values[index] ?? '' }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={act}
      style={s.wheel}
    >
      <ScrollView
        ref={scroller}
        contentOffset={start}
        contentContainerStyle={s.track}
        showsVerticalScrollIndicator={false}
        snapToInterval={ROW}
        decelerationRate="fast"
        scrollEventThrottle={16}
        nestedScrollEnabled
        onScroll={track}
        onScrollBeginDrag={() => {
          moving.current = false;
        }}
        onScrollEndDrag={(e) => {
          if (!e.nativeEvent.velocity?.y) settle(e);
        }}
        onMomentumScrollEnd={settle}
      >
        {values.map((text, i) => (
          <View key={text} style={s.cell}>
            <Text
              variant="title"
              tone={i === focus ? 'title' : 'disabled'}
              weight={i === focus ? 'medium' : undefined}
            >
              {text}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

export function TimeWheel({
  value,
  active,
  onActiveChange,
  onValueChange,
  minuteStep = 5,
  startLabel = '시작',
  endLabel = '종료',
  hourLabel = '시',
  minuteLabel = '분',
  disabled = false,
  style,
}: TimeWheelProps) {
  const s = useStyles();
  const step = Math.min(Math.max(Math.round(minuteStep), 1), MINUTES);
  const hours = Array.from({ length: HOURS }, (_, i) => pad(i));
  const minutes = Array.from({ length: Math.ceil(MINUTES / step) }, (_, i) =>
    pad(i * step)
  );
  const [hour, minute] = parse(value[active]);
  const minuteIndex = Math.min(Math.floor(minute / step), minutes.length - 1);
  const side = active === 'start' ? startLabel : endLabel;

  const write = (h: number, m: number) =>
    onValueChange({ ...value, [active]: `${pad(h)}:${pad(m)}` });

  const head = (key: TimeSide, label: string) => {
    const on = key === active;
    return (
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={`${label} ${value[key]}`}
        accessibilityState={{ selected: on }}
        feedback="small"
        onPress={() => {
          if (on) return;
          haptic('select');
          onActiveChange(key);
        }}
        style={s.side}
      >
        <Text variant="caption" tone="muted">
          {label}
        </Text>
        <Text variant="hero" tone={on ? 'primary' : 'title'}>
          {value[key]}
        </Text>
      </PressableBase>
    );
  };

  return (
    <View
      style={[disabled && s.off, style]}
      pointerEvents={disabled ? 'none' : 'auto'}
      accessibilityElementsHidden={disabled}
      importantForAccessibility={disabled ? 'no-hide-descendants' : 'auto'}
    >
      <View style={s.head}>
        {head('start', startLabel)}
        <Text variant="screenTitle" tone="disabled" style={s.dash}>
          –
        </Text>
        {head('end', endLabel)}
      </View>
      <View style={s.box}>
        <View pointerEvents="none" style={s.band} />
        <Wheel
          values={hours}
          index={hour}
          onIndexChange={(h) => write(h, minuteIndex * step)}
          label={`${side} ${hourLabel}`}
        />
        <Wheel
          values={minutes}
          index={minuteIndex}
          onIndexChange={(i) => write(hour, i * step)}
          label={`${side} ${minuteLabel}`}
        />
      </View>
    </View>
  );
}
