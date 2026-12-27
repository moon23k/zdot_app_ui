import { useContext, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import {
  BleedContext,
  LeadContext,
  StackGapContext,
  useLeadInset,
  useSectionLevel,
  useSectionSlots,
} from '../../internal/surface';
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
  level: { paddingVertical: 0 },
  stacked: { paddingHorizontal: 0, paddingVertical: 0, gap: 0 },
}));

export function CardBlock({ children, style }: CardBlockProps) {
  const t = useTheme();
  const s = useStyles();
  const { stacked, nodes } = useSectionSlots(children);
  const level = useSectionLevel() !== null;
  const bleed = useContext(BleedContext);
  const lead = useContext(LeadContext);
  useLeadInset(t.space[4], !level);
  return (
    <StackGapContext.Provider value={stacked ? 0 : t.space[3]}>
      <LeadContext.Provider value={level ? lead : null}>
        <BleedContext.Provider value={bleed + t.layout.screenX}>
          <View style={[s.root, level && s.level, style, stacked && s.stacked]}>
            {nodes}
          </View>
        </BleedContext.Provider>
      </LeadContext.Provider>
    </StackGapContext.Provider>
  );
}
