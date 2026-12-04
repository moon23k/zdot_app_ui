import { View, type StyleProp, type ViewStyle } from 'react-native';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useSelectMarker } from '../../internal/select-marker';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type DayToggleRowProps = {
  value: readonly number[];
  onValueChange: (value: number[]) => void;
  disabled?: readonly number[];
  labels?: readonly string[];
  style?: StyleProp<ViewStyle>;
};

export const WEEKDAY_LABELS = [
  '월',
  '화',
  '수',
  '목',
  '금',
  '토',
  '일',
] as const;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  day: {
    width: t.controlSize.md,
    height: t.controlSize.md,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

export function DayToggleRow({
  value,
  onValueChange,
  disabled = [],
  labels = WEEKDAY_LABELS,
  style,
}: DayToggleRowProps) {
  const s = useStyles();
  const mark = useSelectMarker();
  const toggle = (day: number) => {
    haptic('select');
    onValueChange(
      value.includes(day)
        ? value.filter((d) => d !== day)
        : [...value, day].sort((a, b) => a - b)
    );
  };
  return (
    <View style={[s.row, style]}>
      {labels.map((label, day) => {
        const on = value.includes(day);
        const off = disabled.includes(day);
        return (
          <PressableBase
            key={`${label}-${day}`}
            accessibilityRole="checkbox"
            accessibilityLabel={`${label}요일`}
            accessibilityState={{ checked: on, disabled: off }}
            feedback="small"
            disabled={off}
            onPress={() => toggle(day)}
            style={[s.day, on ? mark.on : mark.idle]}
          >
            <Text
              variant="label"
              tone={off ? 'disabled' : on ? 'primary' : 'secondary'}
              weight={on ? 'medium' : undefined}
            >
              {label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
