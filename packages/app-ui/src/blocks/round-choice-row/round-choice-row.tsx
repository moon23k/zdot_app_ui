import { ScrollView, View, type ImageSourcePropType } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type RoundChoice<T extends string = string> = {
  value: T;
  label: string;
  source?: ImageSourcePropType;
};

export type RoundChoiceRowProps<T extends string = string> = {
  items: readonly RoundChoice<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  accessibilityLabel?: string;
};

const SIZE = 64;
const CELL = 72;

const useStyles = makeStyles((t) => ({
  row: { gap: t.space[3] },
  cell: { width: CELL, alignItems: 'center', gap: t.space[2] },
  round: {
    width: SIZE,
    height: SIZE,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.raised,
    boxShadow: t.shadow.liftSm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: t.lineWidth.selected,
    borderColor: 'transparent',
  },
  on: { borderColor: t.colors.primary },
  photo: { width: SIZE * 0.72, height: SIZE * 0.72 },
  label: { textAlign: 'center' },
}));

export function RoundChoiceRow<T extends string = string>({
  items,
  value,
  onValueChange,
  accessibilityLabel,
}: RoundChoiceRowProps<T>) {
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      contentContainerStyle={s.row}
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <PressableBase
            key={item.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={item.label}
            feedback="small"
            onPress={() => {
              haptic('select');
              onValueChange(item.value);
            }}
            style={s.cell}
          >
            <View style={[s.round, selected && s.on]}>
              {item.source ? (
                <Photo
                  source={item.source}
                  resizeMode="contain"
                  style={s.photo}
                />
              ) : null}
            </View>
            <Text
              variant="caption"
              tone={selected ? 'default' : 'muted'}
              numberOfLines={1}
              style={s.label}
            >
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </ScrollView>
  );
}
