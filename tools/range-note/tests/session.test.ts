import { describe, expect, it } from 'vitest';
import { NINE_SHOTS } from '../src/round';
import { setMyRoutines } from '../src/routines';
import {
  addBalls, addDirection, addMiss, addNote, cleanNote, current, DEFAULT_PLACE, localDate, MAX_BALLS, minutes, newSession, NOTES_MAX,
  beginRound, goalResult, inHand, nextLap, nextStep, parseHistory, playShot, roundShot, setShotClub, parseSession, played, removeNote, routineStep, setBalls, setGoal, switchClub, totals, stepLights, undoWord, type Session,
} from '../src/session';

const at = (h: number, m: number) => new Date(2026, 11, 3, h, m);
const start = () => newSession(at(17, 2), '인도어 연습장', '7i', 's1');

describe('a new session', () => {
  it('starts on the chosen club with no balls, dated by the local day', () => {
    const s = start();
    expect(s).toMatchObject({ version: 2, id: 's1', date: '2026-12-03', place: '인도어 연습장', startedAt: at(17, 2).getTime(), lastBallAt: null, endedAt: null, notes: [] });
    expect(s.blocks).toEqual([{ club: '7i', balls: 0, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0 }]);
  });

  it('takes the default place when none is given, and folds spaces', () => {
    expect(newSession(at(9, 0), '   ', 'dr', 'x').place).toBe(DEFAULT_PLACE);
    expect(newSession(at(9, 0), '  동네   연습장 ', 'dr', 'x').place).toBe('동네 연습장');
  });

  it('dates the local day, also just after midnight', () => {
    expect(localDate(new Date(2026, 0, 1, 0, 5))).toBe('2026-01-01');
  });
});

describe('counting balls', () => {
  it('adds ten and one, and remembers when', () => {
    let s = addBalls(start(), 10, 100);
    s = addBalls(s, 1, 200);
    expect(current(s).balls).toBe(11);
    expect(s.lastBallAt).toBe(200);
  });

  it('never goes below zero or above the cap, and a change that changes nothing keeps the same session', () => {
    const s = start();
    expect(addBalls(s, -1, 100)).toBe(s);
    expect(current(addBalls(s, 5000, 100)).balls).toBe(MAX_BALLS);
  });

  it('counts a checked ball as a ball and its direction', () => {
    let s = addDirection(start(), 'center', 100);
    s = addDirection(s, 'left', 101);
    s = addBalls(s, 10, 102);
    expect(current(s)).toEqual({ club: '7i', balls: 12, left: 1, center: 1, right: 0, fat: 0, top: 0, shank: 0 });
  });

  it('never takes away a checked ball with a minus or a typed count', () => {
    let s = addDirection(addDirection(start(), 'right', 1), 'right', 2);
    expect(current(addBalls(s, -5, 3)).balls).toBe(2);
    s = setBalls(s, 1, 4);
    expect(current(s).balls).toBe(2);
    expect(current(setBalls(s, 120, 5)).balls).toBe(120);
  });
});

describe('changing clubs', () => {
  it('keeps the club hit and starts a new row', () => {
    const s = switchClub(addBalls(start(), 30, 1), 'dr');
    expect(s.blocks.map((b) => [b.club, b.balls])).toEqual([['7i', 30], ['dr', 0]]);
  });

  it('replaces a club with no balls yet, and choosing the club in hand changes nothing', () => {
    const s = start();
    expect(switchClub(s, '7i')).toBe(s);
    expect(switchClub(s, 'dr').blocks).toEqual([{ club: 'dr', balls: 0, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0 }]);
  });

  it('allows a club again later in the session', () => {
    let s = switchClub(addBalls(start(), 10, 1), 'dr');
    s = switchClub(addBalls(s, 10, 2), '7i');
    expect(s.blocks.map((b) => b.club)).toEqual(['7i', 'dr', '7i']);
  });
});

