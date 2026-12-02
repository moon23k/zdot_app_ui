import { Text, View } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type BrandSwatch = {
  label: string;
  color: string;
  ink: string;
  name?: string;
};

export type BrandPaletteArtProps = {
  width: number;
  label: string;
  name: string;
  code?: string;
  primary: string;
  onPrimary: string;
  swatches: readonly BrandSwatch[];
};

const RATIO = 400 / 328;

const useStyles = makeStyles((t) => ({
  root: {
    borderRadius: t.radius.xl,
    overflow: 'hidden',
    backgroundColor: t.colors.surface,
  },
  main: { flex: 1, padding: t.space[6], justifyContent: 'space-between' },
  name: { gap: t.space[2] },
  soft: { opacity: 0.8 },
  label: { ...t.typography.label, fontFamily: t.fontFamily },
  code: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
  },
  screenTitle: { ...t.typography.screenTitle, fontFamily: t.fontFamily },
  display: { ...t.typography.display, fontFamily: t.fontFamily },
  caption: { ...t.typography.caption, fontFamily: t.fontFamily },
  captionMedium: {
    ...t.typography.caption,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
  },
  row: { flexDirection: 'row', height: 112 },
  swatch: {
    flex: 1,
    padding: t.space[3],
    justifyContent: 'flex-end',
    gap: t.space[1],
  },
}));

export function BrandPaletteArt({
  width,
  label,
  name,
  code,
  primary,
  onPrimary,
  swatches,
}: BrandPaletteArtProps) {
  const t = useTheme();
  const s = useStyles();
  const ink = { color: onPrimary };
  const scale = t.maxFontScale;
  return (
    <View style={[s.root, { width, height: width * RATIO }]}>
      <View style={[s.main, { backgroundColor: primary }]}>
        <Text maxFontSizeMultiplier={scale} style={[s.label, ink, s.soft]}>
          {label}
        </Text>
        {code ? (
          <View style={s.name}>
            <Text maxFontSizeMultiplier={scale} style={[s.code, ink, s.soft]}>
              {code}
            </Text>
            <Text maxFontSizeMultiplier={scale} style={[s.screenTitle, ink]}>
              {name}
            </Text>
          </View>
        ) : (
          <View style={s.name}>
            <Text maxFontSizeMultiplier={scale} style={[s.display, ink]}>
              {name}
            </Text>
            <Text
              maxFontSizeMultiplier={scale}
              style={[s.caption, ink, s.soft]}
            >
              {primary.toUpperCase()}
            </Text>
          </View>
        )}
      </View>
      <View style={s.row}>
        {swatches.map((swatch) => (
          <View
            key={swatch.label}
            style={[s.swatch, { backgroundColor: swatch.color }]}
          >
            <Text
              maxFontSizeMultiplier={scale}
              style={[s.captionMedium, { color: swatch.ink }]}
            >
              {swatch.label}
            </Text>
            <Text
              maxFontSizeMultiplier={scale}
              numberOfLines={2}
              style={[s.caption, { color: swatch.ink }, s.soft]}
            >
              {swatch.name ?? swatch.color.toUpperCase()}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
