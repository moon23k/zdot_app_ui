import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type GridBarsProps = {
  data: readonly number[];
  highlight?: number | null;
  axisLabels?: readonly string[];
  ticks?: number;
  formatTick?: (value: number) => string;
  height?: number;
  accessibilityLabel?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type GridBarsLoadingProps = {
  loading: true;
  axisLabels?: readonly string[] | boolean;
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

const useStyles = makeStyles((t) => ({
  plot: { marginTop: CHART_TOP },
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: t.colors.recess,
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
  bar: {
    flex: 1,
    minHeight: MIN_BAR,
    borderTopLeftRadius: BAR_RADIUS,
    borderTopRightRadius: BAR_RADIUS,
    backgroundColor: t.colors.disabledSurface,
  },
  on: { backgroundColor: t.colors.primaryEdge },
  axis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: AXIS_TOP,
    marginRight: SCALE_WIDTH,
  },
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

function GridBarsLoading({
  axisLabels,
  ticks = 2,
  height = HEIGHT,
  style,
}: GridBarsLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const lines = Math.max(1, ticks);
  const marks = Array.from({ length: lines }, (_, i) => lines - i);
  const labels = Array.isArray(axisLabels) ? axisLabels : [];
  return (
    <View style={style}>
      <View style={[s.plot, { height }]}>
        {marks.map((step) => (
          <View
            key={step}
            style={[s.grid, { top: height - (height * step) / lines }]}
          />
        ))}
        <View style={[s.grid, s.base]} />
      </View>
      {labels.length ? (
        <View style={s.axis}>
          {labels.map((label, i) => (
            <Text
              key={`${label}-${i}`}
              allowFontScaling={false}
              variant="micro"
              tone="muted"
            >
              {label}
            </Text>
          ))}
        </View>
      ) : axisLabels === true ? (
        <View style={[s.axis, { height: t.typography.micro.lineHeight }]} />
      ) : null}
    </View>
  );
}

function GridBarsView({
  data,
  highlight,
  axisLabels,
  ticks = 2,
  formatTick = compactWon,
  height = HEIGHT,
  accessibilityLabel,
  style,
}: GridBarsProps) {
  const s = useStyles();
  const lines = Math.max(1, ticks);
  const top = scaleTop(Math.max(0, ...data), lines);
  const on = highlight === undefined ? data.length - 1 : highlight;
  const marks = Array.from({ length: lines }, (_, i) => lines - i);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={style}
    >
      <View style={[s.plot, { height }]}>
        {marks.map((step) => (
          <View
            key={step}
            style={[s.grid, { top: height - (height * step) / lines }]}
          >
            <Text
              allowFontScaling={false}
              variant="micro"
              tone="muted"
              style={s.tick}
            >
              {formatTick((top * step) / lines)}
            </Text>
          </View>
        ))}
        <View style={[s.grid, s.base]} />
        <View style={s.cols}>
          {data.map((value, i) => (
            <View
              key={i}
              style={[
                s.bar,
                { height: `${(Math.max(0, value) / top) * 100}%` },
                i === on && s.on,
              ]}
            />
          ))}
        </View>
      </View>
      {axisLabels?.length ? (
        <View style={s.axis}>
          {axisLabels.map((label, i) => (
            <Text
              key={`${label}-${i}`}
              allowFontScaling={false}
              variant="micro"
              tone="muted"
            >
              {label}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}
