import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from '../../components/button/button';
import { Text } from '../../components/text/text';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { valueFit } from '../../internal/value-fit';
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
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.colors.line,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: t.colors.line,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingTop: t.space[3] + t.space[1] / 2,
  },
  title: { flex: 1 },
  rows: { paddingTop: t.space[1] },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.space[3],
    marginTop: t.space[2],
  },
  label: { flexShrink: 1 },
  actions: {
    flexDirection: 'row',
    marginTop: t.space[3] + t.space[1] / 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.colors.line,
  },
  action: { flex: 1 },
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
          ? renderIcon(icon, { color: t.icon.default, size: t.iconSize.md })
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
            <Text variant="label" tone="muted" style={s.label}>
              {row.label}
            </Text>
            <Text
              variant="label"
              tone="title"
              weight={row.emphasis ? 'strong' : 'regular'}
              style={valueFit(row.value)}
            >
              {row.value}
            </Text>
          </View>
        ))}
      </View>
      {reject || approve ? (
        <View style={s.actions}>
          {reject ? (
            <View style={s.action}>
              <Button
                variant="ghost"
                accessibilityLabel={reject.label}
                disabled={reject.disabled}
                onPress={reject.onPress}
              >
                {reject.label}
              </Button>
            </View>
          ) : null}
          {approve ? (
            <View style={[s.action, !!reject && s.split]}>
              <Button
                variant="ghost"
                point
                accessibilityLabel={approve.label}
                disabled={approve.disabled}
                onPress={approve.onPress}
              >
                {approve.label}
              </Button>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={s.pad} />
      )}
    </View>
  );
}
