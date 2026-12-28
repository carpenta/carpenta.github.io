// The practice session: pure data and the changes a tap makes. No DOM and no storage.
import { isClub, type ClubId } from './clubs';
import { findRoutine } from './routines';
import { isOrder, NINE, type Hole, type Shot } from './round';

export type Direction = 'left' | 'center' | 'right';
export const DIRECTIONS: readonly Direction[] = ['left', 'center', 'right'];

/** What went wrong with a ball (v4): 뒤땅 (fat), 탑볼 (topped), 생크 (shank). */
export type Miss = 'fat' | 'top' | 'shank';
export const MISSES: readonly Miss[] = ['fat', 'top', 'shank'];

/**
 * One club, hit in a row. `balls` counts every ball; `left`, `center` and `right` only those whose flight was checked,
 * and `fat`, `top` and `shank` those that were mishit (v4). A ball is tagged once: a direction or a mishit.
 */
export interface Block {
  club: ClubId;
  balls: number;
  left: number;
  center: number;
  right: number;
  fat: number;
  top: number;
  shank: number;
}

const emptyBlock = (club: ClubId): Block => ({ club, balls: 0, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0 });

/** 느낀 점 (what was felt) or 고칠 점 (what to fix): a note written while practising (v3). */
export type NoteKind = 'feel' | 'fix';

export interface Note {
  kind: NoteKind;
  text: string;
  /** The club in hand when it was written. */
  club: ClubId;
  /** ms, when it was written: also its name within the session, so no two share one. */
  at: number;
}

/**
 * Version 2 (v3 of the app) adds `notes`. A version 1 record, written before notes, reads as one with none; this
 * version writes only version 2, under new keys (storage.ts), so an earlier copy of the app never drops them.
 */
export interface Session {
  version: 2;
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
  /** The preset routine being followed (v5) and its step, the steps' length once it is over; null for free practice. */
  routine: { id: string; step: number } | null;
  /** The one goal set for the session (v9), or null. */
  goal: Goal | null;
  /** The virtual nine holes being played (v10), or null. */
  round: Round | null;
  /** Written while practising, in the order written. */
  notes: Note[];
}

export const MAX_BALLS = 999;
export const PLACE_MAX = 40;
export const NOTE_MAX = 400;
export const NOTES_MAX = 50;
export const DEFAULT_PLACE = '인도어 연습장';

const pad = (n: number) => String(n).padStart(2, '0');

/** A local calendar date as YYYY-MM-DD. */
export const localDate = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const clean = (text: string, max: number): string => text.replace(/\s+/g, ' ').trim().slice(0, max);
/** Notes keep their line breaks; runs of spaces and blank lines are folded. */
export const cleanNote = (text: string): string =>
  text.replace(/\r\n?/g, '\n').split('\n').map((line) => line.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n').slice(0, NOTE_MAX);

export function newSession(now: Date, place: string, club: ClubId, id: string, routineId?: string): Session {
  return {
    version: 2,
    id,
    date: localDate(now),
    place: clean(place, PLACE_MAX) || DEFAULT_PLACE,
    startedAt: now.getTime(),
    lastBallAt: null,
    endedAt: null,
    blocks: [emptyBlock(club)],
    feel: '',
    stuck: '',
    next: '',
    cue: '',
    notes: [],
    routine: routineId && findRoutine(routineId) ? { id: routineId, step: 0 } : null,
    goal: null,
    round: null,
  };
}

/**
 * Keeps what was felt or what to fix, folded as notes are, with the club in hand and the time; null for an empty note
 * or past the cap. Balls, clubs and the practice time stay as they were. Two notes in one millisecond get two times.
 */
export function addNote(session: Session, kind: NoteKind, text: string, now: number): Session | null {
  const written = cleanNote(text);
  if (!written || session.notes.length >= NOTES_MAX) return null;
  const at = Math.max(now, ...session.notes.map((note) => note.at + 1));
  return { ...session, notes: [...session.notes, { kind, text: written, club: inHand(session), at }] };
}

/** Takes away the note written at `at`. */
export const removeNote = (session: Session, at: number): Session => ({ ...session, notes: session.notes.filter((note) => note.at !== at) });

export const current = (session: Session): Block => session.blocks[session.blocks.length - 1];

/** Balls tagged one way or another: a checked direction or a mishit. A count never falls below them. */
const tracked = (block: Block) => block.left + block.center + block.right + block.fat + block.top + block.shank;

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

/** One ball that went wrong (v4): a ball and its mishit, 뒤땅, 탑볼 or 생크. */
export function addMiss(session: Session, miss: Miss, now: number): Session {
  const block = current(session);
  if (block.balls >= MAX_BALLS) return session;
  return withCurrent(session, { ...block, balls: block.balls + 1, [miss]: block[miss] + 1 }, now);
}

/** Sets the current club's ball count directly (typed in), never below its tagged balls. */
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
  return { ...session, blocks: [...session.blocks, emptyBlock(club)] };
}

