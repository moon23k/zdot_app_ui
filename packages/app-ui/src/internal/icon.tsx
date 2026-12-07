import type { ReactNode } from 'react';
import type { BadgeCut } from './cut-badge';

export type IconRenderProps = { color: string; size: number; cut?: BadgeCut };

export type IconSlot = ReactNode | ((props: IconRenderProps) => ReactNode);

export function renderIcon(slot: IconSlot, props: IconRenderProps): ReactNode {
  return typeof slot === 'function' ? slot(props) : slot;
}
