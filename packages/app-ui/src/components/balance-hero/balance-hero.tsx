import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';

export type BalanceHeroTone = 'success' | 'warning' | 'danger' | 'muted';

export type BalanceHeroStatus = { label: string; tone?: BalanceHeroTone };

export type BalanceHeroAction = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
};

export type BalanceHeroProps = {
  label: string;
  status?: BalanceHeroStatus;
  value: string;
  unit?: string;
  caption?: string;
  actions?: readonly BalanceHeroAction[];
  style?: StyleProp<ViewStyle>;
};

const VALUE = 34;
const VALUE_LEADING = 42;
const VALUE_TRACKING = -0.8;
const UNIT = 20;
const DOT = 6;
const STATUS_GAP = 5;

const useStyles = makeStyles((t) => ({
  head: {
    paddingTop: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingBottom: t.space[5],
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
  },
  label: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: STATUS_GAP,
  },
  dot: { width: DOT, height: DOT, borderRadius: t.radius.full },
  statusLabel: {
    ...t.typography.eyebrow,
    fontFamily: t.fontFamily,
    fontWeight: '600',
  },
  figure: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: t.space[1],
  },
  value: {
    flexShrink: 1,
    fontFamily: t.fontFamily,
    fontSize: VALUE,
    lineHeight: VALUE_LEADING,
    letterSpacing: VALUE_TRACKING,
    fontWeight: '600',
    color: t.colors.title,
  },
  unit: {
    marginLeft: t.space[1] / 2,
    fontFamily: t.fontFamily,
    fontSize: UNIT,
    fontWeight: '500',
    color: t.colors.title,
  },
  caption: {
    ...t.typography.label,
    marginTop: t.space[1] + t.space[1] / 2,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
  actions: {
    flexDirection: 'row',
    gap: t.space[2],
    paddingHorizontal: t.space[4],
  },
  action: { flex: 1 },
}));

export function BalanceHero({
  label,
  status,
  value,
  unit,
  caption,
  actions,
  style,
}: BalanceHeroProps) {
  const t = useTheme();
  const s = useStyles();
  const tones: Record<BalanceHeroTone, string> = {
    success: t.colors.success,
    warning: t.colors.warningText,
    danger: t.colors.danger,
    muted: t.colors.mutedForeground,
  };
  const tone = tones[status?.tone ?? 'success'];
  const shown = actions?.slice(0, 2) ?? [];
  return (
    <View style={style}>
      <View style={s.head}>
        <View style={s.labelRow}>
          <RNText maxFontSizeMultiplier={t.maxFontScale} style={s.label}>
            {label}
          </RNText>
          {status ? (
            <View style={s.status}>
              <View style={[s.dot, { backgroundColor: tone }]} />
              <RNText
                maxFontSizeMultiplier={t.maxFontScale}
                style={[s.statusLabel, { color: tone }]}
              >
                {status.label}
              </RNText>
            </View>
          ) : null}
        </View>
        <View
          accessible
          accessibilityLabel={`${label} ${value}${unit ?? ''}`}
          style={s.figure}
        >
          <RNText
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={t.maxFontScale}
            style={s.value}
          >
            {value}
          </RNText>
          {unit ? (
            <RNText maxFontSizeMultiplier={t.maxFontScale} style={s.unit}>
              {unit}
            </RNText>
          ) : null}
        </View>
        {caption ? (
          <RNText maxFontSizeMultiplier={t.maxFontScale} style={s.caption}>
            {caption}
          </RNText>
        ) : null}
      </View>
      {shown.length ? (
        <View style={s.actions}>
          {shown.map((action, i) => (
            <Button
              key={action.label}
              size="lg"
              variant={action.variant ?? (i === 0 ? 'primary' : 'secondary')}
              disabled={action.disabled}
              loading={action.loading}
              onPress={action.onPress}
              style={s.action}
            >
              {action.label}
            </Button>
          ))}
        </View>
      ) : null}
    </View>
  );
}
