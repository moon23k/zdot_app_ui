import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type PillTone = 'neutral' | 'warning' | 'success' | 'point';

export type PillProps = {
  children: string;
  tone?: PillTone;
  onPhoto?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles(() => ({
  root: { alignSelf: 'flex-start' },
}));

export function Pill({ children, tone = 'neutral', style }: PillProps) {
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
