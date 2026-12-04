import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { StoreGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type LogoTileProps = {
  uri?: string | null;
  size?: number;
  lifted?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const ROUND = 0.3;
const GLYPH = 0.5;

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
  size = 40,
  lifted = true,
  accessibilityLabel,
  style,
}: LogoTileProps) {
  const t = useTheme();
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = uri && failed !== uri ? uri : null;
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
            onError={() => setFailed(shown)}
          />
        ) : (
          <StoreGlyph color={t.icon.muted} size={Math.round(size * GLYPH)} />
        )}
      </View>
    </View>
  );
}
