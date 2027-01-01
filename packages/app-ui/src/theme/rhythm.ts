import type { ThemeTokens, TypographyKey } from '../types';

const ASCENT = 1950;
const DESCENT = 494;
const UNITS = 2048;

export type Edge = TypographyKey | 'box';

export function textBox(fontSize: number): number {
  return (fontSize * (ASCENT + DESCENT)) / UNITS;
}

export function lead(t: Pick<ThemeTokens, 'typography'>, edge?: Edge): number {
  if (!edge || edge === 'box') return 0;
  const { fontSize, lineHeight } = t.typography[edge];
  return Math.round(lineHeight - textBox(fontSize)) / 2;
}

export function apart(
  t: Pick<ThemeTokens, 'typography'>,
  visible: number,
  above?: Edge,
  below?: Edge
): number {
  return visible - lead(t, above) - lead(t, below);
}

export function belowHeader(
  t: Pick<ThemeTokens, 'typography' | 'layout' | 'headerHeight'>
): number {
  const slack = t.headerHeight - textBox(t.typography.title.fontSize);
  return t.layout.visible.row - Math.round(slack / 2);
}
