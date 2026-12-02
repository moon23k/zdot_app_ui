import type { ReactNode } from 'react';
import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type BalanceMeterProps = {
  label: string;
  value: string;
  ratio: number;
  size?: 'md' | 'lg';
  legend?: string;
  note?: string;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const LG_SIZE = 36;
const LG_LEADING = 44;
const LG_TRACKING = -0.8;
const BAR = { md: 5, lg: 8 } as const;
const DOT = 6;

const useStyles = makeStyles((t) => ({
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  text: { flex: 1, minWidth: 0 },
  lg: {
    fontFamily: t.fontFamily,
    fontSize: LG_SIZE,
    lineHeight: LG_LEADING,
    letterSpacing: LG_TRACKING,
    fontWeight: t.weight.strong,
    color: t.colors.title,
  },
  track: {
    overflow: 'hidden',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
  },
  trackLg: { marginTop: t.space[3] },
  trackMd: { marginTop: t.space[2] + 2 },
  fill: { borderRadius: t.radius.full, backgroundColor: t.colors.primaryEdge },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    marginTop: t.space[2],
  },
  legend: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + 1,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
}));

export function BalanceMeter({
  label,
  value,
  ratio,
  size = 'lg',
  legend,
  note,
  action,
  style,
}: BalanceMeterProps) {
  const t = useTheme();
  const s = useStyles();
  const part = Math.min(1, Math.max(0, ratio));
  const lg = size === 'lg';
  const foot = lg ? 'label' : 'eyebrow';
  return (
    <View style={style}>
      <View style={s.head}>
        <View style={s.text}>
          <Text variant="label" tone="muted">
            {label}
          </Text>
          {lg ? (
            <RNText
              numberOfLines={1}
              adjustsFontSizeToFit
              maxFontSizeMultiplier={t.maxFontScale}
              style={s.lg}
            >
              {value}
            </RNText>
          ) : (
            <Text numberOfLines={1} adjustsFontSizeToFit variant="title">
              {value}
            </Text>
          )}
        </View>
        {action}
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(part * 100) }}
        style={[s.track, lg ? s.trackLg : s.trackMd, { height: BAR[size] }]}
      >
        <View
          style={[s.fill, { height: BAR[size], width: `${part * 100}%` }]}
        />
      </View>
      {legend || note ? (
        <View style={s.foot}>
          <View style={s.legend}>
            {legend && lg ? <View style={s.dot} /> : null}
            {legend ? (
              <Text numberOfLines={1} variant={foot} tone="muted">
                {legend}
              </Text>
            ) : null}
          </View>
          {note ? (
            <Text variant={foot} tone="muted">
              {note}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
