import { View } from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import {
  PressableBase,
  type PressableBaseProps,
} from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { CreditCost } from '../credit/credit';
import { Text } from '../text/text';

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

const useStyles = makeStyles((t) => ({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    justifyContent: 'center',
    gap: t.space[1],
    height: t.buttonSize.sm,
    paddingHorizontal: t.space[4],
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: 'transparent',
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUpSm,
  },
  on: { borderColor: t.colors.primary },
}));

export function Chip({
  selected = false,
  check: _check,
  size: _size,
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
  const tone = selected ? 'primary' : 'title';
  const color = selected ? t.colors.primary : t.icon.default;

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
      touchHeight={t.buttonSize.sm}
      style={[s.base, selected && s.on, style]}
    >
      {leftIcon ? (
        <View>{renderIcon(leftIcon, { color, size: t.iconSize.sm })}</View>
      ) : null}
      <Text numberOfLines={1} variant="label" tone={tone}>
        {children}
      </Text>
      {count === undefined ? null : (
        <Text numberOfLines={1} variant="label" tone={tone}>
          {count}
        </Text>
      )}
      {cost == null ? null : <CreditCost value={cost} />}
    </PressableBase>
  );
}
