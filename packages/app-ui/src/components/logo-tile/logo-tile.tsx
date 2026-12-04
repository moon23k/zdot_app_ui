import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type LogoTileProps = {
  uri?: string | null;
  cover?: string | null;
  size?: number;
  lifted?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const ROUND = 0.3;

const useStyles = makeStyles((t) => ({
  frame: {
    padding: t.lineWidth.selected,
    backgroundColor: t.colors.surface,
  },
  lifted: { boxShadow: t.shadow.liftSm },
  inner: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.tile,
  },
  image: { width: '100%', height: '100%' },
}));

export function logoTileRadius(size: number) {
  return Math.round(size * ROUND);
}

export function LogoTile({
  uri,
  cover,
  size = 40,
  lifted = true,
  accessibilityLabel,
  style,
}: LogoTileProps) {
  const t = useTheme();
  const s = useStyles();
  const [failed, setFailed] = useState<readonly string[]>([]);
  const shown =
    [uri, cover].find(
      (item): item is string => !!item && !failed.includes(item)
    ) ?? null;
  const radius = logoTileRadius(size);
  const inner = radius - t.lineWidth.selected;
  return (
    <View
      testID="logo-tile"
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      style={[
        s.frame,
        lifted && s.lifted,
        { width: size, height: size, borderRadius: radius },
        style,
      ]}
    >
      <View style={[s.inner, { borderRadius: inner }]}>
        {shown ? (
          <Image
            source={{ uri: shown }}
            resizeMode="cover"
            style={s.image}
            onError={() => setFailed((list) => [...list, shown])}
          />
        ) : null}
      </View>
    </View>
  );
}
