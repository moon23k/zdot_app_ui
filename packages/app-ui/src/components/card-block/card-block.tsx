import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { StackGapContext, useSectionSlots } from '../../internal/surface';
import { useTheme } from '../../theme/theme-provider';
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
  const t = useTheme();
  const s = useStyles();
  const { stacked, nodes } = useSectionSlots(children);
  return (
    <StackGapContext.Provider value={stacked ? 0 : t.space[3]}>
      <View style={[s.root, style, stacked && s.stacked]}>{nodes}</View>
    </StackGapContext.Provider>
  );
}
