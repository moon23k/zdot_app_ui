import { View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { CheckGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useSwitch } from '../../internal/motion';
import {
  PressableBase,
  type PressableBaseProps,
} from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { CreditCost } from '../credit/credit';

export type ChipSize = 'sm' | 'md' | 'lg';

export type ChipProps = Omit<PressableBaseProps, 'children' | 'touchHeight'> & {
  selected?: boolean;
  check?: boolean;
  size?: ChipSize;
  leftIcon?: IconSlot;
  count?: number;
  cost?: number | null;
  children: string;
};

const HEIGHT: Record<ChipSize, number> = { sm: 32, md: 36, lg: 40 };

const useStyles = makeStyles((t) => ({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    justifyContent: 'center',
    gap: t.space[1],
    paddingHorizontal: t.space[1],
  },
  mark: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    marginRight: -t.space[1],
  },
  label: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.label.fontSize,
    letterSpacing: t.typography.label.letterSpacing,
    lineHeight: t.typography.label.lineHeight,
    fontWeight: t.weight.medium,
  },
}));

export function Chip({
  selected = false,
  check: _check,
  size = 'sm',
  leftIcon,
  count,
  cost,
  children,
  style,
  accessibilityState,
  accessibilityLabel,
  ...rest
}: ChipProps) {
  const t = useTheme();
  const s = useStyles();
  const color = selected ? t.icon.strong : t.icon.default;
  const ink = t.colors.mutedForeground;
  const point = t.colors.title;
  const reach = t.iconSize.sm + t.space[1];

  const pick = useSwitch(selected, 'base');
  const mark = useSwitch(selected, 'base');
  const tone = useAnimatedStyle(() => ({
    color: interpolateColor(pick.value, [0, 1], [ink, point]),
  }));
  const open = useAnimatedStyle(() => ({
    width: reach * mark.value,
    opacity: mark.value,
  }));

  return (
    <PressableBase
      {...rest}
      accessibilityLabel={
        accessibilityLabel ??
        (count !== undefined
          ? `${children}, ${count}건`
          : cost != null
            ? `${children}, 크레딧 ${cost}`
            : undefined)
      }
      accessibilityState={accessibilityState ?? { selected }}
      touchHeight={HEIGHT[size]}
      style={[s.base, { height: HEIGHT[size] }, style]}
    >
      <Animated.View style={[s.mark, open]}>
        <CheckGlyph color={t.icon.accent} size={t.iconSize.sm} />
      </Animated.View>
      {leftIcon ? (
        <View>{renderIcon(leftIcon, { color, size: t.iconSize.sm })}</View>
      ) : null}
      <Animated.Text
        numberOfLines={1}
        maxFontSizeMultiplier={t.maxFontScale}
        style={[s.label, tone]}
      >
        {children}
      </Animated.Text>
      {count === undefined ? null : (
        <Animated.Text
          numberOfLines={1}
          maxFontSizeMultiplier={t.maxFontScale}
          style={[s.label, tone]}
        >
          {count}
        </Animated.Text>
      )}
      {cost == null ? null : <CreditCost value={cost} />}
    </PressableBase>
  );
}
