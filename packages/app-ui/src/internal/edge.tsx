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
import { LeadContext, flatten, useGroupMark, useTally } from './surface';

export type EdgeKind = 'row' | 'field' | 'box';

export type EdgeSlot = { top: number; bottom: number; kind: EdgeKind };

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
  if (above.kind === 'row' && below.kind === 'row')
    return above.bottom + below.top;
  if (above.kind === 'field' && below.kind === 'field')
    return t.layout.visible.field;
  return t.layout.visible.part;
}

function GroupItem({
  id,
  onGroup,
  onEmpty,
  style,
  children,
}: {
  id: string;
  onGroup: (id: string, by: number) => void;
  onEmpty: (id: string, empty: boolean) => void;
  style: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const box = useRef<ComponentRef<typeof View>>(null);
  const mark = useGroupMark(id, onGroup, null);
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
  style,
}: {
  children: ReactNode;
  groups?: boolean;
  skipEmpty?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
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
    holds || skipEmpty
      ? list.filter((item) => tally[item.key] || !empty[item.key])
      : list;
  const head =
    holds && seen[0] && tally[seen[0].key]
      ? t.layout.visible.group
      : slotOf(seen[0]?.key).top;
  const tail = slotOf(seen[seen.length - 1]?.key);
  return (
    <View style={[{ marginTop: -head, marginBottom: -tail.bottom }, style]}>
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
        return (
          <EdgeContext.Provider
            key={item.key}
            value={itemOf(item.key, i === 0)}
          >
            {groups || skipEmpty ? (
              <GroupItem
                id={item.key}
                onGroup={addGroup}
                onEmpty={onEmpty}
                style={space}
              >
                {item.node}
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
