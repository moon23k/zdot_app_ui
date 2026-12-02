import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type BubbleSide = 'in' | 'out';

export type BubbleVariant = 'chat' | 'quote';

export type BubbleProps = {
  children: string;
  side?: BubbleSide;
  variant?: BubbleVariant;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    paddingHorizontal: t.space[3],
    paddingVertical: t.space[2] + t.space[1] / 2,
    borderRadius: t.radius.lg,
  },
  in: {
    alignSelf: 'flex-start',
    borderTopLeftRadius: t.space[1],
    backgroundColor: t.colors.recess,
  },
  out: {
    alignSelf: 'stretch',
    borderTopRightRadius: t.space[1],
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.line,
    backgroundColor: t.colors.raised,
  },
  quote: {
    alignSelf: 'flex-start',
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[3],
    borderRadius: t.radius.xl,
    borderTopLeftRadius: t.radius.sm,
    backgroundColor: t.colors.tile,
  },
}));

export function Bubble({
  children,
  side = 'in',
  variant = 'chat',
  style,
}: BubbleProps) {
  const s = useStyles();
  return (
    <View style={[variant === 'quote' ? s.quote : [s.root, s[side]], style]}>
      <Text>{children}</Text>
    </View>
  );
}