export interface Totals {
  balls: number;
  left: number;
  center: number;
  right: number;
  checked: number;
  fat: number;
  top: number;
  shank: number;
  missed: number;
}

export function totals(blocks: readonly Block[]): Totals {
  const sum = { balls: 0, left: 0, center: 0, right: 0, checked: 0, fat: 0, top: 0, shank: 0, missed: 0 };
  for (const block of blocks) {
    sum.balls += block.balls;
    sum.left += block.left;
    sum.center += block.center;
    sum.right += block.right;
    sum.fat += block.fat;
    sum.top += block.top;
    sum.shank += block.shank;
  }
  sum.checked = sum.left + sum.center + sum.right;
  sum.missed = sum.fat + sum.top + sum.shank;
  return sum;
}

/** Where a routine stands (v5): its step, the club and number of balls it asks for, and how many have been hit. */
export interface StepState {
  index: number;
  count: number;
  club: ClubId;
  target: number;
  balls: number;
  focus: string;
  done: boolean;
}

/** The routine's current step, counted by the balls hit with its club in the club in hand's block; null once over. */
export function routineStep(session: Session): StepState | null {
  const routine = session.routine ? findRoutine(session.routine.id) : null;
  const step = routine && session.routine ? routine.steps[session.routine.step] : undefined;
  if (!routine || !session.routine || !step) return null;
  const block = current(session);
  const balls = block.club === step.club ? block.balls : 0;
  return { index: session.routine.step, count: routine.steps.length, club: step.club, target: step.balls, balls, focus: step.focus, done: balls >= step.balls };
}

/**
 * A step on the display (v26): a cell a ball, so how far the step has come reads at a glance from the swing, up to
 * 25 cells; a longer step (a routine made on the phone takes up to 100 balls) shares 25 out, a cell lit at each share.
 */
export const STEP_CELLS_MAX = 25;

export function stepLights(balls: number, target: number): { cells: number; lit: number } {
  const cells = Math.max(1, Math.min(target, STEP_CELLS_MAX));
  const lit = Math.floor((Math.min(Math.max(balls, 0), target) * cells) / Math.max(target, 1));
  return { cells, lit };
}

/** How the keys name what went wrong or where a ball went. */
const TAG_WORDS: Readonly<Record<Direction | Miss, string>> = { left: '왼쪽', center: '가운데', right: '오른쪽', fat: '뒤땅', top: '탑볼', shank: '생크' };
const TAGS: readonly (Direction | Miss)[] = [...DIRECTIONS, ...MISSES];

/**
 * What 되돌리기 would take back (v26), a word for its key: `before` is the session as it was before the last change.
 * A routine's step moved on (its club taken up with it) is 단계; a ball tapped is its direction or its mishit; balls
 * added, typed or taken away are their number (+10, -5); a change with no ball is a club changed (클럽), in the round
 * (v10) the club for a shot.
 */
export function undoWord(before: Session, after: Session): string {
  if ((before.routine?.step ?? -1) !== (after.routine?.step ?? -1)) return '단계';
  const was = totals(before.blocks);
  const is = totals(after.blocks);
  const balls = is.balls - was.balls;
  const tagged = TAGS.filter((tag) => is[tag] !== was[tag]);
  if (balls === 1 && tagged.length === 1 && is[tagged[0]] - was[tagged[0]] === 1) return TAG_WORDS[tagged[0]];
  if (balls > 0) return `+${balls}`;
  if (balls < 0) return `-${-balls}`;
  return '클럽';
}

