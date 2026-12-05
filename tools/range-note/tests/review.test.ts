import { describe, expect, it } from 'vitest';
import { HINT_TEXT } from '../src/hints';
import { centerShare, lean, REVIEW_TEXT, reviewStep, stepBlocks, stepLine, summarizeRoutine } from '../src/review';
import { findRoutine, ROUTINES, type Routine } from '../src/routines';
import type { Block } from '../src/session';

const row = (b: Partial<Block>): Block => ({ club: '7i', balls: 0, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0, ...b });
const routine = (id: string): Routine => findRoutine(id)!;

describe('a routine\'s step read back at its end (v22)', () => {
  it('writes the step\'s balls as the journal writes a club\'s: the middle of the checked ones, then the mishits', () => {
    expect(stepLine(row({ balls: 20, left: 3, center: 8, right: 2, fat: 2, top: 1 }))).toBe('20구 · 가운데 8/13 · 뒤땅 2 · 탑볼 1');
    expect(stepLine(row({ balls: 15 }))).toBe('15구');
  });

  it('has no hint without balls on the step\'s club', () => {
    expect(reviewStep(routine('direction-80'), null)).toEqual({ kind: 'none', line: '이 클럽으로 친 공이 없어요.', hint: '' });
    expect(reviewStep(routine('direction-80'), row({ balls: 0 })).kind).toBe('none');
  });

  it('speaks of a pile of mishits as v12\'s strip does, in the routine\'s own words when it has them', () => {
    expect(reviewStep(routine('low-point-80'), row({ club: '9i', balls: 15, fat: 4 }))).toEqual({
      kind: 'miss', line: '15구 · 뒤땅 4', hint: '뒤땅 4구: 최저점이 공 뒤예요. 왼발에 먼저 압력을 싣고 손을 공 앞에 두세요. 수건을 다시 깔아 보세요.',
    });
    expect(reviewStep(routine('address-70'), row({ club: '9i', balls: 10, shank: 3 })).hint).toMatch(/^생크 3구: 오른손을 떼어 늘어뜨려 보세요/);
    // The sequence routine says one line for any mishit, with all of them counted.
    expect(reviewStep(routine('sequence-80'), row({ balls: 10, top: 3, shank: 1 })).hint).toMatch(/^실수 4구: 순서가 흐트러지면/);
    // A routine with no line of its own, or none at all, takes v12's.
    expect(reviewStep(routine('short-70'), row({ club: 'sw', balls: 10, shank: 3 })).hint).toBe(`생크 3구: ${HINT_TEXT.shank}`);
    expect(reviewStep(null, row({ balls: 10, top: 3 })).hint).toBe(`탑볼 3구: ${HINT_TEXT.top}`);
    // Under v12's pattern (3 and a fifth of the balls) there is no pile.
    expect(reviewStep(routine('low-point-80'), row({ balls: 20, fat: 3 })).kind).not.toBe('miss');
  });

  it('names a lean with no cause, under 40% in the middle with one side 3 or more and twice the other', () => {
    expect(reviewStep(routine('direction-80'), row({ club: 'pw', balls: 15, left: 1, center: 4, right: 7 }))).toEqual({
      kind: 'side', line: '15구 · 가운데 4/12', hint: '오른쪽 7구: 원인을 짐작하기보다 다음 공 전에 스틱과 스팟부터 다시 맞추고, 스팟 위로 출발했는지 보세요.',
    });
    expect(reviewStep(routine('basic-100'), row({ balls: 15, left: 6, center: 3, right: 1 })).hint).toBe(REVIEW_TEXT.side.replace('{side}', '왼쪽').replace('{n}', '6'));
    expect(lean(row({ left: 4, center: 3, right: 3 }))).toBeNull();
    expect(lean(row({ left: 6, center: 4 }))).toBeNull();
    expect(lean(row({ left: 2, center: 1, right: 1 }))).toBeNull();
    expect(lean(row({ left: 3, center: 1, right: 1 }))).toBe('left');
    expect(centerShare(row({ left: 1, center: 2, right: 1 }))).toBeNull();
    expect(centerShare(row({ left: 1, center: 3, right: 1 }))).toBe(60);
  });

  it('asks for the balls\' directions on a direction routine with fewer than five of them', () => {
    const few = reviewStep(routine('direction-80'), row({ club: 'pw', balls: 15, center: 2, right: 1 }));
    expect(few).toEqual({ kind: 'few', line: '15구 · 가운데 2/3', hint: routine('direction-80').review!.few });
    // 기본 100구 reads both: with few directions it reads the strikes.
    expect(reviewStep(routine('basic-100'), row({ balls: 15, center: 2 })).kind).toBe('good');
  });

  it('gives the counts and asks for the feel when the balls went to the middle or few were mishit, never a verdict', () => {
    expect(reviewStep(routine('driver-60'), row({ club: 'dr', balls: 25, left: 2, center: 12, right: 6 })).hint).toBe('가운데 60%: 좋았던 공의 느낌을 느낀 점에 적어 두세요(로텔라).');
    expect(reviewStep(routine('direction-80'), row({ club: 'pw', balls: 15, left: 3, center: 5, right: 2 }))).toEqual({ kind: 'steady', line: '15구 · 가운데 5/10', hint: '가운데 50%: 다음 단계에서도 이번 목표를 이어 가세요.' });
    expect(reviewStep(routine('irons-80'), row({ club: 'pw', balls: 10 }))).toEqual({ kind: 'good', line: '10구', hint: '실수 0구: 잘 맞은 공의 느낌을 느낀 점에 적어 두세요.' });
    expect(reviewStep(routine('irons-80'), row({ club: 'pw', balls: 5, fat: 1 })).kind).toBe('steady');
    // A contact routine reads the strikes: directions spread evenly say nothing of the middle's share.
    expect(reviewStep(routine('irons-80'), row({ club: 'pw', balls: 10, left: 3, center: 1, right: 3 })).kind).toBe('good');
  });

  it('fills every preset\'s lines, leaving no placeholder', () => {
    const cases: Partial<Block>[] = [
      { balls: 15, fat: 4 }, { balls: 15, top: 4 }, { balls: 15, shank: 4 }, { balls: 15, left: 1, center: 2, right: 7 }, { balls: 15, left: 7, center: 2, right: 1 },
      { balls: 15, center: 2 }, { balls: 15, center: 10, left: 1, right: 1 }, { balls: 15, center: 5, left: 3, right: 3 }, { balls: 15 }, { balls: 3, fat: 1 },
    ];
    for (const r of ROUTINES) {
      for (const c of cases) {
        const { hint } = reviewStep(r, row({ club: r.steps[0].club, ...c }));
        expect(hint, `${r.id} ${JSON.stringify(c)}`).not.toMatch(/[{}]/);
        expect(hint.length, `${r.id} ${JSON.stringify(c)}`).toBeGreaterThan(0);
      }
    }
  });
});

