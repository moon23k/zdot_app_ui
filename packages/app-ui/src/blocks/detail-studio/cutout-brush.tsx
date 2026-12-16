import { memo, useId, useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Image as SvgImage,
  Mask,
  Path,
  Rect,
} from 'react-native-svg';
import { Text } from '../../components/text/text';
import { Checker } from '../../internal/checker';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';
import { canvasFit } from './placement-canvas';

export type CutoutBrushMode = 'erase' | 'restore';

export type CutoutStroke = {
  mode: CutoutBrushMode;
  size: number;
  points: [number, number][];
};

export type CutoutBrushProps = {
  cutout: string;
  source: string | null;
  aspectRatio: number;
  mode: CutoutBrushMode;
  size: number;
  strokes: CutoutStroke[];
  onStrokesChange: (next: CutoutStroke[]) => void;
  showOriginal: boolean;
};

type Size = { width: number; height: number };
type Point = { x: number; y: number };
type Viewport = { zoom: number; x: number; y: number };
type Pinch = { base: Viewport; mid: Point; distance: number };

const SHOW = 'white';
const HIDE = 'black';
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const OUTLINE = 0.35;
const TAG = 0.9;
const IDLE: Viewport = { zoom: 1, x: 0, y: 0 };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number) => Math.round(value * 10000) / 10000;

const useStyles = makeStyles((t) => ({
  root: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: t.colors.recess,
  },
  layer: { position: 'absolute' },
  paper: { backgroundColor: t.colors.surface },
  cursor: {
    position: 'absolute',
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.surface,
    boxShadow: `0px 0px 0px ${t.lineWidth.hairline}px ${withAlpha(t.colors.point, OUTLINE)}`,
  },
  tag: {
    position: 'absolute',
    top: t.space[4],
    left: t.space[4],
    height: t.space[6],
    justifyContent: 'center',
    paddingHorizontal: t.space[2],
    borderRadius: t.radius.full,
    backgroundColor: withAlpha(t.colors.surface, TAG),
  },
}));

