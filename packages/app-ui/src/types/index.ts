import type { TextStyle } from 'react-native';
import type {
  iconStroke,
  iconTone,
  lineWidth,
  radius,
  semantic,
  space,
  typography,
  weight,
} from '../theme/base';

export type ColorScheme = 'light' | 'dark';

export type ThemeColors = { [K in keyof typeof semantic.light]: string };

export type TypographyKey = keyof typeof typography;

export type WeightName = keyof typeof weight;

export type IconTone = keyof typeof iconTone;

export type IconSize = keyof typeof iconStroke;

export type ThemeIcons = Record<IconTone, string>;

export type TypographyVariant = Exclude<TypographyKey, 'eyebrow' | 'question'>;

export type TypographyToken = {
  fontSize: number;
  lineHeight: number;
  fontWeight: TextStyle['fontWeight'];
  letterSpacing?: number;
  fontFamily?: string;
};

export type FigureTokens = {
  weight: TextStyle['fontWeight'];
  unitScale: number;
  unitGap: number;
  unitWeight: TextStyle['fontWeight'];
  unitTracking: number;
  emphasisWeight: TextStyle['fontWeight'];
  emphasisTracking: number;
  emphasisMinSize: number;
};

export type ThemeTokens = {
  space: { [K in keyof typeof space]: number };
  radius: { [K in keyof typeof radius]: number };
  typography: Record<TypographyKey, TypographyToken>;
  fontFamily: string | undefined;
  figure: FigureTokens;
  maxFontScale: number;
  shadow: {
    sm: string;
    md: string;
    lift: string;
    liftSm: string;
    float: string;
    tint: string;
    rise: string;
    kit: string;
    softUp: string;
    softUpSm: string;
    softIn: string;
    softPrimary: string;
  };
  motion: {
    duration: Record<
      'short' | 'press' | 'base' | 'move' | 'long' | 'spring' | 'xlong',
      number
    >;
    easing: Record<
      'standard' | 'decelerate' | 'accelerate' | 'spring',
      readonly [number, number, number, number]
    >;
    loading: Record<'delay' | 'hold' | 'window' | 'keep' | 'sheen', number>;
  };
  opacity: { pressed: number; disabled: number };
  press: { layer: number; shrink: number; scale: number; disabled: number };
  weight: { [K in WeightName]: (typeof weight)[K] };
  iconSize: { [K in IconSize]: number };
  iconFixed: { rowEnd: number; tab: number };
  iconStroke: { [K in IconSize]: number };
  lineWidth: { [K in keyof typeof lineWidth]: number };
  minTouchSize: number;
  layout: {
    screenX: number;
    rowY: number;
    rowPhotoY: number;
    screenTop: number;
    titleGap: number;
    sectionGap: number;
    groupGap: number;
    itemGap: number;
    footerTop: number;
    footerBottom: number;
    visible: {
      text: number;
      control: number;
      part: number;
      field: number;
      row: number;
      group: number;
    };
  };
  controlSize: { sm: number; md: number; lg: number };
  buttonSize: { sm: number; md: number; lg: number };
  headerHeight: number;
  tabBarHeight: number;
  switchSize: Record<
    'md' | 'sm',
    { width: number; height: number; thumb: number; inset: number }
  >;
  photoSize: { md: number; lg: number };
  badge: { height: number; padX: number };
  listRow: { oneLine: number; twoLine: number; threeLine: number };
};

export type Theme = ThemeTokens & {
  scheme: ColorScheme;
  colors: ThemeColors;
  icon: ThemeIcons;
};

export type Themes = Record<ColorScheme, Theme>;

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type ThemeOverrides = DeepPartial<ThemeTokens> & {
  colors?: Partial<ThemeColors>;
  dark?: { colors?: Partial<ThemeColors> };
};
