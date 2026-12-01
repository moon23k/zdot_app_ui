import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PillTone = 'neutral' | 'warning' | 'success' | 'point';

export type PillProps = {
  children: string;
  tone?: PillTone;
  onPhoto?: boolean;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 20;
const DOT = 6;

const useStyles = makeStyles((t) => ({
  root: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 4,
    height: HEIGHT,
  },
  photo: {
    paddingHorizontal: t.space[2],
    borderRadius: t.radius.md - 1,
    backgroundColor: t.colors.surface,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
  },
  label: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.eyebrow.fontSize,
    letterSpacing: t.typography.eyebrow.letterSpacing,
    lineHeight: t.typography.eyebrow.lineHeight,
    fontWeight: '600',
  },
  photoLabel: {
    fontSize: t.typography.caption.fontSize,
    lineHeight: t.typography.caption.lineHeight,
  },
  quiet: { fontWeight: '500' },
}));

export function Pill({
  children,
  tone = 'neutral',
  onPhoto = false,
  style,
}: PillProps) {
  const t = useTheme();
  const s = useStyles();
  const [dot, ink] = {
    neutral: [null, t.colors.mutedForeground],
    warning: [t.colors.warningText, t.colors.warningText],
    success: [t.colors.success, t.colors.success],
    point: [t.colors.primaryEdge, t.colors.title],
  }[tone];
  return (
    <View style={[s.root, onPhoto && s.photo, style]}>
      {dot ? <View style={[s.dot, { backgroundColor: dot }]} /> : null}
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={t.maxFontScale}
        style={[
          s.label,
          onPhoto && s.photoLabel,
          tone === 'neutral' && s.quiet,
          { color: ink },
        ]}
      >
        {children}
      </Text>
    </View>
  );
}
