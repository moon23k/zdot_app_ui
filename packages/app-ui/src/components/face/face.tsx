import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { PersonGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { tileColor } from '../photo/photo';
import { Text } from '../text/text';

export type FaceProps = {
  name?: string | null;
  initial?: string;
  uri?: string | null;
  seed?: string;
  size?: number;
  ring?: boolean;
  style?: StyleProp<ViewStyle>;
};

const SIZE = 44;
const INITIAL_SCALE = 0.36;
const GLYPH_SCALE = 0.5;
const RING = 2;

const useStyles = makeStyles((t) => ({
  root: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
  ring: { borderWidth: RING, borderColor: t.colors.surface },
  blank: { backgroundColor: t.colors.disabledSurface },
  photo: { position: 'absolute', top: 0, left: 0 },
  initial: { fontWeight: '500', color: t.colors.mutedForeground },
}));

export function Face({
  name,
  initial,
  uri,
  seed,
  size = SIZE,
  ring = false,
  style,
}: FaceProps) {
  const t = useTheme();
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = uri && failed !== uri ? uri : null;
  const letter = initial ?? name?.trim().charAt(0) ?? '';
  const frame = { width: size, height: size };
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        s.root,
        frame,
        letter ? { backgroundColor: tileColor(seed ?? name ?? '') } : s.blank,
        ring && s.ring,
        style,
      ]}
    >
      {letter && !shown ? (
        <Text
          allowFontScaling={false}
          style={[
            s.initial,
            {
              fontSize: Math.round(size * INITIAL_SCALE),
              lineHeight: Math.round(size * INITIAL_SCALE * 1.4),
            },
          ]}
        >
          {letter}
        </Text>
      ) : null}
      {!letter && !shown ? (
        <PersonGlyph
          size={Math.round(size * GLYPH_SCALE)}
          color={t.colors.faint}
        />
      ) : null}
      {shown ? (
        <Image
          source={{ uri: shown }}
          style={[s.photo, frame]}
          onError={() => setFailed(shown)}
        />
      ) : null}
    </View>
  );
}
