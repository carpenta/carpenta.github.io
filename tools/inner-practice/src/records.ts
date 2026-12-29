// What the reader writes, and what the app works out from it. Kept as one JSON value in this browser's localStorage.
import { addDays, daysBetween, isDay } from './days';

export interface Morning { do?: string; shake?: string; then?: string; done?: boolean }
export interface Evening {
  four?: number[]; none?: boolean; when?: string; good?: string; thought?: string; feel?: number[];
  worry?: number; did?: string; learned?: string; next?: string; done?: boolean;
}
/** A pause taken in the day, at HH:MM. */
export interface Moment { at: string; what?: string; act?: string; done?: boolean }
export interface Day { am?: Morning; now?: Moment[]; pm?: Evening; again?: { on: string; text?: string }[] }
export interface Practice { text?: string; pick?: number[]; seen?: boolean }
export interface Records { version: 1; days: Record<string, Day>; practice: Record<string, Practice> }

export const empty = (): Records => ({ version: 1, days: {}, practice: {} });

type Dict = Record<string, unknown>;
const isDict = (v: unknown): v is Dict => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown) => (typeof v === 'string' ? v : undefined);
const flag = (v: unknown) => (v === true ? true : undefined);
const index = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 ? (v as number) : undefined);
const indexes = (v: unknown) => (Array.isArray(v) ? v.filter((n): n is number => index(n) !== undefined) : undefined);
const tidy = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

/** Reads a stored value or a backup's records; null when it is not one, so the caller can keep the original aside. */
export function parseRecords(value: unknown): Records | null {
  if (!isDict(value) || value.version !== 1 || !isDict(value.days) || !isDict(value.practice)) return null;
  const out = empty();
  for (const [day, raw] of Object.entries(value.days)) {
    if (!isDay(day) || !isDict(raw)) continue;
    const { am, now, pm, again } = raw;
    out.days[day] = tidy<Day>({
      am: isDict(am) ? tidy<Morning>({ do: text(am.do), shake: text(am.shake), then: text(am.then), done: flag(am.done) }) : undefined,
      now: Array.isArray(now) ? now.filter(isDict).filter((m) => typeof m.at === 'string' && /^\d\d:\d\d$/.test(m.at)).map((m) => tidy<Moment>({ at: m.at as string, what: text(m.what), act: text(m.act), done: flag(m.done) })) : undefined,
      pm: isDict(pm) ? tidy<Evening>({
        four: indexes(pm.four), none: flag(pm.none), when: text(pm.when), good: text(pm.good), thought: text(pm.thought), feel: indexes(pm.feel),
        worry: index(pm.worry), did: text(pm.did), learned: text(pm.learned), next: text(pm.next), done: flag(pm.done),
      }) : undefined,
      again: Array.isArray(again) ? again.filter(isDict).filter((a) => isDay(a.on)).map((a) => tidy({ on: a.on as string, text: text(a.text) })) : undefined,
    });
  }
  for (const [key, raw] of Object.entries(value.practice)) {
    if (/^\d+-\d+$/.test(key) && isDict(raw)) out.practice[key] = tidy<Practice>({ text: text(raw.text), pick: indexes(raw.pick), seen: flag(raw.seen) });
  }
  return out;
}

/** Adds the days and practice this browser does not have; what is here is never replaced. */
export function merge(here: Records, file: Records): { records: Records; added: number; kept: number } {
  const records: Records = { version: 1, days: { ...file.days, ...here.days }, practice: { ...file.practice, ...here.practice } };
  const days = Object.keys(file.days);
  return { records, added: days.filter((d) => !(d in here.days)).length, kept: days.filter((d) => d in here.days).length };
}

const written = (r: Records) => Object.keys(r.days).sort();
/** Whole days since the first one written; 0 before anything is. */
export function dayNumber(r: Records, today: string): number {
  const first = written(r)[0];
  return first ? Math.max(0, daysBetween(first, today)) : 0;
}

export const learnedDays = (r: Records): string[] => written(r).filter((d) => r.days[d].pm?.learned?.trim()).reverse();
/** The sentence as it was last rewritten. */
export const sentence = (d: Day): string => d.again?.filter((a) => a.text).at(-1)?.text ?? d.pm?.learned ?? '';

/** A sentence comes back 3, 7 and 21 days after it was written. */
export const COMES_BACK = [3, 7, 21] as const;
/** The oldest sentence whose time has come. */
export function comesBack(r: Records, today: string): string | undefined {
  return learnedDays(r).filter((d) => {
    const seen = r.days[d].again?.length ?? 0;
    return seen < COMES_BACK.length && daysBetween(d, today) >= COMES_BACK[seen];
  }).at(-1);
}

const minutes = (at: string) => Number(at.slice(0, 2)) * 60 + Number(at.slice(3));
/** Writes into the pause under way: the last one, unless it was finished or was left half an hour ago. */
export function writeMoment(list: readonly Moment[] = [], at: string, patch: Omit<Moment, 'at'>): Moment[] {
  const last = underWay(list, at);
  return last ? [...list.slice(0, -1), { ...last, ...patch }] : [...list, { at, ...patch }];
}
export function underWay(list: readonly Moment[] = [], at: string): Moment | undefined {
  const last = list.at(-1);
  return last && !last.done && (minutes(at) - minutes(last.at) + 1440) % 1440 < 30 ? last : undefined;
}
/** Every pause that has words, finished. */
export const settled = (list: readonly Moment[] = []): Moment[] => list.filter((m) => m.what?.trim() || m.act?.trim()).map((m) => ({ ...m, done: true }));

export const yesterdaysPlan = (r: Records, today: string): string => r.days[addDays(today, -1)]?.pm?.next?.trim() ?? '';
