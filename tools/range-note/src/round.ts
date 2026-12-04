// The virtual nine holes (v10), 실전 모드: a course to play at the range, a ball a shot, the club changing as it does on
// a course. Clubs practised in a mixed order hold up better than a block of one club (contextual interference; sources
// in docs/DESIGN.md). Pure.
import type { ClubId } from './clubs';

export interface Shot {
  club: ClubId;
  /** The distance to play in metres: the hole's length from the tee of a par 4 or 5, what is left for the others. */
  meters: number;
  /** What the shot is for, one line. */
  aim: string;
}

export interface Hole {
  par: 3 | 4 | 5;
  shots: Shot[];
}

const drive = (meters: number): Shot => ({ club: 'dr', meters, aim: '티샷 · 페어웨이 가운데로' });
const onto = (club: ClubId, meters: number): Shot => ({ club, meters, aim: `${meters}m · 그린으로` });
const layUp = (club: ClubId, meters: number): Shot => ({ club, meters, aim: `${meters}m · 그린 앞 100m까지` });
const near = (club: ClubId, meters: number): Shot => ({ club, meters, aim: `${meters}m · 핀에 붙이기` });

/** Nine holes, par 36: 23 shots from the tee to around the green, no putts, a range having no green to putt on. */
export const NINE: readonly Hole[] = [
  { par: 4, shots: [drive(360), onto('7i', 140), near('aw', 30)] },
  { par: 4, shots: [drive(340), onto('9i', 120)] },
  { par: 3, shots: [onto('7i', 150), near('sw', 20)] },
  { par: 5, shots: [drive(480), layUp('ut', 180), onto('pw', 100)] },
  { par: 4, shots: [drive(380), onto('6i', 160), near('aw', 40)] },
  { par: 3, shots: [onto('9i', 130)] },
  { par: 4, shots: [drive(320), onto('pw', 100), near('sw', 15)] },
  { par: 5, shots: [drive(500), layUp('3w', 200), onto('9i', 110)] },
  { par: 4, shots: [drive(350), onto('8i', 130), near('aw', 30)] },
];

export const NINE_SHOTS = NINE.reduce((sum, hole) => sum + hole.shots.length, 0);

/** An order of the holes: every one once. */
export const isOrder = (value: unknown, length: number): value is number[] =>
  Array.isArray(value) && value.length === length && new Set(value).size === length && value.every((v) => Number.isInteger(v) && v >= 0 && v < length);

/** The holes in a new order, shuffled with the random numbers given (Math.random in the page). */
export function shuffle(length: number, random: () => number): number[] {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
