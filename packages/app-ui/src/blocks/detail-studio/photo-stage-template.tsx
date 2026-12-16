import type { ReactNode } from 'react';
import { KeyboardAvoidingView, View } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PhotoStageTemplateProps = {
  bar: ReactNode;
  children: ReactNode;
  panel?: ReactNode;
  controls?: ReactNode;
  footer?: ReactNode;
  bottomInset?: number;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.surface },
  stage: { flex: 1, backgroundColor: t.colors.recess },
  panel: {
    backgroundColor: t.colors.surface,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    paddingTop: t.space[1],
  },
  controls: {
    paddingHorizontal: t.space[4],
    paddingTop: t.space[2],
  },
  footer: {
    gap: t.space[3],
    paddingHorizontal: t.space[4],
    paddingTop: t.space[3],
  },
}));

export function PhotoStageTemplate({
  bar,
  children,
  panel,
  controls,
  footer,
  bottomInset = 0,
}: PhotoStageTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  const bottom = Math.max(bottomInset, t.space[4]);
  return (
    <KeyboardAvoidingView behavior="padding" style={s.root}>
      {bar}
      <View style={s.stage}>{children}</View>
      {panel || footer ? (
        <View style={[s.panel, footer ? null : { paddingBottom: bottom }]}>
          {controls ? <View style={s.controls}>{controls}</View> : null}
          {panel}
          {footer ? (
            <View style={[s.footer, { paddingBottom: bottom }]}>{footer}</View>
          ) : null}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
