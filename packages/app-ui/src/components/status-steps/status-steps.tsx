import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { FILL_FROM, usePop, useSwitch } from '../../internal/motion';
import { Pulse } from '../../internal/pulse';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import type { IconGlyph } from '../icon/icon';
import {
  MessageStatusLine,
  type MessageStatusLineProps,
} from '../message-status-line/message-status-line';
import { SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type StatusStepsVariant = 'dot' | 'icon' | 'segment';

export type StatusStepsLabels = 'below' | 'beside';

export type StatusStepsProps = {
  steps: readonly string[];
  current: number;
  orientation?: 'horizontal' | 'vertical';
  variant?: StatusStepsVariant;
  labels?: StatusStepsLabels;
  icons?: readonly (IconGlyph | null | undefined)[];
  times?: readonly (string | null | undefined)[];
  notes?: readonly (string | null | undefined)[];
  messages?: readonly (StatusStepsMessage | null | undefined)[];
  done?: boolean;
  due?: boolean;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type StatusStepsMessage = Omit<
  MessageStatusLineProps,
  'loading' | 'style'
>;

export type StatusStepsLoadingProps = {
  loading: true;
  steps: readonly string[];
  orientation?: 'horizontal' | 'vertical';
  variant?: StatusStepsVariant;
  labels?: StatusStepsLabels;
  icons?: readonly (IconGlyph | null | undefined)[];
  times?: number;
  style?: StyleProp<ViewStyle>;
};

const MARK = 20;
const DOT = 8;
const NOW = 8;
const LINE = 2;
const CHECK = 12;
const HDOT = 8;
const HNOW = 10;
const HRING = 3;
const HLINE = 1.5;
const SPREAD = 7;
const ICON_MARK = 30;
const ICON_RING = 4;
const ICON_STEP = 56;
const ICON_GLYPH = 16;
const BAR_MARK = 24;
const BAR_RING = 3;
const BAR_GLYPH = 14;
const BAR_LINES = 2;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', paddingVertical: t.space[2] },
  step: { flex: 1, alignItems: 'center', gap: t.space[1] + t.space[1] / 2 },
  line: {
    position: 'absolute',
    top: MARK / 2 - HLINE / 2,
    height: HLINE,
    width: '50%',
    backgroundColor: t.colors.line,
  },
  left: { left: 0 },
  right: { right: 0 },
  fill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: t.colors.primary,
  },
  fromLeft: { transformOrigin: 'left' },
  fromTop: { transformOrigin: 'top' },
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    width: MARK,
    height: MARK,
    borderRadius: MARK / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markDone: { backgroundColor: t.colors.primary },
  markNow: {
    backgroundColor: t.colors.raised,
    boxShadow: t.shadow.liftSm,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: t.colors.input,
  },
  hdot: {
    width: HDOT,
    height: HDOT,
    borderRadius: HDOT / 2,
    backgroundColor: t.colors.input,
  },
  hdotOn: { backgroundColor: t.colors.primary },
  hdotNow: {
    width: HNOW,
    height: HNOW,
    borderRadius: HNOW / 2,
    borderWidth: HRING,
    borderColor: t.colors.primary,
    backgroundColor: t.colors.surface,
  },
  dotNow: {
    width: NOW,
    height: NOW,
    borderRadius: NOW / 2,
    backgroundColor: t.colors.primary,
  },
  column: { gap: 0 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingBottom: t.space[3] + t.space[1] / 2,
  },
  last: { paddingBottom: 0 },
  stack: { paddingBottom: t.space[3] + t.space[1] / 2 },
  stackRow: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  message: { marginLeft: MARK + t.space[3] },
  rail: {
    position: 'absolute',
    left: MARK / 2 - LINE / 2,
    top: MARK,
    bottom: 0,
    width: LINE,
    backgroundColor: t.colors.muted,
  },
  label: { flex: 1 },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: t.space[2],
  },
  iconStep: {
    width: ICON_STEP,
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
  },
  iconLink: {
    flex: 1,
    height: t.lineWidth.focus,
    marginTop: ICON_MARK / 2 - t.lineWidth.focus / 2,
    backgroundColor: t.colors.border,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: t.space[3],
    paddingHorizontal: t.space[4],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.background,
  },
  barStep: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
  },
  barLabel: { flexShrink: 1 },
  barLink: {
    flex: 1,
    minWidth: t.space[3],
    height: t.lineWidth.focus,
    marginHorizontal: t.space[2],
    backgroundColor: t.colors.border,
  },
  barSlot: { width: BAR_MARK, height: BAR_MARK },
  barRing: {
    position: 'absolute',
    top: -BAR_RING,
    left: -BAR_RING,
    width: BAR_MARK + BAR_RING * 2,
    height: BAR_MARK + BAR_RING * 2,
    borderRadius: (BAR_MARK + BAR_RING * 2) / 2,
    backgroundColor: t.colors.primaryContainer,
  },
  barMark: {
    width: BAR_MARK,
    height: BAR_MARK,
    borderRadius: BAR_MARK / 2,
  },
  fillInk: { backgroundColor: t.colors.secondaryForeground },
  iconSlot: { width: ICON_MARK, height: ICON_MARK },
  iconRing: {
    position: 'absolute',
    top: -ICON_RING,
    left: -ICON_RING,
    width: ICON_MARK + ICON_RING * 2,
    height: ICON_MARK + ICON_RING * 2,
    borderRadius: (ICON_MARK + ICON_RING * 2) / 2,
    backgroundColor: t.colors.primaryContainer,
  },
  segment: { gap: t.space[2], paddingVertical: t.space[2] },
  segmentRow: { flexDirection: 'row', gap: t.space[1] },
  segmentCell: {
    flex: 1,
    height: t.space[1],
    borderRadius: t.radius.full,
    overflow: 'hidden',
    backgroundColor: t.colors.recess,
  },
  iconMark: {
    width: ICON_MARK,
    height: ICON_MARK,
    borderRadius: ICON_MARK / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  iconDone: {
    borderColor: t.colors.secondaryForeground,
    backgroundColor: t.colors.secondaryForeground,
  },
  iconNow: {
    borderColor: t.colors.primary,
    backgroundColor: t.colors.primary,
  },
}));

