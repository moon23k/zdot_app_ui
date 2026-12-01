import { createContext, useContext, useLayoutEffect } from 'react';

export const FlushRowContext = createContext(false);

export type RowEdge = (inset: number | null) => () => void;

export const RowEdgeContext = createContext<RowEdge | null>(null);

export function useRowEdge(inset: number | null) {
  const edge = useContext(RowEdgeContext);
  useLayoutEffect(() => edge?.(inset), [edge, inset]);
}

export const GroupRowContext = createContext(false);
