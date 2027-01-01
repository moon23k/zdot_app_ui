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
  type ComponentRef,
  type ReactElement,
  type ReactNode,
} from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme/theme-provider';
import { OverlayShown } from './overlay';

type HostView = ComponentRef<typeof View>;

export type Surface = 'plain' | 'card';

export type SectionMark = (lead: boolean) => () => void;

export const SurfaceContext = createContext<Surface>('card');

export const ScreenSurfaceContext = createContext<Surface | null>(null);

export function useScreenSurface(): Surface | null {
  return useContext(ScreenSurfaceContext);
}

export const BleedContext = createContext(0);

export const LiftContext = createContext(true);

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

export function useLeadMark() {
  const [insets, setInsets] = useState<{ id: number; inset: number }[]>([]);
  const next = useRef(0);
  const mark = useCallback<LeadMark>((inset) => {
    const id = next.current++;
    setInsets((all) => [...all, { id, inset }]);
    return () => setInsets((all) => all.filter((item) => item.id !== id));
  }, []);
  return [insets[0]?.inset ?? 0, mark] as const;
}

export function LeadRoot({
  grow = false,
  children,
}: {
  grow?: boolean;
  children: ReactNode;
}) {
  const [pull, mark] = useLeadMark();
  return (
    <View style={[grow ? GROW : null, pull ? { marginTop: -pull } : null]}>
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

export const GroupGapContext = createContext<number | null>(null);

export function useGroupGap(): number {
  const { group } = useTheme().layout.visible;
  const own = useContext(GroupGapContext);
  const overlay = useContext(OverlayShown);
  return overlay === null ? (own ?? group) : group;
}

export function useGroupLead(on: boolean): number {
  const group = useGroupGap();
  const plain = useSurface() === 'plain';
  useLeadInset(group, on && plain);
  return on ? group : 0;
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

export function useTally() {
  const [tally, setTally] = useState<Record<string, number>>({});
  const add = useCallback(
    (key: string, by: number) =>
      setTally((all) => ({ ...all, [key]: (all[key] ?? 0) + by })),
    []
  );
  return [tally, add] as const;
}

export function useGroupMark(
  id: string,
  onGroup: (id: string, by: number) => void,
  parent: LeadMark | null
): LeadMark {
  const group = useGroupGap();
  return useCallback<LeadMark>(
    (inset) => {
      const counted = inset === group;
      if (counted) onGroup(id, 1);
      const leave = parent?.(inset);
      return () => {
        if (counted) onGroup(id, -1);
        leave?.();
      };
    },
    [group, id, onGroup, parent]
  );
}

function GroupSlot({
  id,
  first,
  follows,
  count,
  gap,
  onGroup,
  children,
}: {
  id: string;
  first: boolean;
  follows: boolean;
  count: number;
  gap: number;
  onGroup: (id: string, by: number) => void;
  children: ReactNode;
}) {
  const parent = useContext(LeadContext);
  const stackGap = useContext(StackGapContext);
  const [top, setTop] = useState(!gap);
  const probe = useRef<HostView>(null);
  const opens = first || (top && !follows);
  const mark = useGroupMark(id, onGroup, opens ? parent : null);
  const back = opens ? gap : gap * 2;
  const probed = !first && count > 0;
  const place = (y: number) => setTop(y + back <= 0);
  const placed = useRef(place);
  useLayoutEffect(() => {
    placed.current = place;
  });
  useLayoutEffect(() => {
    if (probed) probe.current?.measure?.((_x, y) => placed.current(y));
  }, [probed]);
  return (
    <>
      {probed ? (
        <View
          ref={probe}
          onLayout={(event) => place(event.nativeEvent.layout.y)}
          style={back ? { marginTop: -back } : null}
        />
      ) : null}
      <LeadContext.Provider value={mark}>
        <StackGapContext.Provider value={gap && count > 1 ? 0 : stackGap}>
          {children}
        </StackGapContext.Provider>
      </LeadContext.Provider>
    </>
  );
}

type Slot = { count: number; lead: number };

const EMPTY: Slot = { count: 0, lead: 0 };

export function useSectionSlots(children: ReactNode, root = false) {
  const t = useTheme();
  const parent = useSectionLevel();
  const [tally, addGroup] = useTally();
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
            <GroupSlot
              id={item.key}
              first={i === 0}
              follows={items.slice(0, i).some((prev) => tally[prev.key])}
              count={tally[item.key] ?? 0}
              gap={root ? 0 : t.layout.groupGap}
              onGroup={addGroup}
            >
              {item.node}
            </GroupSlot>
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
  const { stacked, lead, nodes } = useSectionSlots(children, true);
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
