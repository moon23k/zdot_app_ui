import { Text, View } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import type { BrandSwatch } from './brand-palette-art';

export type SwatchRowProps = {
  swatches: readonly BrandSwatch[];
};

const HEIGHT = 80;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', height: HEIGHT },
  swatch: {
    flex: 1,
    paddingTop: t.space[3],
    paddingHorizontal: t.space[3],
    gap: t.space[1],
  },
  label: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
  },
  value: {
    ...t.typography.caption,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.regular,
  },
}));

export function SwatchRow({ swatches }: SwatchRowProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.row}>
      {swatches.map((swatch) => (
        <View
          key={swatch.label}
          style={[s.swatch, { backgroundColor: swatch.color }]}
        >
          <Text
            maxFontSizeMultiplier={t.maxFontScale}
            numberOfLines={1}
            style={[s.label, { color: swatch.ink }]}
          >
            {swatch.label}
          </Text>
          <Text
            maxFontSizeMultiplier={t.maxFontScale}
            numberOfLines={2}
            style={[s.value, { color: swatch.ink }]}
          >
            {swatch.name ?? swatch.color.toUpperCase()}
          </Text>
        </View>
      ))}
    </View>
  );
}
