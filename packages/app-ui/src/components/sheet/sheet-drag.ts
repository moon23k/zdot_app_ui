import { createContext } from 'react';

export const DRAG_START = 4;

export type SheetDrag = {
  move: (dy: number) => void;
  release: (dy: number, vy: number) => void;
  settle: () => void;
};

export const SheetDragContext = createContext<SheetDrag | null>(null);
