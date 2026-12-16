import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  PanResponder,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { ThemeProvider, useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import {
  cropBox,
  cropFrame,
  fitView,
  panView,
  photoSize,
  type CropBox,
  type CropView,
} from '../crop-frame/crop-frame';
import { fitSize } from './edit-parts';

export type CropStageProps = {
  uri: string;
  ratio: number;
  aspect: number | null;
  value?: CropBox | null;
  onChange: (box: CropBox) => void;
  onChangeStart?: () => void;
  label?: string;
};

type Size = { width: number; height: number };
type Rect = { left: number; top: number; width: number; height: number };
type Grab =
  | { kind: 'view'; view: CropView; spread: number | null }
  | { kind: 'move' | 'corner'; box: CropBox; sx: number; sy: number };

const MAX_ZOOM = 4;
const MIN_SIDE = 0.1;
const MARK = 18;
const START: CropView = { zoom: 1, cx: 0.5, cy: 0.5 };
const WHOLE: CropBox = { x: 0, y: 0, width: 1, height: 1 };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const round = (value: number) => Math.round(value * 10000) / 10000;

export function viewOfBox(
  box: CropBox | null | undefined,
  frame: Size,
  ratio: number
): CropView {
  if (!box || box.width <= 0) return START;
  const base = photoSize(frame, ratio, 1);
  const zoom = clamp(frame.width / box.width / base.width, 1, MAX_ZOOM);
  return fitView(
    { zoom, cx: box.x + box.width / 2, cy: box.y + box.height / 2 },
    frame,
    ratio
  );
}

export function dragCorner(
  box: CropBox,
  sx: number,
  sy: number,
  dx: number,
  dy: number
): CropBox {
  const left = sx < box.x + box.width / 2;
  const top = sy < box.y + box.height / 2;
  let x1 = box.x;
  let y1 = box.y;
  let x2 = box.x + box.width;
  let y2 = box.y + box.height;
  if (left) x1 = clamp(x1 + dx, 0, x2 - MIN_SIDE);
  else x2 = clamp(x2 + dx, x1 + MIN_SIDE, 1);
  if (top) y1 = clamp(y1 + dy, 0, y2 - MIN_SIDE);
  else y2 = clamp(y2 + dy, y1 + MIN_SIDE, 1);
  return {
    x: round(x1),
    y: round(y1),
    width: round(x2 - x1),
    height: round(y2 - y1),
  };
}

export function moveBox(box: CropBox, dx: number, dy: number): CropBox {
  return {
    ...box,
    x: round(clamp(box.x + dx, 0, 1 - box.width)),
    y: round(clamp(box.y + dy, 0, 1 - box.height)),
  };
}

const spread = (e: GestureResponderEvent) => {
  const [a, b] = e.nativeEvent.touches;
  if (!a || !b) return null;
  return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, overflow: 'hidden', backgroundColor: t.colors.background },
  abs: { position: 'absolute' },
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
}));

export function CropStage(props: CropStageProps) {
  return (
    <ThemeProvider colorScheme="dark">
      <CropStageBody {...props} />
    </ThemeProvider>
  );
}

function FrameOverlay({
  rect,
  stage,
  label,
}: {
  rect: Rect;
  stage: Size;
  label: string;
}) {
  const t = useTheme();
  const s = useStyles();
  const edge = t.lineWidth.selected + t.lineWidth.focus;
  const bottom = rect.top + rect.height;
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
  return (
    <>
      <View
        pointerEvents="none"
        style={[s.dim, { left: 0, right: 0, top: 0, height: rect.top }]}
      />
      <View
        pointerEvents="none"
        style={[
          s.dim,
          { left: 0, right: 0, top: bottom, height: stage.height - bottom },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          s.dim,
          { left: 0, width: rect.left, top: rect.top, height: rect.height },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          s.dim,
          {
            left: rect.left + rect.width,
            right: 0,
            top: rect.top,
            height: rect.height,
          },
        ]}
      />
      <View
        pointerEvents="none"
        accessibilityLabel={label}
        style={[s.frame, rect]}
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
  );
}

