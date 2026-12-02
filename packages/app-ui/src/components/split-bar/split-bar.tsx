import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type SplitBarPart = {
  key: string;
  label: string;
  value: number;
  display: string;
  tone?: 'primary' | 'muted';
};

export type SplitBarProps = {
  parts: readonly SplitBarPart[];
  total?: { label: string; display: string };
  style?: StyleProp<ViewStyle>;
};

const BAR = 10;
const DOT = 6;
const PART_GAP = 2;
const ROW_Y = 3;
const LEGEND_TOP = 14;

const useStyles = makeStyles((t) => ({
  bar: {
    flexDirection: 'row',
    height: BAR,
    gap: PART_GAP,
    overflow: 'hidden',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
  },
  legend: { marginTop: LEGEND_TOP },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[3],
    paddingVertical: ROW_Y,
  },
  key: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] + 1 },
  dot: { width: DOT, height: DOT, borderRadius: t.radius.full },
  rule: {
    height: 1,
    marginVertical: t.space[2],
    backgroundColor: t.colors.line,
  },
}));

export function SplitBar({ parts, total, style }: SplitBarProps) {
  const t = useTheme();
  const s = useStyles();
  const color = (tone: SplitBarPart['tone']) =>
    tone === 'muted' ? t.colors.arcMuted : t.colors.primaryEdge;
  const shown = parts.filter((part) => part.value > 0);
  return (
    <View style={style}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={parts
          .map((part) => `${part.label} ${part.display}`)
          .join(', ')}
        style={s.bar}
      >
        {shown.map((part) => (
          <View
            key={part.key}
            style={{ flex: part.value, backgroundColor: color(part.tone) }}
          />
        ))}
      </View>
      <View style={s.legend}>
        {parts.map((part) => (
          <View key={part.key} style={s.row}>
            <View style={s.key}>
              <View style={[s.dot, { backgroundColor: color(part.tone) }]} />
              <Text variant="label" tone="muted">
                {part.label}
              </Text>
            </View>
            <Text variant="label" tone="title">
              {part.display}
            </Text>
          </View>
        ))}
        {total ? (
          <>
            <View style={s.rule} />
            <View style={s.row}>
              <Text variant="label" tone="muted">
                {total.label}
              </Text>
              <Text variant="label" tone="title" weight="medium">
                {total.display}
              </Text>
            </View>
          </>
        ) : null}
      </View>
    </View>
  );
}
