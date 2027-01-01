import Animated from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { LeadSlot } from '../../internal/lead-slot';
import { FILL_FROM, usePop } from '../../internal/motion';
import {
  PressableBase,
  type PressableBaseProps,
} from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';
import { haptic } from '../../internal/haptics';

export type CheckboxProps = Omit<
  PressableBaseProps,
  'children' | 'onPress' | 'touchHeight'
> & {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
};

const BOX = 20;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    alignSelf: 'flex-start',
  },
  box: {
    width: BOX,
    height: BOX,
    borderRadius: t.radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: t.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: {
    backgroundColor: t.colors.primary,
    borderColor: t.colors.primary,
  },
  empty: { boxShadow: t.shadow.softUpSm },
  label: { flexShrink: 1 },
}));

export function Checkbox({
  value,
  onValueChange,
  label,
  style,
  accessibilityState,
  ...rest
}: CheckboxProps) {
  const t = useTheme();
  const s = useStyles();
  const pop = usePop(value, FILL_FROM);
  const box = (
    <Animated.View style={[s.box, value ? s.checked : s.empty, pop]}>
      <DrawnCheck on={value} color={t.colors.primaryForeground} size={14} />
    </Animated.View>
  );
  return (
    <PressableBase
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      {...rest}
      accessibilityState={{ ...accessibilityState, checked: value }}
      touchHeight={label ? t.typography.body.lineHeight : BOX}
      feedback="row"
      onPress={() => {
        haptic('select');
        onValueChange(!value);
      }}
      style={[s.row, style]}
    >
      {label ? <LeadSlot>{box}</LeadSlot> : box}
      {label ? <Text style={s.label}>{label}</Text> : null}
    </PressableBase>
  );
}
