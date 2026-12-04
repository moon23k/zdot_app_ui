export const TONES = [
  'neutral',
  'info',
  'success',
  'warning',
  'danger',
  'primary',
] as const;
export type Tone = (typeof TONES)[number];

export const BUTTON_VARIANTS = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'danger',
] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export const BUTTON_SIZES = ['sm', 'md', 'lg'] as const;
export type ButtonSize = (typeof BUTTON_SIZES)[number];

export const LOAD_STATUSES = ['ready', 'loading', 'error'] as const;
export type LoadStatus = (typeof LOAD_STATUSES)[number];

export const HEADER_KINDS = ['root', 'sub', 'task'] as const;
export type HeaderKind = (typeof HEADER_KINDS)[number];

export const NAV_KINDS = ['tabs', 'segment', 'chips'] as const;
export type NavKind = (typeof NAV_KINDS)[number];

export const SELECT_MARKERS = ['outline'] as const;
export type SelectMarker = (typeof SELECT_MARKERS)[number];
