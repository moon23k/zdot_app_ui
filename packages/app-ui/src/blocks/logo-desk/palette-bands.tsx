import { View } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PaletteBandsProps = {
  colors: readonly string[];
  direction?: 'row' | 'column';
  gap?: 1 | 2;
};

const useStyles = makeStyles((t) => ({
  wrap: { flex: 1, alignSelf: 'stretch' },
  band: {
    flex: 1,
    borderRadius: t.radius.lg,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.line,
  },
}));

export function PaletteBands({
  colors,
  direction = 'row',
  gap = 2,
}: PaletteBandsProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.wrap, { flexDirection: direction, gap: t.space[gap] }]}>
      {colors.map((color, i) => (
        <View
          key={`${color}-${i}`}
          style={[s.band, { backgroundColor: color }]}
        />
      ))}
    </View>
  );
}
