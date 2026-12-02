import type { ReactNode } from 'react';
import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DotLabel, type DotLabelTone } from '../dot-label/dot-label';
import { Won } from '../text/figures';
import { Text } from '../text/text';

export type FigureHeadProps = {
  label?: string;
  value: string;
  size?: 'lg' | 'xl';
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export type StatusHeadProps = {
  eyebrow?: string;
  eyebrowTone?: DotLabelTone;
  title: string;
  caption?: string;
  style?: StyleProp<ViewStyle>;
};

const HERO_SIZE = 34;
const HERO_LEADING = 42;
const HERO_TRACKING = -0.8;
const STATUS_SIZE = 28;
const STATUS_LEADING = 36;
const STATUS_TRACKING = -0.6;
const EYEBROW_GAP = 10;

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[3],
  },
  xl: {
    fontFamily: t.fontFamily,
    fontSize: HERO_SIZE,
    lineHeight: HERO_LEADING,
    letterSpacing: HERO_TRACKING,
    fontWeight: t.weight.medium,
    color: t.colors.title,
  },
  title: {
    marginTop: EYEBROW_GAP,
    fontFamily: t.fontFamily,
    fontSize: STATUS_SIZE,
    lineHeight: STATUS_LEADING,
    letterSpacing: STATUS_TRACKING,
    fontWeight: t.weight.regular,
    color: t.colors.title,
  },
  bare: { marginTop: 0 },
  caption: { marginTop: t.space[1] },
}));

export function FigureHead({
  label,
  value,
  size = 'xl',
  trailing,
  style,
}: FigureHeadProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={style}>
      {label || trailing ? (
        <View style={s.head}>
          {label ? (
            <Text numberOfLines={1} variant="label" tone="muted">
              {label}
            </Text>
          ) : (
            <View />
          )}
          {trailing}
        </View>
      ) : null}
      {size === 'xl' ? (
        <RNText
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={t.maxFontScale}
          style={s.xl}
        >
          <Won size={HERO_SIZE} tracking={HERO_TRACKING}>
            {value}
          </Won>
        </RNText>
      ) : (
        <Text numberOfLines={1} adjustsFontSizeToFit variant="display">
          <Won>{value}</Won>
        </Text>
      )}
    </View>
  );
}

export function StatusHead({
  eyebrow,
  eyebrowTone = 'primary',
  title,
  caption,
  style,
}: StatusHeadProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={style}>
      {eyebrow ? (
        <DotLabel tone={eyebrowTone} dot={eyebrowTone === 'success'}>
          {eyebrow}
        </DotLabel>
      ) : null}
      <RNText
        accessibilityRole="header"
        maxFontSizeMultiplier={t.maxFontScale}
        lineBreakStrategyIOS="hangul-word"
        style={[s.title, !eyebrow && s.bare]}
      >
        {title}
      </RNText>
      {caption ? (
        <Text variant="label" tone="muted" style={s.caption}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
