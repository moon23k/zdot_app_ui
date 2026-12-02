import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { Tone } from '../../theme/contract';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type StatusBadgeTone = Exclude<Tone, 'primary'> | 'point';

export type StatusBadgeProps = {
  tone?: StatusBadgeTone;
  onPhoto?: boolean;
  children: string;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles(() => ({
  base: { alignSelf: 'flex-start' },
}));

export function StatusBadge({
  tone = 'neutral',
  children,
  style,
}: StatusBadgeProps) {
  const s = useStyles();
  return (
    <View style={[s.base, style]}>
      <Text
        numberOfLines={1}
        variant="label"
        tone={tone === 'warning' || tone === 'danger' ? 'danger' : 'muted'}
      >
        {children}
      </Text>
    </View>
  );
}
