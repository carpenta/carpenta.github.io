// Calendar days as YYYY-MM-DD. A day of this app starts at 4 in the morning, so an evening written after midnight still
// belongs to the day it looks back on.
const pad = (n: number) => String(n).padStart(2, '0');
const HOUR = 3_600_000;
const STARTS_AT = 4;
/** From this hour on the evening's questions are offered first. */
export const EVENING_FROM = 15;

const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const noon = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

/** HH:MM */
export const timeOf = (now: Date): string => `${pad(now.getHours())}:${pad(now.getMinutes())}`;
export const dayOf = (now: Date): string => iso(new Date(now.getTime() - STARTS_AT * HOUR));
export const isEvening = (now: Date): boolean => now.getHours() >= EVENING_FROM || now.getHours() < STARTS_AT;

export function addDays(day: string, n: number): string {
  const d = noon(day);
  d.setDate(d.getDate() + n);
  return iso(d);
}

export const daysBetween = (from: string, to: string): number => Math.round((noon(to).getTime() - noon(from).getTime()) / (24 * HOUR));

export function isDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && iso(noon(value)) === value;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
/** 12월 29일 화요일 */
export const dayTitle = (day: string): string => `${Number(day.slice(5, 7))}월 ${Number(day.slice(8, 10))}일 ${WEEKDAYS[noon(day).getDay()]}요일`;
