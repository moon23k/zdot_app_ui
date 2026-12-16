import { useState, type ReactNode } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageProps,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Checker } from '../../internal/checker';
import { ImageGlyph } from '../../internal/glyphs';
import { timing } from '../../internal/motion';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { tile } from '../../theme/base';
import { useTheme } from '../../theme/theme-provider';

export type PhotoProps = Omit<ImageProps, 'source' | 'style'> & {
  source: ImageSourcePropType;
  aspectRatio?: number;
  radius?: number;
  fallback?: ReactNode;
  seed?: string;
  checker?: boolean;
  style?: StyleProp<ViewStyle>;
};

function sourceKey(source: ImageSourcePropType): string {
  if (typeof source === 'number') return String(source);
  if (Array.isArray(source)) return source.map((s) => s.uri ?? '').join('|');
  return (source as { uri?: string }).uri ?? '';
}

export function tileColor(seed = ''): string {
  let sum = 0;
  for (const ch of seed) sum += ch.charCodeAt(0);
  return tile[sum % tile.length] ?? tile[0];
}

export function Photo(props: PhotoProps) {
  return <PhotoInner key={sourceKey(props.source)} {...props} />;
}

function PhotoInner({
  source,
  aspectRatio = 1,
  radius,
  fallback,
  seed,
  checker = false,
  style,
  onLoad,
  onError,
  ...rest
}: PhotoProps) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading'
  );
  const [size, setSize] = useState({ width: 0, height: 0 });
  const shown = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  const blank = sourceKey(source) === '' || status === 'error';
  return (
    <View
      onLayout={
        checker
          ? (e) =>
              setSize({
                width: e.nativeEvent.layout.width,
                height: e.nativeEvent.layout.height,
              })
          : undefined
      }
      style={[
        styles.frame,
        {
          aspectRatio,
          borderRadius: radius ?? t.radius.md,
          backgroundColor:
            blank && !fallback
              ? tileColor(seed)
              : status === 'loading'
                ? t.colors.skeleton
                : checker
                  ? t.colors.surface
                  : t.colors.muted,
        },
        style,
      ]}
    >
      {blank ? (
        <View style={styles.center}>
          {fallback ?? (
            <ImageGlyph color={t.icon.default} size={t.iconSize.md} />
          )}
        </View>
      ) : (
        <Animated.View style={[styles.fill, fade]}>
          {checker && size.width ? (
            <Checker width={size.width} height={size.height} />
          ) : null}
          <Image
            fadeDuration={0}
            {...rest}
            source={source}
            resizeMode={rest.resizeMode ?? 'cover'}
            style={styles.fill}
            onLoad={(e) => {
              shown.value = reduced ? 1 : withTiming(1, timing(t, 'base'));
              setStatus('loaded');
              onLoad?.(e);
            }}
            onError={(e) => {
              setStatus('error');
              onError?.(e);
            }}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', overflow: 'hidden' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
});
