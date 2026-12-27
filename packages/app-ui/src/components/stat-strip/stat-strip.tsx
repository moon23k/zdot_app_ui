import { View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type StatStripItem = {
  label: string;
  value: string;
  unit?: string;
  tone?: 'danger';
  onPress?: () => void;
};

export type StatStripVariant = 'strip' | 'summary';

export type StatStripProps = {
  items: readonly StatStripItem[];
  layout?: 'center' | 'start';
  variant?: StatStripVariant;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type StatStripLoadingProps = {
  loading: true;
  items: readonly string[];
  layout?: 'center' | 'start';
  variant?: StatStripVariant;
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
  summary: { flexDirection: 'row' },
  cell: { flex: 1, minWidth: 0, alignItems: 'center' },
  summaryCell: { gap: t.space[1] / 2, paddingHorizontal: t.space[1] / 2 },
  wrap: { textAlign: 'center' },
  line: { borderLeftWidth: 1, borderLeftColor: t.colors.muted },
  startCell: { alignItems: 'flex-start', paddingHorizontal: t.layout.screenX },
  figure: {
    maxWidth: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
  },
  figureCenter: { justifyContent: 'center' },
  value: { maxWidth: '100%' },
  unit: { marginLeft: t.space[1] / 2 },
}));

const SUMMARY_LINES = 2;

function limited<T>(items: readonly T[]): readonly T[] {
  if (__DEV__ && items.length > MAX) {
    console.warn(
      `StatStrip shows up to ${MAX} items, but got ${items.length}.`
    );
  }
  return items.slice(0, MAX);
}

function Label({ children, wrap }: { children: string; wrap?: boolean }) {
  const s = useStyles();
  return (
    <Text
      numberOfLines={wrap ? SUMMARY_LINES : 1}
      variant="eyebrow"
      tone="muted"
      weight="regular"
      style={wrap ? s.wrap : undefined}
    >
      {children}
    </Text>
  );
}

function useShape(layout: 'center' | 'start', variant: StatStripVariant) {
  const s = useStyles();
  const summary = variant === 'summary';
  const start = !summary && layout === 'start';
  return {
    s,
    start,
    summary,
    root: summary ? s.summary : s.root,
    cell: (i: number) => [
      s.cell,
      start && s.startCell,
      summary && s.summaryCell,
      !summary && i > 0 && s.line,
    ],
    figure: summary ? 'amount' : start ? 'display' : 'title',
  } as const;
}

export function StatStrip(props: StatStripProps | StatStripLoadingProps) {
  if (props.loading) return <StatStripLoading {...props} />;
  return <StatStripView {...props} />;
}

function StatStripLoading({
  items,
  layout = 'center',
  variant = 'strip',
  style,
}: StatStripLoadingProps) {
  const { start, summary, root, cell, figure } = useShape(layout, variant);
  return (
    <View style={[root, style]}>
      {limited(items).map((label, i) => (
        <View key={label} style={cell(i)}>
          {start ? <Label>{label}</Label> : null}
          <SkeletonText variant={figure} span="short" />
          {start ? null : <Label wrap={summary}>{label}</Label>}
        </View>
      ))}
    </View>
  );
}

function StatStripView({
  items,
  layout = 'center',
  variant = 'strip',
  style,
}: StatStripProps) {
  const { s, start, summary, root, cell, figure } = useShape(layout, variant);
  return (
    <View style={[root, style]}>
      {limited(items).map((item, i) => {
        const tone =
          item.tone === 'danger'
            ? 'danger'
            : item.value === '0'
              ? 'disabled'
              : 'title';
        const said = `${item.label} ${item.value}${item.unit ?? ''}`;
        const body = (
          <>
            {start ? <Label>{item.label}</Label> : null}
            <View style={[s.figure, !start && s.figureCenter]}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                variant={figure}
                tone={tone}
                weight="regular"
                style={s.value}
              >
                {item.value}
              </Text>
              {item.unit ? (
                <Text
                  variant="caption"
                  weight="regular"
                  tone={tone === 'title' ? 'muted' : tone}
                  style={s.unit}
                >
                  {item.unit}
                </Text>
              ) : null}
            </View>
            {start ? null : <Label wrap={summary}>{item.label}</Label>}
          </>
        );
        return item.onPress ? (
          <PressableBase
            key={item.label}
            accessibilityRole="button"
            accessibilityLabel={said}
            feedback="row"
            onPress={item.onPress}
            style={cell(i)}
          >
            {body}
          </PressableBase>
        ) : (
          <View
            key={item.label}
            accessible
            accessibilityLabel={said}
            style={cell(i)}
          >
            {body}
          </View>
        );
      })}
    </View>
  );
}
