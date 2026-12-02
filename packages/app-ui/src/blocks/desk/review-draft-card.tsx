import type { ReactNode } from 'react';
import { TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { Button } from '../../components/button/button';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { StarFillGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ReviewDraftCardProps = {
  product: { name: string; image?: string | null };
  author: string;
  date: string;
  rating: number;
  body: string;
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
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 40;
const STAR = 14;
const MAX = 5;
const MARK = 16;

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
  actions: { flexDirection: 'row', gap: t.space[2], marginTop: t.space[3] },
  skip: { flex: 1 },
  submit: { flex: 2 },
}));

export function ReviewDraftCard({
  product,
  author,
  date,
  rating,
  body,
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
  loading = false,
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
      <View style={s.actions}>
        <Button
          variant="secondary"
          disabled={loading}
          onPress={onSkip}
          style={s.skip}
        >
          {skipLabel}
        </Button>
        <Button loading={loading} onPress={onSubmit} style={s.submit}>
          {submitLabel}
        </Button>
      </View>
    </View>
  );
}
