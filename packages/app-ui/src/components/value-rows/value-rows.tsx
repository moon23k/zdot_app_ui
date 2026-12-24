import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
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

export type ValueRowsProps = {
  rows: readonly ValueRow[];
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type ValueRowsLoadingProps = {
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
  value: { flex: 1, textAlign: 'right' },
  struck: { textDecorationLine: 'line-through' },
  rowLoading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: t.space[4],
  },
  valueLoading: { flex: 1, alignItems: 'flex-end' },
}));

export function ValueRows(props: ValueRowsProps | ValueRowsLoadingProps) {
  if (props.loading) return <ValueRowsLoading {...props} />;
  return <ValueRowsView {...props} />;
}

function ValueRowsLoading({ rows, style }: ValueRowsLoadingProps) {
  const s = useStyles();
  const labels =
    typeof rows === 'number' ? Array.from({ length: rows }, () => null) : rows;
  return (
    <View style={[s.root, style]}>
      {labels.map((label, i) => (
        <View key={label ?? i} style={s.rowLoading}>
          {label ? (
            <Text variant="label" tone="muted">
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
          >
            {row.label}
          </Text>
          <Text
            variant="label"
            tone={row.struck ? 'muted' : tone(row.tone)}
            style={[s.value, row.struck && s.struck]}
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