function CropStageBody({
  uri,
  ratio,
  aspect,
  value,
  onChange,
  onChangeStart,
  label = '자르기 영역',
}: CropStageProps) {
  const t = useTheme();
  const s = useStyles();
  const [stage, setStage] = useState<Size>({ width: 0, height: 0 });
  const [view, setView] = useState<CropView | null>(null);
  const [box, setBox] = useState<CropBox>(value ?? WHOLE);
  const free = aspect === null;
  const inset = t.space[4];

  const frame = useMemo(
    () => cropFrame(stage, aspect ?? ratio, inset),
    [stage, aspect, ratio, inset]
  );
  const fitted = useMemo(() => {
    const room = {
      width: Math.max(stage.width - inset * 2, 1),
      height: Math.max(stage.height - inset * 2, 1),
    };
    const size = fitSize(room, ratio);
    return {
      ...size,
      left: (stage.width - size.width) / 2,
      top: (stage.height - size.height) / 2,
    };
  }, [stage, ratio, inset]);
  const ready = stage.width > 0;
  const shown = free ? null : (view ?? viewOfBox(value, frame, ratio));

  const live = useRef({ shown, frame, ratio, box, fitted, free });
  live.current = { shown, frame, ratio, box, fitted, free };
  const report = useRef(onChange);
  report.current = onChange;
  const start = useRef(onChangeStart);
  start.current = onChangeStart;
  const grab = useRef<Grab | null>(null);
  const sent = useRef(false);

  useEffect(() => {
    if (!ready || sent.current) return;
    sent.current = true;
    report.current(
      free ? box : cropBox(viewOfBox(value, frame, ratio), frame, ratio)
    );
  }, [ready, free, box, value, frame, ratio]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          const now = live.current;
          start.current?.();
          if (!now.free) {
            grab.current = {
              kind: 'view',
              view: now.shown ?? START,
              spread: spread(e),
            };
            return;
          }
          const { locationX, locationY } = e.nativeEvent;
          const sx = (locationX - now.fitted.left) / now.fitted.width;
          const sy = (locationY - now.fitted.top) / now.fitted.height;
          const reach = t.minTouchSize / now.fitted.width;
          const b = now.box;
          const nearX =
            Math.abs(sx - b.x) < reach ||
            Math.abs(sx - (b.x + b.width)) < reach;
          const nearY =
            Math.abs(sy - b.y) < reach ||
            Math.abs(sy - (b.y + b.height)) < reach;
          grab.current = {
            kind: nearX && nearY ? 'corner' : 'move',
            box: b,
            sx,
            sy,
          };
        },
        onPanResponderMove: (e, g) => {
          const now = live.current;
          const held = grab.current;
          if (!held) return;
          if (held.kind === 'view') {
            const apart = spread(e);
            if (apart !== null) {
              if (held.spread === null) {
                grab.current = {
                  kind: 'view',
                  view: now.shown ?? START,
                  spread: apart,
                };
                return;
              }
              setView(
                fitView(
                  {
                    ...held.view,
                    zoom: (held.view.zoom * apart) / held.spread,
                  },
                  now.frame,
                  now.ratio
                )
              );
              return;
            }
            if (held.spread !== null) {
              grab.current = {
                kind: 'view',
                view: now.shown ?? START,
                spread: null,
              };
              return;
            }
            setView(panView(held.view, g.dx, g.dy, now.frame, now.ratio));
            return;
          }
          const dx = g.dx / now.fitted.width;
          const dy = g.dy / now.fitted.height;
          setBox(
            held.kind === 'corner'
              ? dragCorner(held.box, held.sx, held.sy, dx, dy)
              : moveBox(held.box, dx, dy)
          );
        },
        onPanResponderRelease: () => {
          const now = live.current;
          grab.current = null;
          report.current(
            now.free
              ? now.box
              : cropBox(now.shown ?? START, now.frame, now.ratio)
          );
        },
      }),
    [t.minTouchSize]
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setStage({ width, height });
  };

  let photo: Rect | null = null;
  let rect: Rect | null = null;
  if (ready && shown) {
    const fit = fitView(shown, frame, ratio);
    const size = photoSize(frame, ratio, fit.zoom);
    photo = {
      left: frame.left - (fit.cx * size.width - frame.width / 2),
      top: frame.top - (fit.cy * size.height - frame.height / 2),
      width: size.width,
      height: size.height,
    };
    rect = frame;
  } else if (ready) {
    photo = fitted;
    rect = {
      left: fitted.left + box.x * fitted.width,
      top: fitted.top + box.y * fitted.height,
      width: box.width * fitted.width,
      height: box.height * fitted.height,
    };
  }

  return (
    <View
      testID="crop-stage"
      style={s.root}
      onLayout={onLayout}
      {...responder.panHandlers}
    >
      {photo && rect ? (
        <>
          <Image source={{ uri }} resizeMode="cover" style={[s.abs, photo]} />
          <FrameOverlay rect={rect} stage={stage} label={label} />
        </>
      ) : null}
    </View>
  );
}
