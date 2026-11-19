/**
 * The park golf round: up to four players over nine-hole courses played in order.
 * Rules follow 대한파크골프협회 「파크골프 경기 규칙」(2024.02.05): every penalty is two strokes (제8조),
 * the total is the sum of every hole (제9조) and the next hole's order goes to the lowest previous score (제14조).
 * Course layout and colours follow 「경기용구 설치물 파크골프장 공인 및 검정 규정」(2026.07.14) 제8조·제9조.
 */

export const HOLES_PER_COURSE = 9;
export const MAX_PLAYERS = 4;
export const MAX_COURSES = 4;
export const PARS = [3, 4, 5] as const;
export type Par = (typeof PARS)[number];
export const DEFAULT_PAR: Par = 3;
export const MAX_SHOTS = 10;
export const MAX_PENALTIES = 5;
/** Every penalty in park golf is two strokes (경기규칙 제8조). */
export const PENALTY_STROKES = 2;
/** A standard nine-hole course: four par 3, four par 4 and one par 5. */
export const COURSE_PAR_STANDARD = 33;
export const NAME_MAX = 10;
export const COURSE_NAME_MAX = 10;
export const VENUE_MAX = 30;
export const COURSE_LETTERS = ['A', 'B', 'C', 'D'] as const;
export type CourseColor = 'a' | 'b' | 'c' | 'd';
/** A round left untouched this long is offered to continue or replace on load. */
export const STALE_MS = 12 * 60 * 60 * 1000;

export interface Score {
  /** Strokes played on the hole; 0 means not entered yet. */
  shots: number;
  /** Penalties on the hole, two strokes each. */
  penalties: number;
}

export interface Course {
  name: string;
  pars: Par[];
}

export interface Round {
  version: 1;
  /** Local date the round started, YYYY-MM-DD. */
  date: string;
  venue: string;
  players: string[];
  /** Courses in the order they are played. */
  courses: Course[];
  /** scores[hole][player]; hole = course × 9 + hole number − 1. */
  scores: Score[][];
  current: number;
  /** When the round was last changed, ms since the epoch. */
  lastEdited?: number;
}

export function emptyScore(): Score {
  return { shots: 0, penalties: 0 };
}

