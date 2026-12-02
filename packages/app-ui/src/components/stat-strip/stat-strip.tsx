import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type StatStripItem = { label: string; value: string; unit?: string };

export type StatStripProps = {
  items: readonly StatStripItem[];
  layout?: 'center' | 'start';
  style?: StyleProp<ViewStyle>;
};

const PAD_Y = 18;
const MAX = 4;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    paddingVertical: PAD_Y,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  cell: { flex: 1, minWidth: 0, alignItems: 'center' },
  line: { borderLeftWidth: 1, borderLeftColor: t.colors.muted },
  startCell: { alignItems: 'flex-start', paddingHorizontal: t.layout.screenX },
  figure: { flexDirection: 'row', alignItems: 'baseline' },
  unit: { marginLeft: t.space[1] / 2 },
}));

export function StatStrip({ items, layout = 'center', style }: StatStripProps) {
  const s = useStyles();
  const start = layout === 'start';
  const label = (item: StatStripItem) => (
    <Text numberOfLines={1} variant="eyebrow" tone="muted" weight="regular">
      {item.label}
    </Text>
  );
  return (
    <View style={[s.root, style]}>
      {items.slice(0, MAX).map((item, i) => (
        <View
          key={item.label}
          accessible
          accessibilityLabel={`${item.label} ${item.value}${item.unit ?? ''}`}
          style={[s.cell, start && s.startCell, i > 0 && s.line]}
        >
          {start ? label(item) : null}
          <View style={s.figure}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              variant={start ? 'display' : 'title'}
              tone="title"
              weight="medium"
            >
              {item.value}
            </Text>
            {item.unit ? (
              <Text tone="title" weight="medium" style={s.unit}>
                {item.unit}
              </Text>
            ) : null}
          </View>
          {start ? null : label(item)}
        </View>
      ))}
    </View>
  );
}
