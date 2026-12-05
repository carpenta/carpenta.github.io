import { describe, expect, it } from 'vitest';
import { CUE_SETS, cueFromSet, keepsSet, recommendCueSet } from '../src/cue-sets';
import { parseCue, parseCues } from '../src/cues';
import type { Block, Session } from '../src/session';

const row = (b: Partial<Block>): Block => ({ club: '7i', balls: 0, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0, ...b });
/** A past session: the recommendation reads its rows only. */
const past = (...blocks: Partial<Block>[]): Session => ({ blocks: blocks.map(row) }) as unknown as Session;
const pick = (...history: Session[]) => { const r = recommendCueSet(history); return [r.set.id, r.reason]; };

describe('cue sets to check as practice starts (v22)', () => {
  it('are each a cue the app keeps: a title, three or four steps within a cue\'s limits, a reason, ids unique', () => {
    expect(new Set(CUE_SETS.map((set) => set.id)).size).toBe(CUE_SETS.length);
    for (const set of CUE_SETS) {
      expect(parseCue(cueFromSet(set, [], set.id, '2026-12-05')), set.id).not.toBeNull();
      expect(set.steps.length, set.id).toBeGreaterThanOrEqual(3);
      expect(set.steps.length, set.id).toBeLessThanOrEqual(4);
      expect(set.why.length, set.id).toBeGreaterThan(0);
    }
    expect(CUE_SETS.map((set) => set.title)).toEqual(['셋업 점검', '정타 점검', '정렬 점검', '몸 상태', '샷 루틴', '드라이버 점검']);
  });

  it('start with the setup when there is no past session', () => {
    expect(pick()).toEqual(['setup', '지난 연습 기록이 없어요. 셋업부터 맞추고 시작해요.']);
  });

  it('go to the low point after a club\'s 뒤땅 or 탑볼 piled up, and to the setup after 생크, by v12\'s pattern', () => {
    expect(pick(past({ club: 'dr', balls: 30, fat: 3 }, { balls: 14, fat: 4 }))).toEqual(['contact', '지난 연습 7번 아이언 뒤땅 4/14구: 최저점부터 보고 시작해요.']);
    expect(pick(past({ club: 'pw', balls: 10, top: 3 }))).toEqual(['contact', '지난 연습 피칭 탑볼 3/10구: 최저점부터 보고 시작해요.']);
    expect(pick(past({ balls: 12, shank: 5, fat: 3 }))).toEqual(['setup', '지난 연습 7번 아이언 생크 5/12구: 공과의 거리부터 맞추고 시작해요.']);
    // 3 of 20 is under a fifth: no pile.
    expect(pick(past({ balls: 20, fat: 3 }))[0]).toBe('body');
  });

  it('go to the aim after a club\'s balls leaned one way, and to the driver\'s own set when the driver did', () => {
    expect(pick(past({ balls: 15, left: 1, center: 3, right: 6 }))).toEqual(['aim', '지난 연습 7번 아이언 오른쪽 6구: 정렬부터 맞추고 시작해요.']);
    expect(pick(past({ balls: 15, left: 2, center: 6, right: 2 }, { club: 'dr', balls: 20, left: 8, center: 3, right: 1 }))).toEqual(['driver', '지난 연습 드라이버 왼쪽 8구: 몸이 보는 곳부터 맞추고 시작해요.']);
  });

  it('go to the body\'s state when nothing stood out, and read the last session only', () => {
    expect(pick(past({ balls: 40, center: 5 }))).toEqual(['body', '지난 연습에 두드러진 실수가 없어요. 몸 상태부터 보고 시작해요.']);
    expect(pick(past({ balls: 40 }), past({ balls: 10, fat: 5 }))[0]).toBe('body');
  });

  it('go into 내 큐 as the user\'s own cue, once, the first common one pinned and a club\'s never', () => {
    const [setup, , , body, , driver] = CUE_SETS;
    const first = cueFromSet(setup, [], 'a', '2026-12-05');
    expect(first).toEqual({ id: 'a', title: '셋업 점검', steps: setup.steps, club: '', pinned: true, date: '2026-12-05' });
    expect(first.steps).not.toBe(setup.steps);
    expect(cueFromSet(body, [first], 'b', '2026-12-05').pinned).toBe(false);
    expect(cueFromSet(driver, [], 'c', '2026-12-05')).toMatchObject({ club: 'dr', pinned: false });
    expect(keepsSet([first], setup)).toBe(true);
    expect(keepsSet([{ ...first, steps: [...first.steps.slice(1)] }], setup)).toBe(false);
    expect(keepsSet([first], body)).toBe(false);
    expect(parseCues([first, cueFromSet(driver, [first], 'c', '2026-12-05')])).not.toBeNull();
  });
});
