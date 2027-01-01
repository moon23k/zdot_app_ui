import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph, CopyGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { SkeletonText } from '../skeleton/skeleton';
import { tabularNums } from '../text/metrics';
import { Text } from '../text/text';

export type CouponTicketProps = {
  value: string;
  unit?: string;
  kind: string;
  title: string;
  amount?: string;
  image?: string | null;
  images?: readonly string[];
  condition?: string;
  code?: string;
  onCopyCode?: () => void;
  used?: number;
  issued?: number;
  ended?: boolean;
  chevron?: boolean;
  onPress?: () => void;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type CouponTicketLoadingProps = {
  loading: true;
  condition?: boolean;
  code?: boolean;
  usage?: boolean;
  style?: StyleProp<ViewStyle>;
};

const STUB = 104;
const NOTCH = 14;
const RADIUS = 18;
const DASH = 4;
const DASH_GAP = 3;
const DASHES = 40;
const DASH_WIDTH = 1.5;
const STUB_Y = 16;
const STUB_X = 6;
const BODY_Y = 14;
const CODE_HEIGHT = 24;
const CODE_TRACKING = 0.3;
const COPY = 13;
const BAR = 5;
const BAR_TOP = 10;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: RADIUS,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUpSm,
  },
  stub: {
    width: STUB,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: STUB_Y,
    paddingHorizontal: STUB_X,
  },
  stubOff: { backgroundColor: t.colors.recess },
  photos: {
    width: STUB,
    minHeight: STUB,
    flexDirection: 'row',
    gap: t.lineWidth.selected,
    backgroundColor: t.colors.background,
  },
  photo: { flex: 1, backgroundColor: t.colors.tile },
  image: { width: '100%', height: '100%' },
  photoOff: { opacity: t.opacity.disabled },
  chevron: { alignSelf: 'center', marginRight: t.space[3] },
  flat: { letterSpacing: 0 },
  dashes: {
    position: 'absolute',
    top: NOTCH / 2,
    bottom: NOTCH / 2,
    left: STUB - DASH_WIDTH / 2,
    width: DASH_WIDTH,
    overflow: 'hidden',
    gap: DASH_GAP,
  },
  dash: { width: DASH_WIDTH, height: DASH, backgroundColor: t.colors.line },
  notch: {
    position: 'absolute',
    left: STUB - NOTCH / 2,
    width: NOTCH,
    height: NOTCH,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  body: {
    flex: 1,
    minWidth: 0,
    paddingVertical: BODY_Y,
    paddingHorizontal: t.space[4],
  },
  code: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: CODE_HEIGHT,
    marginTop: t.space[2],
  },
  codeLabel: { letterSpacing: CODE_TRACKING },
  usage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    marginTop: BAR_TOP,
  },
  track: {
    flex: 1,
    height: BAR,
    overflow: 'hidden',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
  },
  fill: {
    height: BAR,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  fillOff: { backgroundColor: t.colors.arcMuted },
  fit: { maxWidth: '100%' },
}));

function Perforation() {
  const s = useStyles();
  return (
    <>
      <View pointerEvents="none" style={s.dashes}>
        {Array.from({ length: DASHES }, (_, i) => (
          <View key={i} style={s.dash} />
        ))}
      </View>
      <View pointerEvents="none" style={[s.notch, { top: -NOTCH / 2 }]} />
      <View pointerEvents="none" style={[s.notch, { bottom: -NOTCH / 2 }]} />
    </>
  );
}

export function CouponTicket(
  props: CouponTicketProps | CouponTicketLoadingProps
) {
  if (props.loading) return <CouponTicketLoading {...props} />;
  return <CouponTicketView {...props} />;
}

