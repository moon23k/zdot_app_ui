import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text, type TextTone } from '../text/text';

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
}));

export function Pill({
  children,
  tone = 'neutral',
  onPhoto = false,
  style,
}: PillProps) {
  const t = useTheme();
  const s = useStyles();
  const [dot, ink] = (
    {
      neutral: [null, 'muted'],
      warning: [t.colors.warningText, 'warning'],
      success: [t.colors.success, 'success'],
      point: [t.colors.primaryEdge, 'title'],
    } as const satisfies Record<PillTone, readonly [string | null, TextTone]>
  )[tone];
  return (
    <View style={[s.root, onPhoto && s.photo, style]}>
      {dot ? <View style={[s.dot, { backgroundColor: dot }]} /> : null}
      <Text
        numberOfLines={1}
        variant={onPhoto ? 'caption' : 'eyebrow'}
        tone={ink}
        weight={tone === 'neutral' ? 'regular' : 'medium'}
      >
        {children}
      </Text>
    </View>
  );
}
