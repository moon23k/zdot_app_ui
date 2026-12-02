import { View } from 'react-native';
import { Text } from '../../components/text/text';
import { makeStyles } from '../../utils/styles';

const useStyles = makeStyles((t) => ({
  swipe: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: t.layout.screenX,
    backgroundColor: t.colors.primary,
  },
}));

export function SwipeAction({ label }: { label: string }) {
  const s = useStyles();
  return (
    <View style={s.swipe}>
      <Text tone="onPrimary" weight="medium">
        {label}
      </Text>
    </View>
  );
}
