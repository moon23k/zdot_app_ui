const UNITS = 2048;
const FIRST = 32;
const ASCII = [
  512, 600, 740, 1218, 1124, 1984, 1432, 444, 640, 640, 800, 1280, 512, 880,
  512, 600, 1280, 880, 1200, 1240, 1280, 1240, 1240, 1160, 1240, 1240, 512, 512,
  1280, 1280, 1280, 1060, 1820, 1420, 1208, 1468, 1402, 1148, 1116, 1634, 1404,
  460, 1144, 1226, 1100, 1680, 1468, 1692, 1196, 1692, 1192, 1188, 1292, 1388,
  1420, 2116, 1348, 1324, 1296, 640, 600, 640, 1280, 1024, 1024, 1224, 1224,
  1136, 1224, 1192, 780, 1224, 1108, 436, 468, 994, 436, 1688, 1108, 1232, 1224,
  1224, 770, 972, 756, 1108, 1092, 1620, 1012, 1092, 1028, 640, 444, 640, 1280,
];
const HANGUL = 1770;
const OTHER = 1280;
const SLACK = 0.98;

export type TextStep = { fontSize: number; letterSpacing?: number };

function advance(code: number) {
  const ascii = ASCII[code - FIRST];
  if (ascii !== undefined) return ascii;
  if ((code >= 0xac00 && code <= 0xd7a3) || (code >= 0x3131 && code <= 0x318e))
    return HANGUL;
  return OTHER;
}

export function textWidth(text: string, step: TextStep) {
  let units = 0;
  for (const ch of text) units += advance(ch.codePointAt(0) ?? 0);
  return (
    (units / UNITS) * step.fontSize +
    [...text].length * (step.letterSpacing ?? 0)
  );
}

export function fitTextStep<T extends TextStep>(
  texts: readonly string[],
  width: number,
  steps: readonly T[]
): T {
  const last = steps[steps.length - 1]!;
  return (
    steps.find((step) =>
      texts.every((text) => textWidth(text, step) <= width * SLACK)
    ) ?? last
  );
}

export function balanceLines(text: string, width: number, step: TextStep) {
  const words = text.split(' ').filter(Boolean);
  if (words.length < 2 || textWidth(text, step) <= width * SLACK) return text;
  let best = text;
  let longest = Infinity;
  for (let i = 1; i < words.length; i++) {
    const top = words.slice(0, i).join(' ');
    const bottom = words.slice(i).join(' ');
    const wide = Math.max(textWidth(top, step), textWidth(bottom, step));
    if (wide < longest) {
      longest = wide;
      best = `${top}\n${bottom}`;
    }
  }
  return best;
}
