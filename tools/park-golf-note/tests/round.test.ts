import { describe, expect, it } from 'vitest';
import {
  COURSE_PAR_STANDARD,
  MAX_PENALTIES,
  MAX_SHOTS,
  STALE_MS,
  addPenalty,
  analyzePlayer,
  clearScore,
  courseColor,
  courseLabel,
  coursePar,
  entered,
  formatToPar,
  goTo,
  hasRecords,
  holeComplete,
  holeCount,
  holeInOne,
  holeLabel,
  isStale,
  lostByCourseCount,
  lostByPlayerCount,
  newRound,
  nextToEnter,
  parOf,
  playerName,
  playerTotals,
  ranking,
  renameCourse,
  renamePlayer,
  scoreName,
  scoreWord,
  setCourseCount,
  setPar,
  setPlayerCount,
  setShots,
  setVenue,
  standardCourse,
  strokes,
  teeOrder,
  type Round,
} from '../src/round';

const DAY = new Date(2026, 10, 19, 9, 30);

/** A round with `players` people over `courses` nine-hole courses, all par 3. */
function round(players = 1, courses = 2): Round {
  return setCourseCount(setPlayerCount(newRound(DAY), players), courses);
}

/** Enters shots for each player on a hole, in player order. */
function play(r: Round, hole: number, shots: number[]): Round {
  return shots.reduce((acc, n, player) => setShots(acc, hole, player, n), r);
}

describe('new round', () => {
  it('starts with one player, courses A and B at par 3 and no scores', () => {
    const r = newRound(DAY);
    expect(r).toMatchObject({ version: 1, date: '2026-11-19', venue: '', players: ['1번'], current: 0 });
    expect(r.courses.map((c) => c.name)).toEqual(['A', 'B']);
    expect(r.courses.every((c) => c.pars.length === 9 && c.pars.every((p) => p === 3))).toBe(true);
    expect(holeCount(r)).toBe(18);
    expect(r.scores).toHaveLength(18);
    expect(r.scores.every((row) => row.length === 1 && row[0].shots === 0 && row[0].penalties === 0)).toBe(true);
    expect(r.lastEdited).toBeUndefined();
    expect(hasRecords(r)).toBe(false);
  });

  it('carries the venue, players, courses and pars over from the last round, without scores', () => {
    let last = setVenue(round(3, 3), '탄천 파크골프장');
    last = renamePlayer(last, 0, '김');
    last = renameCourse(last, 2, '가람');
    last = setPar(last, 4, 5);
    last = play(last, 0, [3, 4, 2]);
    last = goTo(last, 5);
    const next = newRound(new Date(2026, 10, 20), last);
    expect(next.date).toBe('2026-11-20');
    expect(next.venue).toBe('탄천 파크골프장');
    expect(next.players).toEqual(['김', '2번', '3번']);
    expect(next.courses.map((c) => c.name)).toEqual(['A', 'B', '가람']);
    expect(parOf(next, 4)).toBe(5);
    expect(next.current).toBe(0);
    expect(hasRecords(next)).toBe(false);
    expect(next.scores).toHaveLength(27);
    // The new round does not share arrays with the old one.
    next.courses[0].pars[0] = 4;
    next.players[1] = '이';
    expect(parOf(last, 0)).toBe(3);
    expect(last.players[1]).toBe('2번');
  });
});

