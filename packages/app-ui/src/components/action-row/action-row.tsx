import { Children, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';

export type ActionRowProps = {
  children: ReactNode;
  align?: 'start' | 'end' | 'between';
  fill?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: t.space[2],
  },
  start: { justifyContent: 'flex-start' },
  end: { justifyContent: 'flex-end' },
  between: { justifyContent: 'space-between' },
  fill: { flexWrap: 'nowrap', alignItems: 'stretch' },
  cell: { flex: 1, minWidth: 0 },
}));

export function ActionRow({
  children,
  align = 'end',
  fill = false,
  style,
}: ActionRowProps) {
  const s = useStyles();
  if (fill) {
    return (
      <View style={[s.root, s.fill, style]}>
        {Children.toArray(children).map((child, i) => (
          <View key={i} style={s.cell}>
            {child}
          </View>
        ))}
      </View>
    );
  }
  return <View style={[s.root, s[align], style]}>{children}</View>;
}
