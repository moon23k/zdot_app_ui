import { useEffect, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { CheckGlyph } from '../../internal/glyphs';
import { timing } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { useTheme } from '../../theme/theme-provider';
import { tintShadow } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type CardFrame = {
  x: number;
  y: number;
  width: number;
  height?: number;
  rotate?: number;
  z?: number;
};

export type FloatingCardProps = {
  frame?: CardFrame;
  width?: number;
  height?: number;
  rotate?: number;
  tint?: string | null;
  ground?: string;
  selected?: boolean;
  mark?: boolean;
  faded?: boolean;
  radius?: 'lg' | 'xl' | '2xl';
  inset?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const RING_GAP = 4;
const CHECK = 24;
const FADED = 0.55;

const useStyles = makeStyles((t) => ({
  body: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  ring: {
    position: 'absolute',
    top: -RING_GAP,
    left: -RING_GAP,
    right: -RING_GAP,
    bottom: -RING_GAP,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
  },
  check: {
    position: 'absolute',
    top: -RING_GAP - CHECK / 3,
    right: -RING_GAP - CHECK / 3,
    width: CHECK,
    height: CHECK,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.surface,
  },
}));

export function FloatingCard({
  frame,
  width,
  height,
  rotate = 0,
  tint,
  ground,
  selected = false,
  mark = true,
  faded = false,
  radius = 'xl',
  inset = false,
  onPress,
  onLongPress,
  accessibilityLabel,
  children,
  style,
}: FloatingCardProps) {
  const t = useTheme();
  const s = useStyles();
  const reduced = useReducedMotion();
  const w = frame?.width ?? width ?? 0;
  const h = frame?.height ?? height ?? w;
  const deg = frame?.rotate ?? rotate;
  const x = useSharedValue(frame?.x ?? 0);
  const y = useSharedValue(frame?.y ?? 0);
  const sw = useSharedValue(w);
  const sh = useSharedValue(h);
  const r = useSharedValue(deg);
  const o = useSharedValue(faded ? FADED : 1);
  useEffect(() => {
    const go = (v: number) =>
      reduced ? v : withTiming(v, timing(t, 'xlong', 'decelerate'));
    x.value = go(frame?.x ?? 0);
    y.value = go(frame?.y ?? 0);
    sw.value = go(w);
    sh.value = go(h);
    r.value = go(deg);
    o.value = go(faded ? FADED : 1);
  }, [frame?.x, frame?.y, w, h, deg, faded, reduced, t, x, y, sw, sh, r, o]);
  const moving = useAnimatedStyle(() => ({
    left: x.value,
    top: y.value,
    width: sw.value,
    height: sh.value,
    opacity: o.value,
    transform: [{ rotate: `${r.value}deg` }],
  }));
  const corner = t.radius[radius];
  const shadow = `${t.shadow.float}, ${tintShadow(t.shadow.tint, tint)}`;
  const body = (
    <View
      style={[
        s.body,
        {
          flex: 1,
          borderRadius: corner,
          backgroundColor: ground ?? t.colors.surface,
          padding: inset ? t.space[2] : 0,
        },
      ]}
    >
      {children}
    </View>
  );
  const content = (
    <>
      {onPress || onLongPress ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ selected }}
          feedback="small"
          onPress={onPress}
          onLongPress={onLongPress}
          style={{ flex: 1, borderRadius: corner, boxShadow: shadow }}
        >
          {body}
        </PressableBase>
      ) : (
        <View
          accessibilityLabel={accessibilityLabel}
          style={{ flex: 1, borderRadius: corner, boxShadow: shadow }}
        >
          {body}
        </View>
      )}
      {selected ? (
        <View
          pointerEvents="none"
          style={[s.ring, { borderRadius: corner + RING_GAP }]}
        />
      ) : null}
      {selected && mark ? (
        <View pointerEvents="none" style={s.check}>
          <CheckGlyph color={t.icon.onAccent} size={t.iconSize.sm} />
        </View>
      ) : null}
    </>
  );
  if (frame) {
    return (
      <Animated.View
        style={[{ position: 'absolute', zIndex: frame.z ?? 0 }, moving, style]}
      >
        {content}
      </Animated.View>
    );
  }
  return (
    <View
      style={[
        {
          width: w,
          height: h,
          opacity: faded ? FADED : 1,
          transform: [{ rotate: `${deg}deg` }],
        },
        style,
      ]}
    >
      {content}
    </View>
  );
}
