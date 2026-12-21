import { COUNTERS, HOLE_COUNT, TAGGED, analyze, finished, played, roundCourse, roundLabel, strokes, type Analysis, type Round } from './round';
import { keepAside, readRound, store } from './storage';

/** Past rounds, in the order they were kept. The round being recorded stays in its own key. */
export const HISTORY_KEY = 'fairway-note:history:v1';
/** Full rounds in the recent average. */
export const RECENT = 5;
/** Full rounds drawn in the score line. */
export const SERIES = 10;
const MAX_ID = 64;
const ENTRY_KEYS = ['id', 'endedAt', 'round'];

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

/** A round moved out of the way when the next one started. */
export interface Entry {
  /** Kept through export and import, so the same round is never added twice. */
  id: string;
  /** When it was kept, ms since the epoch. */
  endedAt: number;
  round: Round;
}

/** At least one hole counts toward the score. Only such rounds are kept. */
export function hasFinishedHole(round: Round): boolean {
  return round.holes.some((_, i) => finished(round, i));
}

/** Anything entered at all: a stroke, a penalty or a mulligan. */
export function hasRecord(round: Round): boolean {
  return round.holes.some((h) => played(h) || h.mulligan > 0);
}

/**
 * The same round however it was saved: its date and every hole's par, counts and tags, in a fixed order. A hole's
 * split (v28) comes last and only where it is known, so a round without one prints as it did before.
 */
export function fingerprint(round: Round): string {
  const holes = round.holes.map((h) =>
    [h.par, ...COUNTERS.map((k) => h[k] ?? 0), ...TAGGED.map((k) => (h.tags?.[k] ?? []).map((t) => t ?? '-').join(',')), h.obByTag ?? 0,
      ...(h.short === undefined ? [] : [`s${h.short}`])].join(':'));
  return `${round.date}|${holes.join(';')}`;
}

function newId(now: number): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  // randomUUID needs a secure context; GitHub Pages and localhost are, a plain-http preview is not.
  return `${now.toString(36)}-${Math.random().toString(36).slice(2, 10).padEnd(8, '0')}`;
}

/** A stored or imported entry, and whether reading it dropped something (unknown fields, shot details); null when it is not a past round. */
export function readEntry(v: unknown): { entry: Entry; lossy: boolean } | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string' || o.id === '' || o.id.length > MAX_ID) return null;
  if (typeof o.endedAt !== 'number' || !Number.isFinite(o.endedAt) || o.endedAt <= 0) return null;
  const read = o.round === undefined ? null : readRound(JSON.stringify(o.round));
  if (!read || !hasFinishedHole(read.round)) return null;
  const extra = Object.keys(o).some((k) => !ENTRY_KEYS.includes(k));
  return { entry: { id: o.id, endedAt: o.endedAt, round: read.round }, lossy: read.lossy || extra };
}

/** The readable entries of a stored history; `lossy` when anything in it could not be read as it is. */
export function readHistory(text: string | null): { entries: Entry[]; lossy: boolean } {
  if (text === null) return { entries: [], lossy: false };
  let list: unknown;
  try {
    list = JSON.parse(text);
  } catch {
    return { entries: [], lossy: true };
  }
  if (!Array.isArray(list)) return { entries: [], lossy: true };
  const entries: Entry[] = [];
  const ids = new Set<string>();
  let lossy = false;
  for (const item of list) {
    const read = readEntry(item);
    if (!read || ids.has(read.entry.id)) {
      lossy = true;
      continue;
    }
    ids.add(read.entry.id);
    entries.push(read.entry);
    if (read.lossy) lossy = true;
  }
  return { entries, lossy };
}

export function loadHistory(kv: KV | null = store()): Entry[] {
  try {
    return readHistory(kv?.getItem(HISTORY_KEY) ?? null).entries;
  } catch {
    return [];
  }
}

/**
 * Copies a stored history this version cannot fully read (broken, or with entries or details it does not know) aside,
 * like the round key. 'failed': it could not be copied, so the history must not be written.
 */
export function preserveHistory(kv: KV | null = store(), now = Date.now()): 'none' | 'kept' | 'failed' {
  if (!kv) return 'none';
  try {
    const raw = kv.getItem(HISTORY_KEY);
    if (raw === null || !readHistory(raw).lossy) return 'none';
    keepAside(kv, raw, now);
    return 'kept';
  } catch {
    return 'failed';
  }
}

/** Writes the history (removing the key when it is empty). False when storage refuses or an unreadable value could not be kept. */
export function saveHistory(entries: Entry[], kv: KV | null = store()): boolean {
  if (!kv) return false;
  if (preserveHistory(kv) === 'failed') return false;
  try {
    if (entries.length) kv.setItem(HISTORY_KEY, JSON.stringify(entries));
    else kv.removeItem(HISTORY_KEY);
    return true;
  } catch {
    return false;
  }
}