describe('a routine read back at 마치기 (v22)', () => {
  const irons = routine('irons-80');   // 피칭, 9, 8, 7, 6, 5, then the 7-iron again

  it('lines its steps up with the rows in order by club, passing over a club of one\'s own and a step with no balls', () => {
    const blocks = [row({ club: 'pw', balls: 10 }), row({ club: '9i', balls: 10 }), row({ club: 'dr', balls: 5 }), row({ club: '8i', balls: 10 }),
      row({ club: '6i', balls: 10 }), row({ club: '5i', balls: 10 }), row({ club: '7i', balls: 15 })];
    const found = stepBlocks(irons, blocks, 6);
    expect(found.map((b) => b?.club ?? null)).toEqual(['pw', '9i', '8i', null, '6i', '5i', '7i']);
    expect(found[6]).toBe(blocks[6]);
  });

  it('stops at the step reached, and counts the routine over once past its last step', () => {
    expect(stepBlocks(irons, [row({ club: 'pw', balls: 4 })], 0)).toEqual([row({ club: 'pw', balls: 4 })]);
    expect(stepBlocks(irons, [row({ club: 'pw', balls: 10 })], 2).map((b) => b?.club ?? null)).toEqual(['pw', null, null]);
    expect(stepBlocks(irons, [], irons.steps.length)).toHaveLength(irons.steps.length);
  });

  it('sums up a direction routine by the middle: the step with the most and the one with the least, with its focus', () => {
    const blocks = [row({ club: 'pw', balls: 15, left: 1, center: 4, right: 7 }), row({ club: '9i', balls: 11, left: 2, center: 6 })];
    expect(summarizeRoutine(routine('direction-80'), blocks, 1)).toEqual({
      rows: ['1. 피칭 15/15구 · 가운데 4/12', '2. 9번 아이언 11/15구 · 가운데 6/8'],
      best: '가운데가 가장 많았던 단계 · 2. 9번 아이언, 가운데 75%',
      work: '다음에 볼 단계 · 1. 피칭, 가운데 33%: 스틱이나 클럽을 발끝 앞에, 목표선과 평행하게',
    });
  });

  it('sums up a contact routine by its mishits, naming a step to look at from three mishits', () => {
    const low = routine('low-point-80');
    expect(summarizeRoutine(low, [row({ club: 'pw', balls: 15, fat: 1 }), row({ club: '9i', balls: 15, fat: 5 }), row({ club: '7i', balls: 15, top: 2 })], 2)).toEqual({
      rows: ['1. 피칭 15/15구 · 뒤땅 1', '2. 9번 아이언 15/15구 · 뒤땅 5', '3. 7번 아이언 15/15구 · 탑볼 2'],
      best: '실수가 가장 적었던 단계 · 1. 피칭, 1/15구',
      work: '다음에 볼 단계 · 2. 9번 아이언, 실수 5/15구: 접은 수건을 공 뒤 20cm에, 건드리지 않기',
    });
    expect(summarizeRoutine(low, [row({ club: 'pw', balls: 15 }), row({ club: '9i', balls: 15, fat: 2 })], 1).work).toBeNull();
  });

  it('says a step was not hit, and names no step with fewer than two to compare', () => {
    expect(summarizeRoutine(routine('direction-80'), [row({ club: '9i', balls: 15, center: 9, left: 3, right: 3 })], 1)).toEqual({
      rows: ['1. 피칭 · 치지 않음', '2. 9번 아이언 15/15구 · 가운데 9/15'], best: null, work: null,
    });
  });
});
