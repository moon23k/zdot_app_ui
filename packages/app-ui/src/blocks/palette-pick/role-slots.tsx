import { View } from 'react-native';
import { Text } from '../../components/text/text';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type RoleSlot = {
  key: string;
  label: string;
  color?: string;
  name?: string;
};

export type RoleSlotsProps = {
  items: readonly RoleSlot[];
  value: string;
  onValueChange: (key: string) => void;
};

const SLOT = 0.72;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', gap: t.space[2] },
  cell: { flex: 1, alignItems: 'center', gap: t.space[1] },
  slot: {
    alignSelf: 'stretch',
    aspectRatio: SLOT,
    borderRadius: t.radius.lg,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.line,
  },
  empty: {
    borderStyle: 'dashed',
    borderColor: t.colors.border,
    backgroundColor: t.colors.raised,
  },
  on: {
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
    borderStyle: 'solid',
  },
}));

export function RoleSlots({ items, value, onValueChange }: RoleSlotsProps) {
  const s = useStyles();
  return (
    <View accessibilityRole="tablist" style={s.row}>
      {items.map((item) => {
        const on = item.key === value;
        return (
          <PressableBase
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={item.label}
            feedback="small"
            onPress={() => {
              if (!on) haptic('select');
              onValueChange(item.key);
            }}
            style={s.cell}
          >
            <View
              style={[
                s.slot,
                item.color ? { backgroundColor: item.color } : s.empty,
                on && s.on,
              ]}
            />
            <Text variant="caption" tone={on ? 'primary' : 'muted'}>
              {item.label}
            </Text>
            <Text variant="micro" numberOfLines={1}>
              {item.name ?? ' '}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
