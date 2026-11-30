import { View } from 'react-native';
import { Text } from '../../components/text/text';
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
}));

export function SwatchRow({ swatches }: SwatchRowProps) {
  const s = useStyles();
  return (
    <View style={s.row}>
      {swatches.map((swatch) => (
        <View
          key={swatch.label}
          style={[s.swatch, { backgroundColor: swatch.color }]}
        >
          <Text
            variant="label"
            weight="semibold"
            numberOfLines={1}
            style={{ color: swatch.ink }}
          >
            {swatch.label}
          </Text>
          <Text
            variant="caption"
            weight="medium"
            numberOfLines={2}
            style={{ color: swatch.ink }}
          >
            {swatch.name ?? swatch.color.toUpperCase()}
          </Text>
        </View>
      ))}
    </View>
  );
}
