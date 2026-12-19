import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../components/text/text';
import { renderIcon, type IconSlot } from '../internal/icon';
import { PressableBase } from '../internal/pressable-base';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { AxisRuler } from './axis-ruler';

export type RingRulerItem = {
  key: string;
  label: string;
  shown: string;
  icon?: IconSlot;
};

export type RingRulerProps = {
  items: readonly RingRulerItem[];
  selected: string;
  onSelect: (key: string) => void;
  value: number;
  onChange: (value: number) => void;
  style?: StyleProp<ViewStyle>;
};

const RING = 40;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingLeft: t.layout.screenX,
  },
  ring: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: 1.5,
    borderColor: t.colors.line,
    backgroundColor: t.colors.recess,
    alignItems: 'center',
    justifyContent: 'center',
  },
  on: { borderColor: t.colors.primary, backgroundColor: t.colors.background },
  ruler: { flex: 1 },
}));

export function RingRuler({
  items,
  selected,
  onSelect,
  value,
  onChange,
  style,
}: RingRulerProps) {
  const t = useTheme();
  const s = useStyles();
  const current = items.find((item) => item.key === selected) ?? items[0];
  return (
    <View style={[s.row, style]}>
      {items.map((item) => {
        const on = item.key === current?.key;
        return (
          <PressableBase
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={`${item.label} ${item.shown}`}
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(item.key)}
            style={[s.ring, on && s.on]}
          >
            {on || !item.icon ? (
              <Text variant="caption" tone={on ? 'default' : 'muted'}>
                {item.shown}
              </Text>
            ) : (
              renderIcon(item.icon, {
                color: t.icon.muted,
                size: t.iconSize.sm,
              })
            )}
          </PressableBase>
        );
      })}
      <AxisRuler
        value={value}
        onChange={onChange}
        accessibilityLabel={current?.label ?? ''}
        figure={false}
        style={s.ruler}
      />
    </View>
  );
}
