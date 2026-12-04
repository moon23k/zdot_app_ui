import { useState, type ReactNode } from 'react';
import {
  View,
  type StyleProp,
  type TextLayoutEvent,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { StoreAvatar } from '../../components/store-avatar/store-avatar';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import {
  HeartFillGlyph,
  HeartGlyph,
  ImageGlyph,
  MessageGlyph,
  MoreGlyph,
} from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { PhotoMosaic } from '../detail-request/detail-request';

export type PostCardStatus = 'visible' | 'hidden';

export type PostCardProps = {
  storeName: string;
  logo?: string | null;
  cover?: string | null;
  dong?: string;
  time: string;
  kind?: string;
  body: string;
  photos?: readonly string[];
  liked?: boolean;
  likes?: number;
  comments?: number;
  status?: PostCardStatus;
  children?: ReactNode;
  onPress?: () => void;
  onAuthorPress?: () => void;
  onLike?: () => void;
  onMore?: () => void;
  onPhotoPress?: (index: number) => void;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type PostCardLoadingProps = {
  loading: true;
  lines?: number;
  photos?: number;
  kind?: boolean;
  style?: StyleProp<ViewStyle>;
};

const BODY_LINES = 4;
const SINGLE = 4 / 3;
const AVATAR = 32;

const useStyles = makeStyles((t) => ({
  root: {
    marginTop: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.space[4],
    paddingBottom: t.space[2],
    gap: t.space[3],
    backgroundColor: t.colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  author: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
  },
  who: { flex: 1, minWidth: 0 },
  side: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  more: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    marginVertical: -t.space[3],
    marginRight: -t.space[3],
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyBox: { gap: t.space[1] },
  measure: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
  readMore: { alignSelf: 'flex-start' },
  pair: { flexDirection: 'row', gap: t.space[2] },
  half: { flex: 1 },
  dim: { opacity: t.opacity.disabled },
  foot: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  action: {
    minHeight: t.minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    paddingRight: t.space[3],
  },
  fit: { maxWidth: '100%' },
}));

export function PostCard(props: PostCardProps | PostCardLoadingProps) {
  if (props.loading) return <PostCardLoading {...props} />;
  return <PostCardView {...props} />;
}

function PostCardLoading({
  lines = 2,
  photos = 0,
  kind = false,
  style,
}: PostCardLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View style={s.head}>
        <Skeleton shape="circle" width={AVATAR} />
        <View style={s.who}>
          <SkeletonText variant="label" span="mid" style={s.fit} />
          <SkeletonText variant="caption" span="short" style={s.fit} />
        </View>
        {kind ? <SkeletonText variant="caption" span="short" /> : null}
      </View>
      <Skeleton text="body" lines={lines} />
      {photos === 1 ? (
        <Skeleton shape="media" aspectRatio={SINGLE} />
      ) : photos > 1 ? (
        <View style={s.pair}>
          <Skeleton shape="media" style={s.half} />
          <Skeleton shape="media" style={s.half} />
        </View>
      ) : null}
      <View style={s.foot}>
        <View style={s.action}>
          <HeartGlyph color={t.icon.muted} size={t.iconSize.md} />
        </View>
        <View style={s.action}>
          <MessageGlyph color={t.icon.muted} size={t.iconSize.md} />
        </View>
      </View>
    </View>
  );
}

function PostPhotos({
  photos,
  onPhotoPress,
  onPress,
}: {
  photos: readonly string[];
  onPhotoPress?: (index: number) => void;
  onPress?: () => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const open = (index: number) =>
    onPhotoPress ? () => onPhotoPress(index) : onPress;
  const cell = (uri: string, index: number, ratio: number, style?: object) => (
    <PressableBase
      key={`${index}-${uri}`}
      accessibilityRole="imagebutton"
      accessibilityLabel={`사진 ${index + 1}`}
      onPress={open(index)}
      feedback="small"
      style={style}
    >
      <Photo
        source={{ uri }}
        aspectRatio={ratio}
        radius={t.radius.md}
        fallback={<ImageGlyph color={t.icon.default} size={t.iconSize.md} />}
      />
    </PressableBase>
  );
  if (photos.length === 1) return cell(photos[0]!, 0, SINGLE);
  if (photos.length === 2)
    return (
      <View style={s.pair}>
        {photos.map((uri, i) => cell(uri, i, 1, s.half))}
      </View>
    );
  return (
    <PhotoMosaic
      images={photos}
      onPress={open(0)}
      accessibilityLabel={`사진 ${photos.length}장`}
    />
  );
}

function PostCardView({
  storeName,
  logo,
  cover,
  dong,
  time,
  kind,
  body,
  photos = [],
  liked = false,
  likes = 0,
  comments = 0,
  status = 'visible',
  children,
  onPress,
  onAuthorPress,
  onLike,
  onMore,
  onPhotoPress,
  style,
}: PostCardProps) {
  const t = useTheme();
  const s = useStyles();
  const [open, setOpen] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const hidden = status === 'hidden';
  const meta = [dong, time].filter(Boolean).join(' · ');
  const measure = (e: TextLayoutEvent) =>
    setOverflow(e.nativeEvent.lines.length > BODY_LINES);
  const Heart = liked ? HeartFillGlyph : HeartGlyph;
  const author = (
    <>
      <StoreAvatar size="sm" logo={logo} cover={cover} />
      <View style={s.who}>
        <Text variant="label" tone="title" numberOfLines={1}>
          {storeName}
        </Text>
        {meta ? (
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
      </View>
    </>
  );
  return (
    <PressableBase
      onPress={onPress}
      feedback="row"
      accessibilityLabel={`${storeName}, ${body}`}
      style={[s.root, style]}
    >
      <View style={s.head}>
        {onAuthorPress ? (
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={`${storeName} 가게 보기`}
            onPress={onAuthorPress}
            feedback="small"
            style={s.author}
          >
            {author}
          </PressableBase>
        ) : (
          <View style={s.author}>{author}</View>
        )}
        <View style={s.side}>
          {hidden ? (
            <Text variant="caption" tone="muted">
              숨김
            </Text>
          ) : null}
          {kind ? (
            <Text variant="caption" tone="muted">
              {kind}
            </Text>
          ) : null}
          {onMore ? (
            <PressableBase
              accessibilityRole="button"
              accessibilityLabel="더보기"
              onPress={onMore}
              feedback="small"
              style={s.more}
            >
              <MoreGlyph color={t.icon.default} size={t.iconSize.md} />
            </PressableBase>
          ) : null}
        </View>
      </View>
      <View style={[s.bodyBox, hidden && s.dim]}>
        <View>
          <Text tone="title" numberOfLines={open ? undefined : BODY_LINES}>
            {body}
          </Text>
          {open ? null : (
            <View
              pointerEvents="none"
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              style={s.measure}
            >
              <Text tone="title" onTextLayout={measure} testID="post-measure">
                {body}
              </Text>
            </View>
          )}
        </View>
        {overflow && !open ? (
          <PressableBase
            accessibilityRole="button"
            onPress={() => setOpen(true)}
            feedback="small"
            style={s.readMore}
          >
            <Text variant="label" tone="muted">
              더보기
            </Text>
          </PressableBase>
        ) : null}
      </View>
      {photos.length ? (
        <View style={hidden && s.dim}>
          <PostPhotos
            photos={photos}
            onPhotoPress={onPhotoPress}
            onPress={onPress}
          />
        </View>
      ) : null}
      {children}
      <View style={s.foot}>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`좋아요 ${likes}`}
          accessibilityState={{ selected: liked }}
          onPress={onLike}
          feedback="small"
          style={s.action}
        >
          <Heart
            color={liked ? t.colors.primary : t.icon.default}
            size={t.iconSize.md}
          />
          {likes > 0 ? (
            <Text variant="label" tone="muted">
              {likes}
            </Text>
          ) : null}
        </PressableBase>
        <View
          style={s.action}
          accessible
          accessibilityLabel={`댓글 ${comments}`}
        >
          <MessageGlyph color={t.icon.default} size={t.iconSize.md} />
          {comments > 0 ? (
            <Text variant="label" tone="muted">
              {comments}
            </Text>
          ) : null}
        </View>
      </View>
    </PressableBase>
  );
}
