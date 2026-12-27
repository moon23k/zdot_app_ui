import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  ScrollView,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  FlushRowContext,
  RowEdgeContext,
  useRowEdge,
} from '../../internal/flush-row';
import { CheckGlyph } from '../../internal/glyphs';
import {
  Backdrop,
  useNativeDriver,
  OverlayShown,
  useOverlayTransition,
} from '../../internal/overlay';
import { SheetHead, type SheetHeadAction } from '../../internal/sheet-head';
import { useDeviceInsets } from '../../theme/inset-provider';
import { ListRow } from '../list-row/list-row';
import { Text } from '../text/text';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { ToastHost } from '../toast/toast';
import { SheetActions, type SheetAction } from './sheet-actions';

export type { SheetAction, SheetHeadAction };

export type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  bottomInset?: number;
  dismissible?: boolean;
  closeLabel?: string;
  compact?: boolean;
  tall?: boolean;
  bleed?: boolean;
  ai?: boolean;
  end?: ReactNode;
  action?: SheetHeadAction;
  onBack?: () => void;
  ground?: ReactNode;
  primaryAction?: SheetAction;
  secondaryAction?: SheetAction;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const DRAG_START = 4;
const DRAG_CLOSE = 80;
const FLING = 0.5;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  options: { marginHorizontal: -t.space[4] },
  panel: {
    maxHeight: '90%',
    paddingTop: t.space[2],
    paddingHorizontal: t.space[4],
    gap: t.space[3],
    borderTopLeftRadius: t.radius['2xl'],
    borderTopRightRadius: t.radius['2xl'],
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.md,
  },
  grip: { gap: t.space[3] },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.border,
  },
  compact: { marginHorizontal: -t.space[4] },
  tall: { height: '90%' },
  bleed: { flexShrink: 1, marginHorizontal: -t.space[4] },
}));

export function Sheet({
  open,
  onOpenChange,
  title,
  bottomInset,
  dismissible = true,
  closeLabel = '닫기',
  compact = false,
  tall = false,
  bleed = false,
  ai,
  end,
  action,
  onBack,
  ground,
  primaryAction,
  secondaryAction,
  children,
  style,
}: SheetProps) {
  const t = useTheme();
  const s = useStyles();
  const device = useDeviceInsets();
  const head = (compact && !!title) || !!action || !!onBack;
  const { height } = useWindowDimensions();
  const { mounted, progress, shown } = useOverlayTransition(open);
  useRowEdge(null);
  const [showing, setShowing] = useState(false);
  const [visible, setVisible] = useState(false);
  if (!mounted && (visible || showing)) {
    setShowing(false);
    setVisible(false);
  }
  useEffect(() => {
    if (!showing) return;
    const id = setTimeout(() => setVisible(true), t.motion.duration.long);
    return () => clearTimeout(id);
  }, [showing, t]);
  const drag = useRef(new Animated.Value(0)).current;

  const close = () => {
    if (dismissible) onOpenChange(false);
  };

  const settle = () =>
    Animated.timing(drag, {
      toValue: 0,
      duration: t.motion.duration.base,
      useNativeDriver,
    }).start();

  const grip = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => g.dy > DRAG_START,
      onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > DRAG_CLOSE || g.vy > FLING) {
          gripClose.current();
          return;
        }
        settle();
      },
      onPanResponderTerminate: () => settle(),
    })
  ).current;
  const gripClose = useRef(() => {});
  gripClose.current = () => {
    if (!dismissible) {
      settle();
      return;
    }
    onOpenChange(false);
  };
  if (!open && !mounted) drag.setValue(0);

  const body = primaryAction ? (
    <SheetActions
      primaryAction={primaryAction}
      secondaryAction={secondaryAction}
    >
      {children}
    </SheetActions>
  ) : (
    children
  );

  return (
    <RowEdgeContext.Provider value={null}>
      <FlushRowContext.Provider value={false}>
        <Modal
          visible={mounted}
          transparent
          animationType="none"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={close}
          onShow={() => setShowing(true)}
        >
          <KeyboardAvoidingView behavior="padding" style={s.root}>
            <Backdrop progress={progress} onPress={close} label={closeLabel} />
            <Animated.View
              accessibilityViewIsModal
              style={[
                s.panel,
                tall && s.tall,
                { paddingBottom: t.space[4] + (bottomInset ?? device.bottom) },
                {
                  transform: [
                    {
                      translateY: Animated.add(
                        progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: [height, 0],
                        }),
                        drag
                      ),
                    },
                  ],
                },
                style,
              ]}
            >
              {ground}
              <View style={s.grip} {...grip.panHandlers}>
                {head ? (
                  <View style={s.compact}>
                    <SheetHead
                      title={title}
                      ai={ai}
                      end={end}
                      action={action}
                      onBack={onBack}
                      closeLabel={closeLabel}
                      onClose={() => onOpenChange(false)}
                    />
                  </View>
                ) : (
                  <View style={s.handle} />
                )}
                {title && !head ? (
                  <Text accessibilityRole="header" variant="title">
                    {title}
                  </Text>
                ) : null}
              </View>
              <OverlayShown.Provider value={shown && visible}>
                {bleed ? (
                  <View testID="sheet-bleed" style={s.bleed}>
                    {body}
                  </View>
                ) : (
                  body
                )}
              </OverlayShown.Provider>
            </Animated.View>
          </KeyboardAvoidingView>
          <ToastHost />
        </Modal>
      </FlushRowContext.Provider>
    </RowEdgeContext.Provider>
  );
}

export type SheetOptionsProps<T extends string> = {
  items: readonly { value: T; label: string; hint?: string }[];
  value: T | null;
  onValueChange: (value: T) => void;
  mark?: 'check' | 'radio';
};

export function SheetOptions<T extends string>({
  items,
  value,
  onValueChange,
  mark = 'check',
}: SheetOptionsProps<T>) {
  const s = useStyles();
  return (
    <ScrollView accessibilityRole="radiogroup" style={s.options}>
      {items.map((item) => {
        const on = item.value === value;
        return mark === 'radio' ? (
          <ListRow
            key={item.value}
            title={item.label}
            end="none"
            selection="radio"
            selected={on}
            strong={on}
            value={item.hint}
            valueTone="muted"
            onPress={() => onValueChange(item.value)}
          />
        ) : (
          <ListRow
            key={item.value}
            title={item.label}
            end="none"
            value={item.hint}
            valueTone="muted"
            trailing={on ? CheckGlyph : undefined}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onValueChange(item.value)}
          />
        );
      })}
    </ScrollView>
  );
}
