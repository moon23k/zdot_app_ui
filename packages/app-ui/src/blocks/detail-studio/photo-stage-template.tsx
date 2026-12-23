import {
  createContext,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Keyboard,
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
import { StageDimContext } from '../../internal/stage-dim';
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
  bleed?: boolean;
  behind?: ReactNode;
  dim?: boolean;
};

const CLEAR = { backgroundColor: 'transparent' } as const;

export type StageFocus = {
  stage: RefObject<ComponentRef<typeof View> | null>;
  report: (bottom: number | null) => void;
  clear?: boolean;
};

export const StageFocusContext = createContext<StageFocus | null>(null);

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.surface },
  stage: { flex: 1, overflow: 'hidden', backgroundColor: t.colors.recess },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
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
  dim: { backgroundColor: t.colors.scrim },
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
  bleed = false,
  behind,
  dim = false,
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
  const [size, setSize] = useState({ now: 0, rest: 0 });
  const [focus, setFocus] = useState<number | null>(null);
  const inner = useRef<ComponentRef<typeof View>>(null);
  const clear = !!behind;
  const scope = useMemo<StageFocus>(
    () => ({ stage: inner, report: setFocus, clear }),
    [clear]
  );
  const fit = (e: LayoutChangeEvent) => {
    const now = e.nativeEvent.layout.height;
    setSize((was) => ({
      now,
      rest: Keyboard.isVisible() && was.rest ? was.rest : now,
    }));
  };
  const hold = size.rest > 0 && size.now < size.rest;
  const shift = hold
    ? Math.min(
        size.rest - size.now,
        Math.max(0, (focus ?? 0) + t.space[3] + t.radius['2xl'] - size.now)
      )
    : 0;
  const room = docked
    ? {
        paddingTop: bleed ? 0 : t.space[4],
        paddingHorizontal: bleed ? 0 : t.space[8],
        paddingBottom:
          (float ? lift : 0) + (bleed ? 0 : t.radius['2xl'] + t.space[3]),
      }
    : null;
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[s.root, desk && { backgroundColor: bg }]}
    >
      <BackdropScope backdrop={backdrop}>
        {bar}
        <View style={[s.stage, desk && CLEAR]} onLayout={fit}>
          <View
            ref={inner}
            pointerEvents="box-none"
            style={[
              s.fill,
              hold && {
                bottom: undefined,
                height: size.rest,
                transform: [{ translateY: -shift }],
              },
            ]}
          >
            {behind ? (
              <View pointerEvents="none" style={s.overlay}>
                {behind}
              </View>
            ) : null}
            {dim ? (
              <View pointerEvents="none" style={[s.overlay, s.dim]} />
            ) : null}
            <StageFocusContext.Provider value={scope}>
              <View style={[s.overlay, room]}>{children}</View>
            </StageFocusContext.Provider>
            {float ? (
              <View pointerEvents="box-none" style={s.float} onLayout={measure}>
                <StageDimContext.Provider value={dim}>
                  {float}
                </StageDimContext.Provider>
              </View>
            ) : null}
            {overlay ? (
              <View pointerEvents="box-none" style={s.overlay}>
                {overlay}
              </View>
            ) : null}
          </View>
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
