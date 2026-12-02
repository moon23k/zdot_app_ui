import { iconSize, iconStroke } from '../theme/base';
import type { IconSize } from '../types';

export function sizeKeyOf(size: number): IconSize {
  if (size >= iconSize.lg) return 'lg';
  if (size >= iconSize.md) return 'md';
  return 'sm';
}

export function strokeOf(size: number): number {
  return iconStroke[sizeKeyOf(size)];
}
