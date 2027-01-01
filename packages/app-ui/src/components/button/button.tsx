import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { timing, useSwitch } from '../../internal/motion';
import {
  PressableBase,
  type PressableBaseProps,
} from '../../internal/pressable-base';
import type { SplitGhostProps } from '../../internal/split-actions';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { CreditChip } from '../credit/credit';
import { Text, type TextTone } from '../text/text';

import type {
  ButtonSize,
  ButtonVariant as ContractVariant,
} from '../../theme/contract';
import { haptic } from '../../internal/haptics';

export type ButtonVariant = Exclude<ContractVariant, 'outline'>;
export type { ButtonSize };

export type ButtonProps = Omit<
  PressableBaseProps,
  'children' | 'touchHeight' | 'onDisabledPress'
> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  done?: boolean;
  onBlocked?: () => void;
  point?: boolean;
  steady?: boolean;
  cost?: number | null;
  was?: number | null;
  children: ReactNode;
};

const NUDGE = [4, -4, 2, 0] as const;

const useStyles = makeStyles((t) => ({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  content: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[2],
  },
  label: { flexShrink: 1 },
  measure: { position: 'absolute', top: 0, left: 0, opacity: 0 },
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sm: {
    height: t.buttonSize.sm,
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.full,
  },
  md: {
    height: t.buttonSize.md,
    paddingHorizontal: t.space[4],
    borderRadius: t.radius.full,
  },
  lg: {
    height: t.buttonSize.lg,
    paddingHorizontal: t.space[5],
    borderRadius: t.radius.full,
  },
  primary: { backgroundColor: t.colors.primary },
  off: { backgroundColor: t.colors.disabledSurface },
  soft: { backgroundColor: t.colors.muted },
  secondary: { backgroundColor: t.colors.background },
  primaryLift: { boxShadow: t.shadow.softPrimary },
  secondaryLift: { boxShadow: t.shadow.softUp },
  bare: { paddingHorizontal: 0 },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: t.colors.danger },
  success: { backgroundColor: t.colors.success },
}));

const LABEL = { sm: 'label', md: 'body', lg: 'bodyLg' } as const;

export function ButtonGhost({
  action,
  second = false,
  onWidth,
}: SplitGhostProps<{
  label: string;
  cost?: number | null;
  was?: number | null;
}>) {
  const s = useStyles();
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(event) => onWidth(event.nativeEvent.layout.width)}
      style={[s.base, s.lg, s.measure]}
    >
      <View style={s.content}>
        <Text
          numberOfLines={1}
          variant={LABEL.lg}
          weight={second ? 'medium' : 'strong'}
        >
          {action.label}
        </Text>
        {action.cost != null ? (
          <CreditChip value={action.cost} was={action.was} />
        ) : null}
      </View>
    </View>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  done = false,
  onBlocked,
  disabled,
  point = false,
  steady = false,
  cost,
  was,
  children,
  style,
  accessibilityState,
  ...rest
}: ButtonProps) {
  const t = useTheme();
  const s = useStyles();
  const busy = loading || done;
  const off = !!disabled && !busy;
  const flat = (variant === 'primary' || variant === 'danger') && !point;
  const still = off && (flat || steady);
  const tone: TextTone = still
    ? 'disabled'
    : point
      ? 'primary'
      : (
          {
            primary: 'onPrimary',
            secondary: 'title',
            ghost: 'title',
            danger: 'onDanger',
          } as const
        )[variant];
  const ink = still
    ? t.colors.disabledForeground
    : point
      ? t.colors.primary
      : {
          primary: t.colors.primaryForeground,
          secondary: t.colors.title,
          ghost: t.colors.title,
          danger: t.colors.dangerForeground,
        }[variant];
  const mark = size === 'sm' ? t.iconSize.sm : t.iconSize.md;
  const radius = s[size].borderRadius;

  const [spin, setSpin] = useState(false);
  useEffect(() => {
    if (!loading) {
      setSpin(false);
      return;
    }
    const id = setTimeout(() => setSpin(true), t.motion.duration.base);
    return () => clearTimeout(id);
  }, [loading, t.motion.duration.base]);

  useEffect(() => {
    if (done) haptic('done');
  }, [done]);

  const live = useSwitch(!off, 'long', 'decelerate');
  const nudge = useSharedValue(0);
  const hide = useSwitch(spin || done, 'base');
  const finish = useSwitch(done, 'press');

  const shake = () => {
    onBlocked?.();
    nudge.value = withSequence(
      ...NUDGE.map((x) => withTiming(x, timing(t, 'short')))
    );
  };

  const content = useAnimatedStyle(() => ({
    opacity: 1 - hide.value,
    transform: [{ translateY: -t.space[1] * hide.value }],
  }));
  const fill = useAnimatedStyle(() => ({ opacity: finish.value }));

  return (
    <PressableBase
      feedback="surface"
      {...rest}
      disabled={off || busy}
      onDisabledPress={off ? shake : undefined}
      live={steady ? undefined : live}
      dim={!flat && !steady}
      nudge={nudge}
      touchHeight={t.buttonSize[size]}
      accessibilityState={{ ...accessibilityState, busy: loading }}
      disabledStyle={{}}
      style={[
        s.base,
        s[size],
        s[variant],
        !still && variant === 'primary' && s.primaryLift,
        !still && variant === 'secondary' && s.secondaryLift,
        still && (steady ? s.soft : s.off),
        point && s.bare,
        style,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[s.center, s.success, { borderRadius: radius }, fill]}
      />
      <Animated.View style={[s.content, content]}>
        {typeof children === 'string' ? (
          <Text
            numberOfLines={1}
            variant={LABEL[size]}
            tone={tone}
            weight={flat ? 'strong' : 'medium'}
            style={s.label}
          >
            {children}
          </Text>
        ) : (
          children
        )}
        {cost != null ? (
          <CreditChip
            value={cost}
            was={was}
            tone={
              off
                ? 'off'
                : (variant === 'primary' || variant === 'danger') && !point
                  ? 'onPrimary'
                  : 'surface'
            }
          />
        ) : null}
      </Animated.View>
      {spin && !done ? (
        <View pointerEvents="none" style={s.center}>
          <ActivityIndicator size="small" color={ink} />
        </View>
      ) : null}
      {done ? (
        <View pointerEvents="none" style={s.center}>
          <DrawnCheck
            on
            size={mark}
            color={t.colors.successForeground}
            draw="long"
          />
        </View>
      ) : null}
    </PressableBase>
  );
}
