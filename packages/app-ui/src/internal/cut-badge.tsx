import { useId } from 'react';
import { Text, View } from 'react-native';
import { Defs, Mask, Rect } from 'react-native-svg';
import { countBadgeText } from '../components/count-badge/count-badge';
import { badge as badgeSize } from '../theme/base';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';

export type CutHole = {
  x: number;
  y: number;
  width: number;
  height: number;
  r: number;
};

export type BadgeCut = { id: string; hole: CutHole };

export type BadgeValue = boolean | number | string | null | undefined;

export type BadgeShape = {
  kind: 'count' | 'dot';
  text: string | null;
  left: number;
  top: number;
  width: number;
  height: number;
  hole: CutHole;
};

export const CUT_BADGE = {
  height: badgeSize.height,
  padX: badgeSize.padX,
  cut: 1,
  dot: 7,
  dotCut: 1,
  countAt: { x: 1, y: 3 },
  dotAt: { x: -2, y: 2 },
  advance: 0.5,
  plusAdvance: 0.57,
} as const;

function textWidth(text: string, fontSize: number) {
  let width = 0;
  for (const ch of text) {
    width +=
      (ch === '+' ? CUT_BADGE.plusAdvance : CUT_BADGE.advance) * fontSize;
  }
  return width;
}

function holeOf(
  left: number,
  top: number,
  width: number,
  height: number,
  cut: number
): CutHole {
  return {
    x: left - cut,
    y: top - cut,
    width: width + cut * 2,
    height: height + cut * 2,
    r: height / 2 + cut,
  };
}

export function badgeShape(
  badge: BadgeValue,
  size: number,
  fontSize: number
): BadgeShape | null {
  if (typeof badge === 'number') {
    if (!(Math.floor(badge) > 0)) return null;
    const text = countBadgeText(badge);
    const height = CUT_BADGE.height;
    const width = Math.max(
      height,
      Math.round((textWidth(text, fontSize) + CUT_BADGE.padX * 2) * 2) / 2
    );
    const left = size + CUT_BADGE.countAt.x - width / 2;
    const top = CUT_BADGE.countAt.y - height / 2;
    return {
      kind: 'count',
      text,
      left,
      top,
      width,
      height,
      hole: holeOf(left, top, width, height, CUT_BADGE.cut),
    };
  }
  if (!badge) return null;
  const d = CUT_BADGE.dot;
  const left = size + CUT_BADGE.dotAt.x - d / 2;
  const top = CUT_BADGE.dotAt.y - d / 2;
  return {
    kind: 'dot',
    text: null,
    left,
    top,
    width: d,
    height: d,
    hole: holeOf(left, top, d, d, CUT_BADGE.dotCut),
  };
}

export function scaleHole(hole: CutHole, scale: number): CutHole {
  return {
    x: hole.x * scale,
    y: hole.y * scale,
    width: hole.width * scale,
    height: hole.height * scale,
    r: hole.r * scale,
  };
}

export function CutMask({
  cut,
  extent,
  scale = 1,
}: {
  cut: BadgeCut;
  extent: number;
  scale?: number;
}) {
  const hole = scaleHole(cut.hole, scale);
  return (
    <Defs>
      <Mask
        id={cut.id}
        maskUnits="userSpaceOnUse"
        x={0}
        y={0}
        width={extent}
        height={extent}
      >
        <Rect x={0} y={0} width={extent} height={extent} fill="white" />
        <Rect
          testID="badge-cut-hole"
          x={hole.x}
          y={hole.y}
          width={hole.width}
          height={hole.height}
          rx={hole.r}
          ry={hole.r}
          fill="black"
        />
      </Mask>
    </Defs>
  );
}

export function useBadgeCut(
  badge: BadgeValue,
  size: number
): { shape: BadgeShape | null; cut: BadgeCut | undefined } {
  const t = useTheme();
  const id = `cut${useId().replace(/[^A-Za-z0-9]/g, '')}`;
  const shape = badgeShape(badge, size, t.typography.micro.fontSize);
  return { shape, cut: shape ? { id, hole: shape.hole } : undefined };
}

const useStyles = makeStyles((t) => ({
  badge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
  },
  text: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.micro.fontSize,
    lineHeight: t.typography.micro.lineHeight,
    letterSpacing: t.typography.micro.letterSpacing,
    fontWeight: t.weight.strong,
    fontVariant: ['tabular-nums'],
    color: t.colors.primaryForeground,
    textAlign: 'center',
  },
}));

export function CutBadge({
  shape,
  testID,
  dotTestID,
}: {
  shape: BadgeShape | null;
  testID?: string;
  dotTestID?: string;
}) {
  const s = useStyles();
  if (!shape) return null;
  const box = {
    left: shape.left,
    top: shape.top,
    width: shape.width,
    height: shape.height,
  };
  if (shape.kind === 'dot') {
    return (
      <View testID={dotTestID} pointerEvents="none" style={[s.badge, box]} />
    );
  }
  return (
    <View testID={testID} pointerEvents="none" style={[s.badge, box]}>
      <Text allowFontScaling={false} numberOfLines={1} style={s.text}>
        {shape.text}
      </Text>
    </View>
  );
}