describe('totals and time', () => {
  it('sums every block and the checked balls', () => {
    let s = addDirection(addBalls(start(), 20, 1), 'center', 2);
    s = addDirection(addDirection(switchClub(s, 'dr'), 'left', 3), 'center', 4);
    expect(totals(s.blocks)).toEqual({ balls: 23, left: 1, center: 2, right: 0, checked: 3, fat: 0, top: 0, shank: 0, missed: 0 });
    expect(played(switchClub(s, 'pw')).length).toBe(2);
  });

  it('times the session from start to the last ball, or to its end once finished', () => {
    let s = start();
    expect(minutes(s)).toBeNull();
    s = addBalls(s, 10, at(18, 5).getTime());
    expect(minutes(s)).toBe(63);
    expect(minutes({ ...s, endedAt: at(18, 32).getTime() })).toBe(90);
    expect(minutes({ ...s, endedAt: at(16, 0).getTime() })).toBeNull();
  });
});

describe('notes', () => {
  it('keep their lines and drop blank ones and extra spaces', () => {
    expect(cleanNote('  손목   풀기 \r\n\n 힘 빼기  ')).toBe('손목 풀기\n힘 빼기');
  });
});

describe('notes while practising (v3)', () => {
  it('keep what was felt or what to fix, folded, with the club in hand and the time', () => {
    const felt = addNote(start(), 'feel', '  손목을   풀었더니 \n\n 편함 ', 100)!;
    expect(felt.notes).toEqual([{ kind: 'feel', text: '손목을 풀었더니\n편함', club: '7i', at: 100 }]);
    const fixed = addNote(switchClub(addBalls(felt, 10, 150), 'dr'), 'fix', '오른쪽으로 밀림', 200)!;
    expect(fixed.notes.map((n) => [n.kind, n.club, n.at])).toEqual([['feel', '7i', 100], ['fix', 'dr', 200]]);
  });

  it('never touch the balls, the clubs or the practice time', () => {
    const s = addBalls(start(), 10, 100);
    const noted = addNote(s, 'fix', '백스윙이 짧음', 500)!;
    expect(noted.blocks).toEqual(s.blocks);
    expect(noted.lastBallAt).toBe(100);
  });

  it('refuse an empty note, and stop at the cap', () => {
    expect(addNote(start(), 'feel', '  \n  ', 1)).toBeNull();
    let s = start();
    for (let i = 0; i < NOTES_MAX; i++) s = addNote(s, 'feel', `메모 ${i}`, 1000 + i)!;
    expect(s.notes).toHaveLength(NOTES_MAX);
    expect(addNote(s, 'fix', '하나 더', 5000)).toBeNull();
  });

  it('give each note its own time, also two written in the same millisecond', () => {
    const s = addNote(addNote(start(), 'feel', '하나', 100)!, 'fix', '둘', 100)!;
    expect(s.notes.map((n) => n.at)).toEqual([100, 101]);
  });

  it('take one away by its time, leaving the rest', () => {
    const s = addNote(addNote(start(), 'feel', '하나', 100)!, 'fix', '둘', 200)!;
    expect(removeNote(s, 100).notes.map((n) => n.text)).toEqual(['둘']);
    expect(removeNote(s, 999).notes).toHaveLength(2);
  });
});

