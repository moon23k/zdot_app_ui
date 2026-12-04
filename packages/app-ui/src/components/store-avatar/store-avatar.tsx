import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import type { AvatarSize } from '../avatar/avatar';
import { logoTileRadius } from '../logo-tile/logo-tile';

export type StoreAvatarShape = 'circle' | 'tile';

export type StoreMarkSource = 'logo' | 'cover';

export type StoreAvatarProps = {
  logo?: string | null;
  cover?: string | null;
  size?: AvatarSize | number;
  shape?: StoreAvatarShape;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const SIZE: Record<AvatarSize, number> = { sm: 32, md: 48, lg: 80 };

const useStyles = makeStyles((t) => ({
  frame: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.recess,
  },
  circle: { borderRadius: t.radius.full },
}));

export function storeMarkOf(
  logo: string | null | undefined,
  cover: string | null | undefined,
  failed: readonly string[] = []
): { uri: string; source: StoreMarkSource } | null {
  if (logo && !failed.includes(logo)) return { uri: logo, source: 'logo' };
  if (cover && !failed.includes(cover)) return { uri: cover, source: 'cover' };
  return null;
}

export function storeAvatarSize(size: AvatarSize | number = 'md') {
  return typeof size === 'number' ? size : SIZE[size];
}

export function StoreAvatar({
  logo,
  cover,
  size = 'md',
  shape = 'circle',
  accessibilityLabel,
  testID = 'store-avatar',
  style,
}: StoreAvatarProps) {
  const s = useStyles();
  const [failed, setFailed] = useState<readonly string[]>([]);
  const px = storeAvatarSize(size);
  const shown = storeMarkOf(logo, cover, failed);
  return (
    <View
      testID={testID}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      style={[
        s.frame,
        shape === 'circle' ? s.circle : { borderRadius: logoTileRadius(px) },
        { width: px, height: px },
        style,
      ]}
    >
      {shown ? (
        <Image
          testID={`${testID}-${shown.source}`}
          source={{ uri: shown.uri }}
          resizeMode="cover"
          style={{ width: px, height: px }}
          onError={() => setFailed((list) => [...list, shown.uri])}
        />
      ) : null}
    </View>
  );
}
