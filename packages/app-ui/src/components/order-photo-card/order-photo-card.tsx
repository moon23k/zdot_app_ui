import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import { PhotoTag } from '../dot-label/dot-label';
import { Photo } from '../photo/photo';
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
const TAG_INSET = 8;
const RAIL_GAP = 10;

const useStyles = makeStyles((t) => ({
  root: {
    paddingTop: INSET,
    paddingHorizontal: INSET,
    paddingBottom: INSET_BOTTOM,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  tag: { position: 'absolute', top: TAG_INSET, left: TAG_INSET },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: BODY_X,
    paddingVertical: BODY_Y,
  },
  text: { flex: 1, minWidth: 0 },
  title: { ...t.typography.body, fontWeight: '500', color: t.colors.title },
  caption: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
  amount: { ...t.typography.body, fontWeight: '600', color: t.colors.title },
  rail: { gap: RAIL_GAP },
  action: { height: t.controlSize.sm, borderRadius: t.radius.lg },
}));

export function OrderPhotoCard({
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
  const s = useStyles();
  const content = (
    <>
      <View>
        <Photo
          source={{ uri: image ?? '' }}
          aspectRatio={PHOTO_ASPECT}
          radius={PHOTO_RADIUS}
          seed={title}
        />
        {badge ? <PhotoTag style={s.tag}>{badge}</PhotoTag> : null}
      </View>
      <View style={s.body}>
        <View style={s.text}>
          <Text numberOfLines={1} style={s.title}>
            {title}
          </Text>
          {caption ? (
            <Text numberOfLines={1} style={s.caption}>
              {caption}
            </Text>
          ) : null}
        </View>
        {amount ? (
          <Text numberOfLines={1} style={s.amount}>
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
