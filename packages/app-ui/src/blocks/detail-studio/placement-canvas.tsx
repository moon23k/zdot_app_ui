import { useMemo, useRef, useState } from 'react';
import {
  Image,
  PanResponder,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type Placement = { x: number; y: number; scale: number };

export type PlacementCanvasProps = {
  uri: string | null;
  ratio: number | null;
  aspect: number;
  value: Placement | null;
  onValueChange: (next: Placement) => void;
  onAspect?: (aspect: number) => void;
  accessibilityLabel?: string;
};

type Corner = { sx: -1 | 1; sy: -1 | 1 };
type Size = { width: number; height: number };

const CENTER = { x: 0.5, y: 0.55, scale: 0.5 };
const MAX_HEIGHT = 0.62;
const MIN_SCALE = 0.1;
const STEP = 0.05;
const SNAP = 6;
const HANDLE = 14;
const FRAME = 1.5;
const CELL = 12;
const GUIDE = 0.7;
const CORNERS: readonly Corner[] = [
  { sx: -1, sy: -1 },
  { sx: 1, sy: -1 },
  { sx: -1, sy: 1 },
  { sx: 1, sy: 1 },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number) => Math.round(value * 1000) / 1000;

export function defaultPlacement(ratio: number, aspect: number): Placement {
  const fit = (MAX_HEIGHT * aspect) / ratio;
  return {
    x: CENTER.x,
    y: CENTER.y,
    scale: round(Math.min(CENTER.scale, fit)),
  };
}

export function fitPlacement(
  value: Placement,
  ratio: number,
  aspect: number
): Placement {
  const tallest = aspect / ratio;
  return {
    x: clamp(value.x, 0, 1),
    y: clamp(value.y, 0, 1),
    scale: round(clamp(value.scale, MIN_SCALE, Math.min(1, tallest))),
  };
}

export function movePlacement(
  start: Placement,
  dx: number,
  dy: number,
  canvas: Size,
  snap = SNAP
): { value: Placement; guides: { x: boolean; y: boolean } } {
  let x = clamp(start.x + dx / canvas.width, 0, 1);
  let y = clamp(start.y + dy / canvas.height, 0, 1);
  const gx = Math.abs(x - 0.5) * canvas.width <= snap;
  const gy = Math.abs(y - 0.5) * canvas.height <= snap;
  if (gx) x = 0.5;
  if (gy) y = 0.5;
  return {
    value: { x: round(x), y: round(y), scale: start.scale },
    guides: { x: gx, y: gy },
  };
}

export function resizePlacement(
  start: Placement,
  corner: Corner,
  dx: number,
  dy: number,
  canvas: Size,
  aspect: number
): Placement {
  const w = start.scale * canvas.width;
  const h = w / aspect;
  const ox = start.x * canvas.width - (corner.sx * w) / 2;
  const oy = start.y * canvas.height - (corner.sy * h) / 2;
  const grow = (corner.sx * dx + corner.sy * dy * aspect) / 2;
  const next = clamp(w + grow, MIN_SCALE * canvas.width, canvas.width);
  const cx = ox + (corner.sx * next) / 2;
  const cy = oy + (corner.sy * (next / aspect)) / 2;
  return {
    x: round(clamp(cx / canvas.width, 0, 1)),
    y: round(clamp(cy / canvas.height, 0, 1)),
    scale: round(next / canvas.width),
  };
}

export function canvasFit(area: Size, ratio: number, inset: number): Size {
  const width = Math.max(0, area.width - inset * 2);
  const height = Math.max(0, area.height - inset * 2);
  if (!width || !height) return { width: 0, height: 0 };
  return width / height > ratio
    ? { width: Math.round(height * ratio), height }
    : { width, height: Math.round(width / ratio) };
}

const useStyles = makeStyles((t) => ({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.recess,
  },
  canvas: { overflow: 'hidden', backgroundColor: t.colors.surface },
  cell: {
    position: 'absolute',
    width: CELL,
    height: CELL,
    backgroundColor: t.colors.muted,
  },
  product: { position: 'absolute' },
  photo: { width: '100%', height: '100%' },
  frame: {
    position: 'absolute',
    borderWidth: FRAME,
    borderColor: t.colors.primary,
  },
  handle: {
    position: 'absolute',
    width: HANDLE,
    height: HANDLE,
    borderRadius: HANDLE / 2,
    borderWidth: FRAME,
    borderColor: t.colors.primary,
    backgroundColor: t.colors.surface,
  },
  guideX: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: withAlpha(t.colors.primary, GUIDE),
  },
  guideY: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: withAlpha(t.colors.primary, GUIDE),
  },
}));

