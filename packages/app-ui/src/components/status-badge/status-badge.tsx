import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Tone } from '../../theme/contract';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type StatusBadgeTone = Exclude<Tone, 'primary'> | 'point';

export type StatusBadgeProps = {
  tone?: StatusBadgeTone;
  onPhoto?: boolean;
  children: string;
  style?: StyleProp<ViewStyle>;
};

const DOT = 6;

const useStyles = makeStyles((t) => ({
  base: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 4,
  },
  photo: {
    paddingHorizontal: t.space[2],
    paddingVertical: t.space[1] - 1,
    borderRadius: t.radius.md - 1,
    backgroundColor: t.colors.surface,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
  },
  label: {
    ...t.typography.eyebrow,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
  },
  photoLabel: {
    fontSize: t.typography.caption.fontSize,
    lineHeight: t.typography.caption.lineHeight,
  },
  quiet: { fontWeight: t.weight.regular },
}));

export function StatusBadge({
  tone = 'neutral',
  onPhoto = false,
  children,
  style,
}: StatusBadgeProps) {
  const t = useTheme();
  const s = useStyles();
  const [dot, ink] = {
    neutral: [null, t.colors.mutedForeground],
    point: [t.colors.primaryEdge, t.colors.title],
    info: [t.colors.info, t.colors.info],
    success: [t.colors.success, t.colors.success],
    warning: [t.colors.warningText, t.colors.warningText],
    danger: [t.colors.danger, t.colors.danger],
  }[tone];
  return (
    <View style={[s.base, onPhoto && s.photo, style]}>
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
