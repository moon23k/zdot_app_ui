import { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  useWindowDimensions,
  type DimensionValue,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { blankBar } from '../../theme/base';
import { useTheme } from '../../theme/theme-provider';
import type { ThemeTokens, TypographyKey } from '../../types';
import { gradientStyle } from '../../utils/styles';

export type SkeletonShape = 'text' | 'media' | 'circle' | 'badge';

export type SkeletonSpan = 'long' | 'mid' | 'short';

export type SkeletonProps = {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  sheen?: boolean;
  text?: TypographyKey;
  shape?: SkeletonShape;
  lines?: number;
  aspectRatio?: number;
  style?: StyleProp<ViewStyle>;
};

export type SkeletonTextProps = {
  variant?: TypographyKey;
  span?: SkeletonSpan;
  style?: StyleProp<ViewStyle>;
};

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  line: { justifyContent: 'center' },
});

export function useSkeletonScale() {
  const t = useTheme();
  const { fontScale } = useWindowDimensions();
  return Math.min(fontScale || 1, t.maxFontScale);
}

export function skeletonWidth(
  t: ThemeTokens,
  variant: TypographyKey,
  span: SkeletonSpan,
  scale = 1
) {
  return parseFloat(blankBar[span]) * t.typography[variant].fontSize * scale;
}

function Bar({
  width,
  height,
  radius,
  sheen,
  aspectRatio,
  style,
}: {
  width: DimensionValue;
  height?: DimensionValue;
  radius: number;
  sheen: boolean;
  aspectRatio?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const [span, setSpan] = useState(0);
  const sweep = useSharedValue(0);
  const cycle = t.motion.loading.sheen;

  useEffect(() => {
    if (reduced || span === 0) {
      cancelAnimation(sweep);
      sweep.value = 0;
      return;
    }
    const offset = (Date.now() % cycle) / cycle;
    const linear = { easing: Easing.linear };
    sweep.value = offset;
    sweep.value = withSequence(
      withTiming(1, { ...linear, duration: cycle * (1 - offset) }),
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(1, { ...linear, duration: cycle })
        ),
        -1,
        false
      )
    );
    return () => cancelAnimation(sweep);
  }, [reduced, span, sweep, cycle]);

  const resting = sheen && reduced;
  const band = useAnimatedStyle(() => ({
    transform: [{ translateX: resting ? 0 : -span + span * 2 * sweep.value }],
  }));

  const measure = (event: LayoutChangeEvent) =>
    setSpan(event.nativeEvent.layout.width);

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      onLayout={measure}
      style={[
        styles.clip,
        {
          width,
          height,
          aspectRatio,
          borderRadius: radius,
          backgroundColor: t.colors.skeleton,
        },
        style,
      ]}
    >
      {(reduced && !sheen) || span === 0 ? null : (
        <Animated.View
          style={[
            styles.band,
            { width: span },
            gradientStyle(
              `linear-gradient(90deg, transparent, ${t.colors.surface}, transparent)`
            ),
            band,
          ]}
        />
      )}
    </View>
  );
}

export function Skeleton({
  width,
  height,
  radius,
  sheen = false,
  text,
  shape,
  lines,
  aspectRatio,
  style,
}: SkeletonProps) {
  const t = useTheme();
  const scale = useSkeletonScale();

  if (text || shape === 'text' || lines) {
    const variant = text ?? 'body';
    const type = t.typography[variant];
    const count = Math.max(1, lines ?? 1);
    return (
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[{ width: width ?? '100%' }, style]}
      >
        {Array.from({ length: count }, (_, i) => (
          <View
            key={i}
            style={[styles.line, { height: type.lineHeight * scale }]}
          >
            <Bar
              width={count > 1 && i === count - 1 ? blankBar.tail : '100%'}
              height={type.fontSize * scale}
              radius={radius ?? t.radius.sm}
              sheen={sheen}
            />
          </View>
        ))}
      </View>
    );
  }

  if (shape === 'media') {
    return (
      <Bar
        width={width ?? '100%'}
        height={height}
        aspectRatio={height === undefined ? (aspectRatio ?? 1) : aspectRatio}
        radius={radius ?? t.radius.md}
        sheen={sheen}
        style={style}
      />
    );
  }

  if (shape === 'circle') {
    const size = width ?? height ?? t.controlSize.sm;
    return (
      <Bar
        width={size}
        height={size}
        radius={radius ?? t.radius.full}
        sheen={sheen}
        style={style}
      />
    );
  }

  if (shape === 'badge') {
    return (
      <Bar
        width={width ?? skeletonWidth(t, 'label', 'short', scale)}
        height={height ?? t.typography.label.lineHeight * scale}
        radius={radius ?? t.radius.sm}
        sheen={sheen}
        style={style}
      />
    );
  }

  return (
    <Bar
      width={width ?? '100%'}
      height={height ?? (aspectRatio === undefined ? 16 : undefined)}
      aspectRatio={aspectRatio}
      radius={radius ?? t.radius.sm}
      sheen={sheen}
      style={style}
    />
  );
}

export function SkeletonText({
  variant = 'body',
  span = 'long',
  style,
}: SkeletonTextProps) {
  const t = useTheme();
  const scale = useSkeletonScale();
  return (
    <Skeleton
      text={variant}
      width={skeletonWidth(t, variant, span, scale)}
      style={style}
    />
  );
}
