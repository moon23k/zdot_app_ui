import { View, type StyleProp, type ViewStyle } from 'react-native';
import { SparklesGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type AiMarkProps = {
  size?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const GLYPH = 0.52;

const useStyles = makeStyles((t) => ({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
  },
}));

export function AiMark({ size = 24, accessibilityLabel, style }: AiMarkProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      style={[s.root, { width: size, height: size }, style]}
    >
      <SparklesGlyph
        color={t.colors.primaryEdge}
        size={Math.round(size * GLYPH)}
      />
    </View>
  );
}