function StrokeMark({
  stroke,
  color,
  width,
  height,
}: {
  stroke: CutoutStroke;
  color: string;
  width: number;
  height: number;
}) {
  const line = stroke.size * width;
  const testID = `cutout-stroke-${stroke.mode}`;
  const [first, ...rest] = stroke.points;
  if (!first) return null;
  if (!rest.length)
    return (
      <Circle
        testID={testID}
        cx={first[0] * width}
        cy={first[1] * height}
        r={line / 2}
        fill={color}
      />
    );
  const d = stroke.points
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x * width} ${y * height}`)
    .join(' ');
  return (
    <Path
      testID={testID}
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={line}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function touchesOf(e: GestureResponderEvent): Point[] {
  const list = e.nativeEvent.touches ?? [];
  if (list.length > 1)
    return list.map((p) => ({ x: p.locationX, y: p.locationY }));
  return [{ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }];
}

const Layer = memo(function Layer({
  uri,
  width,
  height,
}: {
  uri: string;
  width: number;
  height: number;
}) {
  return (
    <SvgImage
      href={uri}
      x={0}
      y={0}
      width={width}
      height={height}
      preserveAspectRatio="none"
    />
  );
});

export function CutoutBrush({
  cutout,
  source,
  aspectRatio,
  mode,
  size,
  strokes,
  onStrokesChange,
  showOriginal,
}: CutoutBrushProps) {
  const s = useStyles();
  const id = useId().replace(/:/g, '');
  const [area, setArea] = useState<Size>({ width: 0, height: 0 });
  const [view, setView] = useState<Viewport>(IDLE);
  const [draft, setDraftState] = useState<CutoutStroke | null>(null);
  const [finger, setFinger] = useState<Point | null>(null);
  const draftRef = useRef<CutoutStroke | null>(null);
  const pinchRef = useRef<Pinch | null>(null);
  const setDraft = (next: CutoutStroke | null) => {
    draftRef.current = next;
    setDraftState(next);
  };

  const fit = canvasFit(area, aspectRatio, 0);
  const box = {
    left: area.width / 2 + view.x - (view.zoom * fit.width) / 2,
    top: area.height / 2 + view.y - (view.zoom * fit.height) / 2,
    width: view.zoom * fit.width,
    height: view.zoom * fit.height,
  };

  const latest = useRef({
    area,
    fit,
    view,
    box,
    mode,
    size,
    strokes,
    showOriginal,
    onStrokesChange,
  });
  latest.current = {
    area,
    fit,
    view,
    box,
    mode,
    size,
    strokes,
    showOriginal,
    onStrokesChange,
  };

  const pan = useMemo(() => {
    const toImage = (p: Point): [number, number] => {
      const { box: b } = latest.current;
      return [
        round(clamp((p.x - b.left) / (b.width || 1), 0, 1)),
        round(clamp((p.y - b.top) / (b.height || 1), 0, 1)),
      ];
    };
    const place = (next: Viewport) => {
      const { area: a, fit: f } = latest.current;
      const zoom = clamp(next.zoom, MIN_ZOOM, MAX_ZOOM);
      const limitX = Math.max(0, (zoom * f.width - a.width) / 2);
      const limitY = Math.max(0, (zoom * f.height - a.height) / 2);
      return {
        zoom,
        x: clamp(next.x, -limitX, limitX),
        y: clamp(next.y, -limitY, limitY),
      };
    };
    const pinch = (points: Point[]) => {
      const [a, b] = points as [Point, Point];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const distance = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const start = pinchRef.current;
      if (!start) {
        pinchRef.current = { base: latest.current.view, mid, distance };
        return;
      }
      const { area: ar } = latest.current;
      const cx = ar.width / 2;
      const cy = ar.height / 2;
      const zoom = clamp(
        (start.base.zoom * distance) / start.distance,
        MIN_ZOOM,
        MAX_ZOOM
      );
      const k = zoom / start.base.zoom;
      setView(
        place({
          zoom,
          x: mid.x - cx - k * (start.mid.x - cx - start.base.x),
          y: mid.y - cy - k * (start.mid.y - cy - start.base.y),
        })
      );
    };
    const draw = (p: Point) => {
      const now = draftRef.current;
      if (!now) return;
      const point = toImage(p);
      const last = now.points[now.points.length - 1];
      setFinger(p);
      if (last && last[0] === point[0] && last[1] === point[1]) return;
      setDraft({ ...now, points: [...now.points, point] });
    };
    const begin = (e: GestureResponderEvent) => {
      const points = touchesOf(e);
      if (points.length > 1) {
        setDraft(null);
        setFinger(null);
        pinch(points);
        return;
      }
      if (latest.current.showOriginal) return;
      const { mode: m, size: z } = latest.current;
      setDraft({ mode: m, size: z, points: [toImage(points[0]!)] });
      setFinger(points[0]!);
    };
    const move = (e: GestureResponderEvent) => {
      const points = touchesOf(e);
      if (points.length > 1) {
        if (draftRef.current) {
          setDraft(null);
          setFinger(null);
        }
        pinch(points);
        return;
      }
      if (!pinchRef.current) draw(points[0]!);
    };
    const finish = () => {
      const now = draftRef.current;
      pinchRef.current = null;
      setDraft(null);
      setFinger(null);
      if (now) latest.current.onStrokesChange([...latest.current.strokes, now]);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: begin,
      onPanResponderMove: move,
      onPanResponderRelease: finish,
      onPanResponderTerminate: finish,
    });
  }, []);

  const layout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setArea((now) =>
      now.width === width && now.height === height ? now : { width, height }
    );
  };

  const shown = draft ? [...strokes, draft] : strokes;
  const restore = source ?? cutout;
  const w = fit.width;
  const h = fit.height;
  const keepId = `${id}a`;
  const backId = `${id}b`;
  const image = (uri: string) => <Layer uri={uri} width={w} height={h} />;
  const visible = {
    left: Math.max(0, box.left),
    top: Math.max(0, box.top),
    width: Math.min(area.width, box.left + box.width) - Math.max(0, box.left),
    height: Math.min(area.height, box.top + box.height) - Math.max(0, box.top),
  };
  const brush = size * w * view.zoom;

  return (
    <View
      testID="cutout-brush"
      onLayout={layout}
      style={s.root}
      {...pan.panHandlers}
    >
      {w > 0 && h > 0 ? (
        <>
          {visible.width > 0 && visible.height > 0 ? (
            <View pointerEvents="none" style={[s.layer, s.paper, visible]}>
              <Checker width={visible.width} height={visible.height} />
            </View>
          ) : null}
          <View pointerEvents="none" style={[s.layer, box]}>
            <Svg width={box.width} height={box.height}>
              <G scale={view.zoom}>
                {showOriginal ? (
                  image(restore)
                ) : (
                  <>
                    <Defs>
                      <Mask
                        id={keepId}
                        testID="cutout-mask-keep"
                        maskUnits="userSpaceOnUse"
                        x={0}
                        y={0}
                        width={w}
                        height={h}
                      >
                        <Rect x={0} y={0} width={w} height={h} fill={SHOW} />
                        {shown.map((stroke, index) => (
                          <StrokeMark
                            key={index}
                            stroke={stroke}
                            color={HIDE}
                            width={w}
                            height={h}
                          />
                        ))}
                      </Mask>
                      <Mask
                        id={backId}
                        testID="cutout-mask-restore"
                        maskUnits="userSpaceOnUse"
                        x={0}
                        y={0}
                        width={w}
                        height={h}
                      >
                        <Rect x={0} y={0} width={w} height={h} fill={HIDE} />
                        {shown.map((stroke, index) => (
                          <StrokeMark
                            key={index}
                            stroke={stroke}
                            color={stroke.mode === 'restore' ? SHOW : HIDE}
                            width={w}
                            height={h}
                          />
                        ))}
                      </Mask>
                    </Defs>
                    <G mask={`url(#${keepId})`}>{image(cutout)}</G>
                    <G mask={`url(#${backId})`}>{image(restore)}</G>
                  </>
                )}
              </G>
            </Svg>
          </View>
          {finger && draft ? (
            <View
              testID="cutout-cursor"
              pointerEvents="none"
              style={[
                s.cursor,
                {
                  left: finger.x - brush / 2,
                  top: finger.y - brush / 2,
                  width: brush,
                  height: brush,
                  borderRadius: brush / 2,
                },
              ]}
            />
          ) : null}
          {view.zoom > 1 ? (
            <View pointerEvents="none" style={s.tag}>
              <Text variant="caption" tone="title" weight="medium">
                {`${Math.round(view.zoom * 100)}%`}
              </Text>
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
