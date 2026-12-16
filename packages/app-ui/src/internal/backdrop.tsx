import { createContext, useContext, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { DotPattern } from '../blocks/logo-desk/dot-surface';
import { useTheme } from '../theme/theme-provider';

export type Backdrop = 'plain' | 'desk';

const BackdropContext = createContext<Backdrop>('plain');

export function useBackdrop(): Backdrop {
  return useContext(BackdropContext);
}

export function useBackdropColor(own?: Backdrop) {
  const t = useTheme();
  const scoped = useBackdrop();
  return (own ?? scoped) === 'desk' ? t.colors.desk : t.colors.background;
}

export function BackdropScope({
  backdrop = 'plain',
  children,
}: {
  backdrop?: Backdrop;
  children: ReactNode;
}) {
  return (
    <BackdropContext.Provider value={backdrop}>
      {backdrop === 'desk' ? <DotPattern /> : null}
      {children}
    </BackdropContext.Provider>
  );
}

export type BackdropViewProps = {
  backdrop?: Backdrop;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

const FILL = { flex: 1 } as const;

export function BackdropView({
  backdrop = 'plain',
  style,
  children,
}: BackdropViewProps) {
  const color = useBackdropColor(backdrop);
  return (
    <View style={[FILL, { backgroundColor: color }, style]}>
      <BackdropScope backdrop={backdrop}>{children}</BackdropScope>
    </View>
  );
}
