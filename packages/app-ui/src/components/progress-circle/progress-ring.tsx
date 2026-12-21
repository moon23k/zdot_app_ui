import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../theme/theme-provider';
import { Text } from '../text/text';

export type ProgressRingProps = {
  value: number;
  size?: 'md' | 'lg';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function ProgressRing({
  value,
  size: scale = 'md',
  accessibilityLabel,
  style,
}: ProgressRingProps) {
  const t = useTheme();
  const size = scale === 'lg' ? t.space[16] : t.space[12];
  const stroke = size / 12;
  const r = (size - stroke) / 2;
  const round = 2 * Math.PI * r;
  const done = Math.min(1, Math.max(0, value));
  const percent = Math.round(done * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[styles.root, { width: size, height: size }, style]}
    >
      <Svg width={size} height={size} style={styles.arc}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r - stroke / 2}
          fill={t.colors.veil}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={t.colors.ringTrack}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={t.colors.primary}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${round} ${round}`}
          strokeDashoffset={round * (1 - done)}
          fill="none"
        />
      </Svg>
      <Text
        variant={scale === 'lg' ? 'bodyLg' : 'eyebrow'}
        weight="regular"
        tone="inverse"
      >
        {`${percent}%`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center' },
  arc: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
});
