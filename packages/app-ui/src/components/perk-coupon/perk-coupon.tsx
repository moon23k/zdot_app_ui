import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { LogoTile } from '../logo-tile/logo-tile';
import { Text } from '../text/text';

export type PerkCouponSize = 'md' | 'sm';

export type PerkCouponProps = {
  who: string;
  amount: string;
  at?: string;
  photo?: string | null;
  logo?: string | null;
  cover?: string | null;
  muted?: boolean;
  size?: PerkCouponSize;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const PHOTO: Record<PerkCouponSize, number> = { md: 80, sm: 70 };
const TILE: Record<PerkCouponSize, number> = { md: 32, sm: 24 };

function couponRadius(t: ReturnType<typeof useTheme>, size: PerkCouponSize) {
  return size === 'sm' ? t.radius.lg + t.space[1] / 2 : t.radius.xl;
}

const useStyles = makeStyles((t) => ({
  root: {
    borderRadius: couponRadius(t, 'md'),
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  sm: { borderRadius: couponRadius(t, 'sm') },
  clip: { overflow: 'hidden' },
  photo: { backgroundColor: t.colors.tile },
  image: { width: '100%', height: '100%' },
  tile: { position: 'absolute', left: t.space[3] },
  tileSm: { left: t.space[2] },
  body: {
    paddingTop: t.space[5],
    paddingHorizontal: t.space[3],
    paddingBottom: t.space[3],
  },
  bodySm: {
    paddingTop: t.space[4],
    paddingHorizontal: t.space[2] + t.space[1] / 2,
    paddingBottom: t.space[2] + t.space[1] / 2,
  },
}));

export function PerkCoupon({
  who,
  amount,
  at,
  photo,
  logo,
  cover,
  muted = false,
  size = 'md',
  testID,
  style,
}: PerkCouponProps) {
  const t = useTheme();
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = photo && failed !== photo ? photo : null;
  const small = size === 'sm';
  const tile = TILE[size];
  const radius = couponRadius(t, size);
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={[who, amount, at].filter(Boolean).join(', ')}
      style={[s.root, small && s.sm, style]}
    >
      <View
        style={[
          s.photo,
          s.clip,
          {
            height: PHOTO[size],
            borderTopLeftRadius: radius,
            borderTopRightRadius: radius,
          },
        ]}
      >
        {shown ? (
          <Image
            testID="perk-coupon-photo"
            source={{ uri: shown }}
            resizeMode="cover"
            style={s.image}
            onError={() => setFailed(shown)}
          />
        ) : null}
      </View>
      <LogoTile
        uri={logo}
        cover={cover}
        size={tile}
        style={[s.tile, small && s.tileSm, { top: PHOTO[size] - tile / 2 }]}
      />
      <View style={small ? s.bodySm : s.body}>
        <Text
          variant={small ? 'micro' : 'caption'}
          tone="muted"
          numberOfLines={1}
        >
          {who}
        </Text>
        <Text
          testID="perk-coupon-amount"
          variant={small ? 'callout' : 'question'}
          weight="strong"
          tone={muted ? 'muted' : 'primary'}
          numberOfLines={1}
        >
          {amount}
        </Text>
        {at ? (
          <Text
            variant={small ? 'micro' : 'caption'}
            tone="muted"
            numberOfLines={1}
          >
            {at}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
