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
  topStart?: ReactNode;
  topEnd?: ReactNode;
  bottomStart?: ReactNode;
  bottomEnd?: ReactNode;
  center?: ReactNode;
  bottomBar?: ReactNode;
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
  topStart,
  topEnd,
  bottomStart,
  bottomEnd,
  center,
  bottomBar,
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
  const top = !!topStart || !!topEnd;
  const corners = !!bottomStart || !!bottomEnd;
  const bottom = corners || !!bottomBar;
  const small =
    size.width > 0 && Math.min(size.width, size.height) <= t.photoSize.lg;
  const inset = { padding: small ? t.space[1] : t.space[2], gap: t.space[1] };
  const blank = sourceKey(source) === '' || status === 'error';
  return (
    <View
      onLayout={
        checker || top || corners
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
      {center ? (
        <View pointerEvents="box-none" style={[styles.fill, styles.middle]}>
          {center}
        </View>
      ) : null}
      {top ? (
        <View pointerEvents="box-none" style={[styles.top, styles.row, inset]}>
          <View pointerEvents="box-none" style={styles.start}>
            {topStart}
          </View>
          <View pointerEvents="box-none" style={styles.end}>
            {topEnd}
          </View>
        </View>
      ) : null}
      {bottom ? (
        <View pointerEvents="box-none" style={styles.bottom}>
          {corners ? (
            <View
              pointerEvents="box-none"
              style={[styles.row, styles.low, inset]}
            >
              <View pointerEvents="box-none" style={styles.start}>
                {bottomStart}
              </View>
              <View pointerEvents="box-none" style={styles.end}>
                {bottomEnd}
              </View>
            </View>
          ) : null}
          {bottomBar}
        </View>
      ) : null}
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
  middle: { alignItems: 'center', justifyContent: 'center' },
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  low: { alignItems: 'flex-end' },
  start: { flexShrink: 1, alignItems: 'flex-start' },
  end: { flexShrink: 1, alignItems: 'flex-end' },
});
