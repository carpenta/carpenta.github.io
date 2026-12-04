// The practice session: pure data and the changes a tap makes. No DOM and no storage.
import { isClub, type ClubId } from './clubs';

export type Direction = 'left' | 'center' | 'right';
export const DIRECTIONS: readonly Direction[] = ['left', 'center', 'right'];

/** One club, hit in a row. `balls` counts every ball; `left`, `center` and `right` only those whose flight was checked. */
export interface Block {
  club: ClubId;
  balls: number;
  left: number;
  center: number;
  right: number;
}

export interface Session {
  version: 1;
  id: string;
  /** Local date the session started, YYYY-MM-DD. */
  date: string;
  place: string;
  /** ms. Set when the first club is chosen; the finish sheet may move it. */
  startedAt: number;
  /** ms. The last change to a ball count, the end of practice unless the finish sheet says otherwise. */
  lastBallAt: number | null;
  /** ms. Set once the session is finished and kept among past sessions. */
  endedAt: number | null;
  blocks: Block[];
  feel: string;
  stuck: string;
  next: string;
  cue: string;
}

export const MAX_BALLS = 999;
export const PLACE_MAX = 40;
export const NOTE_MAX = 400;
export const DEFAULT_PLACE = '인도어 연습장';

const pad = (n: number) => String(n).padStart(2, '0');

/** A local calendar date as YYYY-MM-DD. */
export const localDate = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const clean = (text: string, max: number): string => text.replace(/\s+/g, ' ').trim().slice(0, max);
/** Notes keep their line breaks; runs of spaces and blank lines are folded. */
export const cleanNote = (text: string): string =>
  text.replace(/\r\n?/g, '\n').split('\n').map((line) => line.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n').slice(0, NOTE_MAX);

export function newSession(now: Date, place: string, club: ClubId, id: string): Session {
  return {
    version: 1,
    id,
    date: localDate(now),
    place: clean(place, PLACE_MAX) || DEFAULT_PLACE,
    startedAt: now.getTime(),
    lastBallAt: null,
    endedAt: null,
    blocks: [{ club, balls: 0, left: 0, center: 0, right: 0 }],
    feel: '',
    stuck: '',
    next: '',
    cue: '',
  };
}

export const current = (session: Session): Block => session.blocks[session.blocks.length - 1];

const tracked = (block: Block) => block.left + block.center + block.right;

const withCurrent = (session: Session, block: Block, now: number): Session => ({
  ...session,
  blocks: [...session.blocks.slice(0, -1), block],
  lastBallAt: now,
});

/** Adds (or with a negative n, takes away) balls hit without checking their flight. Never below the checked ones. */
export function addBalls(session: Session, n: number, now: number): Session {
  const block = current(session);
  const balls = Math.min(MAX_BALLS, Math.max(tracked(block), block.balls + n));
  if (balls === block.balls) return session;
  return withCurrent(session, { ...block, balls }, now);
}

/** One ball whose flight was checked: a ball and its direction. */
export function addDirection(session: Session, direction: Direction, now: number): Session {
  const block = current(session);
  if (block.balls >= MAX_BALLS) return session;
  return withCurrent(session, { ...block, balls: block.balls + 1, [direction]: block[direction] + 1 }, now);
}

/** Sets the current club's ball count directly (typed in), never below its checked balls. */
export function setBalls(session: Session, balls: number, now: number): Session {
  const block = current(session);
  const next = Math.min(MAX_BALLS, Math.max(tracked(block), Math.floor(balls)));
  if (!Number.isFinite(next) || next === block.balls) return session;
  return withCurrent(session, { ...block, balls: next }, now);
}

/**
 * Moves on to another club. A club with no balls yet is replaced instead of kept as an empty row, and choosing the club
 * already in hand changes nothing.
 */
export function switchClub(session: Session, club: ClubId): Session {
  const block = current(session);
  if (block.club === club) return session;
  if (block.balls === 0) return { ...session, blocks: [...session.blocks.slice(0, -1), { ...block, club }] };
  return { ...session, blocks: [...session.blocks, { club, balls: 0, left: 0, center: 0, right: 0 }] };
}

export interface Totals {
  balls: number;
  left: number;
  center: number;
  right: number;
  checked: number;
}

export function totals(blocks: readonly Block[]): Totals {
  const sum = { balls: 0, left: 0, center: 0, right: 0, checked: 0 };
  for (const block of blocks) {
    sum.balls += block.balls;
    sum.left += block.left;
    sum.center += block.center;
    sum.right += block.right;
  }
  sum.checked = sum.left + sum.center + sum.right;
  return sum;
}

/** Blocks with balls, the ones that count and are copied. */
export const played = (session: Session): Block[] => session.blocks.filter((block) => block.balls > 0);

/** The session's end for its time: when it was finished, else the last ball. */
export const endOf = (session: Session): number | null => session.endedAt ?? session.lastBallAt;

/** Whole minutes from start to end, or null with no end yet. */
export function minutes(session: Session): number | null {
  const end = endOf(session);
  if (end === null || end < session.startedAt) return null;
  return Math.round((end - session.startedAt) / 60_000);
}

// ---------- Reading stored values. Anything that is not exactly what this version writes is refused. ----------

const isCount = (value: unknown, max = MAX_BALLS): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max;
const isText = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max;
const isTime = (value: unknown): value is number => Number.isFinite(value) && (value as number) > 0;
const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

export function parseBlock(value: unknown): Block | null {
  if (!value || typeof value !== 'object') return null;
  const b = value as Record<string, unknown>;
  if (!isClub(b.club) || !isCount(b.balls) || !isCount(b.left) || !isCount(b.center) || !isCount(b.right)) return null;
  if (b.left + b.center + b.right > b.balls) return null;
  return { club: b.club, balls: b.balls, left: b.left, center: b.center, right: b.right };
}

export function parseSession(value: unknown): Session | null {
  if (!value || typeof value !== 'object') return null;
  const s = value as Record<string, unknown>;
  if (s.version !== 1 || !isText(s.id, 64) || !s.id || !isDate(s.date) || !isText(s.place, PLACE_MAX)) return null;
  if (!isTime(s.startedAt) || !(s.lastBallAt === null || isTime(s.lastBallAt)) || !(s.endedAt === null || isTime(s.endedAt))) return null;
  if (!Array.isArray(s.blocks) || s.blocks.length === 0 || s.blocks.length > 60) return null;
  const blocks = s.blocks.map(parseBlock);
  if (blocks.some((block) => block === null)) return null;
  for (const key of ['feel', 'stuck', 'next', 'cue'] as const) if (!isText(s[key], NOTE_MAX)) return null;
  return {
    version: 1,
    id: s.id,
    date: s.date,
    place: s.place,
    startedAt: s.startedAt,
    lastBallAt: s.lastBallAt,
    endedAt: s.endedAt,
    blocks: blocks as Block[],
    feel: s.feel as string,
    stuck: s.stuck as string,
    next: s.next as string,
    cue: s.cue as string,
  };
}

/** Past sessions: every one finished, ids unique. One bad entry makes the list unreadable, so nothing is dropped quietly. */
export function parseHistory(value: unknown): Session[] | null {
  if (!Array.isArray(value)) return null;
  const list = value.map(parseSession);
  if (list.some((s) => s === null || s.endedAt === null)) return null;
  const ids = new Set(list.map((s) => s!.id));
  if (ids.size !== list.length) return null;
  return list as Session[];
}
