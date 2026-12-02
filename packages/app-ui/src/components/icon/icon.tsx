import type { ComponentType } from 'react';
import type { IconRenderProps } from '../../internal/icon';
import { useTheme } from '../../theme/theme-provider';
import type { IconSize, IconTone } from '../../types';

export type IconGlyph = ComponentType<IconRenderProps>;

export type IconProps = {
  glyph: IconGlyph;
  tone?: IconTone;
  size?: IconSize;
};

export function Icon({
  glyph: Glyph,
  tone = 'default',
  size = 'md',
}: IconProps) {
  const t = useTheme();
  return <Glyph color={t.icon[tone]} size={t.iconSize[size]} />;
}