export function localDate(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const defaultName = (player: number) => `${player + 1}번`;

function newCourse(name: string): Course {
  return { name, pars: Array.from({ length: HOLES_PER_COURSE }, () => DEFAULT_PAR) };
}

function emptyScores(holes: number, players: number): Score[][] {
  return Array.from({ length: holes }, () => Array.from({ length: players }, emptyScore));
}

/** A new round for today. Given the last round, it keeps the venue, players, courses and pars and clears the scores. */
export function newRound(now = new Date(), from?: Round): Round {
  const players = from ? [...from.players] : [defaultName(0)];
  const courses = from ? from.courses.map((c) => ({ name: c.name, pars: [...c.pars] })) : [newCourse('A'), newCourse('B')];
  return {
    version: 1,
    date: localDate(now),
    venue: from?.venue ?? '',
    players,
    courses,
    scores: emptyScores(courses.length * HOLES_PER_COURSE, players.length),
    current: 0,
  };
}

/* ---------- holes and courses ---------- */

export const holeCount = (round: Round) => round.courses.length * HOLES_PER_COURSE;
export const courseIndex = (hole: number) => Math.floor(hole / HOLES_PER_COURSE);
export const holeNumber = (hole: number) => (hole % HOLES_PER_COURSE) + 1;

export function parOf(round: Round, hole: number): Par {
  return round.courses[courseIndex(hole)].pars[hole % HOLES_PER_COURSE];
}

export function coursePar(course: Course): number {
  return course.pars.reduce((sum, par) => sum + par, 0);
}

/** The standard nine-hole layout of 공인 규정 제8조: four par 3, four par 4 and one par 5. */
export function standardCourse(course: Course): boolean {
  const count = (par: Par) => course.pars.filter((p) => p === par).length;
  return course.pars.length === HOLES_PER_COURSE && count(3) === 4 && count(4) === 4 && count(5) === 1;
}

function shownName(course: Course, index: number): string {
  return course.name.trim() || COURSE_LETTERS[index] || String(index + 1);
}

/** "A코스", "가람코스"; an empty name falls back to the letter of its place. */
export function courseLabel(course: Course, index = 0): string {
  const name = shownName(course, index);
  return name.endsWith('코스') ? name : `${name}코스`;
}

/** Courses named A–D get the colour of their official hole signs (공인 규정 제9조). */
export function courseColor(course: Course, index = 0): CourseColor | null {
  const match = /^([A-Da-d])(코스)?$/.exec(shownName(course, index));
  return match ? (match[1].toLowerCase() as CourseColor) : null;
}

export function holeLabel(round: Round, hole: number): string {
  const c = courseIndex(hole);
  return `${courseLabel(round.courses[c], c)} ${holeNumber(hole)}번 홀`;
}

export function playerName(round: Round, player: number): string {
  return round.players[player]?.trim() || defaultName(player);
}

/* ---------- scores ---------- */

export const entered = (s: Score) => s.shots > 0;

/** Strokes on the card: shots plus two per penalty, once the shots are entered. */
export function strokes(s: Score): number {
  return entered(s) ? s.shots + PENALTY_STROKES * s.penalties : 0;
}

export function holeInOne(s: Score): boolean {
  return s.shots === 1 && s.penalties === 0;
}

export function holeComplete(round: Round, hole: number): boolean {
  return round.scores[hole]?.every(entered) ?? false;
}

/** Whether anything was entered at all, penalties included. */
export function hasRecords(round: Round): boolean {
  return round.scores.some((row) => row.some((s) => s.shots > 0 || s.penalties > 0));
}

function validCell(round: Round, hole: number, player: number): boolean {
  return Number.isInteger(hole) && hole >= 0 && hole < holeCount(round) && Number.isInteger(player) && player >= 0 && player < round.players.length;
}

function withScore(round: Round, hole: number, player: number, next: Score): Round {
  const scores = round.scores.slice();
  const row = scores[hole].slice();
  row[player] = next;
  scores[hole] = row;
  return { ...round, scores };
}

export function setShots(round: Round, hole: number, player: number, shots: number): Round {
  if (!validCell(round, hole, player) || !Number.isInteger(shots) || shots < 1 || shots > MAX_SHOTS) return round;
  const s = round.scores[hole][player];
  return s.shots === shots ? round : withScore(round, hole, player, { ...s, shots });
}

export function addPenalty(round: Round, hole: number, player: number): Round {
  if (!validCell(round, hole, player)) return round;
  const s = round.scores[hole][player];
  return s.penalties >= MAX_PENALTIES ? round : withScore(round, hole, player, { ...s, penalties: s.penalties + 1 });
}

export function clearScore(round: Round, hole: number, player: number): Round {
  if (!validCell(round, hole, player)) return round;
  const s = round.scores[hole][player];
  return s.shots === 0 && s.penalties === 0 ? round : withScore(round, hole, player, emptyScore());
}

/** The next player without shots on the hole: first after `after`, then from the top. −1 when everyone is entered. */
export function nextToEnter(round: Round, hole: number, after: number): number {
  const row = round.scores[hole] ?? [];
  const order = [...row.keys()];
  const later = order.filter((p) => p > after && !entered(row[p]));
  const earlier = order.filter((p) => p <= after && !entered(row[p]));
  return later[0] ?? earlier[0] ?? -1;
}

/* ---------- setup ---------- */

export function setVenue(round: Round, venue: string): Round {
  const next = [...venue.trim()].slice(0, VENUE_MAX).join('');
  return next === round.venue ? round : { ...round, venue: next };
}

export function renamePlayer(round: Round, player: number, name: string): Round {
  if (player < 0 || player >= round.players.length) return round;
  const next = [...name.trim()].slice(0, NAME_MAX).join('');
  if (next === round.players[player]) return round;
  const players = round.players.slice();
  players[player] = next;
  return { ...round, players };
}

export function renameCourse(round: Round, course: number, name: string): Round {
  if (course < 0 || course >= round.courses.length) return round;
  const next = [...name.trim()].slice(0, COURSE_NAME_MAX).join('');
  if (next === round.courses[course].name) return round;
  const courses = round.courses.slice();
  courses[course] = { ...courses[course], name: next };
  return { ...round, courses };
}

export function setPar(round: Round, hole: number, par: Par): Round {
  if (!PARS.includes(par) || !Number.isInteger(hole) || hole < 0 || hole >= holeCount(round) || parOf(round, hole) === par) return round;
  const c = courseIndex(hole);
  const courses = round.courses.slice();
  const pars = courses[c].pars.slice();
  pars[hole % HOLES_PER_COURSE] = par;
  courses[c] = { ...courses[c], pars };
  return { ...round, courses };
}

const recorded = (s: Score) => s.shots > 0 || s.penalties > 0;

/** Whether going down to `count` players would remove entered scores. */
export function lostByPlayerCount(round: Round, count: number): boolean {
  return round.scores.some((row) => row.slice(count).some(recorded));
}

export function setPlayerCount(round: Round, count: number): Round {
  if (!Number.isInteger(count) || count < 1 || count > MAX_PLAYERS || count === round.players.length) return round;
  const players = Array.from({ length: count }, (_, i) => round.players[i] ?? defaultName(i));
  const scores = round.scores.map((row) => Array.from({ length: count }, (_, i) => row[i] ?? emptyScore()));
  return { ...round, players, scores };
}

/** Whether going down to `count` courses would remove entered scores. */
export function lostByCourseCount(round: Round, count: number): boolean {
  return round.scores.slice(count * HOLES_PER_COURSE).some((row) => row.some(recorded));
}

export function setCourseCount(round: Round, count: number): Round {
  if (!Number.isInteger(count) || count < 1 || count > MAX_COURSES || count === round.courses.length) return round;
  const courses = round.courses.slice(0, count);
  while (courses.length < count) {
    const used = courses.map((c, i) => shownName(c, i).toUpperCase().replace(/코스$/, ''));
    const letter = COURSE_LETTERS.find((l) => !used.includes(l)) ?? String(courses.length + 1);
    courses.push(newCourse(letter));
  }
  const holes = count * HOLES_PER_COURSE;
  const scores = Array.from({ length: holes }, (_, h) => round.scores[h] ?? round.players.map(emptyScore));
  return { ...round, courses, scores, current: Math.min(round.current, holes - 1) };
}

export function goTo(round: Round, hole: number): Round {
  if (!Number.isInteger(hole) || hole < 0 || hole >= holeCount(round) || hole === round.current) return round;
  return { ...round, current: hole };
}

/* ---------- totals, ranking and order ---------- */

export interface Totals {
  holes: number;
  par: number;
  strokes: number;
  shots: number;
  penalties: number;
  holeInOnes: number;
}

/** A player's totals over the entered holes in [start, end). */
export function playerTotals(round: Round, player: number, start = 0, end = holeCount(round)): Totals {
  const t: Totals = { holes: 0, par: 0, strokes: 0, shots: 0, penalties: 0, holeInOnes: 0 };
  for (let hole = start; hole < end; hole++) {
    const s = round.scores[hole]?.[player];
    if (!s || !entered(s)) continue;
    t.holes += 1;
    t.par += parOf(round, hole);
    t.strokes += strokes(s);
    t.shots += s.shots;
    t.penalties += s.penalties;
    if (holeInOne(s)) t.holeInOnes += 1;
  }
  return t;
}

export interface Rank {
  player: number;
  strokes: number;
  toPar: number;
  /** 1 + the number of players with fewer strokes, so ties share a place. */
  rank: number;
  tied: boolean;
}

/**
 * Places on the holes every player has finished, lowest total first (경기규칙 제9조). Ties share a place:
 * competitions break them by their own notice (대회 규정 제9조 ②), which this note does not try to guess.
 */
export function ranking(round: Round): { holes: number; par: number; ranks: Rank[] } | null {
  if (round.players.length < 2) return null;
  const holes = [...round.scores.keys()].filter((h) => holeComplete(round, h));
  if (!holes.length) return null;
  const par = holes.reduce((sum, h) => sum + parOf(round, h), 0);
  const totals = round.players.map((_, p) => holes.reduce((sum, h) => sum + strokes(round.scores[h][p]), 0));
  const ranks = totals
    .map((total, player) => ({
      player,
      strokes: total,
      toPar: total - par,
      rank: 1 + totals.filter((t) => t < total).length,
      tied: totals.filter((t) => t === total).length > 1,
    }))
    .sort((a, b) => a.strokes - b.strokes || a.player - b.player);
  return { holes: holes.length, par, ranks };
}

/**
 * Who plays first on `hole` (경기규칙 제14조): lowest strokes on the previous hole first; a tie goes back hole by hole,
 * then to the order the players were entered (the draw on the first hole). Null on the first hole, for one player,
 * or while the previous hole is not finished by everyone.
 */
export function teeOrder(round: Round, hole: number): number[] | null {
  if (round.players.length < 2 || hole <= 0 || hole >= holeCount(round) || !holeComplete(round, hole - 1)) return null;
  const compare = (a: number, b: number) => {
    for (let h = hole - 1; h >= 0; h--) {
      if (!holeComplete(round, h)) continue;
      const diff = strokes(round.scores[h][a]) - strokes(round.scores[h][b]);
      if (diff !== 0) return diff;
    }
    return a - b;
  };
  return [...round.players.keys()].sort(compare);
}

/* ---------- analysis ---------- */

export type ScoreName = 'hio' | 'eagle' | 'birdie' | 'par' | 'bogey' | 'double' | 'triple';
export const SCORE_LABELS: Record<ScoreName, string> = {
  hio: '홀인원',
  eagle: '이글 이하',
  birdie: '버디',
  par: '파',
  bogey: '보기',
  double: '더블 보기',
  triple: '트리플 이상',
};

/** The distribution bucket of a score; hole-in-ones are counted apart from eagles. */
export function scoreName(s: Score, par: Par): ScoreName {
  if (holeInOne(s)) return 'hio';
  const diff = strokes(s) - par;
  if (diff <= -2) return 'eagle';
  if (diff === -1) return 'birdie';
  if (diff === 0) return 'par';
  if (diff === 1) return 'bogey';
  if (diff === 2) return 'double';
  return 'triple';
}

/** The word shown for one hole: 홀인원, 알바트로스, 이글, …, or the number over par past a triple bogey. */
export function scoreWord(s: Score, par: Par): string {
  if (holeInOne(s)) return '홀인원';
  const diff = strokes(s) - par;
  const words: Record<number, string> = { [-2]: '이글', [-1]: '버디', 0: '파', 1: '보기', 2: '더블 보기', 3: '트리플 보기' };
  if (diff <= -3) return '알바트로스';
  return words[diff] ?? `+${diff}`;
}

export interface PlayerAnalysis {
  player: number;
  totals: Totals;
  toPar: number;
  byCourse: Totals[];
  distribution: Record<ScoreName, number>;
  byPar: { par: Par; holes: number; average: number }[];
  /** Holes (indexes) holed in one. */
  holeInOnes: number[];
  best: { hole: number; toPar: number } | null;
  worst: { hole: number; toPar: number } | null;
}

export function analyzePlayer(round: Round, player: number): PlayerAnalysis {
  const totals = playerTotals(round, player);
  const distribution: Record<ScoreName, number> = { hio: 0, eagle: 0, birdie: 0, par: 0, bogey: 0, double: 0, triple: 0 };
  const sums = new Map<Par, { holes: number; strokes: number }>(PARS.map((par) => [par, { holes: 0, strokes: 0 }]));
  const holeInOnes: number[] = [];
  let best: { hole: number; toPar: number } | null = null;
  let worst: { hole: number; toPar: number } | null = null;
  round.scores.forEach((row, hole) => {
    const s = row[player];
    if (!entered(s)) return;
    const par = parOf(round, hole);
    const diff = strokes(s) - par;
    distribution[scoreName(s, par)] += 1;
    const sum = sums.get(par)!;
    sum.holes += 1;
    sum.strokes += strokes(s);
    if (holeInOne(s)) holeInOnes.push(hole);
    if (!best || diff < best.toPar) best = { hole, toPar: diff };
    if (!worst || diff > worst.toPar) worst = { hole, toPar: diff };
  });
  // With every hole at the same score against par there is no best or worst hole to point at.
  const spread = best !== null && worst !== null && (best as { toPar: number }).toPar !== (worst as { toPar: number }).toPar;
  return {
    player,
    totals,
    toPar: totals.strokes - totals.par,
    byCourse: round.courses.map((_, c) => playerTotals(round, player, c * HOLES_PER_COURSE, (c + 1) * HOLES_PER_COURSE)),
    distribution,
    byPar: PARS.map((par) => {
      const sum = sums.get(par)!;
      return { par, holes: sum.holes, average: sum.holes ? sum.strokes / sum.holes : 0 };
    }),
    holeInOnes,
    best: spread ? best : null,
    worst: spread ? worst : null,
  };
}

export function formatToPar(n: number): string {
  if (n === 0) return 'E';
  return n > 0 ? `+${n}` : `${n}`;
}

/** A round with entries whose last edit is half a day old, or, without lastEdited, one started on an earlier day. */
export function isStale(round: Round, now = new Date()): boolean {
  if (!hasRecords(round)) return false;
  if (round.lastEdited !== undefined) return now.getTime() - round.lastEdited >= STALE_MS;
  return round.date !== localDate(now);
}
