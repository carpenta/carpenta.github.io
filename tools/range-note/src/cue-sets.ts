// Cue sets to check as practice starts (v22): presets in a swing cue's shape (a title, a club or none, its steps), each
// from what the routines already rest on (sources in docs/DESIGN.md), and one of them recommended from the last
// session. A set kept goes into 내 큐 as the user's own cue. The steps point at the ball, a spot, the mat or the finish
// where they can: attention on the movement's effect rather than the body helped golfers' accuracy in the studies
// (Wulf & Su 2007), though not every group's (Perkins-Ceccato et al. 2003, the less skilled), so they are offered,
// never scored. Pure.
import { clubName, type ClubId } from './clubs';
import type { Cue } from './cues';
import { missHint } from './hints';
import { MISS_LABEL } from './journal';
import { lean } from './review';
import type { Session } from './session';

export interface CueSet {
  id: string;
  title: string;
  /** The club it is for, or '' for any. */
  club: ClubId | '';
  steps: string[];
  /** Why the set, one line naming whose it is. */
  why: string;
}

export const CUE_SETS: readonly CueSet[] = [
  {
    id: 'setup',
    title: '셋업 점검',
    club: '',
    steps: ['오른손을 늘어뜨려 공과의 거리 맞추기', '빈스윙이 스친 자리에 공 놓기', '엉덩이부터 접고 팔은 툭 늘어뜨리기', '페이스를 스팟에 먼저, 발은 그다음'],
    why: '스윙 전에 맞출 수 있는 거리 · 공 위치 · 자세 · 조준부터(하먼 · 페닉 · 니클라우스).',
  },
  {
    id: 'contact',
    title: '정타 점검',
    club: '',
    steps: ['빈스윙으로 매트를 스친 자리 보기', '손은 공 앞에, 압력은 왼발에', '공 앞 동전까지 쓸고 지나가기', '흔들리면 발을 모으고 몇 구'],
    why: '매트는 뒤땅을 숨겨요. 최저점이 공 앞인지부터 봐요(로우포인트 루틴 · 코웬).',
  },
  {
    id: 'aim',
    title: '정렬 점검',
    club: '',
    steps: ['공 뒤에서 목표와 공 앞 스팟 잇기', '페이스를 스팟에 먼저, 발은 그다음', '스틱이나 클럽을 발끝 앞에 나란히', '첫 공은 스팟 위로 출발했는지만 보기'],
    why: '공이 출발하는 방향은 대부분 페이스가 정해요. 가까운 스팟에 먼저 맞춰요(방향성 루틴).',
  },
  {
    id: 'body',
    title: '몸 상태',
    club: '',
    steps: ['균형: 피니시에서 3초 서 있기', '템포: 템포 소리 3:1에 빈스윙 두 번', '긴장: 그립과 어깨 힘 빼기'],
    why: 'Vision54가 꼽는 몸의 상태 셋, 균형 · 템포 · 긴장이에요.',
  },
  {
    id: 'routine',
    title: '샷 루틴',
    club: '',
    steps: ['뒤에서 목표와 샷을 정하기', '들어서면 느낌 하나만', '좋은 공은 떠올리고, 실수는 바로 보내기'],
    why: '정하고 들어가 느낌 하나로 치고, 좋은 샷은 오래 기억해요(Vision54 · 로텔라).',
  },
  {
    id: 'driver',
    title: '드라이버 점검',
    club: 'dr',
    steps: ['클럽을 허벅지에 대 몸이 보는 곳 보기', '클럽 가운데 두고 선 뒤, 손만 왼쪽으로', '두 깃발 사이 창을 정하기', '뒤에서 정하고, 들어서면 느낌 하나로'],
    why: '몸이 보는 곳과 드라이버 순서부터 맞추고, 창을 정해 쳐요(페닉 · 김수현 · Vision54).',
  },
];

export interface Recommendation {
  set: CueSet;
  /** Why this set today, from the last session. */
  reason: string;
}

const setOf = (id: string): CueSet => CUE_SETS.find((set) => set.id === id) ?? CUE_SETS[0];

/**
 * The set to start with, from the last finished session (history is newest first): a club's mishits piled up as v12's
 * strip reads them (the most tagged; 생크 to the setup, 뒤땅 and 탑볼 to the low point), else a club's balls leaning one
 * way as a step's end reads them (the driver to its own set, any other club to the aim), else the body's state.
 */
export function recommendCueSet(history: readonly Session[]): Recommendation {
  const last = history[0];
  if (!last) return { set: setOf('setup'), reason: '지난 연습 기록이 없어요. 셋업부터 맞추고 시작해요.' };
  let pile: { club: ClubId; hint: NonNullable<ReturnType<typeof missHint>> } | null = null;
  for (const block of last.blocks) {
    const hint = missHint(block);
    if (hint && (!pile || hint.count > pile.hint.count)) pile = { club: block.club, hint };
  }
  if (pile) {
    const { miss, count, of } = pile.hint;
    const what = `지난 연습 ${clubName(pile.club)} ${MISS_LABEL[miss]} ${count}/${of}구`;
    return miss === 'shank'
      ? { set: setOf('setup'), reason: `${what}: 공과의 거리부터 맞추고 시작해요.` }
      : { set: setOf('contact'), reason: `${what}: 최저점부터 보고 시작해요.` };
  }
  let leaning: { club: ClubId; side: 'left' | 'right'; n: number } | null = null;
  for (const block of last.blocks) {
    const side = lean(block);
    const n = side === 'left' ? block.left : block.right;
    if (side && (!leaning || n > leaning.n)) leaning = { club: block.club, side, n };
  }
  if (leaning) {
    const what = `지난 연습 ${clubName(leaning.club)} ${leaning.side === 'left' ? '왼쪽' : '오른쪽'} ${leaning.n}구`;
    return leaning.club === 'dr'
      ? { set: setOf('driver'), reason: `${what}: 몸이 보는 곳부터 맞추고 시작해요.` }
      : { set: setOf('aim'), reason: `${what}: 정렬부터 맞추고 시작해요.` };
  }
  return { set: setOf('body'), reason: '지난 연습에 두드러진 실수가 없어요. 몸 상태부터 보고 시작해요.' };
}

/** Whether 내 큐 already holds the set as it is. */
export const keepsSet = (cues: readonly Cue[], set: CueSet): boolean =>
  cues.some((cue) => cue.title === set.title && cue.club === set.club && cue.steps.join('\n') === set.steps.join('\n'));

/** The set as the user's own cue; pinned as a cue written on the phone is, the first common one on its own. */
export function cueFromSet(set: CueSet, cues: readonly Cue[], id: string, date: string): Cue {
  return { id, title: set.title, steps: [...set.steps], club: set.club, pinned: !set.club && !cues.some((cue) => cue.pinned), date };
}
