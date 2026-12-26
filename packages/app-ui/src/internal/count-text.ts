export const COUNT_MAX = 99;

export function countBadgeText(count: number, max = COUNT_MAX) {
  const whole = Math.floor(count);
  return whole > max ? `${max}+` : String(whole);
}