describe('scores', () => {
  it('sets the shots of one player on one hole and ignores values out of range', () => {
    let r = round(2);
    r = setShots(r, 0, 1, 4);
    expect(r.scores[0][1]).toEqual({ shots: 4, penalties: 0 });
    expect(r.scores[0][0]).toEqual({ shots: 0, penalties: 0 });
    for (const bad of [0, -1, MAX_SHOTS + 1, 2.5, Number.NaN]) expect(setShots(r, 0, 1, bad)).toBe(r);
    expect(setShots(r, 0, 1, 4)).toBe(r);
    expect(setShots(r, 18, 0, 3)).toBe(r);
    expect(setShots(r, 0, 2, 3)).toBe(r);
    expect(MAX_SHOTS).toBe(10);
  });

  it('adds two strokes for every penalty, up to five penalties', () => {
    let r = setShots(round(), 0, 0, 3);
    r = addPenalty(r, 0, 0);
    expect(r.scores[0][0]).toEqual({ shots: 3, penalties: 1 });
    expect(strokes(r.scores[0][0])).toBe(5);
    for (let i = 0; i < 10; i++) r = addPenalty(r, 0, 0);
    expect(r.scores[0][0].penalties).toBe(MAX_PENALTIES);
    expect(addPenalty(r, 0, 0)).toBe(r);
    expect(strokes(r.scores[0][0])).toBe(3 + 2 * MAX_PENALTIES);
  });

  it('counts a hole only once its shots are entered, even with penalties noted first', () => {
    const r = addPenalty(round(), 0, 0);
    expect(entered(r.scores[0][0])).toBe(false);
    expect(strokes(r.scores[0][0])).toBe(0);
    expect(playerTotals(r, 0).holes).toBe(0);
    expect(hasRecords(r)).toBe(true);
    const done = setShots(r, 0, 0, 2);
    expect(strokes(done.scores[0][0])).toBe(4);
    expect(playerTotals(done, 0)).toMatchObject({ holes: 1, strokes: 4, penalties: 1 });
  });

  it('clears one score', () => {
    const r = addPenalty(setShots(round(), 3, 0, 4), 3, 0);
    const cleared = clearScore(r, 3, 0);
    expect(cleared.scores[3][0]).toEqual({ shots: 0, penalties: 0 });
    expect(clearScore(cleared, 3, 0)).toBe(cleared);
  });

  it('calls one shot without a penalty a hole-in-one', () => {
    expect(holeInOne({ shots: 1, penalties: 0 })).toBe(true);
    expect(holeInOne({ shots: 1, penalties: 1 })).toBe(false);
    expect(holeInOne({ shots: 2, penalties: 0 })).toBe(false);
    expect(holeInOne({ shots: 0, penalties: 0 })).toBe(false);
  });

  it('knows when every player has finished a hole', () => {
    let r = round(3);
    r = play(r, 0, [3, 4]);
    expect(holeComplete(r, 0)).toBe(false);
    r = setShots(r, 0, 2, 2);
    expect(holeComplete(r, 0)).toBe(true);
  });

  it('finds the next player still to enter, after the one just entered and then from the top', () => {
    let r = round(3);
    expect(nextToEnter(r, 0, -1)).toBe(0);
    r = setShots(r, 0, 0, 3);
    expect(nextToEnter(r, 0, 0)).toBe(1);
    r = setShots(r, 0, 2, 3);
    // Player 2 was corrected out of turn; player 1 is still missing.
    expect(nextToEnter(r, 0, 2)).toBe(1);
    r = setShots(r, 0, 1, 4);
    expect(nextToEnter(r, 0, 1)).toBe(-1);
  });
});

describe('totals and ranking', () => {
  it('totals a player over the round and per course', () => {
    let r = round(1, 2);
    r = setPar(r, 0, 4);
    r = play(r, 0, [4]);
    r = play(r, 1, [1]);
    r = addPenalty(play(r, 9, [3]), 9, 0);
    expect(playerTotals(r, 0)).toEqual({ holes: 3, par: 10, strokes: 10, shots: 8, penalties: 1, holeInOnes: 1 });
    expect(playerTotals(r, 0, 0, 9)).toEqual({ holes: 2, par: 7, strokes: 5, shots: 5, penalties: 0, holeInOnes: 1 });
    expect(playerTotals(r, 0, 9, 18)).toEqual({ holes: 1, par: 3, strokes: 5, shots: 3, penalties: 1, holeInOnes: 0 });
  });

  it('ranks players on the holes everyone finished, sharing tied places', () => {
    let r = round(4);
    r = play(r, 0, [3, 4, 3, 5]);
    r = play(r, 1, [3, 3, 3, 2]);
    // Only the first two players finished hole 3, so it is left out of the ranking.
    r = play(r, 2, [2, 2]);
    const result = ranking(r)!;
    expect(result.holes).toBe(2);
    expect(result.par).toBe(6);
    expect(result.ranks).toEqual([
      { player: 0, strokes: 6, toPar: 0, rank: 1, tied: true },
      { player: 2, strokes: 6, toPar: 0, rank: 1, tied: true },
      { player: 1, strokes: 7, toPar: 1, rank: 3, tied: true },
      { player: 3, strokes: 7, toPar: 1, rank: 3, tied: true },
    ]);
  });

  it('gives no ranking for one player or before any hole is finished by all', () => {
    expect(ranking(play(round(1), 0, [3]))).toBeNull();
    expect(ranking(play(round(2), 0, [3]))).toBeNull();
    const two = ranking(play(round(2), 0, [3, 4]))!;
    expect(two.ranks.map((x) => [x.player, x.rank, x.tied])).toEqual([[0, 1, false], [1, 2, false]]);
  });
});