function CouponTicketLoading({
  condition = true,
  code = false,
  usage = false,
  style,
}: CouponTicketLoadingProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View style={s.stub}>
        <SkeletonText variant="amount" span="short" />
        <SkeletonText variant="caption" span="mid" style={s.fit} />
      </View>
      <Perforation />
      <View style={s.body}>
        <SkeletonText span="long" style={s.fit} />
        {condition ? (
          <SkeletonText variant="eyebrow" span="mid" style={s.fit} />
        ) : null}
        {code ? (
          <View style={s.code}>
            <SkeletonText variant="caption" span="mid" />
          </View>
        ) : null}
        {usage ? (
          <View style={s.usage}>
            <View style={s.track} />
            <SkeletonText variant="eyebrow" span="mid" />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const MAX_PHOTOS = 2;

export function couponPhotos(
  image?: string | null,
  images?: readonly string[]
): string[] {
  return [...(images ?? []), ...(image ? [image] : [])]
    .filter(Boolean)
    .slice(0, MAX_PHOTOS);
}

function PhotoStub({
  photos,
  ended,
}: {
  photos: readonly string[];
  ended: boolean;
}) {
  const s = useStyles();
  const [failed, setFailed] = useState<readonly string[]>([]);
  return (
    <View testID="coupon-ticket-photos" style={s.photos}>
      {photos.map((uri, i) => (
        <View key={`${uri}-${i}`} style={[s.photo, ended && s.photoOff]}>
          {failed.includes(uri) ? null : (
            <Image
              testID="coupon-ticket-photo"
              source={{ uri }}
              resizeMode="cover"
              style={s.image}
              onError={() => setFailed((list) => [...list, uri])}
            />
          )}
        </View>
      ))}
    </View>
  );
}

function CouponTicketView({
  value,
  unit,
  kind,
  title,
  amount,
  image,
  images,
  condition,
  code,
  onCopyCode,
  used,
  issued,
  ended = false,
  chevron = false,
  onPress,
  style,
}: CouponTicketProps) {
  const t = useTheme();
  const s = useStyles();
  const photos = couponPhotos(image, images);
  const pictured = photos.length > 0;
  const total = issued ?? 0;
  const count = Math.min(Math.max(0, used ?? 0), total);
  const ratio = total > 0 ? count / total : 0;
  const label = `${count}장 사용 · ${total}장 발급`;
  const content = (
    <>
      {pictured ? (
        <PhotoStub photos={photos} ended={ended} />
      ) : (
        <View style={[s.stub, ended && s.stubOff]}>
          <Text
            numberOfLines={1}
            variant="amount"
            weight="medium"
            tone={ended ? 'disabled' : 'primary'}
            style={tabularNums}
          >
            {value}
            {unit ? (
              <Text variant="eyebrow" tone={ended ? 'disabled' : 'primary'}>
                {unit}
              </Text>
            ) : null}
          </Text>
          <Text numberOfLines={1} variant="caption" tone="muted" style={s.flat}>
            {kind}
          </Text>
        </View>
      )}
      <Perforation />
      <View style={s.body}>
        {pictured ? (
          <Text
            testID="coupon-ticket-amount"
            numberOfLines={1}
            variant="bodyLg"
            weight="medium"
            tone={ended ? 'disabled' : 'primary'}
            style={tabularNums}
          >
            {amount ?? `${value}${unit ?? ''}`}
          </Text>
        ) : null}
        <Text
          numberOfLines={1}
          weight="medium"
          tone={ended ? 'disabled' : 'title'}
        >
          {title}
        </Text>
        {condition ? (
          <Text
            numberOfLines={1}
            variant="eyebrow"
            weight="regular"
            tone="muted"
          >
            {condition}
          </Text>
        ) : null}
        {code ? (
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={`${code} 복사`}
            touchHeight={CODE_HEIGHT}
            feedback="small"
            onPress={onCopyCode}
            style={s.code}
          >
            <Text variant="caption" tone="muted" style={s.codeLabel}>
              {code}
            </Text>
            {onCopyCode ? (
              <CopyGlyph size={COPY} color={t.icon.default} />
            ) : null}
          </PressableBase>
        ) : null}
        {total > 0 ? (
          <View style={s.usage}>
            <View style={s.track}>
              <View
                style={[
                  s.fill,
                  ended && s.fillOff,
                  { width: `${ratio * 100}%` },
                ]}
              />
            </View>
            <Text variant="eyebrow" weight="regular" tone="muted">
              {label}
            </Text>
          </View>
        ) : null}
      </View>
      {chevron ? (
        <View style={s.chevron}>
          <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
        </View>
      ) : null}
    </>
  );
  if (!onPress) return <View style={[s.root, style]}>{content}</View>;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${value}${unit ?? ''} ${kind}`}
      feedback="surface"
      onPress={onPress}
      style={[s.root, style]}
    >
      {content}
    </PressableBase>
  );
}
