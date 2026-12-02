import { useState } from 'react';
import {
  Text as RNText,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { IconRenderProps } from '../../internal/icon';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type CreditMarkTone = 'coin' | 'onPrimary' | 'off';

export type CreditMarkProps = {
  size?: number;
  tone?: CreditMarkTone;
  color?: string;
};

export type CreditCostProps = {
  value: number;
  tone?: 'muted' | 'inverse' | 'disabled';
};

export type CreditChipProps = {
  value: number;
  was?: number | null;
  tone?: 'onPrimary' | 'surface' | 'off';
};

export type CreditBadgeProps = {
  value: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export type CreditPillProps = {
  balance: number;
  accessibilityLabel?: string;
};

export type CreditMeterProps = {
  balance: number;
  cost: number;
  free?: boolean;
  style?: StyleProp<ViewStyle>;
};

const GROUP = /\B(?=(\d{3})+(?!\d))/g;
const MINUS = '−';
const LINE = 1.5;
const DIAMOND = 0.32;
const RING = 0.8;
const WAS = 0.6;
const STRIPE = 0.55;
const HATCH = 0.18;

export function creditText(value: number): string {
  return String(value).replace(GROUP, ',');
}

const useStyles = makeStyles((t) => ({
  center: { alignItems: 'center', justifyContent: 'center' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  cost: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  value: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.label.fontSize,
    letterSpacing: t.typography.label.letterSpacing,
    lineHeight: t.typography.label.lineHeight,
    fontWeight: t.weight.medium,
    fontVariant: ['tabular-nums'],
  },
  small: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.caption.fontSize,
    letterSpacing: 0,
    lineHeight: t.typography.caption.lineHeight,
    fontWeight: t.weight.medium,
    fontVariant: ['tabular-nums'],
    color: t.colors.title,
  },
  struck: {
    fontWeight: t.weight.regular,
    opacity: WAS,
    textDecorationLine: 'line-through',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: t.space[6] + t.space[1],
    paddingLeft: t.space[2],
    paddingRight: t.space[2] + t.space[1] / 2,
    borderRadius: t.radius.full,
  },
  chipSurface: {
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] / 2,
    height: t.space[5],
    paddingLeft: t.space[1],
    paddingRight: t.space[1] + t.space[1] / 2,
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: t.space[8],
    paddingLeft: t.space[2],
    paddingRight: t.space[3],
    marginRight: t.space[1],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.muted,
  },
  meter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2] + t.space[1] / 2,
  },
  track: {
    flex: 1,
    flexDirection: 'row',
    height: t.space[2],
    borderRadius: t.space[1],
    backgroundColor: t.colors.muted,
  },
  keep: {
    height: '100%',
    borderTopLeftRadius: t.space[1],
    borderBottomLeftRadius: t.space[1],
    backgroundColor: t.colors.primaryEdge,
  },
  whole: { borderRadius: t.space[1] },
  use: {
    height: '100%',
    overflow: 'hidden',
    borderTopRightRadius: t.space[1],
    borderBottomRightRadius: t.space[1],
    backgroundColor: withAlpha(t.colors.primaryEdge, HATCH),
  },
  cut: { borderLeftWidth: LINE, borderLeftColor: t.colors.surface },
  stripe: {
    position: 'absolute',
    top: -t.space[2],
    width: t.space[1] - 1,
    height: t.space[6],
    backgroundColor: withAlpha(t.colors.primaryEdge, STRIPE),
    transform: [{ rotate: '45deg' }],
  },
  low: {
    height: '100%',
    borderTopLeftRadius: t.space[1],
    borderBottomLeftRadius: t.space[1],
    backgroundColor: t.colors.danger,
  },
  over: {
    position: 'absolute',
    top: -1,
    bottom: -1,
    right: 0,
    borderWidth: LINE,
    borderStyle: 'dashed',
    borderColor: t.colors.danger,
    borderRadius: t.space[1] + 1,
  },
  tuck: { marginLeft: -t.space[1] },
  after: { fontWeight: t.weight.regular, color: t.colors.faint },
}));

