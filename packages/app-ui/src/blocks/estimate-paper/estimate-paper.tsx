import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { LogoTile } from '../../components/logo-tile/logo-tile';
import { Text } from '../../components/text/text';
import { LeadSlot } from '../../internal/lead-slot';
import { PressableBase } from '../../internal/pressable-base';
import { valueFit } from '../../internal/value-fit';
import { makeStyles } from '../../utils/styles';

export type EstimatePaperRow = { label: string; value: string };

export type EstimatePaperProps = {
  store: string;
  logo?: string | null;
  number?: string;
  title?: string;
  rows: readonly EstimatePaperRow[];
  total: EstimatePaperRow;
  note?: EstimatePaperRow;
  height?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const LOGO = 26;
const PAPER = 0.76;

const useStyles = makeStyles((t) => ({
  stage: {
    overflow: 'hidden',
    alignItems: 'center',
    paddingTop: t.space[4],
    paddingHorizontal: t.space[4],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.recess,
  },
  open: { paddingBottom: t.space[4] },
  paper: {
    width: `${PAPER * 100}%`,
    minWidth: 0,
    padding: t.space[4],
    gap: t.space[2],
    borderRadius: t.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  full: { width: '100%' },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  names: { flex: 1, minWidth: 0 },
  store: { flexShrink: 1 },
  number: { flexShrink: 0 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.space[3],
    paddingVertical: t.space[1] + t.space[1] / 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: t.colors.line,
  },
  last: { borderBottomWidth: 0 },
  label: { flexShrink: 1 },
  note: { gap: t.space[1], paddingTop: t.space[1] },
}));

export function EstimatePaper({
  store,
  logo,
  number,
  title = '견적서',
  rows,
  total,
  note,
  height,
  onPress,
  accessibilityLabel,
  style,
}: EstimatePaperProps) {
  const s = useStyles();
  const cropped = height !== undefined;
  const paper = (
    <View testID="estimate-paper" style={[s.paper, !cropped && s.full]}>
      <View style={s.head}>
        {logo ? (
          <LeadSlot variant="label">
            <LogoTile uri={logo} size={LOGO} lifted={false} />
          </LeadSlot>
        ) : null}
        <View style={s.names}>
          <Text
            variant="label"
            weight="medium"
            tone="title"
            numberOfLines={2}
            style={s.store}
          >
            {store}
          </Text>
          {number ? (
            <Text variant="caption" tone="muted" style={s.number}>
              {number}
            </Text>
          ) : null}
        </View>
      </View>
      <Text variant="bodyLg" weight="medium" tone="title">
        {title}
      </Text>
      <View>
        {rows.map((row, index) => (
          <View key={`${row.label}-${index}`} style={s.row}>
            <Text variant="label" style={s.label}>
              {row.label}
            </Text>
            <Text variant="label" style={valueFit(row.value)}>
              {row.value}
            </Text>
          </View>
        ))}
        <View style={[s.row, s.last]}>
          <Text weight="medium" tone="title" style={s.label}>
            {total.label}
          </Text>
          <Text weight="medium" tone="title" style={valueFit(total.value)}>
            {total.value}
          </Text>
        </View>
      </View>
      {note ? (
        <View style={s.note}>
          <Text variant="caption" tone="muted">
            {note.label}
          </Text>
          <Text variant="label">{note.value}</Text>
        </View>
      ) : null}
    </View>
  );
  const stage = [s.stage, !cropped && s.open, cropped && { height }, style];
  const label = accessibilityLabel ?? `${store} ${title}`;
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={label} style={stage}>
        {paper}
      </View>
    );
  }
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      feedback="surface"
      onPress={onPress}
      style={stage}
    >
      {paper}
    </PressableBase>
  );
}
