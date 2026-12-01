import { useEffect, useState, type ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Photo } from '../../components/photo/photo';
import { Skeleton } from '../../components/skeleton/skeleton';
import { curve } from '../../internal/motion';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { gradientStyle, makeStyles } from '../../utils/styles';

export type DetailRevealProps = {
  ready: boolean;
  cover?: string | null;
  children?: ReactNode;
};

const BLUR = 24;
const COVER = 4 / 5;
const SWEEP = 4;

const useStyles = makeStyles((t) => ({
  clip: { overflow: 'hidden' },
  page: {
    gap: t.space[6],
    padding: t.space[4],
    backgroundColor: t.colors.surface,
  },
  lines: { gap: t.space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[4] },
  rowText: { flex: 1, gap: t.space[2] },
  curtain: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    backgroundColor: t.colors.surface,
  },
  edge: { position: 'absolute', top: 0, left: 0, right: 0 },
}));

function Placeholder({
  cover,
  height,
}: {
  cover?: string | null;
  height: number;
}) {
  const t = useTheme();
  const s = useStyles();
  const width = useWindowDimensions().width - t.space[4] * 2;
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[s.page, { minHeight: height }]}
    >
      {cover ? (
        <Photo
          source={{ uri: cover }}
          aspectRatio={COVER}
          radius={t.radius.lg}
          blurRadius={BLUR}
        />
      ) : (
        <Skeleton height={width / COVER} radius={t.radius.lg} sheen />
      )}
      <View style={s.lines}>
        <Skeleton width="70%" height={t.space[6]} sheen />
        <Skeleton width="45%" height={t.space[6]} sheen />
      </View>
      <View style={s.lines}>
        <Skeleton width="90%" height={t.space[3]} sheen />
        <Skeleton width="60%" height={t.space[3]} sheen />
      </View>
      {[0, 1].map((key) => (
        <View key={key} style={s.row}>
          <Skeleton
            width={t.space[16] * 2}
            height={t.space[16] * 2}
            radius={t.radius.md}
            sheen
          />
          <View style={s.rowText}>
            <Skeleton width="60%" height={t.space[4]} sheen />
            <Skeleton width="85%" height={t.space[3]} sheen />
          </View>
        </View>
      ))}
    </View>
  );
}

export function DetailReveal({ ready, cover, children }: DetailRevealProps) {
  const t = useTheme();
  const s = useStyles();
  const reduced = useReducedMotion();
  const height = useWindowDimensions().height;
  const edge = t.space[16];
  const y = useSharedValue(0);
  const [phase, setPhase] = useState<'wait' | 'wipe' | 'shown'>(
    ready ? 'shown' : 'wait'
  );
  if (!ready && phase !== 'wait') setPhase('wait');
  if (ready && phase === 'wait') setPhase(reduced ? 'shown' : 'wipe');

  useEffect(() => {
    if (phase !== 'wipe') return;
    const duration = t.motion.duration.xlong * SWEEP;
    y.value = 0;
    y.value = withTiming(height + edge, {
      duration,
      easing: curve(t, 'standard'),
    });
    const timer = setTimeout(() => setPhase('shown'), duration);
    return () => {
      clearTimeout(timer);
      cancelAnimation(y);
    };
  }, [phase, height, edge, t, y]);

  const curtain = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));
  const still = useAnimatedStyle(() => ({
    transform: [{ translateY: -y.value }],
  }));
  const fade = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value - edge }],
  }));

  if (!ready) return <Placeholder cover={cover} height={height} />;
  const fill = t.colors.surface;
  return (
    <View style={s.clip}>
      {children}
      {phase === 'wipe' ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              s.edge,
              { height: edge },
              gradientStyle(
                `linear-gradient(to bottom, ${withAlpha(fill, 0)}, ${fill})`
              ),
              fade,
            ]}
          />
          <Animated.View
            pointerEvents="none"
            testID="detail-reveal-curtain"
            style={[s.curtain, { height }, curtain]}
          >
            <Animated.View style={still}>
              <Placeholder cover={cover} height={height} />
            </Animated.View>
          </Animated.View>
        </>
      ) : null}
    </View>
  );
}
