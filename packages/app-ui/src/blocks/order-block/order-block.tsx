import { View } from 'react-native';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type SwipeActionTone = 'primary' | 'danger';

export type SwipeActionProps = {
  label: string;
  tone?: SwipeActionTone;
  onPress?: () => void;
};

export const SWIPE_ACTION_WIDTH = 88;

const useStyles = makeStyles((t) => ({
  swipe: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: t.layout.screenX,
    backgroundColor: t.colors.primary,
  },
  danger: {
    width: SWIPE_ACTION_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.danger,
  },
}));

export function SwipeAction({
  label,
  tone = 'primary',
  onPress,
}: SwipeActionProps) {
  const s = useStyles();
  if (tone === 'danger') {
    return (
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={label}
        feedback="row"
        onPress={onPress}
        style={s.danger}
      >
        <Text tone="onDanger" weight="medium">
          {label}
        </Text>
      </PressableBase>
    );
  }
  return (
    <View style={s.swipe}>
      <Text tone="onPrimary" weight="medium">
        {label}
      </Text>
    </View>
  );
}
