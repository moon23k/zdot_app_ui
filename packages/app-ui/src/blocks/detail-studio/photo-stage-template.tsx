import type { ReactNode } from 'react';
import { KeyboardAvoidingView, View } from 'react-native';
import {
  BackdropScope,
  useBackdropColor,
  type Backdrop,
} from '../../internal/backdrop';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PhotoStageTemplateProps = {
  bar: ReactNode;
  children: ReactNode;
  panel?: ReactNode;
  controls?: ReactNode;
  footer?: ReactNode;
  bottomInset?: number;
  backdrop?: Backdrop;
};

const CLEAR = { backgroundColor: 'transparent' } as const;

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
  backdrop = 'plain',
}: PhotoStageTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  const bg = useBackdropColor(backdrop);
  const desk = backdrop === 'desk';
  const bottom = Math.max(bottomInset, t.space[4]);
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[s.root, desk && { backgroundColor: bg }]}
    >
      <BackdropScope backdrop={backdrop}>
        {bar}
        <View style={[s.stage, desk && CLEAR]}>{children}</View>
        {panel || footer ? (
          <View style={[s.panel, footer ? null : { paddingBottom: bottom }]}>
            {controls ? <View style={s.controls}>{controls}</View> : null}
            {panel}
            {footer ? (
              <View style={[s.footer, { paddingBottom: bottom }]}>
                {footer}
              </View>
            ) : null}
          </View>
        ) : null}
      </BackdropScope>
    </KeyboardAvoidingView>
  );
}
