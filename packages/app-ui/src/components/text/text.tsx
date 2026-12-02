import {
  isValidElement,
  useMemo,
  type ComponentRef,
  type ReactNode,
  type Ref,
} from 'react';
import {
  StyleSheet,
  Text as RNText,
  type StyleProp,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';
import type { TypographyKey, WeightName } from '../../types';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { TextMetricsContext } from './metrics';
import { Won, isFigureText } from './figures';

export type TextTone =
  | 'default'
  | 'title'
  | 'foreground'
  | 'secondary'
  | 'muted'
  | 'primary'
  | 'onPrimary'
  | 'selected'
  | 'point'
  | 'warning'
  | 'danger'
  | 'success'
  | 'disabled'
  | 'inverse'
  | 'inverseLink'
  | 'onDanger'
  | 'onWarning'
  | 'onSuccess'
  | 'info';

export type TextWeight = WeightName;

export type TextLayoutStyle = Omit<
  TextStyle,
  'color' | 'fontWeight' | 'fontSize'
> & {
  color?: never;
  fontWeight?: never;
  fontSize?: never;
};

export type TextProps = Omit<RNTextProps, 'style'> & {
  ref?: Ref<ComponentRef<typeof RNText>>;
  variant?: TypographyKey;
  tone?: TextTone;
  weight?: TextWeight;
  style?: StyleProp<TextLayoutStyle>;
};

const useStyles = makeStyles((t) => ({
  ...t.typography,
  font: { fontFamily: t.fontFamily },
  regular: { fontWeight: t.weight.regular },
  medium: { fontWeight: t.weight.medium },
  strong: { fontWeight: t.weight.strong },
  figure: { fontWeight: t.figure.weight },
}));

const useTones = makeStyles((t) => ({
  default: { color: t.colors.foreground },
  title: { color: t.colors.title },
  foreground: { color: t.colors.foreground },
  secondary: { color: t.colors.secondaryForeground },
  muted: { color: t.colors.mutedForeground },
  primary: { color: t.colors.primary },
  onPrimary: { color: t.colors.primaryForeground },
  selected: { color: t.colors.selectForeground },
  point: { color: t.colors.point },
  warning: { color: t.colors.warningText },
  danger: { color: t.colors.danger },
  success: { color: t.colors.success },
  disabled: { color: t.colors.disabledForeground },
  inverse: { color: t.colors.background },
  inverseLink: { color: t.colors.inverseLink },
  onDanger: { color: t.colors.dangerForeground },
  onWarning: { color: t.colors.warningForeground },
  onSuccess: { color: t.colors.successForeground },
  info: { color: t.colors.info },
}));

const HEAVY = new Set(['600', '700', '800', '900', 'bold', 600, 700, 800, 900]);

function figureOf(children: ReactNode): string | null {
  if (typeof children === 'string') return children;
  if (typeof children === 'number') return String(children);
  if (isValidElement<{ children?: unknown }>(children) && children.type === Won)
    return typeof children.props.children === 'string'
      ? children.props.children
      : null;
  return null;
}

export function Text({
  variant = 'body',
  tone = 'default',
  weight,
  style,
  children,
  ...rest
}: TextProps) {
  const t = useTheme();
  const s = useStyles();
  const ink = useTones();
  const styles = [
    s.font,
    s[variant],
    ink[tone],
    tone === 'default' &&
      (variant === 'screenTitle' ||
        variant === 'title' ||
        variant === 'display' ||
        variant === 'hero') &&
      ink.title,
    weight && s[weight],
    style,
  ];
  const flat: TextStyle = StyleSheet.flatten(styles as TextStyle[]) ?? {};
  const shown = figureOf(children);
  const capped =
    shown !== null && isFigureText(shown) && HEAVY.has(flat.fontWeight ?? '');
  const size = flat.fontSize ?? t.typography[variant].fontSize;
  const tracking = flat.letterSpacing ?? 0;
  const metrics = useMemo(() => ({ size, tracking }), [size, tracking]);
  return (
    <RNText
      maxFontSizeMultiplier={t.maxFontScale}
      lineBreakStrategyIOS="hangul-word"
      {...rest}
      style={capped ? [...styles, s.figure] : styles}
    >
      {typeof children === 'string' || typeof children === 'number' ? (
        children
      ) : (
        <TextMetricsContext.Provider value={metrics}>
          {children}
        </TextMetricsContext.Provider>
      )}
    </RNText>
  );
}
