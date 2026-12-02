import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../../components/text/text';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ClaimCardRow = { label: string; value: string; emphasis?: boolean };

export type ClaimCardAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export type ClaimCardProps = {
  title: string;
  icon?: IconSlot;
  due?: string;
  rows: readonly ClaimCardRow[];
  reject?: ClaimCardAction;
  approve?: ClaimCardAction;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    borderRadius: t.radius.xl,
    overflow: 'hidden',
    backgroundColor: t.colors.surface,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingHorizontal: t.space[4],
    paddingTop: t.space[3] + t.space[1] / 2,
  },
  title: { flex: 1 },
  rows: { paddingHorizontal: t.space[4], paddingTop: t.space[1] },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.space[3],
    marginTop: t.space[2],
  },
  value: { flexShrink: 1, textAlign: 'right' },
  actions: {
    flexDirection: 'row',
    marginTop: t.space[3] + t.space[1] / 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.colors.line,
  },
  action: {
    flex: 1,
    height: t.controlSize.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  split: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: t.colors.line,
  },
  pad: { height: t.space[4] },
}));

export function ClaimCard({
  title,
  icon,
  due,
  rows,
  reject,
  approve,
  style,
}: ClaimCardProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View style={s.head}>
        {icon
          ? renderIcon(icon, { color: t.colors.title, size: t.iconSize.md })
          : null}
        <Text
          numberOfLines={1}
          accessibilityRole="header"
          tone="title"
          weight="medium"
          style={s.title}
        >
          {title}
        </Text>
        {due ? (
          <Text variant="eyebrow" tone="primary" weight="medium">
            {due}
          </Text>
        ) : null}
      </View>
      <View style={s.rows}>
        {rows.map((row) => (
          <View key={row.label} style={s.row}>
            <Text variant="label" tone="muted">
              {row.label}
            </Text>
            <Text
              numberOfLines={2}
              variant="label"
              tone="title"
              weight={row.emphasis ? 'strong' : 'regular'}
              style={s.value}
            >
              {row.value}
            </Text>
          </View>
        ))}
      </View>
      {reject || approve ? (
        <View style={s.actions}>
          {reject ? (
            <PressableBase
              accessibilityRole="button"
              accessibilityLabel={reject.label}
              feedback="row"
              disabled={reject.disabled}
              onPress={reject.onPress}
              style={s.action}
            >
              <Text weight="medium">{reject.label}</Text>
            </PressableBase>
          ) : null}
          {approve ? (
            <PressableBase
              accessibilityRole="button"
              accessibilityLabel={approve.label}
              feedback="row"
              disabled={approve.disabled}
              onPress={approve.onPress}
              style={[s.action, !!reject && s.split]}
            >
              <Text tone="primary" weight="medium">
                {approve.label}
              </Text>
            </PressableBase>
          ) : null}
        </View>
      ) : (
        <View style={s.pad} />
      )}
    </View>
  );
}
