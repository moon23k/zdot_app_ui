import type { ReactNode } from 'react';
import { TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { StarFillGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type ReviewDraftCardProps = {
  product: { name: string; image?: string | null };
  author: string;
  date: string;
  rating: number;
  body: string;
  photos?: readonly string[];
  onPhotoPress?: (index: number) => void;
  draft: string;
  draftLabel?: string;
  editing?: boolean;
  editor?: ReactNode;
  value?: string;
  onChangeText?: (text: string) => void;
  maxLength?: number;
  onDraftPress?: () => void;
  skipLabel?: string;
  submitLabel?: string;
  onSkip: () => void;
  onSubmit: () => void;
  submitting?: boolean;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type ReviewDraftCardLoadingProps = {
  loading: true;
  draftLabel?: string;
  skipLabel?: string;
  submitLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 40;
const STAR = 14;
const MAX = 5;
const MARK = 16;
const BODY_LINES = 2;
const DRAFT_LINES = 2;
const PHOTO = 96;
const PHOTO_MAX = 3;
const SCRIM = 0.45;

const useStyles = makeStyles((t) => ({
  root: {
    padding: t.space[4],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  thumb: { width: THUMB },
  who: { flex: 1, minWidth: 0 },
  stars: { flexDirection: 'row', marginTop: t.space[3] },
  body: { marginTop: t.space[1] },
  photos: {
    flexDirection: 'row',
    gap: t.space[1] + t.space[1] / 2,
    marginTop: t.space[2],
  },
  photo: { width: PHOTO, height: PHOTO },
  more: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: withAlpha(t.colors.foreground, SCRIM),
  },
  draft: {
    marginTop: t.space[3],
    paddingHorizontal: t.space[3] + t.space[1] / 2,
    paddingVertical: t.space[3],
    borderRadius: t.radius.lg + t.space[1] / 2,
    borderWidth: t.lineWidth.focus,
    borderColor: 'transparent',
    backgroundColor: t.colors.muted,
  },
  editing: { borderColor: t.colors.title },
  draftHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
    marginBottom: t.space[1],
  },
  draftLabel: { letterSpacing: 0 },
  draftInput: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.foreground,
    padding: 0,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: t.space[2],
    marginTop: t.space[1],
  },
  action: {
    minHeight: t.minTouchSize,
    justifyContent: 'center',
    paddingHorizontal: t.space[2],
  },
  fit: { maxWidth: '100%' },
}));

function DraftActions({
  skipLabel,
  submitLabel,
  onSkip,
  onSubmit,
  submitting = false,
}: {
  skipLabel: string;
  submitLabel: string;
  onSkip?: () => void;
  onSubmit?: () => void;
  submitting?: boolean;
}) {
  const s = useStyles();
  return (
    <View style={s.actions}>
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={skipLabel}
        feedback="small"
        disabled={submitting}
        onPress={onSkip}
        style={s.action}
      >
        <Text weight="medium" tone="secondary">
          {skipLabel}
        </Text>
      </PressableBase>
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={submitLabel}
        accessibilityState={{ busy: submitting }}
        feedback="small"
        disabled={submitting}
        onPress={onSubmit}
        style={s.action}
      >
        <Text weight="medium" tone="primary">
          {submitLabel}
        </Text>
      </PressableBase>
    </View>
  );
}

export function ReviewDraftCard(
  props: ReviewDraftCardProps | ReviewDraftCardLoadingProps
) {
  if (props.loading) return <ReviewDraftCardLoading {...props} />;
  return <ReviewDraftCardView {...props} />;
}

function ReviewDraftCardLoading({
  draftLabel = '답글 초안',
  skipLabel = '건너뛰기',
  submitLabel = '등록',
  style,
}: ReviewDraftCardLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View style={s.head}>
        <Skeleton
          shape="media"
          width={THUMB}
          radius={t.radius.lg - t.space[1] / 2}
        />
        <View style={s.who}>
          <SkeletonText span="long" style={s.fit} />
          <SkeletonText variant="eyebrow" span="mid" style={s.fit} />
        </View>
      </View>
      <View style={s.stars}>
        <Skeleton width={STAR * MAX} height={STAR} />
      </View>
      <Skeleton text="body" lines={BODY_LINES} style={s.body} />
      <View style={s.draft}>
        <View style={s.draftHead}>
          <AiMark size={MARK} />
          <Text variant="caption" tone="muted" style={s.draftLabel}>
            {draftLabel}
          </Text>
        </View>
        <Skeleton text="label" lines={DRAFT_LINES} />
      </View>
      <DraftActions skipLabel={skipLabel} submitLabel={submitLabel} />
    </View>
  );
}

function ReviewDraftCardView({
  product,
  author,
  date,
  rating,
  body,
  photos = [],
  onPhotoPress,
  draft,
  draftLabel = '답글 초안',
  editing = false,
  editor,
  value,
  onChangeText,
  maxLength = 1000,
  onDraftPress,
  skipLabel = '건너뛰기',
  submitLabel = '등록',
  onSkip,
  onSubmit,
  submitting = false,
  style,
}: ReviewDraftCardProps) {
  const t = useTheme();
  const s = useStyles();
  const filled = Math.max(0, Math.min(MAX, Math.round(rating)));
  const draftBody = (
    <>
      <View style={s.draftHead}>
        <AiMark size={MARK} />
        <Text variant="caption" tone="muted" style={s.draftLabel}>
          {draftLabel}
        </Text>
      </View>
      {editing && editor ? (
        editor
      ) : editing && onChangeText ? (
        <TextInput
          autoFocus
          multiline
          value={value ?? draft}
          onChangeText={onChangeText}
          maxLength={maxLength}
          accessibilityLabel={draftLabel}
          maxFontSizeMultiplier={t.maxFontScale}
          style={s.draftInput}
        />
      ) : (
        <Text variant="label" tone="foreground">
          {value ?? draft}
        </Text>
      )}
    </>
  );
  return (
    <View style={[s.root, style]}>
      <View style={s.head}>
        <Photo
          source={{ uri: product.image ?? '' }}
          seed={product.name}
          radius={t.radius.lg - t.space[1] / 2}
          style={s.thumb}
        />
        <View style={s.who}>
          <Text numberOfLines={1} weight="medium" tone="title">
            {product.name}
          </Text>
          <Text
            numberOfLines={1}
            variant="eyebrow"
            weight="regular"
            tone="muted"
          >
            {`${author} · ${date}`}
          </Text>
        </View>
      </View>
      <View accessible accessibilityLabel={`별 ${filled}개`} style={s.stars}>
        {Array.from({ length: MAX }).map((_, i) => (
          <StarFillGlyph
            key={i}
            color={i < filled ? t.colors.mutedForeground : t.colors.line}
            size={STAR}
          />
        ))}
      </View>
      {photos.length ? (
        <View testID="review-draft-photos" style={s.photos}>
          {photos.slice(0, PHOTO_MAX).map((uri, index) => {
            const extra =
              index === PHOTO_MAX - 1 ? photos.length - PHOTO_MAX : 0;
            return (
              <PressableBase
                key={`${index}-${uri}`}
                accessibilityRole="imagebutton"
                accessibilityLabel={`사진 ${index + 1}`}
                feedback="small"
                disabled={!onPhotoPress}
                onPress={() => onPhotoPress?.(index)}
                style={s.photo}
              >
                <Photo source={{ uri }} radius={t.radius.lg} style={s.photo} />
                {extra > 0 ? (
                  <View pointerEvents="none" style={s.more}>
                    <Text variant="label" weight="medium" tone="onPrimary">
                      {`+${extra}`}
                    </Text>
                  </View>
                ) : null}
              </PressableBase>
            );
          })}
        </View>
      ) : null}
      <Text tone="foreground" style={s.body}>
        {body}
      </Text>
      {onDraftPress && !editing ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${draftLabel} ${draft}`}
          feedback="row"
          onPress={onDraftPress}
          style={s.draft}
        >
          {draftBody}
        </PressableBase>
      ) : (
        <View style={[s.draft, editing && s.editing]}>{draftBody}</View>
      )}
      <DraftActions
        skipLabel={skipLabel}
        submitLabel={submitLabel}
        onSkip={onSkip}
        onSubmit={onSubmit}
        submitting={submitting}
      />
    </View>
  );
}
