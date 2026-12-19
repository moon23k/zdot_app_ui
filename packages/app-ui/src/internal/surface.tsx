import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme/theme-provider';
import { OverlayShown } from './overlay';

export type Surface = 'plain' | 'card';

export type SectionMark = (lead: boolean) => () => void;

export const SurfaceContext = createContext<Surface>('card');

export const ScreenSurfaceContext = createContext<Surface | null>(null);

export function useScreenSurface(): Surface | null {
  return useContext(ScreenSurfaceContext);
}

export const BleedContext = createContext(0);

export const StackGapContext = createContext(0);

export const SectionContext = createContext<SectionMark | null>(null);

export const ROOT_SECTION: SectionMark = () => () => {};

export function useSurface(): Surface {
  const surface = useContext(SurfaceContext);
  const overlay = useContext(OverlayShown);
  return overlay === null ? surface : 'card';
}

export function useSectionLevel(): SectionMark | null {
  const mark = useContext(SectionContext);
  return useSurface() === 'plain' ? mark : null;
}

export function useSectionMark(on: boolean): boolean {
  const mark = useSectionLevel();
  const active = on && mark !== null;
  useLayoutEffect(
    () => (active && mark ? mark(true) : undefined),
    [active, mark]
  );
  return active;
}

export function flatten(
  children: ReactNode,
  prefix = ''
): { key: string; node: ReactNode }[] {
  return Children.toArray(children).flatMap((child, i) => {
    const key = `${prefix}${isValidElement(child) && child.key !== null ? child.key : i}`;
    return isValidElement(child) && child.type === Fragment
      ? flatten(
          (child as ReactElement<{ children?: ReactNode }>).props.children,
          `${key}/`
        )
      : [{ key, node: child }];
  });
}

type Slot = { count: number; lead: number };

const EMPTY: Slot = { count: 0, lead: 0 };

export function useSectionSlots(children: ReactNode) {
  const parent = useSectionLevel();
  const [slots, setSlots] = useState<Record<string, Slot>>({});
  const marks = useRef<Record<string, SectionMark>>({});
  const mark = useCallback((key: string) => {
    marks.current[key] ??= (lead) => {
      const change = (by: number) =>
        setSlots((all) => {
          const slot = all[key] ?? EMPTY;
          return {
            ...all,
            [key]: {
              count: slot.count + by,
              lead: slot.lead + (lead ? by : 0),
            },
          };
        });
      change(1);
      return () => change(-1);
    };
    return marks.current[key];
  }, []);
  const items = parent === null ? [] : flatten(children);
  const count = items.reduce(
    (sum, item) => sum + (slots[item.key]?.count ?? 0),
    0
  );
  const first = items[0] ? slots[items[0].key] : undefined;
  const lead = !!first && first.lead > 0;
  const stacked = parent !== null && count > 0;
  useLayoutEffect(
    () => (stacked && parent ? parent(lead) : undefined),
    [stacked, lead, parent]
  );
  const nodes =
    parent === null
      ? children
      : items.map((item) => (
          <SectionContext.Provider key={item.key} value={mark(item.key)}>
            {item.node}
          </SectionContext.Provider>
        ));
  return { stacked, lead, nodes };
}

const GROW = { flexGrow: 1 } as const;

export function SectionRoot({
  pull,
  tail,
  children,
}: {
  pull: boolean;
  tail?: ReactNode;
  children: ReactNode;
}) {
  const t = useTheme();
  const { stacked, lead, nodes } = useSectionSlots(children);
  return (
    <View
      style={[
        GROW,
        pull && stacked && lead ? { marginTop: -t.layout.groupGap } : null,
      ]}
    >
      {nodes}
      {tail}
    </View>
  );
}

export function SurfaceScope({
  surface,
  children,
}: {
  surface: Surface;
  children: ReactNode;
}) {
  return (
    <ScreenSurfaceContext.Provider value={surface}>
      <SurfaceContext.Provider value={surface}>
        <SectionContext.Provider
          value={surface === 'plain' ? ROOT_SECTION : null}
        >
          <BleedContext.Provider value={0}>{children}</BleedContext.Provider>
        </SectionContext.Provider>
      </SurfaceContext.Provider>
    </ScreenSurfaceContext.Provider>
  );
}
