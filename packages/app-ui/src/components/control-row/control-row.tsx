import { Children, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { RowEdgeContext } from '../../internal/flush-row';
import { makeStyles } from '../../utils/styles';

export type ControlRowProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.layout.itemGap,
  },
  cell: { flex: 1, minWidth: 0 },
}));

export function ControlRow({ children, style }: ControlRowProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <RowEdgeContext.Provider value={null}>
        {Children.toArray(children).map((child, i) => (
          <View key={i} style={s.cell}>
            {child}
          </View>
        ))}
      </RowEdgeContext.Provider>
    </View>
  );
}
