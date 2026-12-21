export const semantic = {
  light: {
    background: '#f4f4f5',
    surface: '#ffffff',
    foreground: '#34383e',
    title: '#30343a',
    selectSurface: '#fdf6f2',
    selectForeground: '#9a3412',
    muted: '#f0f0f0',
    secondaryForeground: '#4e5968',
    mutedForeground: '#6b7684',
    border: '#e3e3e3',
    input: '#c7c7c7',
    ring: '#a3a3a3',
    primary: '#c54211',
    primaryForeground: '#ffffff',
    primaryTint: '#fdf0ea',
    primaryContainer: '#f6d3c3',
    primaryEdge: '#ed6431',
    point: '#1a1a1a',
    recess: '#eceef1',
    tile: '#f2f4f6',
    dangerFill: '#ef4444',
    raised: '#ffffff',
    line: '#e3e7ec',
    faint: '#8c94a0',
    disabledSurface: '#e4e7eb',
    disabledForeground: '#a1a8b3',
    arc: '#64748b',
    arcMuted: '#a9b1bc',
    focusRing: 'rgba(197, 66, 17, 0.14)',
    scrim: 'rgba(0, 0, 0, 0.4)',
    warmBackground: '#faf6f1',
    desk: '#f2f0ec',
    deskDot: '#d5cfc7',
    deskSheet: '#faf9f6',
    skeleton: 'rgba(52, 56, 62, 0.12)',
    glass: 'rgba(255, 255, 255, 0.86)',
    glassTint: 'rgba(255, 255, 255, 0.62)',
    glassSelect: 'rgba(52, 56, 62, 0.11)',
    kitBand: '#efebe5',
    kitPin: 'rgba(255, 255, 255, 0.55)',
    kitGrain: 'rgba(115, 97, 77, 0.16)',
    veil: 'rgba(0, 0, 0, 0.65)',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    danger: '#b91c1c',
    dangerForeground: '#ffffff',
    success: '#15803d',
    successForeground: '#ffffff',
    warning: '#f59e0b',
    warningForeground: '#0a0a0a',
    warningText: '#b45309',
    warningTint: '#fffbeb',
    successTint: '#f0fdf4',
    info: '#2563eb',
    infoForeground: '#ffffff',
    inverseLink: '#f6b298',
  },
  dark: {
    background: '#0a0a0a',
    surface: '#171717',
    foreground: '#fafafa',
    title: '#fafafa',
    selectSurface: '#5f2814',
    selectForeground: '#f6b298',
    muted: '#262626',
    secondaryForeground: '#d4d4d4',
    mutedForeground: '#a3a3a3',
    border: '#262626',
    input: '#404040',
    ring: '#737373',
    primary: '#f6b298',
    primaryForeground: '#5f2814',
    primaryTint: '#5f2814',
    primaryContainer: '#9a4120',
    primaryEdge: '#f39a79',
    point: '#f6b298',
    recess: '#1c1c1f',
    tile: '#1c1c1f',
    dangerFill: '#f87171',
    raised: '#2a2a2e',
    line: '#34343a',
    faint: '#7c828c',
    disabledSurface: '#26262a',
    disabledForeground: '#6b7079',
    arc: '#b4bcc8',
    arcMuted: '#5f6670',
    focusRing: 'rgba(246, 178, 152, 0.22)',
    scrim: 'rgba(0, 0, 0, 0.4)',
    warmBackground: '#171717',
    desk: '#171717',
    deskDot: '#262626',
    deskSheet: '#171717',
    skeleton: 'rgba(250, 250, 250, 0.12)',
    glass: 'rgba(23, 23, 23, 0.86)',
    glassTint: 'rgba(23, 23, 23, 0.62)',
    glassSelect: 'rgba(250, 250, 250, 0.1)',
    kitBand: '#171717',
    kitPin: 'rgba(255, 255, 255, 0.04)',
    kitGrain: 'rgba(0, 0, 0, 0.2)',
    veil: 'rgba(0, 0, 0, 0.65)',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    danger: '#f87171',
    dangerForeground: '#0a0a0a',
    success: '#4ade80',
    successForeground: '#0a0a0a',
    warning: '#fbbf24',
    warningForeground: '#0a0a0a',
    warningText: '#fbbf24',
    warningTint: '#451a03',
    successTint: '#052e16',
    info: '#60a5fa',
    infoForeground: '#0a0a0a',
    inverseLink: '#1d4ed8',
  },
} as const;

export const tile = [
  '#d8d2c8',
  '#c8d2d6',
  '#d6cdd3',
  '#ccd5c8',
  '#ddd5bf',
] as const;

export const space = {
  '0': 0,
  '1': 4,
  '2': 8,
  '3': 12,
  '4': 16,
  '5': 20,
  '6': 24,
  '8': 32,
  '10': 40,
  '12': 48,
  '16': 64,
} as const;

export const radius = {
  'sm': 6,
  'md': 8,
  'lg': 12,
  'xl': 20,
  '2xl': 24,
  'full': 9999,
} as const;

