import { useEffect, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { kstParts } from '../../internal/kst';
import { useTheme } from '../../theme/theme-provider';
import type { TypographyKey } from '../../types';
import { makeStyles } from '../../utils/styles';
import { Text, type TextLayoutStyle } from '../text/text';

export type DueInput = Date | string | number;

export type DueState = {
  text: string;
  overdue: boolean;
  urgent: boolean;
  minutes: number;
};

export type DueTextVariant = Extract<
  TypographyKey,
  'caption' | 'label' | 'body'
>;

export type DueTextProps = {
  due: DueInput;
  now?: DueInput;
  size?: 'md' | 'lg';
  variant?: DueTextVariant;
  style?: StyleProp<TextLayoutStyle>;
};

export type DueBarProps = {
  due: DueInput;
  from: DueInput;
  now?: DueInput;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
};

const MINUTE = 60_000;
const HOUR = 60;
const DAY = 24;
const URGENT = 2 * HOUR;
const FAR = 48 * HOUR;
const DIGITS = /(\d+)/;
const SPAN = /(\d+(?:일|시간|분))/;

export function msOf(value: DueInput) {
  return value instanceof Date
    ? value.getTime()
    : typeof value === 'number'
      ? value
      : new Date(value).getTime();
}

function pastText(minutes: number) {
  if (minutes < HOUR) return `${minutes}분`;
  const hours = Math.floor(minutes / HOUR);
  return hours >= DAY ? `${Math.floor(hours / DAY)}일` : `${hours}시간`;
}

function spanText(minutes: number, days: boolean) {
  if (minutes < HOUR) return `${minutes}분`;
  const hours = Math.floor(minutes / HOUR);
  if (days && hours >= DAY) return `${Math.floor(hours / DAY)}일`;
  const rest = minutes % HOUR;
  return rest ? `${hours}시간 ${rest}분` : `${hours}시간`;
}

export function dueInfo(due: DueInput, now: DueInput = Date.now()): DueState {
  const diff = msOf(due) - msOf(now);
  if (diff < 0) {
    const minutes = Math.max(1, Math.floor(-diff / MINUTE));
    return {
      text: `${pastText(minutes)} 경과`,
      overdue: true,
      urgent: true,
      minutes: -minutes,
    };
  }
  const minutes = Math.max(1, Math.floor(diff / MINUTE));
  if (minutes >= FAR) {
    const at = kstParts(msOf(due));
    return {
      text: `${at.month}월 ${at.day}일까지`,
      overdue: false,
      urgent: false,
      minutes,
    };
  }
  return {
    text: `${spanText(minutes, false)} 남음`,
    overdue: false,
    urgent: minutes < URGENT,
    minutes,
  };
}

export function dueProgress(due: DueInput, from: DueInput, now: DueInput) {
  const end = msOf(due);
  const start = msOf(from);
  const at = msOf(now);
  if (at >= end) return 1;
  if (end <= start) return 0;
  return Math.min(1, Math.max(0, (at - start) / (end - start)));
}

export function useMinuteClock(enabled = true) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    let id: ReturnType<typeof setTimeout>;
    const wait = () => MINUTE - (Date.now() % MINUTE);
    const tick = () => {
      setNow(Date.now());
      id = setTimeout(tick, wait());
    };
    setNow(Date.now());
    id = setTimeout(tick, wait());
    return () => clearTimeout(id);
  }, [enabled]);
  return now;
}

const useStyles = makeStyles((t) => ({
  track: {
    overflow: 'hidden',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.line,
  },
  sm: { height: t.lineWidth.selected },
  md: { height: t.space[1] },
  fill: { height: '100%', borderRadius: t.radius.full },
}));

export function DueText({
  due,
  now,
  size = 'md',
  variant = 'label',
  style,
}: DueTextProps) {
  const clock = useMinuteClock(now === undefined);
  const info = dueInfo(due, now ?? clock);
  const tone = info.urgent ? 'primary' : 'foreground';
  const weight = info.urgent ? 'medium' : 'regular';
  if (size === 'lg') {
    return (
      <Text variant="body" tone={tone} weight={weight} style={style}>
        {info.text.split(info.overdue ? SPAN : DIGITS).map((part, i) =>
          (info.overdue ? SPAN : DIGITS).test(part) ? (
            <Text key={i} variant="display" tone={tone} weight="medium">
              {part}
            </Text>
          ) : (
            part
          )
        )}
      </Text>
    );
  }
  return (
    <Text
      variant={variant}
      tone={tone}
      weight={weight}
      numberOfLines={1}
      style={style}
    >
      {info.text}
    </Text>
  );
}

export function DueBar({ due, from, now, size = 'sm', style }: DueBarProps) {
  const t = useTheme();
  const s = useStyles();
  const clock = useMinuteClock(now === undefined);
  const at = now ?? clock;
  const ratio = dueProgress(due, from, at);
  const urgent = dueInfo(due, at).urgent;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      style={[s.track, s[size], style]}
    >
      <View
        testID="due-bar-fill"
        style={[
          s.fill,
          {
            width: `${ratio * 100}%`,
            backgroundColor: urgent
              ? t.colors.primaryEdge
              : t.colors.mutedForeground,
          },
        ]}
      />
    </View>
  );
}
