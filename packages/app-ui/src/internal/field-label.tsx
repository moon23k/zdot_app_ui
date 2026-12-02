import { View } from 'react-native';
import { Text } from '../components/text/text';
import { makeStyles } from '../utils/styles';

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[2],
  },
  label: { flexShrink: 1 },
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
  count: { marginLeft: 'auto', fontVariant: ['tabular-nums'] },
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
  const s = useStyles();
  if (!label && !count) return null;
  return (
    <View style={s.row}>
      {label ? (
        <View style={s.head}>
          <Text tone={error ? 'danger' : 'foreground'} style={s.label}>
            {label}
          </Text>
          {required ? <View style={s.need} /> : null}
          {optional && !required ? (
            <Text variant="label" tone="muted">
              {OPTIONAL_LABEL}
            </Text>
          ) : null}
        </View>
      ) : null}
      {count ? (
        <Text variant="caption" tone="muted" style={s.count}>
          {count}
        </Text>
      ) : null}
    </View>
  );
}
