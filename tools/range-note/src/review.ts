// A routine's steps read back (v22): at a step's end from the block it was hit in, and over the routine at its end. Pure.
// A pile of mishits is v12's pattern (src/hints.ts: 3 tagged or more and a fifth of the balls or more), so the step's end
// says what the strip said during it. The middle's share is read once 5 balls have a direction; 60% or more with
// mishits under a tenth of the balls is going well, and under 40% with one side 3 balls or more and twice the other is a
// lean, the app's own lines. A lean names no cause (v12's decision): where a ball started and how it bent are not
// recorded, so the hint goes back to what the routine checks before the ball. Nothing here says a ball was struck well:
// a mishit not tagged is not known, so the lines give the counts and ask for the feel.
import { clubName, type ClubId } from './clubs';
import { HINT_LEAST, HINT_TEXT, missHint } from './hints';
import { MISS_LABEL, missParts } from './journal';
import type { Routine, RoutineReview } from './routines';
import type { Block } from './session';

export const REVIEW_MIN_CHECKED = 5;
export const REVIEW_GOOD_CENTER = 60;
export const REVIEW_LOW_CENTER = 40;
export const REVIEW_FEW_MISSES = 0.1;
export const REVIEW_SIDE_LEAST = 3;

/** What a routine that says nothing of a case says. */
export const REVIEW_TEXT = {
  side: '{side} {n}구: 원인을 짐작하기보다 다음 공 전에 목표와 몸의 정렬부터 다시 맞추세요.',
  goodDirection: '가운데 {pct}%: 가운데로 간 공의 느낌을 느낀 점에 적어 두세요.',
  goodContact: '실수 {m}구: 잘 맞은 공의 느낌을 느낀 점에 적어 두세요.',
  few: '방향을 누른 공이 {k}구라 비율은 보지 않았어요. 공마다 왼쪽 · 가운데 · 오른쪽을 누르면 단계 끝에 볼 수 있어요.',
  steadyDirection: '가운데 {pct}%: 다음 단계에서도 이번 목표를 이어 가세요.',
  steadyContact: '실수 {m}구: 다음 단계에서도 이번 목표를 이어 가세요.',
} as const;

export type ReviewKind = 'miss' | 'side' | 'good' | 'few' | 'steady' | 'none';

export interface StepReview {
  kind: ReviewKind;
  /** The step's balls in a line, as the journal writes a club's: 20구 · 가운데 8/13 · 뒤땅 2. */
  line: string;
  hint: string;
}

const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

const missed = (block: Block): number => block.fat + block.top + block.shank;
const checked = (block: Pick<Block, 'left' | 'center' | 'right'>): number => block.left + block.center + block.right;

/** The middle's share of the balls whose direction was checked, rounded; null under 5 of them. */
export function centerShare(block: Pick<Block, 'left' | 'center' | 'right'>): number | null {
  const n = checked(block);
  return n >= REVIEW_MIN_CHECKED ? Math.round((block.center / n) * 100) : null;
}

/** The side the checked balls leaned to, or null. */
export function lean(block: Pick<Block, 'left' | 'center' | 'right'>): 'left' | 'right' | null {
  const share = centerShare(block);
  if (share === null || share >= REVIEW_LOW_CENTER) return null;
  if (block.left >= REVIEW_SIDE_LEAST && block.left >= 2 * block.right) return 'left';
  if (block.right >= REVIEW_SIDE_LEAST && block.right >= 2 * block.left) return 'right';
  return null;
}

const fewMisses = (block: Block): boolean => missed(block) / block.balls < REVIEW_FEW_MISSES;

export function stepLine(block: Block): string {
  const k = checked(block);
  return [`${block.balls}구`, k ? `가운데 ${block.center}/${k}` : '', ...missParts(block)].filter(Boolean).join(' · ');
}

/** A step read back from its block, by what its routine reads first: where the balls went, how they were struck, or both. */
export function reviewStep(routine: Routine | null, block: Block | null): StepReview {
  if (!block || block.balls === 0) return { kind: 'none', line: '이 클럽으로 친 공이 없어요.', hint: '' };
  const say: RoutineReview = routine?.review ?? {};
  const measure = routine?.measure ?? 'both';
  const share = centerShare(block);
  const values = { m: missed(block), pct: share ?? '', k: checked(block) };
  const line = stepLine(block);
  const pile = missHint(block);
  if (pile) {
    const own = say.miss?.[pile.miss] ?? say.missAny;
    return { kind: 'miss', line, hint: own ? fill(own, { ...values, n: pile.count }) : `${MISS_LABEL[pile.miss]} ${pile.count}구: ${HINT_TEXT[pile.miss]}` };
  }
  const side = lean(block);
  if (side) {
    const n = side === 'left' ? block.left : block.right;
    return { kind: 'side', line, hint: fill(say.side ?? REVIEW_TEXT.side, { ...values, n, side: side === 'left' ? '왼쪽' : '오른쪽' }) };
  }
  if (measure === 'direction' && share === null) return { kind: 'few', line, hint: fill(say.few ?? REVIEW_TEXT.few, values) };
  if (measure !== 'contact' && share !== null) {
    if (share >= REVIEW_GOOD_CENTER && fewMisses(block)) return { kind: 'good', line, hint: fill(say.good ?? REVIEW_TEXT.goodDirection, values) };
    return { kind: 'steady', line, hint: fill(REVIEW_TEXT.steadyDirection, values) };
  }
  if (block.balls >= REVIEW_MIN_CHECKED && fewMisses(block)) return { kind: 'good', line, hint: fill(say.good ?? REVIEW_TEXT.goodContact, values) };
  return { kind: 'steady', line, hint: fill(REVIEW_TEXT.steadyContact, values) };
}

