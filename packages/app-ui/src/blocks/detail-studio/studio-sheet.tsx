import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, BackHandler, PanResponder, View } from 'react-native';
import { CheckGlyph } from '../../internal/glyphs';
import { useNativeDriver, useOverlayTransition } from '../../internal/overlay';
import { PressableBase } from '../../internal/pressable-base';
import { SheetHead } from '../../internal/sheet-head';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type StudioSheetDone = {
  label: string;
  onPress: () => void;
};

export type StudioSheetProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  ai?: boolean;
  end?: ReactNode;
  done?: StudioSheetDone;
  bottomInset?: number;
  closeLabel?: string;
  height?: number;
  children: ReactNode;
};

const OFFSET = /(^|,\s*)(-?[\d.]+px)\s+([\d.]+px)/g;
const DRAG_START = 4;
const DRAG_CLOSE = 80;
const FLING = 0.5;

const raise = (shadow: string) => shadow.replace(OFFSET, '$1$2 -$3');

const useStyles = makeStyles((t) => ({
  sheet: {
    paddingTop: t.space[2],
    borderTopLeftRadius: t.radius.md * 2,
    borderTopRightRadius: t.radius.md * 2,
    backgroundColor: t.colors.surface,
    boxShadow: raise(t.shadow.lift),
  },
  done: {
    width: t.controlSize.md,
    height: t.controlSize.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.primary,
  },
}));

function DoneButton({ done }: { done: StudioSheetDone }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={done.label}
      touchHeight={t.controlSize.md}
      onPress={done.onPress}
      feedback="small"
      style={s.done}
    >
      <CheckGlyph color={t.colors.primaryForeground} size={t.iconSize.md} />
    </PressableBase>
  );
}

export function StudioSheet({
  open,
  title,
  onClose,
  ai,
  end,
  done,
  bottomInset = 0,
  closeLabel,
  height,
  children,
}: StudioSheetProps) {
  const t = useTheme();
  const s = useStyles();
  const { mounted, progress } = useOverlayTransition(open);
  const drag = useRef(new Animated.Value(0)).current;
  const swipe = !!done;
  const dismiss = useRef(onClose);
  dismiss.current = onClose;
  const settle = useRef(() =>
    Animated.timing(drag, {
      toValue: 0,
      duration: t.motion.duration.base,
      useNativeDriver,
    }).start()
  ).current;
  const grip = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        g.dy > DRAG_START && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > DRAG_CLOSE || g.vy > FLING) {
          dismiss.current();
          return;
        }
        settle();
      },
      onPanResponderTerminate: () => settle(),
    })
  ).current;
  useEffect(() => {
    if (open) drag.setValue(0);
  }, [open, drag]);
  useEffect(() => {
    if (!open || !swipe) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss.current();
      return true;
    });
    return () => sub.remove();
  }, [open, swipe]);
  if (!mounted) return null;
  return (
    <Animated.View
      style={[
        s.sheet,
        height ? { height } : null,
        {
          paddingBottom: bottomInset + t.space[3],
          opacity: progress,
          transform: [
            {
              translateY: Animated.add(
                progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [t.space[6], 0],
                }),
                drag
              ),
            },
          ],
        },
      ]}
    >
      <View {...(swipe ? grip.panHandlers : null)}>
        <SheetHead
          title={title}
          onClose={onClose}
          ai={ai}
          end={
            done ? (
              <>
                {end}
                <DoneButton done={done} />
              </>
            ) : (
              end
            )
          }
          closeLabel={closeLabel}
          closeButton={!done}
        />
      </View>
      {children}
    </Animated.View>
  );
}