/** The history with this round added, or the same list when nothing on it is finished or the same round is already kept. */
export function withRound(entries: Entry[], round: Round, now = Date.now(), id = newId(now)): Entry[] {
  if (!hasFinishedHole(round)) return entries;
  const print = fingerprint(round);
  if (entries.some((e) => fingerprint(e.round) === print)) return entries;
  return [...entries, { id, endedAt: now, round }];
}

/** Keeps a round before it is replaced. 'empty': nothing on it is finished, so there is nothing to keep. */
export function archiveRound(round: Round, kv: KV | null = store(), now = Date.now()): 'kept' | 'empty' | 'failed' {
  if (!hasFinishedHole(round)) return 'empty';
  const entries = loadHistory(kv);
  const next = withRound(entries, round, now);
  if (next === entries) return 'kept';
  return saveHistory(next, kv) ? 'kept' : 'failed';
}

export function withoutEntry(entries: Entry[], id: string): Entry[] {
  return entries.filter((e) => e.id !== id);
}

/**
 * A kept round fixed (v50): the same entry, its id, keeping time and place unchanged, holding `round`; the list order
 * still follows the round's date. Null for an id not kept, or a round with nothing finished (one the history would
 * drop on reading). No mark of the fix is kept anywhere.
 */
export function replaceEntry(entries: Entry[], id: string, round: Round): Entry[] | null {
  const at = entries.findIndex((e) => e.id === id);
  if (at < 0 || !hasFinishedHole(round)) return null;
  return entries.map((e, i) => (i === at ? { ...e, round } : e));
}

/** A round just removed, back as it was in its place (v50: 되돌리기); the same list when its id is kept again already. */
export function restoreEntry(entries: Entry[], entry: Entry, at: number): Entry[] {
  if (entries.some((e) => e.id === entry.id)) return entries;
  return [...entries.slice(0, at), entry, ...entries.slice(at)];
}

/** Adds incoming entries unless their id or the same round is already kept. */
export function mergeEntries(entries: Entry[], incoming: Entry[]): { entries: Entry[]; imported: number; skipped: number } {
  const ids = new Set(entries.map((e) => e.id));
  const prints = new Set(entries.map((e) => fingerprint(e.round)));
  const out = [...entries];
  let imported = 0;
  let skipped = 0;
  for (const e of incoming) {
    const print = fingerprint(e.round);
    if (ids.has(e.id) || prints.has(print)) {
      skipped += 1;
      continue;
    }
    ids.add(e.id);
    prints.add(print);
    out.push(e);
    imported += 1;
  }
  return { entries: out, imported, skipped };
}

/** Newest first: by the day the round was played, then by when it was kept. */
export function newestFirst(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => (a.round.date === b.round.date ? b.endedAt - a.endedAt : a.round.date < b.round.date ? 1 : -1));
}

export interface Average {
  rounds: number;
  strokes: number;
  toPar: number;
  /** Putts per round. */
  putts: number;
  /** OB per round. */
  ob: number;
  /** Greens in regulation, percent of holes. */
  gir: number;
  /** Rounds recorded hole by hole (v44): OB is averaged over these, never over entered rounds. */
  recorded: number;
  /**
   * Rounds whose putts and greens make the averages: those recorded hole by hole and, since v50 (B1), the entered ones
   * with putts on every hole.
   */
  putted: number;
}

export interface Trends {
  rounds: number;
  /** Rounds with all 18 holes finished. Only these are averaged, so a short round never lowers the average. */
  full: number;
  all: Average | null;
  /** The latest RECENT full rounds, once there are more full rounds than that. */
  recent: Average | null;
  /** Strokes of the latest SERIES full rounds, oldest first. */
  series: number[];
  /** Their days (YYYY-MM-DD), in the same order: the line's first and last dates (v32). */
  dates: string[];
  /** Which of them were entered as strokes only (v44): drawn as open dots. */
  entered: boolean[];
}

function average(list: Analysis[]): Average | null {
  if (!list.length) return null;
  const sum = (f: (a: Analysis) => number, of = list) => of.reduce((s, a) => s + f(a), 0);
  // v44: an entered round knows strokes only, so it counts toward strokes and par, not putts, OB or greens. v50 (B1, "넣은
  // 만큼 쓰기"): one with putts on every hole counts toward putts and greens too; OB is never entered.
  const rec = list.filter((a) => !a.entered);
  const putted = list.filter((a) => !a.entered || a.puttHoles === a.totals.holes);
  const holes = sum((a) => a.totals.holes, putted);
  return {
    rounds: list.length,
    strokes: sum((a) => a.totals.strokes) / list.length,
    toPar: sum((a) => a.toPar) / list.length,
    putts: putted.length ? sum((a) => a.totals.putts, putted) / putted.length : 0,
    ob: rec.length ? sum((a) => a.totals.ob, rec) / rec.length : 0,
    gir: holes ? (sum((a) => a.girHoles, putted) / holes) * 100 : 0,
    recorded: rec.length,
    putted: putted.length,
  };
}

