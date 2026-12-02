import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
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
  title: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
    color: t.colors.title,
    flex: 1,
  },
  due: {
    ...t.typography.eyebrow,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
    color: t.colors.primary,
  },
  rows: { paddingHorizontal: t.space[4], paddingTop: t.space[1] },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.space[3],
    marginTop: t.space[2],
  },
  label: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
  value: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.regular,
    color: t.colors.title,
    flexShrink: 1,
    textAlign: 'right',
  },
  emphasis: { fontWeight: t.figure.emphasisWeight },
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
  actionLabel: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
    color: t.colors.foreground,
  },
  approveLabel: { color: t.colors.primary },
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
          maxFontSizeMultiplier={t.maxFontScale}
          style={s.title}
        >
          {title}
        </Text>
        {due ? (
          <Text maxFontSizeMultiplier={t.maxFontScale} style={s.due}>
            {due}
          </Text>
        ) : null}
      </View>
      <View style={s.rows}>
        {rows.map((row) => (
          <View key={row.label} style={s.row}>
            <Text maxFontSizeMultiplier={t.maxFontScale} style={s.label}>
              {row.label}
            </Text>
            <Text
              numberOfLines={2}
              maxFontSizeMultiplier={t.maxFontScale}
              style={[s.value, row.emphasis && s.emphasis]}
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
              <Text
                maxFontSizeMultiplier={t.maxFontScale}
                style={s.actionLabel}
              >
                {reject.label}
              </Text>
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
              <Text
                maxFontSizeMultiplier={t.maxFontScale}
                style={[s.actionLabel, s.approveLabel]}
              >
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