type State = 'done' | 'now' | 'todo';

function Fill({
  on,
  axis,
  ink = false,
}: {
  on: boolean;
  axis: 'x' | 'y';
  ink?: boolean;
}) {
  const s = useStyles();
  const grow = useSwitch(on, 'long');
  const fill = useAnimatedStyle(() =>
    axis === 'x'
      ? { transform: [{ scaleX: grow.value }] }
      : { transform: [{ scaleY: grow.value }] }
  );
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        s.fill,
        ink && s.fillInk,
        axis === 'x' ? s.fromLeft : s.fromTop,
        fill,
      ]}
    />
  );
}

function Dot({ state }: { state: State }) {
  const s = useStyles();
  return (
    <View style={s.mark}>
      <View
        style={
          state === 'now' ? s.hdotNow : [s.hdot, state === 'done' && s.hdotOn]
        }
      />
    </View>
  );
}

function Mark({ state }: { state: State }) {
  const t = useTheme();
  const s = useStyles();
  const done = state === 'done';
  const pop = usePop(done, FILL_FROM);
  return (
    <Animated.View
      style={[s.mark, done ? s.markDone : state === 'now' && s.markNow, pop]}
    >
      {state === 'now' ? (
        <>
          <Pulse size={MARK} spread={SPREAD} color={t.colors.primary} />
          <View style={s.dotNow} />
        </>
      ) : state === 'todo' ? (
        <View style={s.dot} />
      ) : null}
      <View style={s.center}>
        <DrawnCheck
          on={done}
          color={t.colors.primaryForeground}
          size={CHECK}
          draw="long"
        />
      </View>
    </Animated.View>
  );
}

