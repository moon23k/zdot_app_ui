import { Text as RNText, View } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { pickForeground } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type PaletteHeroProps = {
  color: string;
  code: string;
  name: string;
  line?: string;
};

const WHITE = '#FFFFFF';
const FACE = 2.4;

const useStyles = makeStyles((t) => ({
  card: {
    aspectRatio: FACE,
    borderRadius: t.radius.xl,
    padding: t.space[4],
    justifyContent: 'space-between',
  },
  code: { ...t.typography.caption, fontFamily: t.fontFamily },
  name: { ...t.typography.title, fontFamily: t.fontFamily },
  line: { ...t.typography.caption, fontFamily: t.fontFamily },
  soft: { opacity: 0.85 },
}));

export function PaletteHero({ color, code, name, line }: PaletteHeroProps) {
  const t = useTheme();
  const s = useStyles();
  const ink = { color: pickForeground(color, t.colors.title, WHITE) };
  return (
    <View
      accessible
      accessibilityLabel={name}
      style={[s.card, { backgroundColor: color }]}
    >
      <View>
        <RNText
          maxFontSizeMultiplier={t.maxFontScale}
          style={[s.code, ink, s.soft]}
        >
          {code}
        </RNText>
        <RNText
          maxFontSizeMultiplier={t.maxFontScale}
          accessibilityRole="header"
          style={[s.name, ink]}
        >
          {name}
        </RNText>
      </View>
      {line ? (
        <RNText
          maxFontSizeMultiplier={t.maxFontScale}
          style={[s.line, ink, s.soft]}
        >
          {line}
        </RNText>
      ) : null}
    </View>
  );
}
