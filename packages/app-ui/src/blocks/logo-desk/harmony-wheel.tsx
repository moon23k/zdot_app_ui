import { View } from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import { useTheme } from '../../theme/theme-provider';

export type WheelDot = { key: string; hue: number; color: string };

export type HarmonyWheelProps = {
  size: number;
  base: WheelDot;
  blocked: number;
  dots?: readonly WheelDot[];
  chosen?: WheelDot;
  colorAt: (hue: number, blocked: boolean) => string;
  accessibilityLabel?: string;
};

const SEGMENT = 5;
const HATCH = 4;
const RING = 0.13;

const wrap = (h: number) => ((h % 360) + 360) % 360;

function gap(a: number, b: number): number {
  const d = Math.abs(wrap(a) - wrap(b));
  return Math.min(d, 360 - d);
}

function point(c: number, r: number, hue: number): [number, number] {
  const a = ((hue - 90) * Math.PI) / 180;
  return [c + r * Math.cos(a), c + r * Math.sin(a)];
}

function arc(c: number, r: number, from: number, to: number): string {
  const [x1, y1] = point(c, r, from);
  const [x2, y2] = point(c, r, to);
  return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
}

export function HarmonyWheel({
  size,
  base,
  blocked,
  dots = [],
  chosen,
  colorAt,
  accessibilityLabel,
}: HarmonyWheelProps) {
  const t = useTheme();
  const c = size / 2;
  const band = size * RING;
  const r = c - band / 2 - t.lineWidth.selected;
  const dot = band * 0.5;
  const segments = Array.from({ length: 360 / SEGMENT }, (_, i) => i * SEGMENT);
  const hatches = Array.from(
    { length: 360 / HATCH },
    (_, i) => i * HATCH
  ).filter((h) => gap(h, base.hue) < blocked);
  const marks = chosen ? [base, chosen] : [base, ...dots];
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size}>
        {segments.map((h) => {
          const off = gap(h + SEGMENT / 2, base.hue) < blocked;
          return (
            <Path
              key={h}
              d={arc(c, r, h, h + SEGMENT + 0.6)}
              stroke={colorAt(h + SEGMENT / 2, off)}
              strokeWidth={band}
              fill="none"
            />
          );
        })}
        {hatches.map((h) => {
          const [x1, y1] = point(c, r - band / 2, h);
          const [x2, y2] = point(c, r + band / 2, h + HATCH);
          return (
            <Line
              key={`hatch-${h}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={t.colors.border}
              strokeWidth={t.lineWidth.hairline}
            />
          );
        })}
        <G>
          {marks.map((m) => {
            const [x, y] = point(c, r, m.hue);
            return (
              <Line
                key={`line-${m.key}`}
                x1={c}
                y1={c}
                x2={x}
                y2={y}
                stroke={t.colors.mutedForeground}
                strokeWidth={t.lineWidth.hairline}
              />
            );
          })}
          <Circle
            cx={c}
            cy={c}
            r={t.lineWidth.selected}
            fill={t.colors.mutedForeground}
          />
          {marks.map((m) => {
            const [x, y] = point(c, r, m.hue);
            const big = m === base || m === chosen;
            return (
              <Circle
                key={`dot-${m.key}`}
                cx={x}
                cy={y}
                r={big ? dot * 1.25 : dot}
                fill={m.color}
                stroke={t.colors.surface}
                strokeWidth={t.lineWidth.selected}
              />
            );
          })}
        </G>
      </Svg>
    </View>
  );
}

export type RuleGlyphProps = {
  angles: readonly number[];
  size: number;
  color: string;
};

export function RuleGlyph({ angles, size, color }: RuleGlyphProps) {
  const t = useTheme();
  const c = size / 2;
  const r = c - t.lineWidth.selected * 2;
  const tip = size * 0.1;
  const points = [0, ...angles];
  return (
    <Svg width={size} height={size}>
      <Circle
        cx={c}
        cy={c}
        r={r}
        stroke={color}
        strokeWidth={t.lineWidth.focus}
        fill="none"
      />
      {points.map((a) => {
        const [x, y] = point(c, r, a);
        return (
          <G key={a}>
            <Line
              x1={c}
              y1={c}
              x2={x}
              y2={y}
              stroke={color}
              strokeWidth={t.lineWidth.focus}
            />
            <Circle
              cx={x}
              cy={y}
              r={tip}
              fill={a === 0 ? color : t.colors.surface}
              stroke={color}
              strokeWidth={t.lineWidth.focus}
            />
          </G>
        );
      })}
    </Svg>
  );
}
