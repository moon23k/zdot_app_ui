import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Pill, type PillTone } from '../../components/pill/pill';
import { Text } from '../../components/text/text';
import { StarFillGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ReviewCardProps = {
  rating: number;
  author: string;
  body: string;
  photos?: readonly string[];
  product?: { name: string; image?: string | null };
  status?: { label: string; tone?: PillTone };
  reply?: string;
  children?: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const STAR = 14;
const PHOTO = 56;
const THUMB = 28;
const MAX = 5;
const STAR_GAP = 1;

const useStyles = makeStyles((t) => ({
  root: {
    marginTop: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[4] + t.space[1] / 2,
    gap: t.space[2],
    backgroundColor: t.colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  stars: { flexDirection: 'row', gap: STAR_GAP },
  author: { flex: 1 },
  photos: { flexDirection: 'row', gap: t.space[1] + t.space[1] / 2 },
  photo: { width: PHOTO, height: PHOTO },
  product: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    marginTop: t.space[1],
  },
  thumb: { width: THUMB, height: THUMB },
  productName: { flexShrink: 1 },
  reply: {
    marginTop: t.space[1],
    paddingLeft: t.space[3],
    borderLeftWidth: t.lineWidth.selected,
    borderLeftColor: t.colors.muted,
  },
}));

export function ReviewCard({
  rating,
  author,
  body,
  photos = [],
  product,
  status,
  reply,
  children,
  onPress,
  style,
}: ReviewCardProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      onPress={onPress}
      feedback="row"
      accessibilityLabel={`${rating}점, ${author}, ${body}`}
      style={[s.root, style]}
    >
      <View style={s.head}>
        <View style={s.stars}>
          {Array.from({ length: MAX }, (_, i) => (
            <StarFillGlyph
              key={i}
              color={i < rating ? t.colors.warning : t.colors.border}
              size={STAR}
            />
          ))}
        </View>
        <Text
          variant="eyebrow"
          weight="regular"
          tone="muted"
          numberOfLines={1}
          style={s.author}
        >
          {author}
        </Text>
        {status ? <Pill tone={status.tone}>{status.label}</Pill> : null}
      </View>
      <Text tone="title">{body}</Text>
      {photos.length ? (
        <View style={s.photos}>
          {photos.map((uri) => (
            <Photo
              key={uri}
              source={{ uri }}
              radius={t.radius.md}
              style={s.photo}
            />
          ))}
        </View>
      ) : null}
      {product ? (
        <View style={s.product}>
          <Photo
            source={{ uri: product.image ?? '' }}
            seed={product.name}
            radius={t.radius.sm}
            style={s.thumb}
          />
          <Text
            variant="eyebrow"
            weight="regular"
            tone="muted"
            numberOfLines={1}
            style={s.productName}
          >
            {product.name}
          </Text>
        </View>
      ) : null}
      {reply ? (
        <Text variant="label" tone="muted" style={s.reply}>
          {reply}
        </Text>
      ) : null}
      {children}
    </PressableBase>
  );
}
