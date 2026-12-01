import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Button } from './button';

export type ActionPairItem = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  cost?: number | null;
};

export type ActionPairProps = {
  secondary: ActionPairItem;
  primary: ActionPairItem;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', gap: t.space[2] },
  secondary: { flex: 1 },
  primary: { flex: 2 },
}));

export function ActionPair({ secondary, primary, style }: ActionPairProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <Button
        variant="secondary"
        disabled={secondary.disabled || primary.loading}
        loading={secondary.loading}
        onPress={secondary.onPress}
        style={s.secondary}
      >
        {secondary.label}
      </Button>
      <Button
        disabled={primary.disabled}
        loading={primary.loading}
        cost={primary.cost}
        onPress={primary.onPress}
        style={s.primary}
      >
        {primary.label}
      </Button>
    </View>
  );
}
