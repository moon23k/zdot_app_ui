import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type DotLabelTone = 'success' | 'primary' | 'warning' | 'muted';

export type DotLabelProps = {
  children: string;
  tone?: DotLabelTone;
  dot?: boolean;
  style?: StyleProp<ViewStyle>;
};

export type PhotoTagProps = {
  children: string;
  tone?: 'primary' | 'default';
  style?: StyleProp<ViewStyle>;
};

const DOT = 6;
const TAG_RADIUS = 7;
const TAG_Y = 3;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: t.space[1] + 1,
  },
  dot: { width: DOT, height: DOT, borderRadius: t.radius.full },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: t.space[2],
    paddingVertical: TAG_Y,
    borderRadius: TAG_RADIUS,
    backgroundColor: t.colors.surface,
  },
}));

export function DotLabel({
  children,
  tone = 'success',
  dot = true,
  style,
}: DotLabelProps) {
  const t = useTheme();
  const s = useStyles();
  const color = {
    success: t.colors.success,
    primary: t.colors.primary,
    warning: t.colors.warningText,
    muted: t.colors.mutedForeground,
  }[tone];
  return (
    <View style={[s.root, style]}>
      {dot ? <View style={[s.dot, { backgroundColor: color }]} /> : null}
      <Text numberOfLines={1} variant="eyebrow" weight="medium" tone={tone}>
        {children}
      </Text>
    </View>
  );
}

export function PhotoTag({ children, tone = 'primary', style }: PhotoTagProps) {
  const s = useStyles();
  return (
    <View style={[s.tag, style]}>
      <Text
        numberOfLines={1}
        variant="caption"
        weight="medium"
        tone={tone === 'primary' ? 'primary' : 'title'}
      >
        {children}
      </Text>
    </View>
  );
}
