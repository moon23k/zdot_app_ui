import { View } from 'react-native';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type RatioBarItem = { key: string; label: string; ratio: number };

export type RatioBarProps = {
  items: readonly RatioBarItem[];
  value: string;
  onValueChange: (key: string) => void;
};

const BOX = 28;
const LINE = 1.5;

export function ratioShape(ratio: number, box = BOX) {
  return ratio >= 1
    ? { width: box, height: Math.round(box / ratio) }
    : { width: Math.round(box * ratio), height: box };
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    paddingHorizontal: t.space[2],
    paddingVertical: t.space[2],
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: t.space[1],
    paddingVertical: t.space[1],
  },
  box: {
    width: BOX,
    height: BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shape: {
    borderWidth: LINE,
    borderColor: t.colors.faint,
    borderRadius: t.space[1],
  },
  shapeOn: {
    borderColor: t.colors.primary,
    backgroundColor: t.colors.primaryTint,
  },
  label: { color: t.colors.mutedForeground },
  labelOn: { color: t.colors.primary, fontWeight: '600' },
}));

export function RatioBar({ items, value, onValueChange }: RatioBarProps) {
  const s = useStyles();
  return (
    <View accessibilityRole="radiogroup" style={s.row}>
      {items.map((item) => {
        const on = item.key === value;
        return (
          <PressableBase
            key={item.key}
            onPress={() => onValueChange(item.key)}
            feedback="small"
            accessibilityRole="radio"
            accessibilityLabel={item.label}
            accessibilityState={{ checked: on }}
            style={s.item}
          >
            <View style={s.box}>
              <View
                style={[s.shape, on && s.shapeOn, ratioShape(item.ratio)]}
              />
            </View>
            <Text
              variant="caption"
              numberOfLines={1}
              style={[s.label, on && s.labelOn]}
            >
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
