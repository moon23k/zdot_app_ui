import { View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import { Photo } from '../photo/photo';
import { PhotoBadge, PhotoCaption } from '../photo/photo-pieces';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';
import { Won } from '../text/figures';

export type OrderPhotoCardProps = {
  image?: string | null;
  badge?: string;
  title: string;
  caption?: string;
  amount?: string;
  actionLabel?: string;
  onAction?: () => void;
  onPress?: () => void;
  width?: number;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type OrderPhotoCardLoadingProps = {
  loading: true;
  actionLabel?: string;
  width?: number;
  style?: StyleProp<ViewStyle>;
};

const CARD_WIDTH = 248;
const PHOTO_ASPECT = 4 / 3;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[2] },
  action: { height: t.controlSize.sm, borderRadius: t.radius.lg },
}));

export function OrderPhotoCard(
  props: OrderPhotoCardProps | OrderPhotoCardLoadingProps
) {
  if (props.loading) return <OrderPhotoCardLoading {...props} />;
  return <OrderPhotoCardView {...props} />;
}

function OrderPhotoCardLoading({
  actionLabel,
  width = CARD_WIDTH,
  style,
}: OrderPhotoCardLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, { width }, style]}>
      <Skeleton shape="media" aspectRatio={PHOTO_ASPECT} radius={t.radius.lg} />
      {actionLabel ? <SkeletonText variant="body" span="short" /> : null}
      {actionLabel ? (
        <Button size="md" style={s.action}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}

function OrderPhotoCardView({
  image,
  badge,
  title,
  caption,
  amount,
  actionLabel,
  onAction,
  onPress,
  width = CARD_WIDTH,
  style,
}: OrderPhotoCardProps) {
  const t = useTheme();
  const s = useStyles();
  const content = (
    <>
      <Photo
        source={{ uri: image ?? '' }}
        aspectRatio={PHOTO_ASPECT}
        radius={t.radius.lg}
        seed={title}
        topStart={badge ? <PhotoBadge>{badge}</PhotoBadge> : undefined}
        bottomBar={
          <PhotoCaption text={title}>
            {caption ? (
              <Text variant="caption" numberOfLines={1}>
                {caption}
              </Text>
            ) : null}
          </PhotoCaption>
        }
      />
      {amount ? (
        <Text numberOfLines={1} tone="title">
          <Won>{amount}</Won>
        </Text>
      ) : null}
      {actionLabel ? (
        <Button size="md" onPress={onAction} style={s.action}>
          {actionLabel}
        </Button>
      ) : null}
    </>
  );
  if (!onPress) {
    return <View style={[s.root, { width }, style]}>{content}</View>;
  }
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={[title, badge].filter(Boolean).join(' ')}
      feedback="surface"
      onPress={onPress}
      style={[s.root, { width }, style]}
    >
      {content}
    </PressableBase>
  );
}