export function CreditMark({ size, tone = 'coin', color }: CreditMarkProps) {
  const t = useTheme();
  const s = useStyles();
  const d = size ?? t.typography.label.fontSize;
  const side = d * DIAMOND;
  const paint = color
    ? { fill: 'transparent', ring: color, mark: color }
    : tone === 'onPrimary'
      ? {
          fill: 'transparent',
          ring: t.colors.primaryForeground,
          mark: t.colors.primaryForeground,
        }
      : tone === 'off'
        ? {
            fill: t.colors.disabledForeground,
            ring: t.colors.disabledForeground,
            mark: t.colors.surface,
          }
        : {
            fill: t.colors.primaryEdge,
            ring: t.colors.primary,
            mark: t.colors.primaryForeground,
          };
  return (
    <View
      style={[
        s.center,
        {
          width: d,
          height: d,
          borderRadius: d / 2,
          borderWidth: LINE,
          borderColor: paint.ring,
          backgroundColor: paint.fill,
        },
      ]}
    >
      <View
        style={{
          width: side,
          height: side,
          backgroundColor: paint.mark,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

export function CreditGlyph({ color, size }: IconRenderProps) {
  const s = useStyles();
  return (
    <View style={[s.center, { width: size, height: size }]}>
      <CreditMark size={size * RING} color={color} />
    </View>
  );
}

export function CreditCost({ value, tone = 'muted' }: CreditCostProps) {
  const t = useTheme();
  const s = useStyles();
  const color =
    tone === 'inverse'
      ? t.colors.primaryForeground
      : tone === 'disabled'
        ? t.colors.disabledForeground
        : t.colors.title;
  const mark =
    tone === 'inverse' ? 'onPrimary' : tone === 'disabled' ? 'off' : 'coin';
  return (
    <View style={s.cost}>
      <CreditMark tone={mark} />
      <RNText
        maxFontSizeMultiplier={t.maxFontScale}
        style={[s.value, { color }]}
      >
        {creditText(value)}
      </RNText>
    </View>
  );
}

export function CreditChip({ value, was, tone = 'surface' }: CreditChipProps) {
  const t = useTheme();
  const s = useStyles();
  const look =
    tone === 'onPrimary'
      ? {
          box: {
            backgroundColor: withAlpha(t.colors.primaryForeground, HATCH),
          },
          ink: t.colors.primaryForeground,
          mark: 'onPrimary' as const,
        }
      : tone === 'off'
        ? {
            box: s.chipSurface,
            ink: t.colors.disabledForeground,
            mark: 'off' as const,
          }
        : { box: s.chipSurface, ink: t.colors.title, mark: 'coin' as const };
  return (
    <View style={[s.chip, look.box]}>
      <CreditMark tone={look.mark} />
      {was != null && was !== value ? (
        <RNText
          maxFontSizeMultiplier={t.maxFontScale}
          style={[s.value, s.struck, { color: look.ink }]}
        >
          {creditText(was)}
        </RNText>
      ) : null}
      <RNText
        maxFontSizeMultiplier={t.maxFontScale}
        style={[s.value, { color: look.ink }]}
      >
        {creditText(value)}
      </RNText>
    </View>
  );
}

export function CreditBadge({ value, disabled, style }: CreditBadgeProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View pointerEvents="none" style={[s.badge, style]}>
      <CreditMark
        size={t.typography.caption.fontSize - 1}
        tone={disabled ? 'off' : 'coin'}
      />
      <RNText
        maxFontSizeMultiplier={t.maxFontScale}
        style={[s.small, disabled && { color: t.colors.disabledForeground }]}
      >
        {creditText(value)}
      </RNText>
    </View>
  );
}

export function CreditPill({ balance, accessibilityLabel }: CreditPillProps) {
  const s = useStyles();
  return (
    <View
      accessible
      accessibilityLabel={
        accessibilityLabel ?? `크레딧 잔액 ${creditText(balance)}`
      }
      style={s.pill}
    >
      <CreditCost value={balance} />
    </View>
  );
}

function Hatch() {
  const t = useTheme();
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const step = t.space[2] * Math.SQRT2;
  const count = Math.ceil(width / step) + 2;
  const measure = (event: LayoutChangeEvent) =>
    setWidth(event.nativeEvent.layout.width);
  return (
    <View pointerEvents="none" onLayout={measure} style={s.fill}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[s.stripe, { left: (i - 1) * step }]} />
      ))}
    </View>
  );
}

export function CreditMeter({ balance, cost, free, style }: CreditMeterProps) {
  const t = useTheme();
  const s = useStyles();
  const spend = free ? 0 : Math.max(0, cost);
  const short = spend > balance;
  const after = balance - spend;
  const label = short
    ? `크레딧 잔액 ${creditText(balance)}, ${creditText(spend - balance)} 부족`
    : `크레딧 잔액 ${creditText(balance)}, 사용 후 ${creditText(after)}`;
  const tint = short ? { color: t.colors.danger } : null;
  let bar;
  if (short) {
    const have = balance > 0 ? (balance / spend) * 100 : 0;
    bar = (
      <>
        <View style={[s.over, have > 0 && s.tuck, { left: `${have}%` }]} />
        {have > 0 ? <View style={[s.low, { width: `${have}%` }]} /> : null}
      </>
    );
  } else if (spend === 0) {
    bar = balance > 0 ? <View style={[s.keep, s.whole, s.fill]} /> : null;
  } else {
    const keep = (after / balance) * 100;
    bar = (
      <>
        {after > 0 ? <View style={[s.keep, { width: `${keep}%` }]} /> : null}
        <View
          style={[
            s.use,
            after > 0 ? s.cut : s.whole,
            { width: `${100 - keep}%` },
          ]}
        >
          <Hatch />
        </View>
      </>
    );
  }
  return (
    <View accessible accessibilityLabel={label} style={[s.meter, style]}>
      <View style={s.cost}>
        <CreditMark />
        <RNText
          maxFontSizeMultiplier={t.maxFontScale}
          style={[s.value, { color: t.colors.title }, tint]}
        >
          {creditText(balance)}
        </RNText>
      </View>
      <View style={s.track}>{bar}</View>
      <RNText
        maxFontSizeMultiplier={t.maxFontScale}
        style={[s.value, s.after, tint]}
      >
        {short ? `${MINUS}${creditText(spend - balance)}` : creditText(after)}
      </RNText>
    </View>
  );
}
