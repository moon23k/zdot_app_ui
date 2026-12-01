import { useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { GlobeGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type SiteThumbProps = {
  uri?: string | null;
  height: number;
  width?: number;
  radius?: number;
  aspectRatio?: number;
  style?: StyleProp<ViewStyle>;
};

const SITE_ASPECT = 16 / 10;

const useStyles = makeStyles((t) => ({
  root: {
    overflow: 'hidden',
    backgroundColor: t.colors.recess,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.colors.line,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%' },
}));

export function SiteThumb({
  uri,
  height,
  width,
  radius,
  aspectRatio = SITE_ASPECT,
  style,
}: SiteThumbProps) {
  const t = useTheme();
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = uri && failed !== uri ? uri : null;
  return (
    <View
      style={[
        s.root,
        { height, width, borderRadius: radius ?? t.radius.lg },
        style,
      ]}
    >
      {shown ? (
        <Image
          source={{ uri: shown }}
          resizeMode="cover"
          style={[s.image, { aspectRatio }]}
          onError={() => setFailed(shown)}
        />
      ) : (
        <View style={s.center}>
          <GlobeGlyph color={t.colors.faint} size={t.iconSize.md} />
        </View>
      )}
    </View>
  );
}
