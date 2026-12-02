import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useSectionSlots } from '../../internal/surface';
import { makeStyles } from '../../utils/styles';

export type CardBlockProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[4],
    gap: t.space[3],
  },
  stacked: { paddingHorizontal: 0, paddingVertical: 0, gap: 0 },
}));

export function CardBlock({ children, style }: CardBlockProps) {
  const s = useStyles();
  const { stacked, nodes } = useSectionSlots(children);
  return <View style={[s.root, style, stacked && s.stacked]}>{nodes}</View>;
}
