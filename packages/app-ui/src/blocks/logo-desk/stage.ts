import { useWindowDimensions } from 'react-native';

export const DESIGN_WIDTH = 390;

export function useUnit(): number {
  const { width } = useWindowDimensions();
  return Math.min(width, DESIGN_WIDTH * 1.2) / DESIGN_WIDTH;
}

export function scaled(
  u: number,
  f: {
    x: number;
    y: number;
    width: number;
    height?: number;
    rotate?: number;
    z?: number;
  }
) {
  return {
    x: f.x * u,
    y: f.y * u,
    width: f.width * u,
    height: (f.height ?? f.width) * u,
    rotate: f.rotate ?? 0,
    z: f.z ?? 0,
  };
}
