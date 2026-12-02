import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type DotLabelTone = 'success' | 'primary' | 'warning' | 'muted';

export type DotLabelProps = {
  children: string;
  tone?: DotLabelTone;
  dot?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles(() => ({
  root: { alignSelf: 'flex-start' },
}));

export function DotLabel({ children, tone = 'success', style }: DotLabelProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <Text
        numberOfLines={1}
        variant="label"
        tone={tone === 'warning' ? 'danger' : 'muted'}
      >
        {children}
      </Text>
    </View>
  );
}
