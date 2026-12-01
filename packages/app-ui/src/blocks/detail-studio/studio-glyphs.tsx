import { Image, StyleSheet, View } from 'react-native';
import { MoreGlyph } from '../../internal/glyphs';
import type { IconRenderProps } from '../../internal/icon';
import {
  ALIGN_CENTER,
  ARROW_DOWN,
  ARROW_DOWN_TO_LINE,
  ARROW_UP,
  ARROW_UP_TO_LINE,
  BOLD,
  FOLD_VERTICAL,
  LAYERS,
  ROTATE_CCW,
  UNFOLD_VERTICAL,
} from '../../internal/studio-icons';

export { RetryGlyph } from '../../internal/retry-glyph';

const OPEN = 'transparent';

const g = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  arc: { position: 'absolute', transform: [{ rotate: '45deg' }] },
  turn: { transform: [{ rotate: '90deg' }] },
  open: { borderBottomWidth: 0 },
});

export function MinusGlyph({ color, size }: IconRenderProps) {
  const stroke = Math.max(1.5, size / 16);
  return (
    <View style={[g.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.6,
          height: stroke,
          borderRadius: stroke,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function WaveGlyph({ color, size }: IconRenderProps) {
  const stroke = Math.max(1.5, size / 14);
  const ring = size * 0.4;
  const top = (size - ring) / 2;
  const arc = {
    width: ring,
    height: ring,
    top,
    borderRadius: ring / 2,
    borderWidth: stroke,
    borderColor: OPEN,
  };
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          g.arc,
          arc,
          {
            left: size / 2 - ring + stroke / 2,
            borderTopColor: color,
            borderLeftColor: color,
          },
        ]}
      />
      <View
        style={[
          g.arc,
          arc,
          {
            left: size / 2 - stroke / 2,
            borderBottomColor: color,
            borderRightColor: color,
          },
        ]}
      />
    </View>
  );
}

export function DotsGlyph({ color, size }: IconRenderProps) {
  return (
    <View style={g.turn}>
      <MoreGlyph color={color} size={size} />
    </View>
  );
}

function lineGlyph(uri: string) {
  return function Glyph({ color, size }: IconRenderProps) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, tintColor: color }}
      />
    );
  };
}

export const UnfoldVerticalGlyph = lineGlyph(UNFOLD_VERTICAL);
export const FoldVerticalGlyph = lineGlyph(FOLD_VERTICAL);
export const ArrowUpGlyph = lineGlyph(ARROW_UP);
export const ArrowDownGlyph = lineGlyph(ARROW_DOWN);
export const ArrowUpToLineGlyph = lineGlyph(ARROW_UP_TO_LINE);
export const ArrowDownToLineGlyph = lineGlyph(ARROW_DOWN_TO_LINE);
export const BoldGlyph = lineGlyph(BOLD);
export const LayersGlyph = lineGlyph(LAYERS);
export const ResetGlyph = lineGlyph(ROTATE_CCW);
export const AlignCenterGlyph = lineGlyph(ALIGN_CENTER);

export function LockGlyph({ color, size }: IconRenderProps) {
  const stroke = Math.max(1.5, size / 12);
  const body = size * 0.72;
  const tall = size * 0.5;
  const loop = size * 0.44;
  return (
    <View style={[g.center, { width: size, height: size }]}>
      <View
        style={[
          {
            width: loop,
            height: size * 0.4,
            marginBottom: -stroke,
            borderWidth: stroke,
            borderColor: color,
            borderTopLeftRadius: loop / 2,
            borderTopRightRadius: loop / 2,
          },
          g.open,
        ]}
      />
      <View
        style={{
          width: body,
          height: tall,
          borderWidth: stroke,
          borderColor: color,
          borderRadius: stroke * 1.5,
        }}
      />
    </View>
  );
}
