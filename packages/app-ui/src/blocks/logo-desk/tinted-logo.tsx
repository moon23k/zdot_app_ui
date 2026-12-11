import { useId } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, {
  Defs,
  FeColorMatrix,
  Filter,
  Image as SvgImage,
} from 'react-native-svg';

export type Recolor = { ink: string; ground: string };

export type TintedLogoProps = Recolor & {
  uri: string;
  mark?: string | null;
  style?: StyleProp<ViewStyle>;
};

const LUMA = [0.2126, 0.7152, 0.0722] as const;
const INK_LUMA = 0.55;
const GROUND_LUMA = 0.8;
const LIGHT_MARK = 0.85;
const EDGE = 0.3;

function channels(hex: string): [number, number, number] {
  const v = hex.replace('#', '');
  const full =
    v.length === 3
      ? v
          .split('')
          .map((c) => c + c)
          .join('')
      : v.slice(0, 6);
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const round = (v: number) => Math.round(v * 10000) / 10000;

function luma(hex: string): number {
  return channels(hex).reduce((sum, c, i) => sum + c * LUMA[i]!, 0);
}

function edges(mark?: string | null): [number, number] {
  if (!mark) return [INK_LUMA, GROUND_LUMA];
  const from = luma(mark);
  const to = from > LIGHT_MARK ? 0 : 1;
  return [from + (to - from) * EDGE, to - (to - from) * EDGE];
}

export function lumaMatrix(mark?: string | null): number[] {
  const [lo, hi] = edges(mark);
  const scale = 1 / (hi - lo);
  const row = [...LUMA.map((w) => w * scale), 0, -lo * scale];
  return [...row, ...row, ...row, 0, 0, 0, 1, 0].map(round);
}

export function recolorMatrix(ink: string, ground: string): number[] {
  const from = channels(ink);
  const to = channels(ground);
  const rows = [0, 1, 2].map((c) => [to[c]! - from[c]!, 0, 0, 0, from[c]!]);
  return [...rows.flat(), 0, 0, 0, 1, 0].map(round);
}

export function TintedLogo({ uri, mark, ink, ground, style }: TintedLogoProps) {
  const id = `tint${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={[{ backgroundColor: ground }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <Filter id={id}>
            <FeColorMatrix type="matrix" values={lumaMatrix(mark)} />
            <FeColorMatrix type="matrix" values={recolorMatrix(ink, ground)} />
          </Filter>
        </Defs>
        <SvgImage
          href={uri}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          filter={`url(#${id})`}
        />
      </Svg>
    </View>
  );
}
