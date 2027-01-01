import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/theme-provider';
import type { ThemeTokens } from '../types';
import { RowEdgeContext } from './flush-row';
import {
  LeadContext,
  StackGapContext,
  flatten,
  useGroupGap,
  useGroupMark,
  useTally,
  type LeadMark,
} from './surface';

export type EdgeKind = 'row' | 'field' | 'box';

export type EdgeSlot = {
  top: number;
  bottom: number;
  kind: EdgeKind;
  last?: EdgeKind;
};

type EdgeMark = (slot: EdgeSlot) => () => void;

type EdgeItem = { mark: EdgeMark; first: boolean };

export const EdgeContext = createContext<EdgeItem | null>(null);

const BOX: EdgeSlot = { top: 0, bottom: 0, kind: 'box' };

export function useEdge(top: number, bottom: number, kind: EdgeKind = 'box') {
  const item = useContext(EdgeContext);
  const mark = item?.mark;
  useLayoutEffect(
    () => mark?.({ top, bottom, kind }),
    [mark, top, bottom, kind]
  );
  return { stacked: !!item, first: item ? item.first : true };
}

export function visibleBetween(
  t: Pick<ThemeTokens, 'layout'>,
  above: EdgeSlot,
  below: EdgeSlot
): number {
  const { field, part } = t.layout.visible;
  const over = above.last ?? above.kind;
  const padded = above.bottom + below.top;
  if (over === 'row' && below.kind === 'row') return padded;
  if (over === 'row' || below.kind === 'row') return Math.max(part, padded);
  return over === 'field' && below.kind === 'field' ? field : part;
}

function GroupItem({
  id,
  onGroup,
  onEmpty,
  parent = null,
  style,
  children,
}: {
  id: string;
  onGroup: (id: string, by: number) => void;
  onEmpty: (id: string, empty: boolean) => void;
  parent?: LeadMark | null;
  style: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const box = useRef<ComponentRef<typeof View>>(null);
  const mark = useGroupMark(id, onGroup, parent);
  useLayoutEffect(() => {
    box.current?.measure?.((_x, _y, _width, height) =>
      onEmpty(id, height === 0)
    );
  }, [id, onEmpty]);
  return (
    <View
      ref={box}
      onLayout={(event) => onEmpty(id, event.nativeEvent.layout.height === 0)}
      style={style}
    >
      <LeadContext.Provider value={mark}>{children}</LeadContext.Provider>
    </View>
  );
}

export function VisibleStack({
  children,
  groups = false,
  skipEmpty = false,
  nested = false,
  style,
}: {
  children: ReactNode;
  groups?: boolean;
  skipEmpty?: boolean;
  nested?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const outer = useContext(EdgeContext);
  const above = useContext(LeadContext);
  const stackGap = useContext(StackGapContext);
  const group = useGroupGap();
  const [slots, setSlots] = useState<Record<string, EdgeSlot>>({});
  const marks = useRef<Record<string, EdgeMark>>({});
  const items = useRef<Record<string, EdgeItem>>({});
  const [tally, addGroup] = useTally();
  const [empty, setEmpty] = useState<Record<string, boolean>>({});
  const onEmpty = useCallback(
    (key: string, value: boolean) =>
      setEmpty((all) =>
        (all[key] ?? false) === value ? all : { ...all, [key]: value }
      ),
    []
  );
  const markOf = useCallback((key: string) => {
    marks.current[key] ??= (slot) => {
      setSlots((all) => ({ ...all, [key]: slot }));
      return () =>
        setSlots((all) => {
          const rest = { ...all };
          delete rest[key];
          return rest;
        });
    };
    return marks.current[key];
  }, []);
  const itemOf = (key: string, first: boolean) => {
    const id = `${first ? 1 : 0}${key}`;
    items.current[id] ??= { mark: markOf(key), first };
    return items.current[id];
  };
  const list = flatten(children);
  const slotOf = (key: string | undefined) =>
    (key !== undefined && slots[key]) || BOX;
  const holds = list.some((item) => tally[item.key]);
  const seen =
    holds || skipEmpty || nested
      ? list.filter((item) => tally[item.key] || !empty[item.key])
      : list;
  const head =
    holds && seen[0] && tally[seen[0].key] ? group : slotOf(seen[0]?.key).top;
  const tail = slotOf(seen[seen.length - 1]?.key);
  const { top, kind } = slotOf(seen[0]?.key);
  const { bottom, last = tail.kind } = tail;
  const report = nested ? outer?.mark : undefined;
  useLayoutEffect(
    () => report?.({ top, bottom, kind, last }),
    [report, top, bottom, kind, last]
  );
  const pull = nested ? null : { marginTop: -head, marginBottom: -bottom };
  return (
    <View style={[pull, style]}>
      {list.map((item, i) => {
        const at = seen.indexOf(item);
        const prev = at > 0 ? slotOf(seen[at - 1]?.key) : null;
        const cur = slotOf(item.key);
        const gap = !prev
          ? 0
          : tally[item.key]
            ? -prev.bottom
            : visibleBetween(t, prev, cur) - prev.bottom - cur.top;
        const space = gap ? { marginTop: gap } : null;
        const inner = (tally[item.key] ?? 0) > 1 ? 0 : stackGap;
        return (
          <EdgeContext.Provider
            key={item.key}
            value={itemOf(item.key, nested ? (outer?.first ?? true) : i === 0)}
          >
            {groups || skipEmpty || nested ? (
              <GroupItem
                id={item.key}
                onGroup={addGroup}
                onEmpty={onEmpty}
                parent={nested && at === 0 ? above : null}
                style={inner ? [space, { gap: inner }] : space}
              >
                <StackGapContext.Provider value={inner}>
                  {item.node}
                </StackGapContext.Provider>
              </GroupItem>
            ) : (
              <View style={space}>{item.node}</View>
            )}
          </EdgeContext.Provider>
        );
      })}
    </View>
  );
}

export function GroupStack({ children }: { children: ReactNode }) {
  const { groupGap } = useTheme().layout;
  return (
    <StackGapContext.Provider value={groupGap}>
      <RowEdgeContext.Provider value={null}>
        <VisibleStack nested>{children}</VisibleStack>
      </RowEdgeContext.Provider>
    </StackGapContext.Provider>
  );
}

const NO_MARK: EdgeMark = () => () => {};

const FIRST: EdgeItem = { mark: NO_MARK, first: true };

const REST: EdgeItem = { mark: NO_MARK, first: false };

export function ListItemEdge({
  first,
  children,
}: {
  first: boolean;
  children: ReactNode;
}) {
  return (
    <EdgeContext.Provider value={first ? FIRST : REST}>
      {children}
    </EdgeContext.Provider>
  );
}