function Checker({ width, height }: Size) {
  const s = useStyles();
  const cells = useMemo(() => {
    const out: { key: string; left: number; top: number }[] = [];
    const cols = Math.ceil(width / CELL);
    const rows = Math.ceil(height / CELL);
    for (let r = 0; r < rows; r += 1) {
      for (let c = r % 2; c < cols; c += 2) {
        out.push({ key: `${r}-${c}`, left: c * CELL, top: r * CELL });
      }
    }
    return out;
  }, [width, height]);
  return (
    <View pointerEvents="none" style={{ width, height }}>
      {cells.map((cell) => (
        <View
          key={cell.key}
          style={[s.cell, { left: cell.left, top: cell.top }]}
        />
      ))}
    </View>
  );
}

export function PlacementCanvas({
  uri,
  ratio,
  aspect,
  value,
  onValueChange,
  onAspect,
  accessibilityLabel = '제품',
}: PlacementCanvasProps) {
  const t = useTheme();
  const s = useStyles();
  const [area, setArea] = useState<Size>({ width: 0, height: 0 });
  const [live, setLiveState] = useState<Placement | null>(null);
  const liveRef = useRef<Placement | null>(null);
  const setLive = (next: Placement | null) => {
    liveRef.current = next;
    setLiveState(next);
  };
  const [guides, setGuides] = useState({ x: false, y: false });
  const shape = ratio ?? aspect;
  const canvas = canvasFit(area, shape, t.space[6]);
  const placed = live ?? value ?? defaultPlacement(shape, aspect);

  const latest = useRef({ placed, canvas, aspect, onValueChange });
  latest.current = { placed, canvas, aspect, onValueChange };
  const begin = useRef<Placement>(placed);

  const { move, resizers } = useMemo(() => {
    const finish = () => {
      setGuides({ x: false, y: false });
      const now = liveRef.current;
      setLive(null);
      if (now) latest.current.onValueChange(now);
    };
    const grab = () => {
      begin.current = latest.current.placed;
    };
    const common = {
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: grab,
      onPanResponderRelease: finish,
      onPanResponderTerminate: finish,
    };
    return {
      move: PanResponder.create({
        ...common,
        onPanResponderMove: (_, g) => {
          const out = movePlacement(
            begin.current,
            g.dx,
            g.dy,
            latest.current.canvas
          );
          setGuides(out.guides);
          setLive(out.value);
        },
      }),
      resizers: CORNERS.map((corner) =>
        PanResponder.create({
          ...common,
          onPanResponderMove: (_, g) =>
            setLive(
              resizePlacement(
                begin.current,
                corner,
                g.dx,
                g.dy,
                latest.current.canvas,
                latest.current.aspect
              )
            ),
        })
      ),
    };
  }, []);

  const layout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setArea((now) =>
      now.width === width && now.height === height ? now : { width, height }
    );
  };

  const w = placed.scale * canvas.width;
  const h = w / aspect;
  const left = placed.x * canvas.width - w / 2;
  const top = placed.y * canvas.height - h / 2;
  const box = { left, top, width: w, height: h };

  const step = (delta: number) =>
    onValueChange(
      fitPlacement({ ...placed, scale: placed.scale + delta }, shape, aspect)
    );

  return (
    <View testID="placement-stage" onLayout={layout} style={s.root}>
      {canvas.width > 0 ? (
        <View style={canvas}>
          <View style={[s.canvas, canvas]}>
            <Checker width={canvas.width} height={canvas.height} />
            {uri ? (
              <View pointerEvents="none" style={[s.product, box]}>
                <Image
                  source={{ uri }}
                  resizeMode="contain"
                  style={s.photo}
                  onLoad={(e) => {
                    const src = e.nativeEvent.source;
                    if (src?.width && src.height)
                      onAspect?.(src.width / src.height);
                  }}
                />
              </View>
            ) : null}
            {guides.x ? (
              <View
                pointerEvents="none"
                style={[s.guideX, { left: canvas.width / 2 }]}
              />
            ) : null}
            {guides.y ? (
              <View
                pointerEvents="none"
                style={[s.guideY, { top: canvas.height / 2 }]}
              />
            ) : null}
          </View>
          <View
            testID="placement-box"
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={accessibilityLabel}
            accessibilityValue={{ text: `${Math.round(placed.scale * 100)}%` }}
            accessibilityActions={[
              { name: 'increment' },
              { name: 'decrement' },
            ]}
            onAccessibilityAction={(e) =>
              step(e.nativeEvent.actionName === 'increment' ? STEP : -STEP)
            }
            style={[s.frame, box]}
            {...move.panHandlers}
          />
          {CORNERS.map((corner, index) => (
            <View
              key={`${corner.sx}${corner.sy}`}
              testID={`placement-handle-${index}`}
              hitSlop={HANDLE}
              style={[
                s.handle,
                {
                  left: left + (corner.sx > 0 ? w : 0) - HANDLE / 2,
                  top: top + (corner.sy > 0 ? h : 0) - HANDLE / 2,
                },
              ]}
              {...resizers[index]!.panHandlers}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
