import { useState } from 'react';
import {
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';
import { Text, type TextTone } from '../text/text';

export type CreditMarkTone = 'coin' | 'onPrimary' | 'off' | 'danger';

export type CreditMarkProps = {
  size?: number;
  tone?: CreditMarkTone;
  color?: string;
};

export type CreditCostProps = {
  value: number;
  tone?: 'muted' | 'inverse' | 'disabled' | 'danger';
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
  onPress?: () => void;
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
  value: { fontVariant: ['tabular-nums'] },
  small: { letterSpacing: 0, fontVariant: ['tabular-nums'] },
  struck: { opacity: WAS, textDecorationLine: 'line-through' },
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
    backgroundColor: t.colors.background,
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
    backgroundColor: t.colors.background,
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
  cut: { borderLeftWidth: LINE, borderLeftColor: t.colors.background },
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
        : tone === 'danger'
          ? {
              fill: 'transparent',
              ring: t.colors.danger,
              mark: t.colors.danger,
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

export function CreditCost({ value, tone = 'muted' }: CreditCostProps) {
  const s = useStyles();
  const ink: TextTone =
    tone === 'inverse'
      ? 'onPrimary'
      : tone === 'disabled'
        ? 'disabled'
        : tone === 'danger'
          ? 'danger'
          : 'title';
  const mark: CreditMarkTone =
    tone === 'inverse'
      ? 'onPrimary'
      : tone === 'disabled'
        ? 'off'
        : tone === 'danger'
          ? 'danger'
          : 'coin';
  return (
    <View style={s.cost}>
      <CreditMark tone={mark} />
      <Text variant="label" tone={ink} weight="medium" style={s.value}>
        {creditText(value)}
      </Text>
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
          ink: 'onPrimary' as const,
          mark: 'onPrimary' as const,
        }
      : tone === 'off'
        ? {
            box: s.chipSurface,
            ink: 'disabled' as const,
            mark: 'off' as const,
          }
        : { box: s.chipSurface, ink: 'title' as const, mark: 'coin' as const };
  return (
    <View style={[s.chip, look.box]}>
      <CreditMark tone={look.mark} />
      {was != null && was !== value ? (
        <Text
          variant="label"
          tone={look.ink}
          weight="regular"
          style={[s.value, s.struck]}
        >
          {creditText(was)}
        </Text>
      ) : null}
      <Text variant="label" tone={look.ink} weight="medium" style={s.value}>
        {creditText(value)}
      </Text>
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
      <Text
        variant="caption"
        tone={disabled ? 'disabled' : 'title'}
        weight="medium"
        style={s.small}
      >
        {creditText(value)}
      </Text>
    </View>
  );
}

export function CreditPill({
  balance,
  accessibilityLabel,
  onPress,
}: CreditPillProps) {
  const s = useStyles();
  const label = accessibilityLabel ?? `크레딧 잔액 ${creditText(balance)}`;
  if (onPress) {
    return (
      <PressableBase
        onPress={onPress}
        feedback="small"
        accessibilityRole="button"
        accessibilityLabel={label}
        style={s.pill}
      >
        <CreditCost value={balance} />
      </PressableBase>
    );
  }
  return (
    <View accessible accessibilityLabel={label} style={s.pill}>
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
  const s = useStyles();
  const spend = free ? 0 : Math.max(0, cost);
  const short = spend > balance;
  const after = balance - spend;
  const label = short
    ? `크레딧 잔액 ${creditText(balance)}, ${creditText(spend - balance)} 부족`
    : `크레딧 잔액 ${creditText(balance)}, 사용 후 ${creditText(after)}`;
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
        <Text
          variant="label"
          tone={short ? 'danger' : 'title'}
          weight="medium"
          style={s.value}
        >
          {creditText(balance)}
        </Text>
      </View>
      <View style={s.track}>{bar}</View>
      <Text
        variant="label"
        tone={short ? 'danger' : 'muted'}
        weight="regular"
        style={s.value}
      >
        {short ? `${MINUS}${creditText(spend - balance)}` : creditText(after)}
      </Text>
    </View>
  );
}
