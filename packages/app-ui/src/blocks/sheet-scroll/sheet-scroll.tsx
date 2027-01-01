import { useContext, useRef, useState } from 'react';
import {
  PanResponder,
  Platform,
  ScrollView,
  View,
  type GestureResponderEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewProps,
} from 'react-native';
import {
  DRAG_START,
  SheetDragContext,
} from '../../components/sheet/sheet-drag';
import { makeStyles } from '../../utils/styles';

export type SheetScrollProps = Pick<
  ScrollViewProps,
  'children' | 'onScroll' | 'scrollEventThrottle'
>;

type HostNode = { tagName?: string; parentElement?: HostNode | null };
type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

const OWN_DRAG = /ScrollView|TextInput/;

const useStyles = makeStyles(() => ({
  root: { flexGrow: 1, flexShrink: 1 },
}));

function startsInOwnDrag(e: GestureResponderEvent) {
  const root = e.currentTarget as unknown as HostNode;
  let node = e.target as unknown as HostNode | null | undefined;
  let found = 0;
  while (node && node !== root) {
    if (OWN_DRAG.test(node.tagName ?? '')) found += 1;
    node = node.parentElement;
  }
  return found > 1;
}

export function SheetScroll({
  children,
  onScroll,
  scrollEventThrottle,
}: SheetScrollProps) {
  const s = useStyles();
  const sheet = useContext(SheetDragContext);
  const offset = useRef(0);
  const ready = useRef(false);
  const flick = useRef(false);
  const [held, setHeld] = useState(false);
  const [resting, setResting] = useState(true);

  const track = (e: ScrollEvent) => {
    offset.current = e.nativeEvent.contentOffset.y;
    if (offset.current > 0) {
      ready.current = false;
      flick.current = false;
      setResting(false);
    }
  };

  const rest = () => {
    if (offset.current === 0 && !resting) setResting(true);
  };

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        !!sheet && ready.current && g.dy > DRAG_START && g.dy > Math.abs(g.dx),
      onPanResponderGrant: () => setHeld(true),
      onPanResponderMove: (_, g) => sheet?.move(g.dy),
      onPanResponderRelease: (_, g) => {
        setHeld(false);
        sheet?.release(g.dy, g.vy);
      },
      onPanResponderTerminate: () => {
        setHeld(false);
        sheet?.settle();
      },
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  return (
    <View
      collapsable={false}
      style={s.root}
      onTouchStart={(e) => {
        ready.current = offset.current <= 0 && !startsInOwnDrag(e);
        rest();
      }}
      {...pan.panHandlers}
    >
      <ScrollView
        bounces={!resting}
        scrollEnabled={!held}
        scrollEventThrottle={scrollEventThrottle}
        onScroll={(e) => {
          track(e);
          onScroll?.(e);
        }}
        onScrollBeginDrag={(e) => {
          track(e);
          flick.current = ready.current;
        }}
        onScrollEndDrag={(e) => {
          track(e);
          rest();
          if (Platform.OS === 'android' && flick.current)
            sheet?.release(0, e.nativeEvent.velocity?.y ?? 0);
          flick.current = false;
        }}
        onMomentumScrollEnd={(e) => {
          track(e);
          rest();
        }}
      >
        {children}
      </ScrollView>
    </View>
  );
}
