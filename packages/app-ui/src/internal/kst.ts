const KST = 9 * 3600 * 1000;
const DAY = 24 * 3600 * 1000;

export type KstParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

export function kstParts(ms: number): KstParts {
  const at = new Date(ms + KST);
  return {
    year: at.getUTCFullYear(),
    month: at.getUTCMonth() + 1,
    day: at.getUTCDate(),
    hour: at.getUTCHours(),
    minute: at.getUTCMinutes(),
  };
}

export function kstDayIndex(ms: number) {
  return Math.floor((ms + KST) / DAY);
}

const pad = (n: number) => String(n).padStart(2, '0');

export function kstClock(ms: number) {
  const at = kstParts(ms);
  return `${pad(at.hour)}:${pad(at.minute)}`;
}
