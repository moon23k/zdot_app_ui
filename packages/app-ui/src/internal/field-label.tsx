import { Text, View } from 'react-native';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[2],
  },
  label: {
    flexShrink: 1,
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    lineHeight: t.typography.body.lineHeight,
    fontWeight: '500',
    color: t.colors.foreground,
  },
  error: { color: t.colors.danger },
  head: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
  },
  need: {
    width: t.space[1] + t.space[1] / 2,
    height: t.space[1] + t.space[1] / 2,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  optional: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.label.fontSize,
    letterSpacing: t.typography.label.letterSpacing,
    lineHeight: t.typography.label.lineHeight,
    fontWeight: '400',
    color: t.colors.mutedForeground,
  },
  count: {
    marginLeft: 'auto',
    fontFamily: t.fontFamily,
    fontSize: t.typography.caption.fontSize,
    letterSpacing: t.typography.caption.letterSpacing,
    lineHeight: t.typography.caption.lineHeight,
    color: t.colors.mutedForeground,
    fontVariant: ['tabular-nums'],
  },
}));

export const OPTIONAL_LABEL = '선택';

export function FieldLabel({
  label,
  count,
  error = false,
  required = false,
  optional = false,
}: {
  label?: string;
  count?: string;
  error?: boolean;
  required?: boolean;
  optional?: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  if (!label && !count) return null;
  return (
    <View style={s.row}>
      {label ? (
        <View style={s.head}>
          <Text
            maxFontSizeMultiplier={t.maxFontScale}
            style={[s.label, error && s.error]}
          >
            {label}
          </Text>
          {required ? <View style={s.need} /> : null}
          {optional && !required ? (
            <Text maxFontSizeMultiplier={t.maxFontScale} style={s.optional}>
              {OPTIONAL_LABEL}
            </Text>
          ) : null}
        </View>
      ) : null}
      {count ? (
        <Text maxFontSizeMultiplier={t.maxFontScale} style={s.count}>
          {count}
        </Text>
      ) : null}
    </View>
  );
}