export const typography = {
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    letterSpacing: 0.12,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    letterSpacing: -0.06,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    letterSpacing: -0.19,
  },
  bodyLg: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '400',
    letterSpacing: -0.2,
  },
  eyebrow: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    letterSpacing: 0,
  },
  question: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '500',
    letterSpacing: -0.22,
  },
  title: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '400',
    letterSpacing: -0.44,
  },
  screenTitle: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '400',
    letterSpacing: -0.53,
  },
  display: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '400',
    letterSpacing: -0.84,
  },
  hero: {
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '500',
    letterSpacing: -1.02,
  },
  amount: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '400',
    letterSpacing: -0.48,
  },
  callout: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: -0.19,
  },
  micro: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '400',
    letterSpacing: 0.11,
  },
  subhead: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: -0.06,
  },
  caps: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '400',
    letterSpacing: 2.88,
  },
  poster: {
    fontSize: 48,
    lineHeight: 50,
    fontWeight: '400',
    letterSpacing: 0.24,
  },
  posterMd: {
    fontSize: 40,
    lineHeight: 50,
    fontWeight: '400',
    letterSpacing: 0.2,
  },
  posterSm: {
    fontSize: 34,
    lineHeight: 50,
    fontWeight: '400',
    letterSpacing: 0.17,
  },
  posterXs: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '400',
    letterSpacing: 0.15,
  },
} as const;

export const shadow = {
  sm: '0px 1px 2px rgba(0, 0, 0, 0.08)',
  md: '0px 4px 12px rgba(0, 0, 0, 0.12)',
  panel:
    '0px 1px 2px rgba(17, 24, 39, 0.04), 0px 8px 24px rgba(17, 24, 39, 0.04)',
  lift: '0px 1px 2px rgba(17, 24, 39, 0.06), 0px 8px 20px rgba(17, 24, 39, 0.1)',
  liftSm:
    '0px 1px 2px rgba(17, 24, 39, 0.08), 0px 4px 10px rgba(17, 24, 39, 0.1)',
  float:
    '0px 2px 5px -2px rgba(60, 48, 38, 0.12), 0px 10px 22px -10px rgba(60, 48, 38, 0.32)',
  tint: '0px 18px 36px -16px rgba(60, 48, 38, 0.55)',
  kit: '0px 1px 1px rgba(22, 13, 7, 0.08), 0px 4px 10px rgba(22, 13, 7, 0.08), inset 0px 1px 0px rgba(255, 255, 255, 0.85), inset 0px -1px 0px rgba(22, 13, 7, 0.05)',
  rise: '0px -6px 14px -9px rgba(30, 20, 12, 0.32), 0px 1px 2px rgba(30, 20, 12, 0.14)',
} as const;

export const motion = {
  duration: {
    short: 100,
    press: 150,
    base: 200,
    move: 250,
    long: 300,
    spring: 350,
    xlong: 400,
  },
  easing: {
    standard: [0.2, 0, 0, 1],
    decelerate: [0.05, 0.7, 0.1, 1],
    accelerate: [0.3, 0, 0.8, 0.15],
    spring: [0.42, 1.67, 0.21, 0.9],
  },
  loading: {
    delay: 300,
    hold: 300,
    window: 300,
    keep: 500,
    sheen: 1500,
  },
} as const;

export const opacity = {
  pressed: 0.8,
  disabled: 0.38,
} as const;

export const press = {
  layer: 0.1,
  shrink: 2,
  scale: 0.95,
  disabled: 0.96,
} as const;

export const weight = {
  regular: '400',
  medium: '500',
  strong: '600',
} as const;

export const iconSize = {
  sm: 16,
  md: 20,
  lg: 24,
} as const;

export const iconStroke = {
  lg: 1.5,
  md: 1.25,
  sm: 1.25,
} as const;

export const iconTone = {
  strong: 'title',
  default: 'mutedForeground',
  muted: 'faint',
  accent: 'primary',
  onAccent: 'primaryForeground',
  danger: 'danger',
  disabled: 'disabledForeground',
} as const;

export const lineWidth = {
  hairline: 1,
  focus: 1.5,
  selected: 2,
} as const;

export const touch = {
  ios: 44,
  android: 48,
} as const;

export const layout = {
  screenX: 20,
  screenTop: 20,
  titleGap: 24,
  sectionGap: 32,
  groupGap: 12,
  itemGap: 8,
  footerTop: 12,
  footerBottom: 16,
} as const;

export const controlSize = {
  sm: 44,
  md: 40,
  lg: 52,
} as const;

export const buttonSize = {
  sm: 32,
  md: 40,
  lg: 52,
} as const;

export const frame = {
  header: 56,
  listRow: 48,
  listRow2: 66,
  listRow3: 88,
} as const;

export const blankBar = {
  short: '3em',
  mid: '6em',
  long: '10em',
  tail: '61%',
} as const;
