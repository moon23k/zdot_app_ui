import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';
import { Button } from '../../components/button/button';
import { IconButton } from '../../components/icon-button/icon-button';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { DrawnCheck } from '../../internal/drawn-check';
import type { Curve, Duration } from '../../internal/motion';
import { CopyGlyph, OpenGlyph } from '../../internal/glyphs';
import { useNativeDriver } from '../../internal/overlay';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { useTheme } from '../../theme/theme-provider';
import type { Theme } from '../../types';
import { makeStyles } from '../../utils/styles';

export type DoneSheetLink = {
  url: string;
  thumbnail?: string | ImageSourcePropType | null;
  onCopy?: () => void;
  onOpen?: () => void;
  copyLabel?: string;
  openLabel?: string;
};

export type DoneSheetProps = {
  open: boolean;
  title: string;
  link?: DoneSheetLink;
  actionLabel?: string;
  onClose: () => void;
  closeLabel?: string;
  bottomInset?: number;
};

const CIRCLE = 60;
const CHECK = 30;
const HANDLE_WIDTH = 36;
const HANDLE_HEIGHT = 4;
const POP_FROM = 0.4;
const POP_AT = 220;
const DRAW_AT = 380;
const TITLE_AT = 420;
const LINK_AFTER = 80;
const ACTION_AFTER = 60;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  dim: { backgroundColor: t.colors.scrim },
  panel: {
    alignItems: 'stretch',
    paddingTop: t.space[2],
    paddingHorizontal: t.layout.screenX,
    borderTopLeftRadius: t.radius['2xl'],
    borderTopRightRadius: t.radius['2xl'],
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.md,
  },
  handle: {
    alignSelf: 'center',
    width: HANDLE_WIDTH,
    height: HANDLE_HEIGHT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.border,
  },
  mark: {
    alignSelf: 'center',
    width: CIRCLE + t.space[3] * 2,
    height: CIRCLE + t.space[3] * 2,
    marginTop: t.space[2],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.focusRing,
  },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
  },
  title: { marginTop: t.space[3], textAlign: 'center' },
  card: {
    marginTop: t.space[6],
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    padding: t.space[3],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.background,
  },
  thumb: { width: t.photoSize.md, height: t.photoSize.md },
  url: { flex: 1, minWidth: 0 },
  tool: { backgroundColor: t.colors.surface },
  action: { marginTop: t.space[4] },
}));

function rise(
  t: Theme,
  value: Animated.Value,
  to: number,
  duration: Duration,
  easing: Curve,
  delay = 0
) {
  const [x1, y1, x2, y2] = t.motion.easing[easing];
  return Animated.timing(value, {
    toValue: to,
    duration: t.motion.duration[duration],
    easing: Easing.bezier(x1, y1, x2, y2),
    delay,
    useNativeDriver,
  });
}

function source(image: string | ImageSourcePropType): ImageSourcePropType {
  return typeof image === 'string' ? { uri: image } : image;
}

export function DoneSheet({ open, onClose, ...rest }: DoneSheetProps) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      {mounted ? (
        <DoneSheetBody
          open={open}
          onClose={onClose}
          onGone={() => setMounted(false)}
          {...rest}
        />
      ) : null}
    </Modal>
  );
}

function DoneSheetBody({
  open,
  title,
  link,
  actionLabel = '확인',
  onClose,
  closeLabel = '닫기',
  bottomInset = 0,
  onGone,
}: DoneSheetProps & { onGone: () => void }) {
  const t = useTheme();
  const s = useStyles();
  const reduced = useReducedMotion();
  const { height } = useWindowDimensions();
  const start = reduced ? 1 : 0;
  const v = useRef({
    dim: new Animated.Value(start),
    sheet: new Animated.Value(start),
    pop: new Animated.Value(start),
    title: new Animated.Value(start),
    card: new Animated.Value(start),
    action: new Animated.Value(start),
  }).current;
  const [drawn, setDrawn] = useState(reduced);
  const gone = useRef(onGone);
  gone.current = onGone;

  useEffect(() => {
    const all = Object.values(v);
    if (reduced) {
      all.forEach((value) => value.setValue(open ? 1 : 0));
      setDrawn(true);
      if (!open) gone.current();
      return;
    }
    if (open) {
      setDrawn(true);
      const animation = Animated.parallel([
        rise(t, v.dim, 1, 'base', 'standard'),
        rise(t, v.sheet, 1, 'xlong', 'decelerate'),
        rise(t, v.pop, 1, 'spring', 'spring', POP_AT),
        rise(t, v.title, 1, 'base', 'decelerate', TITLE_AT),
        rise(t, v.card, 1, 'base', 'decelerate', TITLE_AT + LINK_AFTER),
        rise(
          t,
          v.action,
          1,
          'base',
          'decelerate',
          TITLE_AT + LINK_AFTER + ACTION_AFTER
        ),
      ]);
      animation.start();
      return () => animation.stop();
    }
    const animation = Animated.parallel([
      rise(t, v.sheet, 0, 'move', 'accelerate'),
      rise(t, v.dim, 0, 'move', 'accelerate'),
    ]);
    animation.start(({ finished }) => {
      if (finished) gone.current();
    });
    return () => animation.stop();
  }, [open, reduced, t, v]);

  const lift = (value: Animated.Value) => ({
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [t.space[2], 0],
        }),
      },
    ],
  });

  return (
    <View style={s.root}>
      <Animated.View
        style={[StyleSheet.absoluteFill, s.dim, { opacity: v.dim }]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
        />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[
          s.panel,
          { paddingBottom: t.space[4] + bottomInset },
          {
            transform: [
              {
                translateY: v.sheet.interpolate({
                  inputRange: [0, 1],
                  outputRange: [height, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={s.handle} />
        <Animated.View
          style={[
            s.mark,
            {
              opacity: v.pop.interpolate({
                inputRange: [0, 0.5],
                outputRange: [0, 1],
                extrapolate: 'clamp',
              }),
              transform: [
                {
                  scale: v.pop.interpolate({
                    inputRange: [0, 1],
                    outputRange: [POP_FROM, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={s.circle}>
            <DrawnCheck
              on={drawn}
              size={CHECK}
              color={t.icon.onAccent}
              draw="long"
              delay={reduced ? 0 : DRAW_AT}
            />
          </View>
        </Animated.View>
        <Animated.View style={lift(v.title)}>
          <Text
            accessibilityRole="header"
            variant="title"
            tone="title"
            style={s.title}
          >
            {title}
          </Text>
        </Animated.View>
        {link ? (
          <Animated.View style={[s.card, lift(v.card)]}>
            {link.thumbnail ? (
              <Photo
                source={source(link.thumbnail)}
                radius={t.radius.lg}
                seed={link.url}
                style={s.thumb}
              />
            ) : null}
            <Text numberOfLines={1} tone="title" style={s.url}>
              {link.url}
            </Text>
            {link.onCopy ? (
              <IconButton
                icon={CopyGlyph}
                accessibilityLabel={link.copyLabel ?? '주소 복사'}
                onPress={link.onCopy}
                style={s.tool}
              />
            ) : null}
            {link.onOpen ? (
              <IconButton
                icon={OpenGlyph}
                accessibilityLabel={link.openLabel ?? '열기'}
                onPress={link.onOpen}
                style={s.tool}
              />
            ) : null}
          </Animated.View>
        ) : null}
        <Animated.View style={[s.action, lift(v.action)]}>
          <Button size="lg" onPress={onClose}>
            {actionLabel}
          </Button>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