describe('tee order (경기규칙 제14조)', () => {
  it('starts with the lowest score on the previous hole', () => {
    const r = play(round(3), 0, [4, 2, 3]);
    expect(teeOrder(r, 1)).toEqual([1, 2, 0]);
  });

  it('breaks a tie on the previous hole with the holes before it, then the order players were entered', () => {
    let r = round(4);
    r = play(r, 0, [3, 2, 3, 3]);
    r = play(r, 1, [3, 3, 3, 3]);
    r = play(r, 2, [2, 2, 2, 2]);
    // Hole 3 ties everyone, hole 2 ties everyone, hole 1 has player 1 first; players 0, 2 and 3 stay in entry order.
    expect(teeOrder(r, 3)).toEqual([1, 0, 2, 3]);
  });

  it('carries across courses and waits until the previous hole is finished by everyone', () => {
    let r = round(2);
    for (let hole = 0; hole < 8; hole++) r = play(r, hole, [3, 3]);
    expect(teeOrder(r, 9)).toBeNull();
    r = play(r, 8, [3, 2]);
    expect(teeOrder(r, 9)).toEqual([1, 0]);
    r = setShots(r, 9, 0, 3);
    expect(teeOrder(r, 10)).toBeNull();
  });

  it('has no order on the first hole or for one player', () => {
    expect(teeOrder(round(3), 0)).toBeNull();
    expect(teeOrder(play(round(1), 0, [3]), 1)).toBeNull();
  });
});

describe('analysis', () => {
  it('names scores against par, with hole-in-ones apart', () => {
    expect(scoreName({ shots: 1, penalties: 0 }, 3)).toBe('hio');
    expect(scoreName({ shots: 2, penalties: 0 }, 5)).toBe('eagle');
    expect(scoreName({ shots: 2, penalties: 0 }, 3)).toBe('birdie');
    expect(scoreName({ shots: 3, penalties: 0 }, 3)).toBe('par');
    expect(scoreName({ shots: 2, penalties: 1 }, 3)).toBe('bogey');
    expect(scoreName({ shots: 3, penalties: 1 }, 3)).toBe('double');
    expect(scoreName({ shots: 4, penalties: 1 }, 3)).toBe('triple');
    expect(scoreWord({ shots: 1, penalties: 0 }, 4)).toBe('홀인원');
    expect(scoreWord({ shots: 2, penalties: 0 }, 5)).toBe('알바트로스');
    expect(scoreWord({ shots: 3, penalties: 0 }, 5)).toBe('이글');
    expect(scoreWord({ shots: 4, penalties: 0 }, 4)).toBe('파');
    expect(scoreWord({ shots: 6, penalties: 0 }, 3)).toBe('트리플 보기');
    expect(scoreWord({ shots: 7, penalties: 0 }, 3)).toBe('+4');
  });

  it('gives each player a distribution, averages per par, hole-in-ones and the best and worst hole', () => {
    let r = round(1, 1);
    r = setPar(setPar(r, 1, 4), 2, 5);
    r = play(r, 0, [1]);
    r = play(r, 1, [4]);
    r = addPenalty(play(r, 2, [5]), 2, 0);
    const a = analyzePlayer(r, 0);
    expect(a.totals).toMatchObject({ holes: 3, strokes: 12, penalties: 1, holeInOnes: 1 });
    expect(a.toPar).toBe(0);
    expect(a.distribution).toEqual({ hio: 1, eagle: 0, birdie: 0, par: 1, bogey: 0, double: 1, triple: 0 });
    expect(a.byPar).toEqual([{ par: 3, holes: 1, average: 1 }, { par: 4, holes: 1, average: 4 }, { par: 5, holes: 1, average: 7 }]);
    expect(a.holeInOnes).toEqual([0]);
    expect(a.best).toEqual({ hole: 0, toPar: -2 });
    expect(a.worst).toEqual({ hole: 2, toPar: 2 });
    expect(a.byCourse).toHaveLength(1);
  });

  it('leaves out the best and worst hole when every hole has the same score against par', () => {
    const r = play(play(round(1, 1), 0, [3]), 1, [3]);
    const a = analyzePlayer(r, 0);
    expect(a.best).toBeNull();
    expect(a.worst).toBeNull();
  });

  it('formats scores against par', () => {
    expect(formatToPar(0)).toBe('E');
    expect(formatToPar(3)).toBe('+3');
    expect(formatToPar(-2)).toBe('-2');
  });
});

