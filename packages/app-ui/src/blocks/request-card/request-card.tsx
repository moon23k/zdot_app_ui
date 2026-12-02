import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from '../../components/button/button';
import { SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type RequestCardProps = {
  name: string;
  due?: string;
  urgent?: boolean;
  summary?: string;
  meta?: string;
  actionLabel?: string;
  onAction?: () => void;
  onPress?: () => void;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type RequestCardLoadingProps = {
  loading: true;
  due?: boolean;
  summary?: boolean;
  meta?: boolean;
  actionLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  card: {
    marginTop: t.layout.itemGap,
    marginHorizontal: t.layout.screenX,
    padding: t.space[4],
    gap: t.space[2],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  name: { flexShrink: 1 },
  space: { flex: 1 },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[3],
  },
  fit: { maxWidth: '100%' },
}));

export function RequestCard(props: RequestCardProps | RequestCardLoadingProps) {
  if (props.loading) return <RequestCardLoading {...props} />;
  return <RequestCardView {...props} />;
}

function RequestCardLoading({
  due = true,
  summary = true,
  meta = true,
  actionLabel,
  style,
}: RequestCardLoadingProps) {
  const s = useStyles();
  return (
    <View style={[s.card, style]}>
      <View style={s.head}>
        <View style={s.name}>
          <SkeletonText variant="bodyLg" span="mid" style={s.fit} />
        </View>
        <View style={s.space} />
        {due ? <SkeletonText variant="label" span="short" /> : null}
      </View>
      {summary ? (
        <SkeletonText variant="label" span="long" style={s.fit} />
      ) : null}
      {meta || actionLabel ? (
        <View style={s.foot}>
          {meta ? (
            <SkeletonText variant="caption" span="mid" />
          ) : (
            <Text variant="caption" tone="muted">
              {''}
            </Text>
          )}
          {actionLabel ? (
            <Button variant="secondary" size="sm">
              {actionLabel}
            </Button>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function RequestCardView({
  name,
  due,
  urgent = false,
  summary,
  meta,
  actionLabel,
  onAction,
  onPress,
  style,
}: RequestCardProps) {
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={[name, due, summary].filter(Boolean).join(' ')}
      onPress={onPress}
      feedback="row"
      style={[s.card, style]}
    >
      <View style={s.head}>
        <Text variant="bodyLg" weight="medium" numberOfLines={1} style={s.name}>
          {name}
        </Text>
        <View style={s.space} />
        {due ? (
          <Text
            variant="label"
            weight="medium"
            tone={urgent ? 'point' : 'muted'}
          >
            {due}
          </Text>
        ) : null}
      </View>
      {summary ? (
        <Text variant="label" tone="muted" numberOfLines={2}>
          {summary}
        </Text>
      ) : null}
      {meta || actionLabel ? (
        <View style={s.foot}>
          <Text variant="caption" tone="muted">
            {meta ?? ''}
          </Text>
          {actionLabel && onAction ? (
            <Button variant="secondary" size="sm" onPress={onAction}>
              {actionLabel}
            </Button>
          ) : null}
        </View>
      ) : null}
    </PressableBase>
  );
}
