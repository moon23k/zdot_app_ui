import { createContext } from 'react';
import type { TextStyle } from 'react-native';

export type TextMetrics = { size: number; tracking: number };

export const TextMetricsContext = createContext<TextMetrics | null>(null);

export const tabularNums: Pick<TextStyle, 'fontVariant'> = {
  fontVariant: ['tabular-nums'],
};
