import { View, type StyleProp, type ViewStyle } from 'react-native';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type GridBarsAxisLabel = string | readonly [string, string];

export type GridBarsStyle = 'block' | 'thin';

export type GridBarsProps = {
  data: readonly number[];
  highlight?: number | null;
  selected?: number | null;
  onSelect?: (index: number) => void;
  valueLabel?: (index: number) => string;
  barStyle?: GridBarsStyle;
  axisLabels?: readonly GridBarsAxisLabel[];
  ticks?: number;
  formatTick?: (value: number) => string;
  height?: number;
  accessibilityLabel?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type GridBarsLoadingProps = {
  loading: true;
  axisLabels?: readonly GridBarsAxisLabel[] | boolean;
  count?: number;
  barStyle?: GridBarsStyle;
  ticks?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 120;
const SCALE_WIDTH = 34;
const BAR_GAP = 4;
const BAR_RADIUS = 4;
const MIN_BAR = 2;
const TICK_LIFT = 17;
const AXIS_TOP = 6;
const CHART_TOP = 16;
const THIN = 10;
const BUBBLE_TOP = 32;
const BUBBLE_ROOM = 120;
const TAIL = 8;

const useStyles = makeStyles((t) => ({
  plot: { marginTop: CHART_TOP },
  bubbleTop: { marginTop: BUBBLE_TOP },
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: t.colors.recess,
  },
  dashClip: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: t.lineWidth.hairline,
    overflow: 'hidden',
  },
  dash: {
    height: t.lineWidth.hairline * 2,
    borderWidth: t.lineWidth.hairline,
    borderStyle: 'dashed',
    borderColor: t.colors.line,
  },
  tick: {
    position: 'absolute',
    right: 0,
    top: -TICK_LIFT,
  },
  base: { bottom: 0 },
  cols: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: SCALE_WIDTH,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: BAR_GAP,
  },
  wide: { right: 0 },
  col: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    alignSelf: 'stretch',
    minHeight: MIN_BAR,
    borderTopLeftRadius: BAR_RADIUS,
    borderTopRightRadius: BAR_RADIUS,
    backgroundColor: t.colors.disabledSurface,
  },
  on: { backgroundColor: t.colors.primaryEdge },
  thin: {
    width: THIN,
    minHeight: THIN,
    borderRadius: THIN / 2,
    backgroundColor: t.colors.disabledSurface,
  },
  thinOn: { backgroundColor: t.colors.primary },
  bubbleBox: {
    position: 'absolute',
    left: '50%',
    width: BUBBLE_ROOM,
    marginLeft: -BUBBLE_ROOM / 2,
    marginBottom: t.space[2],
    alignItems: 'center',
  },
  bubble: {
    paddingHorizontal: t.space[2],
    paddingVertical: t.space[1],
    borderRadius: t.radius.sm,
    backgroundColor: t.colors.title,
  },
  tail: {
    width: TAIL,
    height: TAIL,
    marginTop: -TAIL / 2,
    transform: [{ rotate: '45deg' }],
    backgroundColor: t.colors.title,
  },
  axis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: AXIS_TOP,
    marginRight: SCALE_WIDTH,
  },
  axisWide: { marginRight: 0, marginTop: t.space[2] },
  slot: { flex: 1, alignItems: 'center' },
}));

