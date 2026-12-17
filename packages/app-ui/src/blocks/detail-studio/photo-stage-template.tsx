import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  View,
  type LayoutChangeEvent,
} from 'react-native';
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
  float?: ReactNode;
  overlay?: ReactNode;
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
  dock: {
    marginTop: -t.radius['2xl'],
    borderTopWidth: 0,
    borderTopLeftRadius: t.radius['2xl'],
    borderTopRightRadius: t.radius['2xl'],
    paddingTop: t.space[2],
    boxShadow: t.shadow.rise,
  },
  float: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: t.radius['2xl'] + t.space[2],
  },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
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
  float,
  overlay,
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
  const [lift, setLift] = useState(0);
  const docked = float !== undefined;
  const measure = (e: LayoutChangeEvent) =>
    setLift(e.nativeEvent.layout.height);
  const room = docked
    ? {
        paddingTop: t.space[4],
        paddingHorizontal: t.space[8],
        paddingBottom: (float ? lift : 0) + t.radius['2xl'] + t.space[3],
      }
    : null;
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[s.root, desk && { backgroundColor: bg }]}
    >
      <BackdropScope backdrop={backdrop}>
        {bar}
        <View style={[s.stage, desk && CLEAR]}>
          <View style={[s.overlay, room]}>{children}</View>
          {float ? (
            <View pointerEvents="box-none" style={s.float} onLayout={measure}>
              {float}
            </View>
          ) : null}
          {overlay ? (
            <View pointerEvents="box-none" style={s.overlay}>
              {overlay}
            </View>
          ) : null}
        </View>
        {panel || footer ? (
          <View
            style={[
              s.panel,
              docked && s.dock,
              footer ? null : { paddingBottom: bottom },
            ]}
          >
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
