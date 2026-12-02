import type {
  ColorScheme,
  IconTone,
  Theme,
  ThemeColors,
  ThemeIcons,
  ThemeOverrides,
  Themes,
} from '../types';
import { pickForeground } from '../utils/color';
import { iconTone } from './base';
import { colors, tokens, withFontFamily } from './tokens';

type Plain = Record<string, unknown>;

function merge<T>(base: T, override: unknown): T {
  if (override === undefined) return base;
  if (
    typeof base !== 'object' ||
    base === null ||
    typeof override !== 'object'
  ) {
    return override as T;
  }
  const result: Plain = { ...(base as Plain) };
  for (const [key, value] of Object.entries(override as Plain)) {
    result[key] = merge(result[key], value);
  }
  return result as T;
}

function resolveColors(
  scheme: ColorScheme,
  override: Partial<ThemeColors>
): ThemeColors {
  const base = colors[scheme];
  const result = { ...base, ...override };
  if (override.primary && !override.primaryForeground) {
    result.primaryForeground = pickForeground(
      override.primary,
      colors.light.foreground,
      '#ffffff'
    );
  }
  return result;
}

function resolveIcons(palette: ThemeColors): ThemeIcons {
  return Object.fromEntries(
    (Object.keys(iconTone) as IconTone[]).map((tone) => [
      tone,
      palette[iconTone[tone]],
    ])
  ) as ThemeIcons;
}

export function createTheme(overrides: ThemeOverrides = {}): Themes {
  const { colors: shared = {}, dark = {}, ...rest } = overrides;
  const merged = merge(tokens, rest);
  const base =
    'fontFamily' in rest
      ? {
          ...merged,
          typography: withFontFamily(merged.typography, merged.fontFamily),
        }
      : merged;
  const build = (
    scheme: ColorScheme,
    override: Partial<ThemeColors>
  ): Theme => {
    const palette = resolveColors(scheme, override);
    return { ...base, scheme, colors: palette, icon: resolveIcons(palette) };
  };
  return {
    light: build('light', shared),
    dark: build('dark', { ...shared, ...dark.colors }),
  };
}

export const defaultThemes = createTheme();