describe('reading a stored session', () => {
  const good = (): Session => ({ ...addNote(addDirection(addBalls(start(), 10, 5), 'center', 6), 'feel', '편함', 7)!, feel: '편함' });

  it('reads a session written before notes and mishits (version 1) as one with none of either', () => {
    const { notes: _notes, routine: _routine, goal: _goal, round: _round, ...rest } = good();
    const blocks = rest.blocks.map(({ fat: _f, top: _t, shank: _s, ...block }) => block);
    expect(parseSession({ ...rest, blocks, version: 1 })).toEqual({ ...good(), notes: [] });
    // A version 1 record never carried mishits, so one that claims them is refused.
    expect(parseSession({ ...rest, version: 1 })).toBeNull();
  });

  it('reads back what it wrote', () => {
    const s = good();
    expect(parseSession(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it.each([
    ['another version', { version: 3 }],
    ['a note of another kind', { notes: [{ kind: 'mood', text: '편함', club: '7i', at: 1 }] }],
    ['an empty note', { notes: [{ kind: 'feel', text: '', club: '7i', at: 1 }] }],
    ['a note by an unknown club', { notes: [{ kind: 'fix', text: '밀림', club: 'x', at: 1 }] }],
    ['two notes at one time', { notes: [{ kind: 'feel', text: 'a', club: '7i', at: 1 }, { kind: 'fix', text: 'b', club: '7i', at: 1 }] }],
    ['no notes list', { notes: undefined }],
    ['notes in a session written before notes', { version: 1, notes: [] }],
    ['no blocks', { blocks: [] }],
    ['an unknown club', { blocks: [{ club: 'x', balls: 1, left: 0, center: 0, right: 0 }] }],
    ['more checked balls than balls', { blocks: [{ club: 'dr', balls: 1, left: 1, center: 1, right: 0, fat: 0, top: 0, shank: 0 }] }],
    ['more tagged balls than balls, mishits counted', { blocks: [{ club: 'dr', balls: 1, left: 1, center: 0, right: 0, fat: 1, top: 0, shank: 0 }] }],
    ['a block with no mishit counts in a session that has them', { blocks: [{ club: 'dr', balls: 1, left: 0, center: 0, right: 0 }] }],
    ['a fractional mishit count', { blocks: [{ club: 'dr', balls: 2, left: 0, center: 0, right: 0, fat: 0.5, top: 0, shank: 0 }] }],
    ['a fractional count', { blocks: [{ club: 'dr', balls: 1.5, left: 0, center: 0, right: 0 }] }],
    ['a bad date', { date: '2026-12-3' }],
    ['a note too long', { feel: 'x'.repeat(401) }],
    ['a missing note', { stuck: undefined }],
    ['a bad start', { startedAt: 'today' }],
  ])('refuses %s', (_name, change) => {
    expect(parseSession({ ...good(), ...change })).toBeNull();
  });

  it('reads past sessions only when every one is finished and ids are unique', () => {
    const done = { ...good(), endedAt: 1000 };
    expect(parseHistory([done])).toEqual([done]);
    expect(parseHistory([good()])).toBeNull();
    expect(parseHistory([done, done])).toBeNull();
    expect(parseHistory({})).toBeNull();
  });
});

describe('mishits (v4)', () => {
  it('count a ball and what went wrong with it: 뒤땅, 탑볼, 생크', () => {
    let s = addMiss(start(), 'fat', 100);
    s = addMiss(s, 'top', 110);
    s = addMiss(s, 'fat', 120);
    expect(current(s)).toMatchObject({ balls: 3, fat: 2, top: 1, shank: 0 });
    expect(s.lastBallAt).toBe(120);
  });

  it('keep every tagged ball, a direction or a mishit, when balls are taken away or typed', () => {
    const s = addMiss(addDirection(start(), 'center', 1), 'shank', 2);
    expect(current(addBalls(s, -10, 3)).balls).toBe(2);
    expect(current(setBalls(s, 0, 3)).balls).toBe(2);
  });

  it('stop at the cap, as any ball does', () => {
    const full = setBalls(start(), MAX_BALLS, 1);
    expect(addMiss(full, 'top', 2)).toBe(full);
  });

  it('sum by kind with the rest of the balls', () => {
    const s = addMiss(addMiss(switchClub(addMiss(start(), 'fat', 1), 'dr'), 'top', 2), 'top', 3);
    expect(totals(s.blocks)).toMatchObject({ balls: 3, fat: 1, top: 2, shank: 0, missed: 3 });
  });

  it('read a block written before mishits (version 1) as one with none', () => {
    const v1 = { ...start(), version: 1, notes: undefined, blocks: [{ club: '7i', balls: 3, left: 1, center: 0, right: 0 }] };
    const { notes: _drop, routine: _none, goal: _noGoal, round: _noRound, ...record } = v1;
    expect(parseSession(record)?.blocks).toEqual([{ club: '7i', balls: 3, left: 1, center: 0, right: 0, fat: 0, top: 0, shank: 0 }]);
  });
});

describe('a routine (v5)', () => {
  const routine = () => newSession(at(9, 0), '연습장', 'sw', 'r1', 'short-70');

  it('starts on its first club at its first step', () => {
    expect(routine().routine).toEqual({ id: 'short-70', step: 0 });
    expect(current(routine()).club).toBe('sw');
    expect(newSession(at(9, 0), '연습장', '7i', 'r2').routine).toBeNull();
  });

  it('counts a step by the balls hit with its club, done at its number', () => {
    let s = addBalls(routine(), 10, 1);
    expect(routineStep(s)).toMatchObject({ index: 0, count: 4, club: 'sw', balls: 10, target: 20, done: false });
    s = addBalls(s, 10, 2);
    expect(routineStep(s)?.done).toBe(true);
  });

  it('moves on to the next step and its club, and past the last one is over', () => {
    let s = nextStep(addBalls(routine(), 20, 1));
    expect(s.routine).toEqual({ id: 'short-70', step: 1 });
    expect(current(s).club).toBe('aw');
    for (let i = 0; i < 3; i++) s = nextStep(addBalls(s, 20, 2 + i));
    expect(s.routine).toEqual({ id: 'short-70', step: 4 });
    expect(routineStep(s)).toBeNull();
    expect(nextStep(s)).toBe(s);
  });

  it('reads its routine back, keeps one only a later version knows, and refuses a step past the end of one it knows', () => {
    const s = routine();
    expect(parseSession(JSON.parse(JSON.stringify(s)))?.routine).toEqual({ id: 'short-70', step: 0 });
    // A preset this version does not have: the session stays readable, and no screen follows the routine.
    const later = parseSession({ ...s, routine: { id: 'putting-50', step: 2 } });
    expect(later?.routine).toEqual({ id: 'putting-50', step: 2 });
    expect(routineStep(later!)).toBeNull();
    expect(nextStep(later!)).toBe(later);
    expect(parseSession({ ...s, routine: { id: 'short-70', step: 5 } })).toBeNull();
    expect(parseSession({ ...s, routine: { id: 'short-70', step: -1 } })).toBeNull();
    expect(parseSession({ ...s, routine: { id: 'short-70', step: 1.5 } })).toBeNull();
    expect(parseSession({ ...s, routine: { id: '', step: 0 } })).toBeNull();
    expect(parseSession({ ...s, routine: undefined })).toBeNull();
  });
});

describe('a routine made on the phone (v8)', () => {
  it('may ask for the club in hand again: the next step starts a row of its own and counts from none', () => {
    setMyRoutines([{ id: 'my-w', title: '웨지', summary: '', steps: [{ club: 'sw', balls: 20, focus: '' }, { club: 'sw', balls: 10, focus: '' }] }]);
    let s = addBalls(newSession(at(9, 0), '연습장', 'sw', 'w1', 'my-w'), 20, 1);
    expect(s.routine).toEqual({ id: 'my-w', step: 0 });
    expect(routineStep(s)?.done).toBe(true);
    s = nextStep(s);
    expect(s.blocks.map((b) => [b.club, b.balls])).toEqual([['sw', 20], ['sw', 0]]);
    expect(routineStep(s)).toMatchObject({ index: 1, club: 'sw', balls: 0, target: 10, done: false });
    setMyRoutines([]);
  });
});

describe('a goal for the session (v9)', () => {
  const fresh = () => newSession(at(9, 0), '연습장', '7i', 'g1');

  it('counts mishits per ball for its club or every club, or the middle\'s share of the checked balls', () => {
    let s = addMiss(addMiss(addBalls(fresh(), 18, 1), 'fat', 2), 'top', 3);
    s = addDirection(switchClub(s, 'dr'), 'center', 4);
    expect(goalResult(s.blocks, { kind: 'miss', club: '7i', target: 10 })).toEqual({ count: 2, of: 20, value: 10, met: true });
    expect(goalResult(s.blocks, { kind: 'miss', club: '', target: 5 })).toEqual({ count: 2, of: 21, value: 10, met: false });
    expect(goalResult(s.blocks, { kind: 'center', club: '', target: 50 })).toEqual({ count: 1, of: 1, value: 100, met: true });
    expect(goalResult(s.blocks, { kind: 'center', club: '7i', target: 50 })).toEqual({ count: 0, of: 0, value: null, met: null });
  });

  it('is kept and read back, taken away, and a record from before goals (v3 to v8) has none; a bad one is refused', () => {
    const s = setGoal(fresh(), { kind: 'center', club: '', target: 40 });
    expect(parseSession(JSON.parse(JSON.stringify(s)))?.goal).toEqual({ kind: 'center', club: '', target: 40 });
    expect(setGoal(s, null).goal).toBeNull();
    const { goal: _goal, ...before } = s;
    expect(parseSession(before)?.goal).toBeNull();
    for (const goal of [{ kind: 'far', club: '', target: 1 }, { kind: 'miss', club: 'x', target: 1 }, { kind: 'miss', club: '7i', target: 101 }, { kind: 'miss', club: '7i', target: 2.5 }, 'miss']) {
      expect(parseSession({ ...s, goal }), JSON.stringify(goal)).toBeNull();
    }
  });
});

describe('the virtual nine holes (v10)', () => {
  // NINE[1] first (a driver, then a 9-iron), NINE[0] last (a driver, a 7-iron, an approach wedge).
  const order = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  const round = () => beginRound(newSession(at(9, 0), '연습장', 'dr', 'r1'), order);

  it('starts on the first hole\'s tee, the empty row in hand its first', () => {
    const s = round();
    expect(s.round).toMatchObject({ course: 'nine', hole: 0, shot: 0, from: 0, laps: 0 });
    expect(roundShot(s)).toMatchObject({ holeNo: 1, shotNo: 1, club: 'dr' });
    expect(inHand(s)).toBe('dr');
  });

  it('puts each shot on its club\'s row for the round, tagged, and moves on, the rows not alternating', () => {
    let s = round();
    s = playShot(s, 'center', 1);
    s = playShot(s, 'fat', 2);
    s = playShot(s, 'left', 3);
    s = playShot(s, 'plain', 4);
    s = playShot(s, 'right', 5);
    expect(s.blocks.map((b) => [b.club, b.balls])).toEqual([['dr', 2], ['9i', 1], ['7i', 1], ['sw', 1]]);
    expect(s.blocks[0]).toMatchObject({ center: 1, right: 1 });
    expect(s.blocks[1].fat).toBe(1);
    expect(s.round?.tally).toEqual({ left: 1, center: 1, right: 1, fat: 1, top: 0, shank: 0, plain: 1 });
    expect(roundShot(s)).toMatchObject({ holeNo: 3, shotNo: 2, club: 'ut' });
    expect(s.lastBallAt).toBe(5);
  });

  it('plays a shot on another club when asked, the next on the course\'s; notes take the club to hit', () => {
    let s = setShotClub(round(), '3w');
    expect(inHand(s)).toBe('3w');
    expect(addNote(s, 'fix', '티샷이 밀림', 1)?.notes[0].club).toBe('3w');
    s = playShot(s, 'center', 1);
    expect(s.blocks.map((b) => b.club)).toEqual(['3w']);
    expect(roundShot(s)?.club).toBe('9i');
    expect(setShotClub(setShotClub(s, '8i'), '9i').round?.club).toBeNull();
  });

  it('ends the lap after its 23 shots, the row in hand turned to the last club, and goes round again in a new order', () => {
    const start = round();
    expect(nextLap(start, order)).toBe(start);
    let s = start;
    for (let i = 0; i < NINE_SHOTS; i++) s = playShot(s, 'plain', i + 1);
    expect(roundShot(s)).toBeNull();
    expect(s.round).toMatchObject({ hole: 9, shot: 0, laps: 1 });
    expect(current(s)).toMatchObject({ club: 'aw', balls: 0 });
    expect(playShot(s, 'center', 99)).toBe(s);
    const again = nextLap(s, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(roundShot(again)).toMatchObject({ holeNo: 1, shotNo: 1, club: 'dr' });
    expect(again.round).toMatchObject({ laps: 1, tally: { plain: 23 } });
  });

  it('is read back; a record from before rounds has none, a course it cannot follow is dropped, a malformed one refused', () => {
    const s = playShot(round(), 'center', 1);
    expect(parseSession(JSON.parse(JSON.stringify(s)))?.round).toEqual(s.round);
    const { round: _round, ...before } = s;
    expect(parseSession(before)?.round).toBeNull();
    expect(parseSession({ ...s, round: { ...s.round, course: 'eighteen' } })?.round).toBeNull();
    expect(parseSession({ ...s, round: { ...s.round, order: [0, 0, 1, 2, 3, 4, 5, 6, 7] } })?.round).toBeNull();
    expect(parseSession({ ...s, round: { ...s.round, shot: 5 } })?.round).toBeNull();
    expect(parseSession({ ...s, round: { ...s.round, tally: { center: 1 } } })).toBeNull();
    expect(parseSession({ ...s, round: 'nine' })).toBeNull();
  });
});

describe('what 되돌리기 would take back, a word on its key (v26)', () => {
  it('names a ball tapped by where it went or what went wrong, and balls added or typed by their number', () => {
    const s = start();
    expect(undoWord(s, addDirection(s, 'center', 1))).toBe('가운데');
    expect(undoWord(s, addDirection(s, 'left', 1))).toBe('왼쪽');
    expect(undoWord(s, addDirection(s, 'right', 1))).toBe('오른쪽');
    expect(undoWord(s, addMiss(s, 'fat', 1))).toBe('뒤땅');
    expect(undoWord(s, addMiss(s, 'shank', 1))).toBe('생크');
    expect(undoWord(s, addBalls(s, 10, 1))).toBe('+10');
    expect(undoWord(s, addBalls(s, 1, 1))).toBe('+1');
    const thirty = addBalls(addBalls(addBalls(s, 10, 1), 10, 2), 10, 3);
    expect(undoWord(thirty, setBalls(thirty, 25, 4))).toBe('-5');
    expect(undoWord(thirty, setBalls(thirty, 40, 4))).toBe('+10');
  });

  it('names a club changed and a routine\'s step moved on, the step before the club it takes up', () => {
    const s = addBalls(start(), 10, 1);
    expect(undoWord(s, switchClub(s, 'dr'))).toBe('클럽');
    expect(undoWord(start(), switchClub(start(), 'dr'))).toBe('클럽');
    const routine = addBalls(newSession(at(9, 0), '연습장', 'sw', 'r1', 'short-70'), 20, 1);
    expect(undoWord(routine, nextStep(routine))).toBe('단계');
  });

  it('names a shot of the round by how it went, and its club changed for that shot alone', () => {
    const round = beginRound(newSession(at(9, 0), '연습장', 'dr', 'r1'), [1, 2, 3, 4, 5, 6, 7, 8, 0]);
    expect(undoWord(round, playShot(round, 'center', 1))).toBe('가운데');
    expect(undoWord(round, playShot(round, 'top', 1))).toBe('탑볼');
    expect(undoWord(round, playShot(round, 'plain', 1))).toBe('+1');
    expect(undoWord(round, setShotClub(round, '3w'))).toBe('클럽');
  });
});

describe('a step on the display, its balls in lights (v26)', () => {
  it('lights a cell a ball up to 25 balls, and shares 25 cells out over a longer step', () => {
    expect(stepLights(0, 15)).toEqual({ cells: 15, lit: 0 });
    expect(stepLights(7, 15)).toEqual({ cells: 15, lit: 7 });
    expect(stepLights(15, 15)).toEqual({ cells: 15, lit: 15 });
    expect(stepLights(25, 25)).toEqual({ cells: 25, lit: 25 });
    expect(stepLights(50, 100)).toEqual({ cells: 25, lit: 12 });
    expect(stepLights(99, 100)).toEqual({ cells: 25, lit: 24 });
    expect(stepLights(100, 100)).toEqual({ cells: 25, lit: 25 });
  });

  it('never lights more cells than it has, nor fewer than none', () => {
    expect(stepLights(20, 15)).toEqual({ cells: 15, lit: 15 });
    expect(stepLights(-3, 15)).toEqual({ cells: 15, lit: 0 });
    expect(stepLights(3, 1)).toEqual({ cells: 1, lit: 1 });
  });
});