/** Moves on to the routine's next step and takes up its club; past the last step the routine is over. */
export function nextStep(session: Session): Session {
  const routine = session.routine ? findRoutine(session.routine.id) : null;
  if (!routine || !session.routine || session.routine.step >= routine.steps.length) return session;
  const step = session.routine.step + 1;
  const moved: Session = { ...session, routine: { id: routine.id, step } };
  const next = routine.steps[step];
  if (!next) return moved;
  // A step on the club already in hand starts a row of its own (v8), so its balls count from none: a routine made on
  // the phone may ask for one club twice in a row.
  const block = current(moved);
  return block.club === next.club && block.balls > 0 ? { ...moved, blocks: [...moved.blocks, emptyBlock(next.club)] } : switchClub(moved, next.club);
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

/** A block of a version 2 record carries its mishits; one of a version 1 record, written before them, carries none. */
export function parseBlock(value: unknown, version: 1 | 2 = 2): Block | null {
  if (!value || typeof value !== 'object') return null;
  const b = value as Record<string, unknown>;
  if (!isClub(b.club) || !isCount(b.balls) || !isCount(b.left) || !isCount(b.center) || !isCount(b.right)) return null;
  let misses = { fat: 0, top: 0, shank: 0 };
  if (version === 1) {
    if (MISSES.some((miss) => miss in b)) return null;
  } else {
    if (!isCount(b.fat) || !isCount(b.top) || !isCount(b.shank)) return null;
    misses = { fat: b.fat, top: b.top, shank: b.shank };
  }
  if (b.left + b.center + b.right + misses.fat + misses.top + misses.shank > b.balls) return null;
  return { club: b.club, balls: b.balls, left: b.left, center: b.center, right: b.right, ...misses };
}

export function parseNote(value: unknown): Note | null {
  if (!value || typeof value !== 'object') return null;
  const n = value as Record<string, unknown>;
  if ((n.kind !== 'feel' && n.kind !== 'fix') || !isText(n.text, NOTE_MAX) || !n.text || !isClub(n.club) || !isTime(n.at)) return null;
  return { kind: n.kind, text: n.text, club: n.club, at: n.at };
}

/** A version 2 record's notes, or [] for a version 1 record (written before notes, so it may carry none). */
function parseNotes(s: Record<string, unknown>): Note[] | null {
  if (s.version === 1) return 'notes' in s ? null : [];
  if (!Array.isArray(s.notes) || s.notes.length > NOTES_MAX) return null;
  const notes = s.notes.map(parseNote);
  if (notes.some((note) => note === null)) return null;
  if (new Set(notes.map((note) => note!.at)).size !== notes.length) return null;
  return notes as Note[];
}

export function parseSession(value: unknown): Session | null {
  if (!value || typeof value !== 'object') return null;
  const s = value as Record<string, unknown>;
  if ((s.version !== 1 && s.version !== 2) || !isText(s.id, 64) || !s.id || !isDate(s.date) || !isText(s.place, PLACE_MAX)) return null;
  if (!isTime(s.startedAt) || !(s.lastBallAt === null || isTime(s.lastBallAt)) || !(s.endedAt === null || isTime(s.endedAt))) return null;
  if (!Array.isArray(s.blocks) || s.blocks.length === 0 || s.blocks.length > 60) return null;
  const blocks = s.blocks.map((block) => parseBlock(block, s.version as 1 | 2));
  if (blocks.some((block) => block === null)) return null;
  for (const key of ['feel', 'stuck', 'next', 'cue'] as const) if (!isText(s[key], NOTE_MAX)) return null;
  const notes = parseNotes(s);
  if (!notes) return null;
  const routine = parseRoutine(s);
  if (routine === undefined) return null;
  const goal = parseGoal(s);
  if (goal === undefined) return null;
  const round = parseRound(s);
  if (round === undefined) return null;
  return {
    version: 2,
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
    notes,
    routine,
    goal,
    round,
  };
}

/**
 * A version 2 record's routine (null for free practice), or undefined when unreadable; a version 1 record has none. A
 * routine this version does not know, a later one's preset, is kept as it is and followed by none of the screens, so a
 * past session never becomes unreadable for a preset renamed or taken away; one it knows may not be past its end.
 */
function parseRoutine(s: Record<string, unknown>): Session['routine'] | undefined {
  if (s.version === 1) return 'routine' in s ? undefined : null;
  if (s.routine === null) return null;
  if (!s.routine || typeof s.routine !== 'object') return undefined;
  const r = s.routine as Record<string, unknown>;
  if (!isText(r.id, 64) || !r.id || !Number.isInteger(r.step) || (r.step as number) < 0) return undefined;
  const known = findRoutine(r.id);
  if (known && (r.step as number) > known.steps.length) return undefined;
  return { id: r.id, step: r.step as number };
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

// ---------- A goal for the session (v9) ----------

/** Fewer mishits (뒤땅, 탑볼 and 생크 per ball), or more to the middle (of the balls whose direction was checked). */
export type GoalKind = 'miss' | 'center';

/** One goal for a session: what to measure, for one club or every club (''), and the percentage to reach. */
export interface Goal {
  kind: GoalKind;
  club: ClubId | '';
  target: number;
}

/** Sets the session's goal, or takes it away (null). */
export const setGoal = (session: Session, goal: Goal | null): Session => ({ ...session, goal });

export interface GoalResult {
  /** The balls that count (the mishits, or the balls to the middle) and what they are counted out of. */
  count: number;
  of: number;
  /** The percentage, rounded, and whether it meets the goal; both null before there is anything to count. */
  value: number | null;
  met: boolean | null;
}

/** Where a goal stands on these blocks: mishits per ball at most the target, or the middle's share of the checked balls
 * at least the target, for the goal's club or for every club. */
export function goalResult(blocks: readonly Block[], goal: Goal): GoalResult {
  let count = 0;
  let of = 0;
  for (const block of blocks) {
    if (goal.club && block.club !== goal.club) continue;
    if (goal.kind === 'miss') {
      count += block.fat + block.top + block.shank;
      of += block.balls;
    } else {
      count += block.center;
      of += block.left + block.center + block.right;
    }
  }
  if (of === 0) return { count, of, value: null, met: null };
  const value = Math.round((count / of) * 100);
  return { count, of, value, met: goal.kind === 'miss' ? value <= goal.target : value >= goal.target };
}

/** A record's goal: none in a version 1 record, and none in a version 2 record written before goals (v3 to v8). */
function parseGoal(s: Record<string, unknown>): Goal | null | undefined {
  if (s.version === 1) return 'goal' in s ? undefined : null;
  if (s.goal === undefined || s.goal === null) return null;
  if (typeof s.goal !== 'object') return undefined;
  const g = s.goal as Record<string, unknown>;
  if ((g.kind !== 'miss' && g.kind !== 'center') || !(g.club === '' || isClub(g.club))) return undefined;
  if (!Number.isInteger(g.target) || (g.target as number) < 0 || (g.target as number) > 100) return undefined;
  return { kind: g.kind, club: g.club as ClubId | '', target: g.target as number };
}

// ---------- The virtual nine holes (v10) ----------

/** How a shot of the round went: a direction, a mishit, or plain (the ball counted, nothing tagged). */
export type Outcome = Direction | Miss | 'plain';
export const OUTCOMES: readonly Outcome[] = ['left', 'center', 'right', 'fat', 'top', 'shank', 'plain'];
export type Tally = Record<Outcome, number>;

export interface Round {
  course: 'nine';
  /** The holes' order this lap, shuffled each lap. */
  order: number[];
  /** Where the lap stands: the place in the order (its length once the lap is over), and the shot in that hole. */
  hole: number;
  shot: number;
  /** This shot's club when it was changed from the course's, else null. */
  club: ClubId | null;
  /** The round's first row: from there each club's shots go to that club's row, so rows do not alternate shot by shot. */
  from: number;
  /** Laps finished, and how every shot of the round went. */
  laps: number;
  tally: Tally;
}

const noTally = (): Tally => ({ left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0, plain: 0 });

/** Starts the nine holes in this order. The row in hand, when it is empty, becomes the round's first. */
export function beginRound(session: Session, order: number[]): Session {
  const from = current(session).balls === 0 ? session.blocks.length - 1 : session.blocks.length;
  return { ...session, round: { course: 'nine', order, hole: 0, shot: 0, club: null, from, laps: 0, tally: noTally() } };
}

export interface RoundShot {
  hole: Hole;
  /** The hole's place in the lap and the shot's in the hole, from 1. */
  holeNo: number;
  shotNo: number;
  shot: Shot;
  /** The club to hit: the course's, or the one chosen for this shot. */
  club: ClubId;
}

/** The shot to play now; null with no round, and once the lap is over. */
export function roundShot(session: Session): RoundShot | null {
  const round = session.round;
  if (!round || round.hole >= round.order.length) return null;
  const hole = NINE[round.order[round.hole]];
  const shot = hole.shots[round.shot];
  return { hole, holeNo: round.hole + 1, shotNo: round.shot + 1, shot, club: round.club ?? shot.club };
}

/** The club to hit now: the round's shot's, else the row in hand's. Notes take it. */
export const inHand = (session: Session): ClubId => roundShot(session)?.club ?? current(session).club;

/** This shot on another club; the next shot is the course's again. */
export function setShotClub(session: Session, club: ClubId): Session {
  const at = roundShot(session);
  if (!at || !session.round) return session;
  return { ...session, round: { ...session.round, club: club === at.shot.club ? null : club } };
}

/**
 * A shot played: its ball on its club's row for the round (the last row of that club with balls since the round began,
 * else the empty row in hand, else a new row), tagged with how it went; then the next shot. At the lap's end the row in
 * hand becomes the last shot's club, empty, so balls hit after the lap start a row of their own.
 */
export function playShot(session: Session, outcome: Outcome, now: number): Session {
  const at = roundShot(session);
  const round = session.round;
  if (!at || !round) return session;
  const blocks = [...session.blocks];
  let row = -1;
  for (let i = blocks.length - 1; i >= round.from; i--) {
    if (blocks[i].club === at.club && blocks[i].balls > 0) {
      row = i;
      break;
    }
  }
  if (row < 0) {
    const last = blocks.length - 1;
    if (last >= round.from && blocks[last].balls === 0) blocks[last] = emptyBlock(at.club);
    else blocks.push(emptyBlock(at.club));
    row = blocks.length - 1;
  }
  const block = blocks[row];
  if (block.balls >= MAX_BALLS) return session;
  blocks[row] = { ...block, balls: block.balls + 1, ...(outcome === 'plain' ? {} : { [outcome]: block[outcome] + 1 }) };
  let hole = round.hole;
  let shot = round.shot + 1;
  if (shot >= at.hole.shots.length) {
    hole += 1;
    shot = 0;
  }
  const over = hole >= round.order.length;
  if (over) {
    const last = blocks.length - 1;
    if (blocks[last].balls === 0) blocks[last] = emptyBlock(at.club);
    else blocks.push(emptyBlock(at.club));
  }
  const tally = { ...round.tally, [outcome]: round.tally[outcome] + 1 };
  return { ...session, blocks, lastBallAt: now, round: { ...round, hole, shot, club: null, laps: round.laps + (over ? 1 : 0), tally } };
}

/** Another lap in a new order once one is over; its rows and the tally go on. */
export function nextLap(session: Session, order: number[]): Session {
  const round = session.round;
  if (!round || round.hole < round.order.length) return session;
  return { ...session, round: { ...round, order, hole: 0, shot: 0, club: null } };
}

/**
 * A record's round: none in a version 1 record, and none in a version 2 record from before rounds (v3 to v9). A round
 * this version cannot follow (another course, an order not of its holes) is dropped with its balls kept; a malformed one
 * makes the record unreadable.
 */
function parseRound(s: Record<string, unknown>): Round | null | undefined {
  if (s.version === 1) return 'round' in s ? undefined : null;
  if (s.round === undefined || s.round === null) return null;
  if (typeof s.round !== 'object') return undefined;
  const r = s.round as Record<string, unknown>;
  const t = r.tally as Record<string, unknown> | null;
  if (!t || typeof t !== 'object' || OUTCOMES.some((k) => !isCount(t[k], 99_999))) return undefined;
  if (!isCount(r.laps, 9_999) || !isCount(r.from, 60) || !(r.club === null || isClub(r.club))) return undefined;
  if (!Number.isInteger(r.hole) || !Number.isInteger(r.shot)) return undefined;
  if (r.course !== 'nine' || !isOrder(r.order, NINE.length)) return null;
  const order = r.order as number[];
  const hole = r.hole as number;
  const shot = r.shot as number;
  const fits = hole === NINE.length ? shot === 0 : hole >= 0 && hole < NINE.length && shot >= 0 && shot < NINE[order[hole]].shots.length;
  if (!fits) return null;
  const tally = noTally();
  for (const k of OUTCOMES) tally[k] = t[k] as number;
  return { course: 'nine', order: [...order], hole, shot, club: r.club as ClubId | null, from: r.from as number, laps: r.laps as number, tally };
}
