import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';

export type SwatchStackProps = {
  colors: readonly string[];
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const SWATCH = 18;
const SWATCH_OVERLAP = 5;
const RING = 2;

const useStyles = makeStyles((t) => ({
  stack: { flexDirection: 'row', alignItems: 'center' },
  swatch: {
    borderRadius: t.radius.full,
    borderWidth: RING,
    borderColor: t.colors.background,
  },
  swatchOverlap: { marginLeft: -SWATCH_OVERLAP - RING },
}));

export function SwatchStack({
  colors,
  size = SWATCH,
  style,
}: SwatchStackProps) {
  const s = useStyles();
  return (
    <View style={[s.stack, style]}>
      {colors.map((color, i) => (
        <View
          key={`${color}-${i}`}
          style={[
            s.swatch,
            i > 0 && s.swatchOverlap,
            {
              width: size + RING * 2,
              height: size + RING * 2,
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </View>
  );
}
