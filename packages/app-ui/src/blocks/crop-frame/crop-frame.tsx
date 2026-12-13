import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Modal,
  PanResponder,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { Text } from '../../components/text/text';
import { CloseGlyph, CropGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { ThemeProvider, useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type CropBox = { x: number; y: number; width: number; height: number };
export type CropView = { zoom: number; cx: number; cy: number };
type Size = { width: number; height: number };
type Frame = Size & { left: number; top: number };

export type CropFrameProps = {
  open: boolean;
  uri: string | null;
  ratio?: number | null;
  aspect: number;
  aspectLabel: string;
  onCancel: () => void;
  onDone: (box: CropBox | null) => void;
  busy?: boolean;
  title?: string;
  doneLabel?: string;
  wholeLabel?: string;
  topInset?: number;
  bottomInset?: number;
};

const MAX_ZOOM = 4;
const MAX_HEIGHT = 0.72;
const MARK = 18;
const START: CropView = { zoom: 1, cx: 0.5, cy: 0.5 };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number) => Math.round(value * 10000) / 10000;

export function cropFrame(stage: Size, aspect: number, inset: number): Frame {
  let width = Math.max(stage.width - inset * 2, 1);
  let height = width / aspect;
  const tallest = stage.height * MAX_HEIGHT;
  if (height > tallest) {
    height = tallest;
    width = height * aspect;
  }
  return {
    width,
    height,
    left: (stage.width - width) / 2,
    top: (stage.height - height) / 2,
  };
}

export function photoSize(frame: Size, ratio: number, zoom: number): Size {
  const cover = Math.max(frame.width, frame.height * ratio);
  const width = cover * zoom;
  return { width, height: width / ratio };
}

export function fitView(view: CropView, frame: Size, ratio: number): CropView {
  const zoom = clamp(view.zoom, 1, MAX_ZOOM);
  const photo = photoSize(frame, ratio, zoom);
  const hw = frame.width / photo.width / 2;
  const hh = frame.height / photo.height / 2;
  return {
    zoom,
    cx: clamp(view.cx, hw, 1 - hw),
    cy: clamp(view.cy, hh, 1 - hh),
  };
}

export function cropBox(view: CropView, frame: Size, ratio: number): CropBox {
  const fitted = fitView(view, frame, ratio);
  const photo = photoSize(frame, ratio, fitted.zoom);
  const width = Math.min(frame.width / photo.width, 1);
  const height = Math.min(frame.height / photo.height, 1);
  return {
    x: round(clamp(fitted.cx - width / 2, 0, 1 - width)),
    y: round(clamp(fitted.cy - height / 2, 0, 1 - height)),
    width: round(width),
    height: round(height),
  };
}

export function panView(
  start: CropView,
  dx: number,
  dy: number,
  frame: Size,
  ratio: number
): CropView {
  const photo = photoSize(frame, ratio, start.zoom);
  return fitView(
    {
      zoom: start.zoom,
      cx: start.cx - dx / photo.width,
      cy: start.cy - dy / photo.height,
    },
    frame,
    ratio
  );
}

const spread = (e: GestureResponderEvent) => {
  const [a, b] = e.nativeEvent.touches;
  if (!a || !b) return null;
  return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  bar: {
    height: t.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: t.space[1],
  },
  icon: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, textAlign: 'center' },
  done: {
    minWidth: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.space[3],
  },
  stage: { flex: 1, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  dim: { position: 'absolute', backgroundColor: t.colors.scrim },
  frame: {
    position: 'absolute',
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.foreground,
  },
  third: {
    position: 'absolute',
    backgroundColor: t.colors.foreground,
    opacity: t.opacity.disabled,
  },
  mark: {
    position: 'absolute',
    width: MARK,
    height: MARK,
    borderColor: t.colors.foreground,
  },
  modes: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: t.space[6],
    paddingVertical: t.space[4],
  },
  mode: {
    minHeight: t.minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingHorizontal: t.space[2],
  },
  ratio: {
    borderWidth: t.lineWidth.focus,
    borderRadius: t.radius.sm,
  },
}));

