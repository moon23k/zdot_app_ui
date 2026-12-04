import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from '../../components/button/button';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type RequestCardProps = {
  name: string;
  due?: string;
  urgent?: boolean;
  summary?: string;
  meta?: string;
  photos?: readonly string[];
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
  photo?: boolean;
  actionLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const PHOTO = 76;
const SCRIM = 0.55;

const useStyles = makeStyles((t) => ({
  card: {
    marginTop: t.layout.itemGap,
    marginHorizontal: t.layout.screenX,
    padding: t.space[4],
    gap: t.space[2],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
  },
  withPhoto: { flexDirection: 'row', gap: t.space[3] },
  body: { flex: 1, minWidth: 0, gap: t.space[2] },
  photo: { width: PHOTO, height: PHOTO },
  more: {
    position: 'absolute',
    right: t.space[1],
    bottom: t.space[1],
    paddingHorizontal: t.space[1],
    borderRadius: t.radius.sm,
    backgroundColor: withAlpha(t.colors.foreground, SCRIM),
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
  photo = false,
  actionLabel,
  style,
}: RequestCardLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const body = (
    <>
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
    </>
  );
  if (!photo) return <View style={[s.card, style]}>{body}</View>;
  return (
    <View style={[s.card, s.withPhoto, style]}>
      <View style={s.body}>{body}</View>
      <Skeleton
        shape="media"
        width={PHOTO}
        height={PHOTO}
        radius={t.radius.lg}
      />
    </View>
  );
}

function RequestCardView({
  name,
  due,
  urgent = false,
  summary,
  meta,
  photos = [],
  actionLabel,
  onAction,
  onPress,
  style,
}: RequestCardProps) {
  const t = useTheme();
  const s = useStyles();
  const first = photos[0];
  const extra = photos.length - 1;
  const body = (
    <>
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
    </>
  );
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={[
        name,
        due,
        summary,
        first ? `사진 ${photos.length}장` : undefined,
      ]
        .filter(Boolean)
        .join(' ')}
      onPress={onPress}
      feedback="row"
      style={[s.card, first ? s.withPhoto : null, style]}
    >
      {first ? <View style={s.body}>{body}</View> : body}
      {first ? (
        <View testID="request-card-photo" style={s.photo}>
          <Photo source={{ uri: first }} radius={t.radius.lg} style={s.photo} />
          {extra > 0 ? (
            <View style={s.more}>
              <Text variant="caption" weight="medium" tone="onPrimary">
                {`+${extra}`}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </PressableBase>
  );
}
