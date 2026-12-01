import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { PersonGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type FaceProps = {
  name?: string | null;
  initial?: string;
  uri?: string | null;
  seed?: string;
  icon?: IconSlot;
  size?: number;
  ring?: boolean;
  style?: StyleProp<ViewStyle>;
};

const SIZE = 44;
const GLYPH_SCALE = 0.5;
const RING = 2;

const useStyles = makeStyles((t) => ({
  root: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
  },
  ring: { borderWidth: RING, borderColor: t.colors.surface },
  photo: { position: 'absolute', top: 0, left: 0 },
}));

export function Face({
  uri,
  icon,
  size = SIZE,
  ring = false,
  style,
}: FaceProps) {
  const t = useTheme();
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = uri && failed !== uri ? uri : null;
  const frame = { width: size, height: size };
  const glyph = {
    color: t.colors.disabledForeground,
    size: Math.round(size * GLYPH_SCALE),
  };
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[s.root, frame, ring && s.ring, style]}
    >
      {shown ? (
        <Image
          source={{ uri: shown }}
          style={[s.photo, frame]}
          onError={() => setFailed(shown)}
        />
      ) : icon ? (
        renderIcon(icon, glyph)
      ) : (
        <PersonGlyph size={glyph.size} color={glyph.color} />
      )}
    </View>
  );
}
