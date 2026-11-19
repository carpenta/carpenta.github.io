import { COURSE_NAME_MAX, HOLES_PER_COURSE, MAX_COURSES, MAX_PENALTIES, MAX_PLAYERS, MAX_SHOTS, NAME_MAX, PARS, VENUE_MAX, type Course, type Par, type Round, type Score } from './round';

export const STORAGE_KEY = 'park-golf-note:round:v1';
/** Unreadable saved values are copied to `<prefix><timestamp>` before the round key is written. */
export const CORRUPT_PREFIX = 'park-golf-note:corrupt:';
export const MAX_CORRUPT = 3;

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

const isInt = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const isText = (v: unknown, max: number): v is string => typeof v === 'string' && [...v].length <= max;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** A real calendar date written as YYYY-MM-DD. */
function isDate(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

function parseCourse(v: unknown): Course | null {
  if (!isObject(v) || !isText(v.name, COURSE_NAME_MAX) || !Array.isArray(v.pars)) return null;
  if (v.pars.length !== HOLES_PER_COURSE || !v.pars.every((p) => PARS.includes(p as Par))) return null;
  return { name: v.name, pars: [...v.pars] as Par[] };
}

function parseScore(v: unknown): Score | null {
  if (!isObject(v) || !isInt(v.shots, 0, MAX_SHOTS) || !isInt(v.penalties, 0, MAX_PENALTIES)) return null;
  return { shots: v.shots, penalties: v.penalties };
}

/** Returns the saved round, or null when nothing valid is stored. Any value out of shape makes the whole round unreadable. */
export function parseRound(text: string | null): Round | null {
  if (!text) return null;
  let o: unknown;
  try {
    o = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(o) || o.version !== 1 || !isDate(o.date) || !isText(o.venue, VENUE_MAX)) return null;
  const { players, courses: rawCourses, scores: rawScores } = o;
  if (!Array.isArray(players) || players.length < 1 || players.length > MAX_PLAYERS || !players.every((p) => isText(p, NAME_MAX))) return null;
  if (!Array.isArray(rawCourses) || rawCourses.length < 1 || rawCourses.length > MAX_COURSES) return null;
  const courses = rawCourses.map(parseCourse);
  if (courses.some((c) => c === null)) return null;
  const holes = courses.length * HOLES_PER_COURSE;
  if (!Array.isArray(rawScores) || rawScores.length !== holes) return null;
  const scores: Score[][] = [];
  for (const row of rawScores) {
    if (!Array.isArray(row) || row.length !== players.length) return null;
    const parsed = row.map(parseScore);
    if (parsed.some((s) => s === null)) return null;
    scores.push(parsed as Score[]);
  }
  const current = isInt(o.current, 0, holes - 1) ? o.current : 0;
  const round: Round = { version: 1, date: o.date, venue: o.venue, players: [...players] as string[], courses: courses as Course[], scores, current };
  if (typeof o.lastEdited === 'number' && Number.isFinite(o.lastEdited) && o.lastEdited > 0) round.lastEdited = o.lastEdited;
  return round;
}

function store(): KV | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadRound(kv: KV | null = store()): Round | null {
  try {
    return parseRound(kv?.getItem(STORAGE_KEY) ?? null);
  } catch {
    return null;
  }
}

function corruptKeys(kv: KV): string[] {
  const keys: string[] = [];
  for (let i = 0; i < kv.length; i++) {
    const k = kv.key(i);
    if (k?.startsWith(CORRUPT_PREFIX)) keys.push(k);
  }
  return keys.sort((a, b) => Number(a.slice(CORRUPT_PREFIX.length)) - Number(b.slice(CORRUPT_PREFIX.length)));
}

/**
 * Copies a stored value this version cannot read (broken, or from a newer version) aside so it is never lost.
 * 'none': nothing unreadable is stored. 'kept': a copy exists. 'failed': it could not be copied, so the key must not be written.
 */
export function preserveUnreadable(kv: KV | null = store(), now = Date.now()): 'none' | 'kept' | 'failed' {
  if (!kv) return 'none';
  try {
    const raw = kv.getItem(STORAGE_KEY);
    if (raw === null || parseRound(raw) !== null) return 'none';
    const keys = corruptKeys(kv);
    if (keys.some((k) => kv.getItem(k) === raw)) return 'kept';
    let key = `${CORRUPT_PREFIX}${now}`;
    while (kv.getItem(key) !== null) key = `${CORRUPT_PREFIX}${++now}`;
    kv.setItem(key, raw);
    keys.push(key);
    for (const old of keys.slice(0, Math.max(0, keys.length - MAX_CORRUPT))) kv.removeItem(old);
    return 'kept';
  } catch {
    return 'failed';
  }
}

/** Asks the browser not to evict the saved round under storage pressure. Missing support and refusals are ignored. */
export function requestPersistence(nav: { storage?: { persist?: () => Promise<boolean> } } = navigator): void {
  try {
    nav.storage?.persist?.()?.catch(() => undefined);
  } catch {
    /* not supported */
  }
}

/** Saves the round. Returns false when storage is unavailable (private mode, quota) or an unreadable value could not be kept. */
export function saveRound(round: Round, kv: KV | null = store()): boolean {
  if (!kv) return false;
  if (preserveUnreadable(kv) === 'failed') return false;
  try {
    kv.setItem(STORAGE_KEY, JSON.stringify(round));
    return true;
  } catch {
    return false;
  }
}

export function clearRound(kv: KV | null = store()): void {
  if (preserveUnreadable(kv) === 'failed') return;
  try {
    kv?.removeItem(STORAGE_KEY);
  } catch {
    /* nothing stored to clear */
  }
}
