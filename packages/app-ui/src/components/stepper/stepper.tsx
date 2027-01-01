import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { PressableBase } from '../../internal/pressable-base';
import { VIEW_BOX } from '../../internal/vector-glyph';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type StepperProps = {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  divided?: boolean;
  style?: StyleProp<ViewStyle>;
};

const MID = VIEW_BOX / 2;
const ARM = 7;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[3],
    minHeight: t.listRow.oneLine,
    paddingVertical: t.space[3] + t.space[1] / 2,
  },
  divided: {
    borderTopWidth: t.lineWidth.hairline,
    borderTopColor: t.colors.muted,
  },
  label: { flexShrink: 1 },
  controls: { flexDirection: 'row', alignItems: 'center' },
  button: {
    width: t.buttonSize.sm,
    height: t.buttonSize.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: 'transparent',
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUpSm,
  },
  value: {
    minWidth: t.controlSize.sm,
    paddingHorizontal: t.space[2],
    textAlign: 'center',
  },
}));

function Sign({ plus }: { plus?: boolean }) {
  const t = useTheme();
  const size = t.iconSize.sm;
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}
      stroke={t.colors.title}
      strokeWidth={(t.iconStroke.lg * VIEW_BOX) / size}
      strokeLinecap="round"
    >
      <Line x1={MID - ARM} y1={MID} x2={MID + ARM} y2={MID} />
      {plus ? <Line x1={MID} y1={MID - ARM} x2={MID} y2={MID + ARM} /> : null}
    </Svg>
  );
}

export function Stepper({
  label,
  value,
  onValueChange,
  min = 0,
  max = 999,
  step = 1,
  suffix = '',
  divided = false,
  style,
}: StepperProps) {
  const t = useTheme();
  const s = useStyles();
  const down = value - step >= min;
  const up = value + step <= max;
  const reach = Math.ceil((t.minTouchSize - t.buttonSize.sm) / 2);
  const slop = { top: reach, bottom: reach, left: reach, right: reach };
  return (
    <View style={[s.root, divided && s.divided, style]}>
      <Text style={s.label}>{label}</Text>
      <View style={s.controls}>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${label} 줄이기`}
          disabled={!down}
          onPress={() => onValueChange(value - step)}
          feedback="small"
          hitSlop={slop}
          style={s.button}
        >
          <Sign />
        </PressableBase>
        <Text variant="bodyLg" tone="title" weight="medium" style={s.value}>
          {`${value}${suffix}`}
        </Text>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${label} 늘리기`}
          disabled={!up}
          onPress={() => onValueChange(value + step)}
          feedback="small"
          hitSlop={slop}
          style={s.button}
        >
          <Sign plus />
        </PressableBase>
      </View>
    </View>
  );
}
