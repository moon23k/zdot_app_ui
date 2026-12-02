import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import { Photo } from '../photo/photo';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';
import { Won } from '../text/figures';

export type OrderPhotoCardProps = {
  image?: string | null;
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

export type CardRailProps = {
  children: ReactNode;
  itemWidth?: number;
  inset?: number;
  style?: StyleProp<ViewStyle>;
};

const CARD_WIDTH = 248;
const INSET = 10;
const INSET_BOTTOM = 12;
const PHOTO_RADIUS = 14;
const PHOTO_ASPECT = 4 / 3;
const BODY_X = 6;
const BODY_Y = 10;
const RAIL_GAP = 10;

const useStyles = makeStyles((t) => ({
  root: {
    paddingTop: INSET,
    paddingHorizontal: INSET,
    paddingBottom: INSET_BOTTOM,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: BODY_X,
    paddingVertical: BODY_Y,
  },
  text: { flex: 1, minWidth: 0 },
  rail: { gap: RAIL_GAP },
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
  const s = useStyles();
  return (
    <View style={[s.root, { width }, style]}>
      <Skeleton
        shape="media"
        aspectRatio={PHOTO_ASPECT}
        radius={PHOTO_RADIUS}
      />
      <View style={s.body}>
        <View style={s.text}>
          <SkeletonText variant="body" span="long" />
          <SkeletonText variant="eyebrow" span="mid" />
        </View>
        <SkeletonText variant="body" span="short" />
      </View>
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
  title,
  caption,
  amount,
  actionLabel,
  onAction,
  onPress,
  width = CARD_WIDTH,
  style,
}: OrderPhotoCardProps) {
  const s = useStyles();
  const content = (
    <>
      <Photo
        source={{ uri: image ?? '' }}
        aspectRatio={PHOTO_ASPECT}
        radius={PHOTO_RADIUS}
        seed={title}
      />
      <View style={s.body}>
        <View style={s.text}>
          <Text numberOfLines={1} tone="title" weight="medium">
            {title}
          </Text>
          {caption ? (
            <Text
              numberOfLines={1}
              variant="eyebrow"
              tone="muted"
              weight="regular"
            >
              {caption}
            </Text>
          ) : null}
        </View>
        {amount ? (
          <Text numberOfLines={1} tone="title">
            <Won>{amount}</Won>
          </Text>
        ) : null}
      </View>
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
      accessibilityLabel={title}
      feedback="surface"
      onPress={onPress}
      style={[s.root, { width }, style]}
    >
      {content}
    </PressableBase>
  );
}

export function CardRail({
  children,
  itemWidth = CARD_WIDTH,
  inset,
  style,
}: CardRailProps) {
  const t = useTheme();
  const s = useStyles();
  const side = inset ?? t.space[4];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={itemWidth + RAIL_GAP}
      snapToAlignment="start"
      contentContainerStyle={[s.rail, { paddingHorizontal: side }]}
      style={style}
    >
      {children}
    </ScrollView>
  );
}
