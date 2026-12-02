import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import type { IconRenderProps } from './icon';
import { strokeOf } from './stroke';

export type IconTag = 'path' | 'circle' | 'rect' | 'line' | 'polyline';

export type IconNode = readonly (readonly [IconTag, Attrs])[];

export const VIEW_BOX = 24;

type Attrs = Readonly<Record<string, string>>;

function draw(tag: IconTag, attrs: Attrs, key: number) {
  switch (tag) {
    case 'circle':
      return <Circle key={key} {...attrs} />;
    case 'rect':
      return <Rect key={key} {...attrs} />;
    case 'line':
      return <Line key={key} {...attrs} />;
    case 'polyline':
      return <Polyline key={key} {...attrs} />;
    default:
      return <Path key={key} d={attrs.d ?? ''} />;
  }
}

export function viewStrokeOf(size: number): number {
  return (strokeOf(size) * VIEW_BOX) / size;
}

export function vectorGlyph(node: IconNode, filled = false) {
  return function Glyph({ color, size }: IconRenderProps) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={viewStrokeOf(size)}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {node.map(([tag, attrs], index) => draw(tag, attrs, index))}
      </Svg>
    );
  };
}
