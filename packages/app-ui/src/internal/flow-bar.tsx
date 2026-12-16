import { useEffect, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { useReducedMotion } from './use-reduced-motion';

const SPAN = 0.4;

const useStyles = makeStyles((t) => ({
  track: {
    height: t.space[1],
    overflow: 'hidden',
    backgroundColor: t.colors.border,
  },
  fill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: t.colors.primary,
  },
}));

export function FlowBar({ label }: { label: string }) {
  const t = useTheme();
  const s = useStyles();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const sweep = useSharedValue(0);
  const cycle = t.motion.loading.sheen;

  useEffect(() => {
    if (reduced || width === 0) {
      cancelAnimation(sweep);
      sweep.value = 0;
      return;
    }
    sweep.value = withRepeat(
      withTiming(1, { duration: cycle, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(sweep);
  }, [reduced, width, sweep, cycle]);

  const span = width * SPAN;
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: -span + sweep.value * (width + span) }],
  }));

  return (
    <View
      testID="flow-bar"
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={s.track}
    >
      {reduced ? (
        <View style={[s.fill, { width: span }]} />
      ) : (
        <Animated.View style={[s.fill, { width: span }, move]} />
      )}
    </View>
  );
}
