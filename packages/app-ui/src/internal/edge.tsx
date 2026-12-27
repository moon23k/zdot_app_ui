import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/theme-provider';
import type { ThemeTokens } from '../types';
import { flatten } from './surface';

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

export function VisibleStack({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [slots, setSlots] = useState<Record<string, EdgeSlot>>({});
  const marks = useRef<Record<string, EdgeMark>>({});
  const items = useRef<Record<string, EdgeItem>>({});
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
  const head = slotOf(list[0]?.key);
  const tail = slotOf(list[list.length - 1]?.key);
  return (
    <View style={[{ marginTop: -head.top, marginBottom: -tail.bottom }, style]}>
      {list.map((item, i) => {
        const prev = i > 0 ? slotOf(list[i - 1]?.key) : null;
        const cur = slotOf(item.key);
        const gap = prev
          ? visibleBetween(t, prev, cur) - prev.bottom - cur.top
          : 0;
        return (
          <EdgeContext.Provider
            key={item.key}
            value={itemOf(item.key, i === 0)}
          >
            <View style={gap ? { marginTop: gap } : null}>{item.node}</View>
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
