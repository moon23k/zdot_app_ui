import type { ComponentRef, Ref } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { useSwitch } from '../../internal/motion';
import { useTheme } from '../../theme/theme-provider';

export type SwitchSize = 'md' | 'sm';

export type SwitchProps = {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  value: boolean;
  onValueChange: (value: boolean) => void;
  size?: SwitchSize;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function Switch({
  value,
  onValueChange,
  size = 'md',
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
  style,
  ref,
}: SwitchProps) {
  const t = useTheme();
  const box = t.switchSize[size];
  const progress = useSwitch(value, 'short');
  const travel = box.width - box.thumb - box.inset * 2;
  const off = t.colors.input;
  const on = t.colors.primary;
  const offThumb =
    t.scheme === 'dark' ? t.colors.mutedForeground : t.colors.background;
  const onThumb = t.colors.primaryForeground;
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [off, on]),
  }));
  const thumb = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [offThumb, onThumb]
    ),
    transform: [{ translateX: progress.value * travel }],
  }));
  const slopX = Math.max(0, Math.ceil((t.minTouchSize - box.width) / 2));
  const slopY = Math.max(0, Math.ceil((t.minTouchSize - box.height) / 2));
  return (
    <Pressable
      ref={ref}
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={{ top: slopY, bottom: slopY, left: slopX, right: slopX }}
      onPress={() => {
        haptic('select');
        onValueChange(!value);
      }}
      style={[disabled && { opacity: t.opacity.disabled }, style]}
    >
      <Animated.View
        testID="switch-track"
        style={[
          {
            width: box.width,
            height: box.height,
            padding: box.inset,
            borderRadius: t.radius.full,
          },
          !value && { boxShadow: t.shadow.softIn },
          track,
        ]}
      >
        <Animated.View
          testID="switch-thumb"
          style={[
            {
              width: box.thumb,
              height: box.thumb,
              borderRadius: t.radius.full,
              boxShadow: t.shadow.sm,
            },
            thumb,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}
