import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Won } from '../text/figures';
import { Text, type TextTone } from '../text/text';

export type ValueTone = 'default' | 'warning' | 'success';

export type ValueRow = {
  label: string;
  value: string;
  tone?: ValueTone;
  note?: { text: string; tone?: ValueTone };
  onPress?: () => void;
};

export type ValueRowsProps = {
  rows: readonly ValueRow[];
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
}));

export function ValueRows({ rows, style }: ValueRowsProps) {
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
          <Text variant="label" tone={tone(row.tone)} style={s.value}>
            {row.note ? (
              <Text
                variant="label"
                tone={tone(row.note.tone ?? row.tone)}
              >{`${row.note.text}   `}</Text>
            ) : null}
            <Won
              size={t.typography.label.fontSize}
              tracking={t.typography.label.letterSpacing}
            >
              {row.value}
            </Won>
          </Text>
          {row.onPress ? (
            <ChevronGlyph color={t.colors.ring} size={t.iconSize.sm} />
          ) : null}
        </PressableBase>
      ))}
    </View>
  );
}
