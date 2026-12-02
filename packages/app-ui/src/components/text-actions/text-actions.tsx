import { View, type StyleProp, type ViewStyle } from 'react-native';
import { TextActionButton, type TextAction } from '../../internal/text-action';
import { makeStyles } from '../../utils/styles';

export type TextActionsItem = TextAction;

export type TextActionsProps = {
  items: readonly TextActionsItem[];
  align?: 'start' | 'end';
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: t.space[4],
    rowGap: t.space[2],
  },
  end: { justifyContent: 'flex-end' },
}));

export function TextActions({
  items,
  align = 'start',
  style,
}: TextActionsProps) {
  const s = useStyles();
  return (
    <View style={[s.root, align === 'end' && s.end, style]}>
      {items.map((item) => (
        <TextActionButton key={item.label} action={item} />
      ))}
    </View>
  );
}