export function CropFrame(props: CropFrameProps) {
  return (
    <Modal
      visible={props.open}
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={props.onCancel}
    >
      <ThemeProvider colorScheme="dark">
        {props.open ? <CropBody {...props} /> : null}
      </ThemeProvider>
    </Modal>
  );
}

function useRatio(uri: string | null, given: number | null | undefined) {
  const [measured, setMeasured] = useState<number | null>(null);
  useEffect(() => {
    if (given || !uri) return;
    let live = true;
    Image.getSize(
      uri,
      (width, height) => live && height > 0 && setMeasured(width / height),
      () => live && setMeasured(1)
    );
    return () => {
      live = false;
    };
  }, [uri, given]);
  return given || measured;
}

function CropBody({
  uri,
  ratio: given,
  aspect,
  aspectLabel,
  onCancel,
  onDone,
  busy = false,
  title = '자르기',
  doneLabel = '완료',
  wholeLabel = '원본',
  topInset = 0,
  bottomInset = 0,
}: CropFrameProps) {
  const t = useTheme();
  const s = useStyles();
  const known = useRatio(uri, given);
  const ratio = known ?? 1;
  const [stage, setStage] = useState<Size>({ width: 0, height: 0 });
  const [view, setView] = useState<CropView>(START);
  const [whole, setWhole] = useState(false);
  const grab = useRef<{ view: CropView; spread: number | null }>({
    view: START,
    spread: null,
  });
  const live = useRef({ view, frame: { width: 1, height: 1 }, ratio });

  const frame = useMemo(
    () =>
      whole
        ? cropFrame(stage, ratio, t.space[4])
        : cropFrame(stage, aspect, t.space[4]),
    [stage, aspect, ratio, whole, t.space]
  );
  live.current = { view, frame, ratio };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          grab.current = { view: live.current.view, spread: spread(e) };
        },
        onPanResponderMove: (e, g) => {
          const now = live.current;
          const apart = spread(e);
          if (apart !== null) {
            if (grab.current.spread === null) {
              grab.current = { view: now.view, spread: apart };
              return;
            }
            setView(
              fitView(
                {
                  ...grab.current.view,
                  zoom: (grab.current.view.zoom * apart) / grab.current.spread,
                },
                now.frame,
                now.ratio
              )
            );
            return;
          }
          if (grab.current.spread !== null) {
            grab.current = { view: now.view, spread: null };
            return;
          }
          setView(panView(grab.current.view, g.dx, g.dy, now.frame, now.ratio));
        },
      }),
    []
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setStage({ width, height });
  };

  const fitted = whole ? START : fitView(view, frame, ratio);
  const photo = photoSize(frame, ratio, fitted.zoom);
  const left = frame.left - (fitted.cx * photo.width - frame.width / 2);
  const top = frame.top - (fitted.cy * photo.height - frame.height / 2);
  const ready = stage.width > 0 && !!uri && known !== null;
  const edge = t.lineWidth.selected + t.lineWidth.focus;

  const marks = [
    { left: -edge, top: -edge, borderTopWidth: edge, borderLeftWidth: edge },
    { right: -edge, top: -edge, borderTopWidth: edge, borderRightWidth: edge },
    {
      left: -edge,
      bottom: -edge,
      borderBottomWidth: edge,
      borderLeftWidth: edge,
    },
    {
      right: -edge,
      bottom: -edge,
      borderBottomWidth: edge,
      borderRightWidth: edge,
    },
  ];

  const modes = [
    { key: 'aspect', label: aspectLabel, on: !whole, shape: aspect },
    { key: 'whole', label: wholeLabel, on: whole, shape: null },
  ];

  return (
    <View
      style={[s.root, { paddingTop: topInset, paddingBottom: bottomInset }]}
    >
      <View style={s.bar}>
        <PressableBase
          onPress={onCancel}
          accessibilityLabel="닫기"
          style={s.icon}
        >
          <CloseGlyph color={t.icon.strong} size={t.iconSize.md} />
        </PressableBase>
        <Text
          accessibilityRole="header"
          variant="bodyLg"
          tone="title"
          weight="medium"
          style={s.title}
        >
          {title}
        </Text>
        <PressableBase
          onPress={() => onDone(whole ? null : cropBox(view, frame, ratio))}
          disabled={busy || !ready}
          accessibilityRole="button"
          accessibilityLabel={doneLabel}
          accessibilityState={{ disabled: busy || !ready, busy }}
          style={s.done}
        >
          <Text
            variant="body"
            weight="medium"
            tone={busy || !ready ? 'muted' : 'primary'}
          >
            {doneLabel}
          </Text>
        </PressableBase>
      </View>
      <View
        testID="crop-frame"
        style={s.stage}
        onLayout={onLayout}
        {...(whole ? {} : responder.panHandlers)}
      >
        {ready ? (
          <>
            <Image
              source={{ uri }}
              resizeMode="cover"
              style={{
                position: 'absolute',
                left,
                top,
                width: photo.width,
                height: photo.height,
              }}
            />
            {whole ? null : (
              <>
                <View
                  style={[
                    s.dim,
                    { left: 0, right: 0, top: 0, height: frame.top },
                  ]}
                />
                <View
                  style={[
                    s.dim,
                    {
                      left: 0,
                      right: 0,
                      top: frame.top + frame.height,
                      bottom: 0,
                    },
                  ]}
                />
                <View
                  style={[
                    s.dim,
                    {
                      left: 0,
                      width: frame.left,
                      top: frame.top,
                      height: frame.height,
                    },
                  ]}
                />
                <View
                  style={[
                    s.dim,
                    {
                      right: 0,
                      width: frame.left,
                      top: frame.top,
                      height: frame.height,
                    },
                  ]}
                />
                <View
                  pointerEvents="none"
                  accessibilityLabel={`${aspectLabel} 자르기 영역`}
                  style={[
                    s.frame,
                    {
                      left: frame.left,
                      top: frame.top,
                      width: frame.width,
                      height: frame.height,
                    },
                  ]}
                >
                  {[1, 2].map((n) => (
                    <View
                      key={`v${n}`}
                      style={[
                        s.third,
                        {
                          left: `${(n * 100) / 3}%`,
                          top: 0,
                          bottom: 0,
                          width: t.lineWidth.hairline,
                        },
                      ]}
                    />
                  ))}
                  {[1, 2].map((n) => (
                    <View
                      key={`h${n}`}
                      style={[
                        s.third,
                        {
                          top: `${(n * 100) / 3}%`,
                          left: 0,
                          right: 0,
                          height: t.lineWidth.hairline,
                        },
                      ]}
                    />
                  ))}
                  {marks.map((mark, i) => (
                    <View key={i} style={[s.mark, mark]} />
                  ))}
                </View>
              </>
            )}
          </>
        ) : null}
      </View>
      <View style={s.modes}>
        {modes.map((mode) => {
          const color = mode.on ? t.colors.primary : t.colors.mutedForeground;
          return (
            <PressableBase
              key={mode.key}
              onPress={() => setWhole(mode.key === 'whole')}
              accessibilityRole="radio"
              accessibilityState={{ selected: mode.on }}
              accessibilityLabel={mode.label}
              style={s.mode}
            >
              {mode.shape ? (
                <View
                  style={[
                    s.ratio,
                    {
                      borderColor: color,
                      width: t.iconSize.md,
                      height: t.iconSize.md / mode.shape,
                    },
                  ]}
                />
              ) : (
                <CropGlyph color={color} size={t.iconSize.md} />
              )}
              <Text
                variant="body"
                weight={mode.on ? 'medium' : undefined}
                tone={mode.on ? 'primary' : 'muted'}
              >
                {mode.label}
              </Text>
            </PressableBase>
          );
        })}
      </View>
    </View>
  );
}
