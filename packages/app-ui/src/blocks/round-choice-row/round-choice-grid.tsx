import { View, type ImageSourcePropType } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { CheckDisc } from '../../internal/check-disc';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type RoundChoice<T extends string = string> = {
  value: T;
  label: string;
  source?: ImageSourcePropType;
};

export type RoundChoiceGridProps<T extends string = string> = {
  items: readonly RoundChoice<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  accessibilityLabel?: string;
};

const SIZE = 80;

const useStyles = makeStyles((t) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: t.space[5] },
  cell: { width: '33.333%', alignItems: 'center', gap: t.space[2] },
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
  photo: { width: SIZE * 0.76, height: SIZE * 0.76 },
  mark: { position: 'absolute', top: 0, right: t.space[3] },
  label: { textAlign: 'center', paddingHorizontal: t.space[1] },
}));

export function RoundChoiceGrid<T extends string = string>({
  items,
  value,
  onValueChange,
  accessibilityLabel,
}: RoundChoiceGridProps<T>) {
  const s = useStyles();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={s.grid}
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <PressableBase
            key={item.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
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
            {selected ? <CheckDisc size={20} ring={2} style={s.mark} /> : null}
            <Text
              variant="label"
              tone={selected ? 'primary' : 'default'}
              numberOfLines={2}
              style={s.label}
            >
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
