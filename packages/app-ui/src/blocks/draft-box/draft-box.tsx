import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from '../../components/button/button';
import { RowAction } from '../../components/button/row-action';
import { Text } from '../../components/text/text';
import { makeStyles } from '../../utils/styles';

export type DraftBoxProps = {
  label: string;
  note?: string;
  text: string;
  editLabel?: string;
  sendLabel: string;
  onEdit: () => void;
  onSend: () => void;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    gap: t.space[2],
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[3] + t.space[1] / 2,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.line,
    backgroundColor: t.colors.surface,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
  },
  note: { flexShrink: 1 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: t.space[2],
    marginTop: t.space[1],
  },
}));

export function DraftBox({
  label,
  note,
  text,
  editLabel = '수정',
  sendLabel,
  onEdit,
  onSend,
  loading,
  style,
}: DraftBoxProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View style={s.head}>
        <Text variant="eyebrow" tone="primary" weight="medium">
          {label}
        </Text>
        {note ? (
          <Text
            variant="eyebrow"
            tone="muted"
            weight="regular"
            numberOfLines={1}
            style={s.note}
          >
            {`· ${note}`}
          </Text>
        ) : null}
      </View>
      <Text tone="title">{text}</Text>
      <View style={s.actions}>
        <RowAction label={editLabel} onPress={onEdit} />
        <Button size="sm" loading={loading} onPress={onSend}>
          {sendLabel}
        </Button>
      </View>
    </View>
  );
}
