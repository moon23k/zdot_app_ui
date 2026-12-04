const OFFSET = /(^|,\s*)(-?[\d.]+px)\s+([\d.]+px)/g;

export const raiseShadow = (shadow: string) =>
  shadow.replace(OFFSET, '$1$2 -$3');
