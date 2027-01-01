import { Children, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { VisibleStack } from '../../internal/edge';
import { RowEdgeContext, useRowEdge } from '../../internal/flush-row';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { valueFit } from '../../internal/value-fit';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { ListRow } from '../list-row/list-row';
import { SkeletonText } from '../skeleton/skeleton';
import { Won } from '../text/figures';
import { Text, type TextTone } from '../text/text';

export type ValueTone = 'default' | 'warning' | 'success';

export type ValueRow = {
  label: string;
  value: string;
  tone?: ValueTone;
  note?: { text: string; tone?: ValueTone };
  was?: string;
  struck?: boolean;
  onPress?: () => void;
};

export type ValueListRow = {
  id?: string;
  label: string;
  value?: string;
  caption?: string;
  labelLines?: number;
};

export type ValueRowsListProps = {
  variant: 'list';
  rows: readonly ValueListRow[];
  loading?: false;
};

export type ValueRowsListLoadingProps = {
  variant: 'list';
  loading: true;
  rows: readonly string[] | number;
};

export type ValueRowsProps = {
  variant?: 'compact';
  rows: readonly ValueRow[];
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type ValueRowsLoadingProps = {
  variant?: 'compact';
  loading: true;
  rows: readonly string[] | number;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[2] },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: t.space[4],
  },
  label: { flexShrink: 1 },
  value: { flexGrow: 1 },
  struck: { textDecorationLine: 'line-through' },
  rowLoading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: t.space[4],
  },
  valueLoading: { flex: 1, alignItems: 'flex-end' },
}));

export function ValueRows(
  props:
    | ValueRowsProps
    | ValueRowsLoadingProps
    | ValueRowsListProps
    | ValueRowsListLoadingProps
) {
  if (props.variant === 'list') {
    return props.loading ? (
      <ValueListLoading rows={props.rows} />
    ) : (
      <ValueList rows={props.rows} />
    );
  }
  if (props.loading) return <ValueRowsLoading {...props} />;
  return <ValueRowsView {...props} />;
}

function NoRows() {
  useRowEdge(null);
  return null;
}

function AsOneSlot({ children }: { children: ReactNode }) {
  const [first, ...rest] = Children.toArray(children);
  if (!first) return <NoRows />;
  return (
    <VisibleStack nested>
      {first}
      {rest.map((row, i) => (
        <RowEdgeContext.Provider key={i} value={null}>
          {row}
        </RowEdgeContext.Provider>
      ))}
    </VisibleStack>
  );
}

function ValueList({ rows }: { rows: readonly ValueListRow[] }) {
  return (
    <AsOneSlot>
      {rows.map((row) => (
        <ListRow
          key={row.id ?? row.label}
          tone="info"
          title={row.label}
          titleLines={row.labelLines}
          description={row.caption}
          value={row.value}
        />
      ))}
    </AsOneSlot>
  );
}

function labelsOf(rows: readonly string[] | number) {
  return typeof rows === 'number'
    ? Array.from({ length: rows }, () => null)
    : rows;
}

function ValueListLoading({ rows }: { rows: readonly string[] | number }) {
  return (
    <AsOneSlot>
      {labelsOf(rows).map((label, i) => (
        <ListRow
          key={label ?? i}
          loading
          tone="info"
          title={label ?? undefined}
          value
        />
      ))}
    </AsOneSlot>
  );
}

function ValueRowsLoading({ rows, style }: ValueRowsLoadingProps) {
  const s = useStyles();
  const labels = labelsOf(rows);
  return (
    <View style={[s.root, style]}>
      {labels.map((label, i) => (
        <View key={label ?? i} style={s.rowLoading}>
          {label ? (
            <Text variant="label" tone="muted" style={s.label}>
              {label}
            </Text>
          ) : (
            <SkeletonText variant="label" span="short" />
          )}
          <View style={s.valueLoading}>
            <SkeletonText variant="label" span="mid" />
          </View>
        </View>
      ))}
    </View>
  );
}

function ValueRowsView({ rows, style }: ValueRowsProps) {
  const t = useTheme();
  const s = useStyles();
  const tone = (value?: ValueTone): TextTone =>
    value === 'warning'
      ? 'warning'
      : value === 'success'
        ? 'success'
        : 'foreground';
  return (
    <View style={[s.root, style]}>
      {rows.map((row) => (
        <PressableBase
          feedback="row"
          key={row.label}
          onPress={row.onPress}
          style={s.row}
        >
          <Text
            variant="label"
            tone={row.tone === 'warning' ? 'warning' : 'muted'}
            style={s.label}
          >
            {row.label}
          </Text>
          <Text
            variant="label"
            tone={row.struck ? 'muted' : tone(row.tone)}
            style={[
              s.value,
              valueFit(row.note?.text, row.was, row.value),
              row.struck && s.struck,
            ]}
          >
            {row.note ? (
              <Text
                variant="label"
                tone={tone(row.note.tone ?? row.tone)}
              >{`${row.note.text}   `}</Text>
            ) : null}
            {row.was ? (
              <Text variant="label" tone="muted" style={s.struck}>
                {row.was}
              </Text>
            ) : null}
            {row.was ? '  ' : null}
            <Won
              size={t.typography.label.fontSize}
              tracking={t.typography.label.letterSpacing}
            >
              {row.value}
            </Won>
          </Text>
          {row.onPress ? (
            <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
          ) : null}
        </PressableBase>
      ))}
    </View>
  );
}
