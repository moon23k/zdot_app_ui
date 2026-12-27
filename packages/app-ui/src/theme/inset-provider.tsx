import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { OverlayShown } from '../internal/overlay';

type Insets = { top: number; bottom: number; tabBar?: number };

const InsetContext = createContext<Insets>({ top: 0, bottom: 0 });

export type InsetProviderProps = {
  top?: number;
  bottom?: number;
  tabBar?: number;
  children: ReactNode;
};

export function InsetProvider({
  top,
  bottom,
  tabBar,
  children,
}: InsetProviderProps) {
  const parent = useContext(InsetContext);
  const value = useMemo(
    () => ({
      top: top ?? parent.top,
      bottom: bottom ?? parent.bottom,
      tabBar: tabBar ?? parent.tabBar,
    }),
    [top, bottom, tabBar, parent]
  );
  return (
    <InsetContext.Provider value={value}>{children}</InsetContext.Provider>
  );
}

export function useDeviceInsets() {
  return useContext(InsetContext);
}

export function useScreenInsets(given: { top?: number; bottom?: number }) {
  const device = useContext(InsetContext);
  const inSheet = useContext(OverlayShown) !== null;
  return {
    top: given.top ?? (inSheet ? 0 : device.top),
    bottom: given.bottom ?? (inSheet ? 0 : (device.tabBar ?? device.bottom)),
  };
}