function IconMark({
  state,
  glyph: Glyph,
  small = false,
}: {
  state: State;
  glyph?: IconGlyph | null;
  small?: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  const done = state === 'done';
  const pop = usePop(done, FILL_FROM);
  const size = small ? BAR_GLYPH : ICON_GLYPH;
  return (
    <View style={small ? s.barSlot : s.iconSlot}>
      {state === 'now' ? <View style={small ? s.barRing : s.iconRing} /> : null}
      <Animated.View
        style={[
          s.iconMark,
          small && s.barMark,
          done ? s.iconDone : state === 'now' && s.iconNow,
          pop,
        ]}
      >
        {!done && Glyph ? (
          <Glyph
            color={
              state === 'now' ? t.colors.primaryForeground : t.icon.disabled
            }
            size={size}
          />
        ) : null}
        <View style={s.center}>
          <DrawnCheck
            on={done}
            color={t.colors.surface}
            size={size}
            draw="long"
          />
        </View>
      </Animated.View>
    </View>
  );
}

function IconSteps({
  steps,
  icons,
  stateOf,
}: {
  steps: readonly string[];
  icons?: readonly (IconGlyph | null | undefined)[];
  stateOf: (i: number) => State;
}) {
  const s = useStyles();
  return (
    <>
      {steps.map((label, i) => {
        const state = stateOf(i);
        return [
          i > 0 ? (
            <View key={`link-${i}`} style={s.iconLink}>
              <Fill on={stateOf(i) !== 'todo'} axis="x" ink />
            </View>
          ) : null,
          <View key={`${label}-${i}`} style={s.iconStep}>
            <IconMark state={state} glyph={icons?.[i]} />
            <Text
              variant="caption"
              tone={
                state === 'now'
                  ? 'title'
                  : state === 'done'
                    ? 'secondary'
                    : 'muted'
              }
              weight={state === 'now' ? 'medium' : undefined}
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>,
        ];
      })}
    </>
  );
}

function BarSteps({
  steps,
  icons,
  stateOf,
}: {
  steps: readonly string[];
  icons?: readonly (IconGlyph | null | undefined)[];
  stateOf: (i: number) => State;
}) {
  const s = useStyles();
  const share = { maxWidth: `${100 / steps.length}%` } as const;
  return (
    <>
      {steps.map((label, i) => {
        const state = stateOf(i);
        return [
          i > 0 ? (
            <View key={`link-${i}`} style={s.barLink}>
              <Fill on={state !== 'todo'} axis="x" ink />
            </View>
          ) : null,
          <View key={`${label}-${i}`} style={[s.barStep, share]}>
            <IconMark state={state} glyph={icons?.[i]} small />
            <Text
              variant="label"
              tone={
                state === 'now'
                  ? 'title'
                  : state === 'done'
                    ? 'secondary'
                    : 'muted'
              }
              weight={state === 'now' ? 'medium' : undefined}
              numberOfLines={BAR_LINES}
              style={s.barLabel}
            >
              {label}
            </Text>
          </View>,
        ];
      })}
    </>
  );
}

function SegmentCells({ count, filled }: { count: number; filled: number }) {
  const s = useStyles();
  return (
    <View style={s.segmentRow}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={s.segmentCell}>
          <Fill on={i < filled} axis="x" />
        </View>
      ))}
    </View>
  );
}

export function StatusSteps(props: StatusStepsProps | StatusStepsLoadingProps) {
  if (props.loading) return <StatusStepsLoading {...props} />;
  return <StatusStepsView {...props} />;
}

