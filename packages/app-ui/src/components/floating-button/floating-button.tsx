import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';

export type FloatingButtonProps = {
  children: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  bottom?: number;
  style?: StyleProp<ViewStyle>;
};

const ABOVE_TAB_BAR = 98;

const useStyles = makeStyles((t) => ({
  root: {
    position: 'absolute',
    left: t.space[4],
    right: t.space[4],
    borderRadius: t.radius.lg,
    boxShadow: t.shadow.lift,
  },
}));

export function FloatingButton({
  children,
  onPress,
  loading,
  disabled,
  bottom = ABOVE_TAB_BAR,
  style,
}: FloatingButtonProps) {
  const s = useStyles();
  return (
    <View pointerEvents="box-none" style={[s.root, { bottom }, style]}>
      <Button size="lg" onPress={onPress} loading={loading} disabled={disabled}>
        {children}
      </Button>
    </View>
  );
}
