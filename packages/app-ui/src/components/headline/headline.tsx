import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import type { DotLabelTone } from '../dot-label/dot-label';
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

const EYEBROW_GAP = 10;

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[3],
  },
  title: { marginTop: EYEBROW_GAP },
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
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        variant={size === 'xl' ? 'hero' : 'display'}
      >
        <Won>{value}</Won>
      </Text>
    </View>
  );
}

export function StatusHead({
  eyebrow,
  eyebrowTone = 'muted',
  title,
  caption,
  style,
}: StatusHeadProps) {
  const s = useStyles();
  return (
    <View style={style}>
      {eyebrow ? (
        <Text
          numberOfLines={1}
          variant="label"
          tone={eyebrowTone === 'warning' ? 'danger' : 'muted'}
        >
          {eyebrow}
        </Text>
      ) : null}
      <Text
        accessibilityRole="header"
        variant="display"
        style={[s.title, !eyebrow && s.bare]}
      >
        {title}
      </Text>
      {caption ? (
        <Text variant="label" tone="muted" style={s.caption}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
