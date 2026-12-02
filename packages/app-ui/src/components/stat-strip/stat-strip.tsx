import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type StatStripItem = { label: string; value: string; unit?: string };

export type StatStripProps = {
  items: readonly StatStripItem[];
  layout?: 'center' | 'start';
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type StatStripLoadingProps = {
  loading: true;
  items: readonly string[];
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

function Label({ children }: { children: string }) {
  return (
    <Text numberOfLines={1} variant="eyebrow" tone="muted" weight="regular">
      {children}
    </Text>
  );
}

export function StatStrip(props: StatStripProps | StatStripLoadingProps) {
  if (props.loading) return <StatStripLoading {...props} />;
  return <StatStripView {...props} />;
}

function StatStripLoading({
  items,
  layout = 'center',
  style,
}: StatStripLoadingProps) {
  const s = useStyles();
  const start = layout === 'start';
  return (
    <View style={[s.root, style]}>
      {items.slice(0, MAX).map((label, i) => (
        <View
          key={label}
          style={[s.cell, start && s.startCell, i > 0 && s.line]}
        >
          {start ? <Label>{label}</Label> : null}
          <SkeletonText variant={start ? 'display' : 'title'} span="short" />
          {start ? null : <Label>{label}</Label>}
        </View>
      ))}
    </View>
  );
}

function StatStripView({ items, layout = 'center', style }: StatStripProps) {
  const s = useStyles();
  const start = layout === 'start';
  return (
    <View style={[s.root, style]}>
      {items.slice(0, MAX).map((item, i) => (
        <View
          key={item.label}
          accessible
          accessibilityLabel={`${item.label} ${item.value}${item.unit ?? ''}`}
          style={[s.cell, start && s.startCell, i > 0 && s.line]}
        >
          {start ? <Label>{item.label}</Label> : null}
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
          {start ? null : <Label>{item.label}</Label>}
        </View>
      ))}
    </View>
  );
}
