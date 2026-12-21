import { View } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import { Text } from '../text/text';

export type ChargeRowProps = {
  amount: string;
  card: string;
  label?: string;
  loading?: boolean;
  onPress: () => void;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingTop: t.space[2],
  },
  sum: { flex: 1 },
}));

export function ChargeRow({
  amount,
  card,
  label = '충전',
  loading,
  onPress,
}: ChargeRowProps) {
  const s = useStyles();
  return (
    <View style={s.root}>
      <View style={s.sum}>
        <Text variant="bodyLg" tone="title">
          {amount}
        </Text>
        <Text variant="caption" tone="muted">
          {card}
        </Text>
      </View>
      <Button size="sm" loading={loading} onPress={onPress}>
        {label}
      </Button>
    </View>
  );
}
