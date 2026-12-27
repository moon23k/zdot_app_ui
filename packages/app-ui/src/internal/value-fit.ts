import type { TextStyle } from 'react-native';
import { isFigureText } from '../components/text/figures';

const TOKEN = /^[₩$+\-−]?\d[\d,.:/\-–]*[^\d\s]{0,3}$/;
const WORD = /^(?:[·-]|오전|오후|\([일월화수목금토]\))$/;

export const VALUE_MAX = '62%';

export function isNumericValue(value: string): boolean {
  if (isFigureText(value)) return true;
  const tokens = value.trim().split(/\s+/);
  return (
    tokens.some((token) => TOKEN.test(token)) &&
    tokens.every((token) => TOKEN.test(token) || WORD.test(token))
  );
}

export function valueFit(
  ...parts: readonly (string | undefined)[]
): Pick<TextStyle, 'flexShrink' | 'textAlign'> {
  const numeric = parts.every((part) => !part || isNumericValue(part));
  return { flexShrink: numeric ? 0 : 1, textAlign: 'right' };
}