/**
 * Each step's block up to the step reached: the steps and the blocks with balls lined up in order by club, as many steps
 * matched as can be. A block of a club no step asked for is passed over, and a step moved on from with no balls has
 * none (its empty row was replaced by the next club's, session.ts). The record keeps no step on a block, so this is a
 * reading: a step's balls hit after a club change of one's own count under that club's row.
 */
export function stepBlocks(routine: Routine, blocks: readonly Block[], reached: number): (Block | null)[] {
  const steps = routine.steps.slice(0, Math.max(0, Math.min(routine.steps.length, reached + 1)));
  const hit = blocks.filter((block) => block.balls > 0);
  const n = steps.length;
  const m = hit.length;
  // most[i][j]: the most steps from i on that can be matched to blocks from j on.
  const most = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      most[i][j] = Math.max(most[i + 1][j], most[i][j + 1], steps[i].club === hit[j].club ? 1 + most[i + 1][j + 1] : 0);
    }
  }
  const out: (Block | null)[] = [];
  let i = 0;
  let j = 0;
  while (i < n) {
    if (j < m && steps[i].club === hit[j].club && most[i][j] === 1 + most[i + 1][j + 1]) {
      out.push(hit[j]);
      i++;
      j++;
    } else if (j < m && most[i][j] === most[i][j + 1]) {
      j++;
    } else {
      out.push(null);
      i++;
    }
  }
  return out;
}

export interface RoutineSummary {
  rows: string[];
  best: string | null;
  work: string | null;
}

const stepName = (i: number, club: ClubId): string => `${i + 1}. ${clubName(club)}`;

/** The routine over: a line a step, the step that went best and the one to look at next time, by what it reads first. */
export function summarizeRoutine(routine: Routine, blocks: readonly Block[], reached: number): RoutineSummary {
  const found = stepBlocks(routine, blocks, reached);
  const measure = routine.measure ?? 'both';
  const rows = found.map((block, i) => {
    const step = routine.steps[i];
    return block ? `${stepName(i, step.club)} ${stepLine(block).replace(/^\d+구/, `${block.balls}/${step.balls}구`)}` : `${stepName(i, step.club)} · 치지 않음`;
  });
  const shares = found.flatMap((block, i) => {
    const share = block ? centerShare(block) : null;
    return share === null ? [] : [{ i, share }];
  });
  if (measure !== 'contact' && shares.length >= 2) {
    const sorted = [...shares].sort((a, b) => b.share - a.share || a.i - b.i);
    const top = sorted[0];
    const low = sorted[sorted.length - 1];
    return {
      rows,
      best: `가운데가 가장 많았던 단계 · ${stepName(top.i, routine.steps[top.i].club)}, 가운데 ${top.share}%`,
      work: low.share < top.share ? `다음에 볼 단계 · ${stepName(low.i, routine.steps[low.i].club)}, 가운데 ${low.share}%: ${routine.steps[low.i].focus}` : null,
    };
  }
  const struck = found.flatMap((block, i) => (block && block.balls >= REVIEW_MIN_CHECKED ? [{ i, block, rate: missed(block) / block.balls }] : []));
  if (struck.length < 2) return { rows, best: null, work: null };
  const sorted = [...struck].sort((a, b) => a.rate - b.rate || a.i - b.i);
  const top = sorted[0];
  const low = sorted[sorted.length - 1];
  return {
    rows,
    best: `실수가 가장 적었던 단계 · ${stepName(top.i, routine.steps[top.i].club)}, ${missed(top.block)}/${top.block.balls}구`,
    work: missed(low.block) >= HINT_LEAST && low.rate > top.rate
      ? `다음에 볼 단계 · ${stepName(low.i, routine.steps[low.i].club)}, 실수 ${missed(low.block)}/${low.block.balls}구: ${routine.steps[low.i].focus}`
      : null,
  };
}
