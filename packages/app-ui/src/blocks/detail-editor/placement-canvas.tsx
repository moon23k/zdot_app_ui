type Size = { width: number; height: number };

export function canvasFit(area: Size, ratio: number, inset: number): Size {
  const width = Math.max(0, area.width - inset * 2);
  const height = Math.max(0, area.height - inset * 2);
  if (!width || !height) return { width: 0, height: 0 };
  return width / height > ratio
    ? { width: Math.round(height * ratio), height }
    : { width, height: Math.round(width / ratio) };
}
