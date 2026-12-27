import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useLeadInset } from '../../internal/surface';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { tabularNums } from '../text/metrics';
import { Text } from '../text/text';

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
  label?: string;
  status?: BalanceHeroStatus;
  value: string;
  unit?: string;
  caption?: string;
  actions?: readonly BalanceHeroAction[];
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type BalanceHeroLoadingProps = {
  loading: true;
  label?: string | false;
  status?: boolean;
  unit?: string;
  caption?: boolean;
  actions?: readonly (Pick<BalanceHeroAction, 'label' | 'variant'> & {
    onPress?: () => void;
  })[];
  style?: StyleProp<ViewStyle>;
};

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
  figure: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: t.space[1],
  },
  figureLoading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: t.space[1],
  },
  value: { flexShrink: 1 },
  unit: { marginLeft: t.space[1] / 2 },
  caption: { marginTop: t.space[1] + t.space[1] / 2 },
  actions: {
    flexDirection: 'row',
    gap: t.space[2],
    paddingHorizontal: t.space[4],
  },
  action: { flex: 1 },
}));

export function BalanceHero(props: BalanceHeroProps | BalanceHeroLoadingProps) {
  const t = useTheme();
  useLeadInset(t.space[2], true);
  if (props.loading) return <BalanceHeroLoading {...props} />;
  return <BalanceHeroView {...props} />;
}

function BalanceHeroLoading({
  label,
  status,
  unit,
  caption = true,
  actions,
  style,
}: BalanceHeroLoadingProps) {
  const s = useStyles();
  const shown = actions?.slice(0, 2) ?? [];
  return (
    <View style={style}>
      <View style={s.head}>
        {label === false && !status ? null : (
          <View style={s.labelRow}>
            {label ? (
              <Text variant="label" tone="muted">
                {label}
              </Text>
            ) : label === false ? null : (
              <SkeletonText variant="label" span="mid" />
            )}
            {status ? <Skeleton shape="badge" /> : null}
          </View>
        )}
        <View style={s.figureLoading}>
          <SkeletonText variant="hero" span="short" />
          {unit ? (
            <Text variant="title" weight="medium" style={s.unit}>
              {unit}
            </Text>
          ) : null}
        </View>
        {caption ? (
          <SkeletonText variant="label" span="mid" style={s.caption} />
        ) : null}
      </View>
      {shown.length ? (
        <View style={s.actions}>
          {shown.map((action, i) => (
            <Button
              key={action.label}
              size="lg"
              variant={action.variant ?? (i === 0 ? 'primary' : 'secondary')}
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

function BalanceHeroView({
  label,
  status,
  value,
  unit,
  caption,
  actions,
  style,
}: BalanceHeroProps) {
  const s = useStyles();
  const alert = status?.tone === 'warning' || status?.tone === 'danger';
  const shown = actions?.slice(0, 2) ?? [];
  return (
    <View style={style}>
      <View style={s.head}>
        {label || status ? (
          <View style={s.labelRow}>
            {label ? (
              <Text variant="label" tone="muted">
                {label}
              </Text>
            ) : null}
            {status ? (
              <Text variant="label" tone={alert ? 'danger' : 'muted'}>
                {status.label}
              </Text>
            ) : null}
          </View>
        ) : null}
        <View
          accessible
          accessibilityLabel={`${label ? `${label} ` : ''}${value}${unit ?? ''}`}
          style={s.figure}
        >
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            variant="hero"
            style={[s.value, tabularNums]}
          >
            {value}
          </Text>
          {unit ? (
            <Text variant="title" weight="medium" style={s.unit}>
              {unit}
            </Text>
          ) : null}
        </View>
        {caption ? (
          <Text variant="label" tone="muted" style={s.caption}>
            {caption}
          </Text>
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
