import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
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
  label: { ...t.typography.label, color: t.colors.mutedForeground },
  xl: {
    fontSize: HERO_SIZE,
    lineHeight: HERO_LEADING,
    letterSpacing: HERO_TRACKING,
    fontWeight: '500',
    color: t.colors.title,
  },
  lg: { ...t.typography.display, color: t.colors.title },
  title: {
    marginTop: EYEBROW_GAP,
    fontSize: STATUS_SIZE,
    lineHeight: STATUS_LEADING,
    letterSpacing: STATUS_TRACKING,
    fontWeight: '500',
    color: t.colors.title,
  },
  bare: { marginTop: 0 },
  caption: {
    ...t.typography.label,
    marginTop: t.space[1],
    color: t.colors.mutedForeground,
  },
}));

export function FigureHead({
  label,
  value,
  size = 'xl',
  trailing,
  style,
}: FigureHeadProps) {
  const s = useStyles();
  return (
    <View style={style}>
      {label || trailing ? (
        <View style={s.head}>
          {label ? (
            <Text numberOfLines={1} style={s.label}>
              {label}
            </Text>
          ) : (
            <View />
          )}
          {trailing}
        </View>
      ) : null}
      <Text numberOfLines={1} adjustsFontSizeToFit style={s[size]}>
        <Won>{value}</Won>
      </Text>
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
  const s = useStyles();
  return (
    <View style={style}>
      {eyebrow ? (
        <DotLabel tone={eyebrowTone} dot={eyebrowTone === 'success'}>
          {eyebrow}
        </DotLabel>
      ) : null}
      <Text accessibilityRole="header" style={[s.title, !eyebrow && s.bare]}>
        {title}
      </Text>
      {caption ? <Text style={s.caption}>{caption}</Text> : null}
    </View>
  );
}
