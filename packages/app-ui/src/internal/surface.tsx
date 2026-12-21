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

export type LeadMark = (inset: number) => () => void;

export const LeadContext = createContext<LeadMark | null>(null);

export function useLeadInset(inset: number, on: boolean) {
  const mark = useContext(LeadContext);
  useLayoutEffect(
    () => (on && mark ? mark(inset) : undefined),
    [on, mark, inset]
  );
}

export function LeadRoot({ children }: { children: ReactNode }) {
  const [insets, setInsets] = useState<number[]>([]);
  const mark = useCallback<LeadMark>((inset) => {
    setInsets((all) => [...all, inset]);
    return () =>
      setInsets((all) => {
        const at = all.indexOf(inset);
        return at < 0 ? all : [...all.slice(0, at), ...all.slice(at + 1)];
      });
  }, []);
  const pull = insets.length ? Math.max(...insets) : 0;
  return (
    <View style={pull ? { marginTop: -pull } : null}>
      {flatten(children).map((item, i) => (
        <LeadContext.Provider key={item.key} value={i === 0 ? mark : null}>
          {item.node}
        </LeadContext.Provider>
      ))}
    </View>
  );
}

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
      : items.map((item, i) => (
          <SectionContext.Provider key={item.key} value={mark(item.key)}>
            {i === 0 ? (
              item.node
            ) : (
              <LeadContext.Provider value={null}>
                {item.node}
              </LeadContext.Provider>
            )}
          </SectionContext.Provider>
        ));
  return { stacked, lead, nodes };
}

const GROW = { flexGrow: 1 } as const;

const CLIP = { flexGrow: 1, overflow: 'hidden' } as const;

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
  const pulled = pull && stacked && lead;
  return (
    <View style={pulled ? CLIP : GROW}>
      <View style={[GROW, pulled ? { marginTop: -t.layout.groupGap } : null]}>
        {nodes}
        {tail}
      </View>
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