describe('courses', () => {
  it('checks the standard nine-hole layout of four par 3, four par 4 and one par 5', () => {
    let r = round(1, 1);
    expect(coursePar(r.courses[0])).toBe(27);
    expect(standardCourse(r.courses[0])).toBe(false);
    for (const hole of [1, 3, 5, 7]) r = setPar(r, hole, 4);
    r = setPar(r, 8, 5);
    expect(coursePar(r.courses[0])).toBe(COURSE_PAR_STANDARD);
    expect(standardCourse(r.courses[0])).toBe(true);
    // Par 33 another way (five par 3, two par 4, two par 5) is not the standard layout.
    r = setPar(setPar(r, 1, 5), 3, 3);
    expect(coursePar(r.courses[0])).toBe(33);
    expect(standardCourse(r.courses[0])).toBe(false);
  });

  it('labels courses and gives A to D the colours of the official hole signs', () => {
    expect(courseLabel({ name: 'A', pars: [] })).toBe('A코스');
    expect(courseLabel({ name: '가람', pars: [] })).toBe('가람코스');
    expect(courseLabel({ name: '가람코스', pars: [] })).toBe('가람코스');
    expect(courseColor({ name: 'A', pars: [] })).toBe('a');
    expect(courseColor({ name: 'c', pars: [] })).toBe('c');
    expect(courseColor({ name: 'D코스', pars: [] })).toBe('d');
    expect(courseColor({ name: '가람', pars: [] })).toBeNull();
    const r = round(1, 2);
    expect(holeLabel(r, 0)).toBe('A코스 1번 홀');
    expect(holeLabel(r, 9)).toBe('B코스 1번 홀');
    expect(holeLabel(r, 17)).toBe('B코스 9번 홀');
  });

  it('sets a par only to 3, 4 or 5', () => {
    const r = round();
    const four = setPar(r, 10, 4);
    expect(parOf(four, 10)).toBe(4);
    expect(four.courses[0]).toBe(r.courses[0]);
    expect(setPar(r, 10, 6 as 3)).toBe(r);
    expect(setPar(four, 10, 4)).toBe(four);
  });
});

describe('setup changes', () => {
  it('adds players with default names and removes the last ones with their scores', () => {
    let r = setPlayerCount(round(1), 3);
    expect(r.players).toEqual(['1번', '2번', '3번']);
    expect(r.scores.every((row) => row.length === 3)).toBe(true);
    r = play(r, 0, [3, 4, 5]);
    expect(lostByPlayerCount(r, 2)).toBe(true);
    expect(lostByPlayerCount(r, 3)).toBe(false);
    r = setPlayerCount(r, 2);
    expect(r.players).toEqual(['1번', '2번']);
    expect(r.scores[0]).toEqual([{ shots: 3, penalties: 0 }, { shots: 4, penalties: 0 }]);
    expect(setPlayerCount(r, 0)).toBe(r);
    expect(setPlayerCount(r, 5)).toBe(r);
    expect(setPlayerCount(r, 2)).toBe(r);
  });

  it('adds courses with the next unused letter and removes the last ones with their scores', () => {
    let r = renameCourse(renameCourse(round(1, 2), 0, 'C'), 1, 'D');
    r = setCourseCount(r, 3);
    expect(r.courses.map((c) => c.name)).toEqual(['C', 'D', 'A']);
    expect(holeCount(r)).toBe(27);
    r = goTo(play(r, 20, [4]), 20);
    expect(lostByCourseCount(r, 2)).toBe(true);
    r = setCourseCount(r, 2);
    expect(holeCount(r)).toBe(18);
    expect(r.scores).toHaveLength(18);
    expect(r.current).toBe(17);
    expect(setCourseCount(r, 0)).toBe(r);
    expect(setCourseCount(r, 5)).toBe(r);
  });

  it('trims names to a short length and falls back to a default name when one is empty', () => {
    let r = renamePlayer(round(2), 1, '  김철수김철수김철수김철수  ');
    expect(r.players[1]).toBe('김철수김철수김철수김');
    r = renamePlayer(r, 0, '   ');
    expect(r.players[0]).toBe('');
    expect(playerName(r, 0)).toBe('1번');
    expect(playerName(r, 1)).toBe('김철수김철수김철수김');
    r = renameCourse(r, 0, '  ');
    expect(courseLabel(r.courses[0], 0)).toBe('A코스');
    expect(setVenue(r, 'ㄱ'.repeat(40)).venue).toHaveLength(30);
  });

  it('moves to a hole only within the round', () => {
    const r = round();
    expect(goTo(r, 17).current).toBe(17);
    expect(goTo(r, 18)).toBe(r);
    expect(goTo(r, -1)).toBe(r);
  });
});

describe('stale rounds', () => {
  it('offers a round back once it is half a day old', () => {
    const r = { ...play(round(), 0, [3]), lastEdited: DAY.getTime() };
    expect(isStale(r, new Date(DAY.getTime() + STALE_MS - 1))).toBe(false);
    expect(isStale(r, new Date(DAY.getTime() + STALE_MS))).toBe(true);
  });

  it('uses the date for rounds saved without lastEdited, and never offers an empty round', () => {
    const r = play(round(), 0, [3]);
    expect(isStale(r, new Date(2026, 10, 19, 23, 0))).toBe(false);
    expect(isStale(r, new Date(2026, 10, 20, 8, 0))).toBe(true);
    expect(isStale(round(), new Date(2027, 0, 1))).toBe(false);
  });
});