export function trends(entries: Entry[]): Trends {
  const fullEntries = newestFirst(entries).map((e) => ({ day: e.round.date, a: analyze(e.round) })).filter(({ a }) => a.totals.holes === HOLE_COUNT);
  const full = fullEntries.map(({ a }) => a);
  const latest = fullEntries.slice(0, SERIES).reverse();
  return {
    rounds: entries.length,
    full: full.length,
    all: average(full),
    recent: full.length > RECENT ? average(full.slice(0, RECENT)) : null,
    series: latest.map(({ a }) => a.totals.strokes),
    dates: latest.map(({ day }) => day),
    entered: latest.map(({ a }) => a.entered),
  };
}

/** The past rounds of one month (v62), for the list's month headings. */
export interface MonthGroup {
  year: number;
  month: number;
  /** Newest first, as the list. */
  entries: Entry[];
  rounds: number;
  /** Rounds with all 18 holes finished: only these make the average, as in the trends. */
  full: number;
  /** Their mean strokes; null when the month has none. */
  average: number | null;
}

/** The kept rounds by the month they were played, newest month first. */
export function monthGroups(entries: Entry[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const e of newestFirst(entries)) {
    const [year, month] = e.round.date.split('-').map(Number);
    let g = groups[groups.length - 1];
    if (!g || g.year !== year || g.month !== month) groups.push((g = { year, month, entries: [], rounds: 0, full: 0, average: null }));
    g.entries.push(e);
  }
  for (const g of groups) {
    const full = g.entries.map((e) => analyze(e.round)).filter((a) => a.totals.holes === HOLE_COUNT);
    g.rounds = g.entries.length;
    g.full = full.length;
    g.average = full.length ? full.reduce((s, a) => s + a.totals.strokes, 0) / full.length : null;
  }
  return groups;
}

/** This round against the kept rounds on the same course (v61), for the round summary. */
export interface CourseRecord {
  /** This round's place among the rounds on this course: the kept ones, then this. */
  nth: number;
  /** The fewest strokes in a whole round on this course, this one included. */
  best: number;
  /** Strokes per whole round on this course, this one included. */
  average: number;
  /** This round beats every whole round kept before it (a tie is not new). */
  newBest: boolean;
}

/**
 * The same course: the bundled course by id, a course typed in by hand by name, both nines, and the number of holes,
 * so a 9-hole round is compared with 9-hole rounds on the same nine. Rounds kept before courses could be chosen are
 * the default course, as everywhere (`roundCourse`).
 */
function courseKey(round: Round): string {
  const c = roundCourse(round);
  return JSON.stringify([c.id ?? `name:${c.name}`, c.front, c.back, round.holes.length]);
}

/** Every hole of the round counts toward its score: only such rounds make a best and an average. */
function whole(round: Round): number | null {
  const a = analyze(round);
  return a.totals.holes === round.holes.length ? a.totals.strokes : null;
}

/**
 * The record of `round` on its course, or null when there is nothing to compare: this round has a hole not counted, or
 * no whole round is kept on the course yet. Entered rounds (strokes only, v44) are whole rounds like any other (the
 * user's call). A kept round with holes missing still counts toward the nth. This round is never counted twice, even
 * when a copy of it is already kept.
 */
export function courseRecord(entries: Entry[], round: Round): CourseRecord | null {
  const mine = whole(round);
  if (mine === null) return null;
  const key = courseKey(round);
  const self = fingerprint(round);
  const same = entries.filter((e) => courseKey(e.round) === key && fingerprint(e.round) !== self);
  const before = same.map((e) => whole(e.round)).filter((n): n is number => n !== null);
  if (!before.length) return null;
  const all = [...before, mine];
  return {
    nth: same.length + 1,
    best: Math.min(...all),
    average: all.reduce((s, n) => s + n, 0) / all.length,
    newBest: mine < Math.min(...before),
  };
}

/**
 * The strokes hole `hole` (by index) took last time (v63), for 기록's fact row: from the newest kept round on the same
 * course that recorded this hole, so a round that left it empty is passed over (the user's call), or null when there is
 * none. Entered rounds (strokes only, v44) count like any other. This round is never its own last time, nor is one
 * played on a later day (a past round looked at again, or a phone whose date was wrong).
 */
export function lastOnHole(entries: Entry[], round: Round, hole: number): number | null {
  const key = courseKey(round);
  const self = fingerprint(round);
  const last = newestFirst(entries).find((e) =>
    e.round.date <= round.date && courseKey(e.round) === key && finished(e.round, hole) && fingerprint(e.round) !== self);
  return last ? strokes(last.round.holes[hole]) : null;
}

/** The course shown for a past round, as the page shows it: its own course, or Everis 새별·레이크 for rounds saved before courses could be chosen. */
export function courseName(round: Round): string {
  return roundLabel(round);
}