export function compactWon(value: number): string {
  if (value >= 10000) {
    const man = Math.round((value / 10000) * 10) / 10;
    return `${man}만`;
  }
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function scaleTop(max: number, ticks: number): number {
  if (max <= 0) return ticks;
  const digits = Math.floor(Math.log10(max));
  const unit = Math.pow(10, Math.max(0, digits - 1)) * ticks;
  return Math.ceil(max / unit) * unit;
}

export function GridBars(props: GridBarsProps | GridBarsLoadingProps) {
  if (props.loading) return <GridBarsLoading {...props} />;
  return <GridBarsView {...props} />;
}

function textOf(label: GridBarsAxisLabel | undefined): string {
  if (label === undefined) return '';
  return typeof label === 'string' ? label : label.join(' ');
}

function perBar(
  labels: readonly GridBarsAxisLabel[],
  barStyle: GridBarsStyle
): boolean {
  return barStyle === 'thin' || labels.some((l) => typeof l !== 'string');
}

function Grid({
  height,
  lines,
  thin,
  tick,
}: {
  height: number;
  lines: number;
  thin: boolean;
  tick?: (step: number) => string;
}) {
  const s = useStyles();
  const marks = Array.from({ length: lines }, (_, i) => lines - i);
  return (
    <>
      {marks.map((step) => {
        const top = height - (height * step) / lines;
        return thin ? (
          <View key={step} style={[s.dashClip, { top }]}>
            <View style={s.dash} />
          </View>
        ) : (
          <View key={step} style={[s.grid, { top }]}>
            {tick ? (
              <Text
                allowFontScaling={false}
                variant="micro"
                tone="muted"
                style={s.tick}
              >
                {tick(step)}
              </Text>
            ) : null}
          </View>
        );
      })}
      {thin ? null : <View style={[s.grid, s.base]} />}
    </>
  );
}

function AxisSlot({ label, on }: { label: GridBarsAxisLabel; on: boolean }) {
  const s = useStyles();
  if (typeof label === 'string') {
    return (
      <View style={s.slot}>
        <Text
          allowFontScaling={false}
          variant="micro"
          tone={on ? 'primary' : 'muted'}
        >
          {label}
        </Text>
      </View>
    );
  }
  return (
    <View style={s.slot}>
      <Text
        allowFontScaling={false}
        variant="micro"
        tone={on ? 'primary' : 'muted'}
      >
        {label[0]}
      </Text>
      <Text
        allowFontScaling={false}
        variant="caption"
        tone={on ? 'title' : 'muted'}
        weight={on ? 'medium' : undefined}
      >
        {label[1]}
      </Text>
    </View>
  );
}

function Axis({
  labels,
  barStyle,
  on,
}: {
  labels: readonly GridBarsAxisLabel[];
  barStyle: GridBarsStyle;
  on: number | null;
}) {
  const s = useStyles();
  if (perBar(labels, barStyle)) {
    return (
      <View style={[s.axis, barStyle === 'thin' && s.axisWide]}>
        {labels.map((label, i) => (
          <AxisSlot key={`${textOf(label)}-${i}`} label={label} on={i === on} />
        ))}
      </View>
    );
  }
  return (
    <View style={s.axis}>
      {labels.map((label, i) => (
        <Text
          key={`${textOf(label)}-${i}`}
          allowFontScaling={false}
          variant="micro"
          tone="muted"
        >
          {textOf(label)}
        </Text>
      ))}
    </View>
  );
}

function GridBarsLoading({
  axisLabels,
  count,
  barStyle = 'block',
  ticks = 2,
  height = HEIGHT,
  style,
}: GridBarsLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const lines = Math.max(1, ticks);
  const labels = Array.isArray(axisLabels) ? axisLabels : [];
  const thin = barStyle === 'thin';
  const bars = count ?? (perBar(labels, barStyle) ? labels.length : 0);
  return (
    <View style={style}>
      <View style={[s.plot, { height }]}>
        <Grid height={height} lines={lines} thin={thin} />
        <View style={[s.cols, thin && s.wide]}>
          {Array.from({ length: bars }, (_, i) => (
            <View key={i} style={s.col}>
              <View testID="grid-bar-loading" style={thin ? s.thin : s.bar} />
            </View>
          ))}
        </View>
      </View>
      {labels.length ? (
        <Axis labels={labels} barStyle={barStyle} on={null} />
      ) : axisLabels === true ? (
        <View style={[s.axis, { height: t.typography.micro.lineHeight }]} />
      ) : null}
    </View>
  );
}

function Bubble({ text, bottom }: { text: string; bottom: `${number}%` }) {
  const s = useStyles();
  return (
    <View pointerEvents="none" style={[s.bubbleBox, { bottom }]}>
      <View style={s.bubble}>
        <Text
          allowFontScaling={false}
          variant="micro"
          weight="medium"
          tone="inverse"
          numberOfLines={1}
        >
          {text}
        </Text>
      </View>
      <View style={s.tail} />
    </View>
  );
}

function GridBarsView({
  data,
  highlight,
  selected,
  onSelect,
  valueLabel,
  barStyle = 'block',
  axisLabels,
  ticks = 2,
  formatTick = compactWon,
  height = HEIGHT,
  accessibilityLabel,
  style,
}: GridBarsProps) {
  const t = useTheme();
  const s = useStyles();
  const lines = Math.max(1, ticks);
  const top = scaleTop(Math.max(0, ...data), lines);
  const thin = barStyle === 'thin';
  const on =
    selected !== undefined
      ? selected
      : highlight === undefined
        ? data.length - 1
        : highlight;
  const labels = axisLabels ?? [];
  const reach =
    labels.length && perBar(labels, barStyle)
      ? labels.some((l) => typeof l !== 'string')
        ? t.space[10]
        : t.space[6]
      : t.space[2];
  return (
    <View
      accessible={!onSelect}
      accessibilityRole={onSelect ? undefined : 'image'}
      accessibilityLabel={accessibilityLabel}
      style={style}
    >
      <View style={[s.plot, valueLabel && s.bubbleTop, { height }]}>
        <Grid
          height={height}
          lines={lines}
          thin={thin}
          tick={thin ? undefined : (step) => formatTick((top * step) / lines)}
        />
        <View style={[s.cols, thin && s.wide]}>
          {data.map((value, i) => {
            const pct: `${number}%` = `${(Math.max(0, value) / top) * 100}%`;
            const lit = i === on;
            const bar = (
              <View
                style={[
                  thin ? s.thin : s.bar,
                  { height: pct },
                  lit && (thin ? s.thinOn : s.on),
                ]}
              />
            );
            const bubble =
              lit && valueLabel ? (
                <Bubble text={valueLabel(i)} bottom={pct} />
              ) : null;
            if (!onSelect) {
              return (
                <View key={i} style={s.col}>
                  {bubble}
                  {bar}
                </View>
              );
            }
            return (
              <PressableBase
                key={i}
                accessibilityRole="button"
                accessibilityLabel={[
                  textOf(labels[i]),
                  valueLabel ? valueLabel(i) : formatTick(value),
                ]
                  .filter(Boolean)
                  .join(' ')}
                accessibilityState={{ selected: lit }}
                feedback="none"
                hitSlop={{ top: t.space[2], bottom: reach }}
                onPress={() => {
                  if (lit) return;
                  haptic('select');
                  onSelect(i);
                }}
                style={s.col}
              >
                {bubble}
                {bar}
              </PressableBase>
            );
          })}
        </View>
      </View>
      {labels.length ? (
        <Axis labels={labels} barStyle={barStyle} on={on} />
      ) : null}
    </View>
  );
}
