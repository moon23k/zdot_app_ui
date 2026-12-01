import { View, type StyleProp, type ViewStyle } from 'react-native';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type AmountPickerOption<T extends string> = {
  value: T;
  label: string;
  accessibilityLabel?: string;
};

export type AmountPickerProps<T extends string> = {
  options: readonly AmountPickerOption<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  columns?: number;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 44;
const EDGE = 1.5;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[2] },
  row: { flexDirection: 'row', gap: t.space[2] },
  slot: { flex: 1 },
  cell: {
    flex: 1,
    height: HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    borderWidth: EDGE,
    borderColor: 'transparent',
    backgroundColor: t.colors.background,
  },
  on: { borderColor: t.colors.primary, backgroundColor: t.colors.surface },
  label: { ...t.typography.label, color: t.colors.mutedForeground },
  onLabel: { fontWeight: '600', color: t.colors.title },
}));

export function AmountPicker<T extends string>({
  options,
  value,
  onValueChange,
  columns = 4,
  style,
}: AmountPickerProps<T>) {
  const s = useStyles();
  const rows: AmountPickerOption<T>[][] = [];
  options.forEach((option, i) => {
    if (i % columns === 0) rows.push([option]);
    else rows[rows.length - 1]!.push(option);
  });
  return (
    <View accessibilityRole="radiogroup" style={[s.root, style]}>
      {rows.map((row, r) => (
        <View key={r} style={s.row}>
          {row.map((option) => {
            const selected = option.value === value;
            return (
              <PressableBase
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={option.accessibilityLabel ?? option.label}
                touchHeight={HEIGHT}
                feedback="small"
                onPress={() => {
                  if (selected) return;
                  haptic('select');
                  onValueChange(option.value);
                }}
                style={[s.cell, selected && s.on]}
              >
                <Text
                  numberOfLines={1}
                  style={[s.label, selected && s.onLabel]}
                >
                  {option.label}
                </Text>
              </PressableBase>
            );
          })}
          {Array.from({ length: columns - row.length }, (_, i) => (
            <View key={`gap${i}`} style={s.slot} />
          ))}
        </View>
      ))}
    </View>
  );
}
