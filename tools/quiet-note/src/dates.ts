// Local calendar dates as YYYY-MM-DD, the note's key (one note a day) and the file name its export gives each day.
// All arithmetic is on calendar days at local noon, so a change to or from summer time never skips or doubles a day.

const pad = (n: number) => String(n).padStart(2, '0');

export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function localDate(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** True for a real calendar date written YYYY-MM-DD (no 2026-02-30). */
export function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d, 12);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

const noon = (date: string): Date => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export function addDays(date: string, days: number): string {
  const d = noon(date);
  d.setDate(d.getDate() + days);
  return localDate(d);
}

/** Whole days from one date to another. */
export function daysBetween(from: string, to: string): number {
  const day = (s: string) => Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
  return Math.round((day(to) - day(from)) / 86_400_000);
}

export const weekday = (date: string): string => WEEKDAYS[noon(date).getDay()];

/** 11월 30일 */
export const monthDay = (date: string): string => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일`;

/** 12월 7일 월요일 */
export const dayTitle = (date: string): string => `${monthDay(date)} ${weekday(date)}요일`;

/** 12.1 */
export const shortDate = (date: string): string => `${Number(date.slice(5, 7))}.${Number(date.slice(8, 10))}`;

/** The seven days that end on `end`, oldest first. */
export function sevenDays(end: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(end, i - 6));
}

/** 12월 1일 ~ 7일, or 11월 28일 ~ 12월 4일 across a month. */
export function rangeLabel(from: string, to: string): string {
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  return `${monthDay(from)} ~ ${sameMonth ? `${Number(to.slice(8, 10))}일` : monthDay(to)}`;
}

/** 06:42 */
export const clock = (ms: number): string => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
