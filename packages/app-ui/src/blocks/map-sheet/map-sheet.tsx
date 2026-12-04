import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  ScrollView,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useNativeDriver } from '../../internal/overlay';
import { PressableBase } from '../../internal/pressable-base';
import { raiseShadow } from '../../internal/raise-shadow';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type MapSheetSnap = 'peek' | 'full';

export type MapSheetProps = {
  snap: MapSheetSnap;
  onSnapChange: (snap: MapSheetSnap) => void;
  header?: ReactNode;
  children?: ReactNode;
  peekHeight?: number;
  topInset?: number;
  bottomInset?: number;
  expandLabel?: string;
  collapseLabel?: string;
  onPeekHeightChange?: (height: number) => void;
  style?: StyleProp<ViewStyle>;
};

const DRAG_START = 4;
const DRAG_SNAP = 48;
const FLING = 0.5;
const HANDLE_W = 36;
const HANDLE_H = 4;

export function nextMapSheetSnap(
  snap: MapSheetSnap,
  dy: number,
  vy: number
): MapSheetSnap {
  if (snap === 'peek' && (dy < -DRAG_SNAP || vy < -FLING)) return 'full';
  if (snap === 'full' && (dy > DRAG_SNAP || vy > FLING)) return 'peek';
  return snap;
}

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

const useStyles = makeStyles((t) => ({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: t.radius['2xl'],
    borderTopRightRadius: t.radius['2xl'],
    backgroundColor: t.colors.surface,
    boxShadow: raiseShadow(t.shadow.lift),
  },
  grip: {
    alignItems: 'center',
    paddingTop: t.space[2],
    paddingBottom: t.space[2],
  },
  handle: {
    width: HANDLE_W,
    height: HANDLE_H,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.border,
  },
  body: { flex: 1 },
}));

export function MapSheet({
  snap,
  onSnapChange,
  header,
  children,
  peekHeight,
  topInset = 0,
  bottomInset = 0,
  expandLabel = '펼치기',
  collapseLabel = '접기',
  onPeekHeightChange,
  style,
}: MapSheetProps) {
  const t = useTheme();
  const s = useStyles();
  const reduced = useReducedMotion();
  const { height: windowHeight } = useWindowDimensions();
  const [sheetHeight, setSheetHeight] = useState(0);
  const [topHeight, setTopHeight] = useState(0);
  const visible = (peekHeight ?? topHeight) + bottomInset;
  const range = Math.max(0, sheetHeight - visible);
  const measured =
    sheetHeight > 0 && (peekHeight !== undefined || topHeight > 0);
  const full = snap === 'full';
  const y = useRef(new Animated.Value(windowHeight)).current;
  const placed = useRef(false);
  const aimed = useRef<number | null>(null);
  const live = useRef({ snap, range, onSnapChange });
  live.current = { snap, range, onSnapChange };
  const motion = useRef({ t, reduced });
  motion.current = { t, reduced };

  const move = useRef((to: number) => {
    aimed.current = to;
    const { t: theme, reduced: still } = motion.current;
    const [x1, y1, x2, y2] = theme.motion.easing.decelerate;
    Animated.timing(y, {
      toValue: to,
      duration: still ? 0 : theme.motion.duration.move,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver,
    }).start();
  }).current;

  useEffect(() => {
    if (!measured) return;
    const to = full ? 0 : range;
    if (!placed.current) {
      placed.current = true;
      aimed.current = to;
      y.setValue(to);
      return;
    }
    if (aimed.current === to) return;
    move(to);
  }, [full, range, measured, move, y]);

  useEffect(() => {
    if (measured) onPeekHeightChange?.(visible);
  }, [measured, visible, onPeekHeightChange]);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dy) > DRAG_START && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => y.stopAnimation(),
      onPanResponderMove: (_, g) => {
        const { snap: at, range: max } = live.current;
        y.setValue(clamp((at === 'full' ? 0 : max) + g.dy, max));
      },
      onPanResponderRelease: (_, g) => {
        const { snap: at, range: max, onSnapChange: change } = live.current;
        const next = nextMapSheetSnap(at, g.dy, g.vy);
        move(next === 'full' ? 0 : max);
        if (next !== at) change(next);
      },
      onPanResponderTerminate: () => {
        const { snap: at, range: max } = live.current;
        move(at === 'full' ? 0 : max);
      },
    })
  ).current;

  const onSheetLayout = (e: LayoutChangeEvent) =>
    setSheetHeight(e.nativeEvent.layout.height);
  const onTopLayout = (e: LayoutChangeEvent) =>
    setTopHeight(e.nativeEvent.layout.height);

  return (
    <Animated.View
      testID="map-sheet"
      onLayout={onSheetLayout}
      style={[
        s.sheet,
        { top: topInset, transform: [{ translateY: y }] },
        style,
      ]}
    >
      <View testID="map-sheet-top" onLayout={onTopLayout} {...pan.panHandlers}>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={full ? collapseLabel : expandLabel}
          accessibilityState={{ expanded: full }}
          feedback="none"
          onPress={() => onSnapChange(full ? 'peek' : 'full')}
          style={s.grip}
        >
          <View style={s.handle} />
        </PressableBase>
        {header}
      </View>
      <Animated.View
        testID="map-sheet-body"
        pointerEvents={full ? 'auto' : 'none'}
        accessibilityElementsHidden={!full}
        importantForAccessibility={full ? 'auto' : 'no-hide-descendants'}
        style={[
          s.body,
          {
            opacity: y.interpolate({
              inputRange: [0, Math.max(range, 1)],
              outputRange: [1, 0],
              extrapolate: 'clamp',
            }),
          },
        ]}
      >
        <ScrollView
          testID="map-sheet-scroll"
          scrollEnabled={full}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottomInset }}
        >
          {children}
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}
