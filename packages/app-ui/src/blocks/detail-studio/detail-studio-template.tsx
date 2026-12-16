import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import {
  BackdropScope,
  useBackdropColor,
  type Backdrop,
} from '../../internal/backdrop';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type DetailStudioTemplateProps = {
  bar: ReactNode;
  children: ReactNode;
  dock?: ReactNode;
  tone?: 'background' | 'surface';
  scroll?: boolean;
  backdrop?: Backdrop;
  frame?: number;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1 },
  body: { flex: 1 },
  frame: {
    alignSelf: 'center',
    marginVertical: t.space[6],
    overflow: 'hidden',
    borderRadius: t.radius.md,
    boxShadow: t.shadow.md,
  },
  fill: { flex: 1 },
}));

export function DetailStudioTemplate({
  bar,
  children,
  dock,
  tone = 'background',
  scroll,
  backdrop = 'plain',
  frame,
}: DetailStudioTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  const desk = useBackdropColor(backdrop);
  const page = frame ? (
    <View style={[s.frame, { width: frame }, scroll ? null : s.fill]}>
      {children}
    </View>
  ) : (
    children
  );
  return (
    <View
      style={[
        s.root,
        {
          backgroundColor:
            backdrop === 'desk'
              ? desk
              : tone === 'surface'
                ? t.colors.surface
                : t.colors.background,
        },
      ]}
    >
      <BackdropScope backdrop={backdrop}>
        {bar}
        {scroll ? (
          <ScrollView style={s.body}>{page}</ScrollView>
        ) : (
          <View style={s.body}>{page}</View>
        )}
        {dock}
      </BackdropScope>
    </View>
  );
}
