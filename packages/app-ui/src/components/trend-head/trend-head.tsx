import { useState } from 'react';
import {
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { FigureHead } from '../headline/headline';
import { Text } from '../text/text';

export type TrendHeadProps = {
  label: string;
  value: string;
  data: readonly number[];
  note?: string;
  noteTone?: 'primary' | 'muted';
  onPress?: () => void;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const LINE = 2;
const DOT = 3;

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', alignItems: 'flex-end', gap: t.space[3] },
  main: { flex: 1, minWidth: 0, gap: t.space[1] },
  spark: { width: t.photoSize.lg, height: t.controlSize.sm },
}));

export function sparkPath(
  data: readonly number[],
  width: number,
  height: number
) {
  if (data.length < 2) {
    return { line: '', area: '', end: null };
  }
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  const pad = DOT + LINE / 2;
  const points = data.map(
    (value, index) =>
      [
        pad + (index * (width - pad * 2)) / (data.length - 1),
        pad + (1 - (value - min) / span) * (height - pad * 2),
      ] as const
  );
  const line = points
    .map(
      ([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    )
    .join(' ');
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const area = `${line} L${last[0].toFixed(1)} ${height} L${first[0].toFixed(1)} ${height} Z`;
  return { line, area, end: last };
}

export function TrendHead({
  label,
  value,
  data,
  note,
  noteTone = 'muted',
  onPress,
  loading,
  style,
}: TrendHeadProps) {
  const t = useTheme();
  const s = useStyles();
  const [width, setWidth] = useState<number>(t.photoSize.lg);
  const height = t.controlSize.sm;
  const onLayout = (event: LayoutChangeEvent) =>
    setWidth(event.nativeEvent.layout.width);
  const path = sparkPath(data, width, height);
  return (
    <View style={[s.root, style]}>
      <View style={s.main}>
        {loading ? (
          <FigureHead loading size="lg" label={label} />
        ) : (
          <FigureHead size="lg" label={label} value={value} onPress={onPress} />
        )}
        {note && !loading ? (
          <Text variant="label" tone={noteTone}>
            {note}
          </Text>
        ) : null}
      </View>
      <View
        style={s.spark}
        onLayout={onLayout}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {path.end && !loading ? (
          <Svg width={width} height={height}>
            <Path d={path.area} fill={t.colors.primaryTint} />
            <Path
              d={path.line}
              stroke={t.colors.primary}
              strokeWidth={LINE}
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <Circle
              cx={path.end[0]}
              cy={path.end[1]}
              r={DOT}
              fill={t.colors.primary}
            />
          </Svg>
        ) : null}
      </View>
    </View>
  );
}
