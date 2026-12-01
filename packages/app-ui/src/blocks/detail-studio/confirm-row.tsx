import { View } from 'react-native';
import { Button } from '../../components/button/button';
import {
  CreditMeter,
  type CreditMeterProps,
} from '../../components/credit/credit';
import type { IconSlot } from '../../internal/icon';
import { makeStyles } from '../../utils/styles';

export type ConfirmAction = {
  label: string;
  onPress: () => void;
  cost?: number | null;
  was?: number | null;
  icon?: IconSlot;
  iconOnly?: boolean;
  disabled?: boolean;
  loading?: boolean;
};

export type ConfirmRowProps = {
  secondary?: ConfirmAction;
  primary: ConfirmAction;
  meter?: Omit<CreditMeterProps, 'style'> | null;
};

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    gap: t.space[2],
    paddingTop: t.space[5],
    paddingHorizontal: t.space[4],
  },
  item: { flex: 1 },
  meter: { paddingTop: t.space[5], paddingHorizontal: t.space[4] },
  tight: { paddingTop: t.space[3] },
}));

export function ConfirmRow({ secondary, primary, meter }: ConfirmRowProps) {
  const s = useStyles();
  const button = (action: ConfirmAction, variant: 'primary' | 'secondary') => {
    const bare = !!action.icon && !!action.iconOnly;
    return (
      <Button
        variant={variant}
        size="md"
        pill
        steady
        cost={action.cost}
        was={action.was}
        leftIcon={action.icon}
        disabled={action.disabled}
        loading={action.loading}
        onPress={action.onPress}
        accessibilityLabel={bare ? action.label : undefined}
        style={bare ? undefined : s.item}
      >
        {bare ? null : action.label}
      </Button>
    );
  };
  const row = (
    <View style={[s.row, meter && s.tight]}>
      {secondary ? button(secondary, 'secondary') : null}
      {button(primary, 'primary')}
    </View>
  );
  if (!meter) return row;
  return (
    <View>
      <View style={s.meter}>
        <CreditMeter {...meter} />
      </View>
      {row}
    </View>
  );
}
