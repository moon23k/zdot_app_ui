import { Text, View, type StyleProp, type TextStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';

export type SteadyTextProps = {
  children: string;
  selected: boolean;
  style: StyleProp<TextStyle>;
  strongStyle: StyleProp<TextStyle>;
  animatedStyle?: StyleProp<AnimatedStyle<TextStyle>>;
};

const useStyles = makeStyles((t) => ({
  ghost: { opacity: 0 },
  over: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -t.space[1],
    right: -t.space[1],
  },
  center: { textAlign: 'center' },
}));

export function SteadyText({
  children,
  selected,
  style,
  strongStyle,
  animatedStyle,
}: SteadyTextProps) {
  const t = useTheme();
  const styles = useStyles();
  return (
    <View>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={t.maxFontScale}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[style, strongStyle, styles.ghost]}
      >
        {children}
      </Text>
      <View pointerEvents="none" style={styles.over}>
        <Animated.Text
          numberOfLines={1}
          maxFontSizeMultiplier={t.maxFontScale}
          style={[style, styles.center, selected && strongStyle, animatedStyle]}
        >
          {children}
        </Animated.Text>
      </View>
    </View>
  );
}
