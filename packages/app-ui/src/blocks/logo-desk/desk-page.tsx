import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { Text } from '../../components/text/text';
import { makeStyles } from '../../utils/styles';
import { DeskScreen, type DeskScreenProps } from './desk-screen';

export type DeskPageProps = Omit<DeskScreenProps, 'scroll' | 'onPinch'> & {
  title?: string;
  top?: ReactNode;
};

const useStyles = makeStyles((t) => ({
  body: {
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.space[2],
    paddingBottom: t.space[8],
    gap: t.layout.groupGap,
  },
}));

export function DeskPage({ title, top, children, ...rest }: DeskPageProps) {
  const s = useStyles();
  return (
    <DeskScreen {...rest}>
      <ScrollView
        contentContainerStyle={s.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {top}
        {title ? (
          <Text accessibilityRole="header" variant="screenTitle">
            {title}
          </Text>
        ) : null}
        {children}
      </ScrollView>
    </DeskScreen>
  );
}
