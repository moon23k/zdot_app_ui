function toRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value;
  if (!/^[0-9a-f]{6}$/i.test(full)) {
    throw new Error(`Unsupported color "${hex}". Use #rgb or #rrggbb.`);
  }
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

export function pickForeground(
  background: string,
  dark: string,
  light: string
): string {
  return contrastRatio(background, dark) >= contrastRatio(background, light)
    ? dark
    : light;
}

export function withAlpha(color: string, alpha: number): string {
  try {
    const [r, g, b] = toRgb(color);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  } catch {
    return 'transparent';
  }
}

export function mixHex(from: string, to: string, share: number): string {
  const a = toRgb(from);
  const b = toRgb(to);
  const k = Math.min(1, Math.max(0, share));
  return `#${a
    .map((c, i) =>
      Math.round(c + (b[i]! - c) * k)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

export function tintShadow(
  shadow: string,
  color: string | null | undefined
): string {
  if (!color) {
    return shadow;
  }
  try {
    const [r, g, b] = toRgb(color);
    return shadow.replace(
      /rgba\(\s*\d+,\s*\d+,\s*\d+,\s*([\d.]+)\)/g,
      (_, alpha: string) => `rgba(${r}, ${g}, ${b}, ${alpha})`
    );
  } catch {
    return shadow;
  }
}