function StatusStepsLoading({
  steps,
  orientation = 'horizontal',
  variant = 'dot',
  labels = 'below',
  icons,
  times = 0,
  style,
}: StatusStepsLoadingProps) {
  const s = useStyles();
  const last = steps.length - 1;
  if (variant === 'segment') {
    return (
      <View style={[s.segment, style]}>
        <SkeletonText span="short" />
        <SegmentCells count={steps.length} filled={0} />
      </View>
    );
  }
  if (
    variant === 'icon' &&
    orientation === 'horizontal' &&
    labels === 'beside'
  ) {
    return (
      <View style={[s.bar, style]}>
        <BarSteps steps={steps} icons={icons} stateOf={() => 'todo'} />
      </View>
    );
  }
  if (variant === 'icon' && orientation === 'horizontal') {
    return (
      <View style={[s.iconRow, style]}>
        <IconSteps steps={steps} icons={icons} stateOf={() => 'todo'} />
      </View>
    );
  }
  if (orientation === 'vertical') {
    return (
      <View style={[s.column, style]}>
        {steps.map((label, i) => (
          <View key={`${label}-${i}`} style={[s.item, i === last && s.last]}>
            {i < last ? <View style={s.rail} /> : null}
            <View style={s.mark}>
              <View style={s.dot} />
            </View>
            <Text tone="muted" style={s.label} numberOfLines={1}>
              {label}
            </Text>
            {i < times ? <SkeletonText variant="caption" span="short" /> : null}
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={[s.row, style]}>
      {steps.map((label, i) => (
        <View key={`${label}-${i}`} style={s.step}>
          {i > 0 ? <View style={[s.line, s.left]} /> : null}
          {i < last ? <View style={[s.line, s.right]} /> : null}
          <View style={s.mark}>
            <View style={s.hdot} />
          </View>
          <Text variant="eyebrow" tone="muted" numberOfLines={1}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

function StatusStepsView({
  steps,
  current,
  orientation = 'horizontal',
  variant = 'dot',
  labels = 'below',
  icons,
  times,
  notes,
  messages,
  done = false,
  due = true,
  style,
}: StatusStepsProps) {
  const s = useStyles();
  const index = Math.min(Math.max(current, 0), steps.length - 1);
  const last = steps.length - 1;
  const stateOf = (i: number): State =>
    i < index || (done && i === index) ? 'done' : i === index ? 'now' : 'todo';
  const a11y = {
    accessible: true,
    accessibilityRole: 'progressbar' as const,
    accessibilityLabel: `${steps.length}단계 중 ${index + 1}단계, ${steps[index] ?? ''}`,
    accessibilityValue: { min: 1, max: steps.length, now: index + 1 },
  };
  if (variant === 'segment') {
    return (
      <View style={[s.segment, style]} {...a11y}>
        <Text tone="title" weight="regular" numberOfLines={1}>
          {steps[index]}
        </Text>
        <SegmentCells count={steps.length} filled={index + 1} />
      </View>
    );
  }
  if (
    variant === 'icon' &&
    orientation === 'horizontal' &&
    labels === 'beside'
  ) {
    return (
      <View style={[s.bar, style]} {...a11y}>
        <BarSteps steps={steps} icons={icons} stateOf={stateOf} />
      </View>
    );
  }
  if (variant === 'icon' && orientation === 'horizontal') {
    return (
      <View style={[s.iconRow, style]} {...a11y}>
        <IconSteps steps={steps} icons={icons} stateOf={stateOf} />
      </View>
    );
  }
  if (orientation === 'vertical') {
    return (
      <View style={[s.column, style]} {...a11y}>
        {steps.map((label, i) => {
          const state = stateOf(i);
          const rail =
            i < last ? (
              <View style={s.rail}>
                <Fill on={state === 'done'} axis="y" />
              </View>
            ) : null;
          const head = (
            <>
              <Mark state={state} />
              <Text
                tone={
                  state === 'now'
                    ? 'title'
                    : state === 'todo'
                      ? 'disabled'
                      : 'default'
                }
                style={s.label}
                numberOfLines={1}
              >
                {label}
                {notes?.[i] ? (
                  <Text weight="regular" tone="muted">{`  ${notes[i]}`}</Text>
                ) : null}
              </Text>
              {times?.[i] ? (
                <Text
                  variant="caption"
                  weight={state === 'now' && due ? 'medium' : undefined}
                  tone={state === 'now' && due ? 'warning' : 'muted'}
                >
                  {times[i]}
                </Text>
              ) : null}
            </>
          );
          const message = messages?.[i];
          if (message) {
            return (
              <View
                key={`${label}-${i}`}
                style={[s.stack, i === last && s.last]}
              >
                {rail}
                <View style={s.stackRow}>{head}</View>
                <MessageStatusLine {...message} style={s.message} />
              </View>
            );
          }
          return (
            <View key={`${label}-${i}`} style={[s.item, i === last && s.last]}>
              {rail}
              {head}
            </View>
          );
        })}
      </View>
    );
  }
  return (
    <View style={[s.row, style]} {...a11y}>
      {steps.map((label, i) => {
        const state = stateOf(i);
        return (
          <View key={`${label}-${i}`} style={s.step}>
            {i > 0 ? (
              <View style={[s.line, s.left]}>
                <Fill on={i <= index} axis="x" />
              </View>
            ) : null}
            {i < last ? (
              <View style={[s.line, s.right]}>
                <Fill on={i < index} axis="x" />
              </View>
            ) : null}
            <Dot state={state} />
            <Text
              variant="eyebrow"
              tone={
                state === 'now'
                  ? 'primary'
                  : state === 'done'
                    ? 'muted'
                    : 'disabled'
              }
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
