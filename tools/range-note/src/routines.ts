// Practice routines (v5), chosen as a treadmill's programs are: a list of steps, one club and a number of balls each,
// with what to work on. Each step ends with a note on that club, then the next club comes up.
//
// The shapes follow what range coaches agree on (sources in docs/DESIGN.md): wedges first and wedges last with the
// long clubs in the middle (MyGolfSpy's scratch golfer's 100-ball routine), 50 to 100 balls a session (Golf
// Distillery), more short game than driver (a Korean column: 30 drives and 100 short-game shots beat 300 drives), and
// hybrids and woods alongside the driver when working on driving (PGA). The ball counts are this app's defaults.
// The driver routine (v18) follows Vision54's Think, Play and Memory Boxes and their balance, tempo and tension, and
// Bob Rotella's same routine on every shot: decide behind the ball, take one feel to it, keep the good ones.
import { isClub, type ClubId } from './clubs';

export interface RoutineStep {
  club: ClubId;
  balls: number;
  /** What to work on with this club, one line. */
  focus: string;
}

export interface Routine {
  id: string;
  title: string;
  /** One line under the title in the picker. */
  summary: string;
  steps: RoutineStep[];
  /** The examples in the note asked at each step's end, by kind (v6): what this routine wants written down. */
  notes?: { feel: string; fix: string };
}

export const ROUTINES: readonly Routine[] = [
  {
    id: 'basic-100',
    title: '기본 100구',
    summary: '웨지로 풀고, 아이언과 드라이버, 웨지로 마무리',
    steps: [
      { club: 'aw', balls: 15, focus: '25·50·75m 짧은 스윙으로 몸 풀기' },
      { club: '9i', balls: 15, focus: '하프 스윙에서 풀 스윙으로' },
      { club: '7i', balls: 20, focus: '목표 하나, 매 공 프리샷 루틴' },
      { club: 'dr', balls: 15, focus: '페어웨이 폭을 정해 두고 치기' },
      { club: 'ut', balls: 15, focus: '쓸어 치는 정타' },
      { club: 'sw', balls: 20, focus: '75·50·25m로 거리 줄이며 마무리' },
    ],
  },
  {
    // Low point (v6): the club's lowest point just ahead of the ball and in the same place every time, through the
    // drills coaches give for it (sources in docs/DESIGN.md). A towel behind the ball and a coin ahead of it show, on a
    // mat, the heavy strike a mat hides; each step's note asks where the club met the mat.
    id: 'low-point-80',
    title: '로우포인트 80구',
    summary: '수건과 동전으로 매트가 숨기는 뒤땅을 드러내고, 최저점을 공 앞으로',
    steps: [
      { club: 'pw', balls: 15, focus: '9시-3시 펀치, 손을 공 앞에 두고 끊어 치기' },
      { club: '9i', balls: 15, focus: '접은 수건을 공 뒤 20cm에, 건드리지 않기' },
      { club: '7i', balls: 15, focus: '공 앞 5cm 동전까지 쓸고 지나가기' },
      { club: '8i', balls: 10, focus: '오른발을 뒤로 빼 발끝만, 압력은 왼발로' },
      { club: '7i', balls: 25, focus: '풀스윙, 임팩트 때 왼골반을 왼발목 앞으로' },
    ],
    notes: { feel: '예: 동전까지 쓸고 지나감, 손이 공 앞에 있었음', fix: '예: 수건을 두 번 건드림, 스친 자리가 공 뒤' },
  },
  {
    // Direction (v13): the aim, then the start line, then the fairway, through what coaches give for it (sources in
    // docs/DESIGN.md). The face is aimed over a spot ahead of the ball before the feet are set, and the ball is started
    // over that spot, as the face at impact mostly sets where a ball starts. The driver's fairway between two flags is
    // what 가운데 means, and the last step changes the target every ball. There is no path drill: a slice and a hook want
    // opposite ones, and a preset cannot know which the player has. Each step's note asks how the ball started and bent.
    id: 'direction-80',
    title: '방향성 80구',
    summary: '스틱과 스팟으로 조준하고, 공이 출발하는 방향부터 바로잡기',
    steps: [
      { club: 'pw', balls: 15, focus: '스틱이나 클럽을 발끝 앞에, 목표선과 평행하게' },
      { club: '9i', balls: 15, focus: '공 앞 50cm 스팟에 페이스 먼저, 발은 그다음' },
      { club: '8i', balls: 15, focus: '9시-3시 스윙, 공이 스팟 위로 출발하게' },
      { club: 'dr', balls: 15, focus: '두 깃발 사이를 가운데로 정하고 치기' },
      { club: '7i', balls: 20, focus: '매 공 목표를 바꾸고, 스팟부터 다시 잡기' },
    ],
    notes: { feel: '예: 스팟에 페이스를 먼저 맞추니 곧게 출발', fix: '예: 출발은 곧은데 끝에서 오른쪽으로 휨' },
  },
  {
    // Sequence (v15): the lower body first and the arms after, through what coaches give for it (sources in
    // docs/DESIGN.md). Feet together first (Pete Cowen: a 7-iron, ten balls), so the arms keep time with the turn; a step
    // onto the lead foot at the top (Pádraig Harrington's step drill); the weight to the lead foot and the right elbow in
    // as the downswing starts (Harvey Penick's magic move); the hips first on the driver (Ben Hogan); and a practice swing
    // before each ball last. Only the first step's ten balls come from a source; the rest are this app's. The order is
    // felt and written, never judged: a player whose hips run too fast wants the opposite (Butch Harmon stopped Tiger
    // Woods at the top). Each step's note asks what moved first and what the ball did.
    id: 'sequence-80',
    title: '시퀀스 80구',
    summary: '발을 모으고 스텝으로, 하체부터 내려오는 순서 느끼기',
    steps: [
      { club: '7i', balls: 10, focus: '발 모으고 풀스윙, 넘어지지 않게' },
      { club: '8i', balls: 15, focus: '발 모아 백스윙, 탑에서 왼발 딛고 치기' },
      { club: '7i', balls: 15, focus: '전환에 왼발로 체중, 오른팔꿈치는 옆구리로' },
      { club: 'dr', balls: 20, focus: '탑에서 골반 먼저, 어깨는 따라오게' },
      { club: '7i', balls: 20, focus: '빈스윙 한 번, 같은 순서로 공 하나' },
    ],
    notes: { feel: '예: 왼발을 딛고 내려오니 공이 먼저 맞음', fix: '예: 드라이버에서 어깨가 먼저 돎, 그 공들이 뒤땅' },
  },
  {
    // Address (v16): the setup before the swing, through what coaches give for it (sources in docs/DESIGN.md). The
    // distance from the ball with the right hand hung off the grip (Butch Harmon: below the shaft too close, over the left
    // hand too far); the ball where the practice swing brushed the mat, the bottom of the arc (Harvey Penick, Jack
    // Nicklaus); the hips folded and the arms hanging (Nicklaus's posture); on the driver, a club along the thighs to see
    // where the body aims, a line apart from the toes' (Penick); and the driver's own order, the club in the middle and
    // only the hands moved left (김수현, KLPGA). The face to a spot and a stick by the toes are the direction routine's
    // already, and the grip is left out, as no screen can see it. The 7-iron and the driver come twice in a row, each
    // second time on a row of its own (v8).
    id: 'address-70',
    title: '어드레스 70구',
    summary: '공과의 거리, 공 위치, 자세, 정렬을 하나씩 맞추고 드라이버 순서까지',
    steps: [
      { club: '9i', balls: 10, focus: '오른손 늘어뜨려 공과의 거리 맞추기' },
      { club: '7i', balls: 15, focus: '빈스윙이 스친 자리 보고 공 놓기' },
      { club: '7i', balls: 15, focus: '엉덩이부터 접고, 팔은 툭 늘어뜨리기' },
      { club: 'dr', balls: 15, focus: '클럽을 허벅지에 대 몸이 보는 곳 확인' },
      { club: 'dr', balls: 15, focus: '클럽 가운데 두고 선 뒤, 손만 왼쪽으로' },
    ],
    notes: { feel: '예: 손을 늘어뜨리니 그립 자리와 맞음, 정타가 늘어남', fix: '예: 허벅지 선이 오른쪽을 봄, 드라이버도 오른쪽으로' },
  },
  {
    id: 'short-70',
    title: '숏게임 70구',
    summary: '웨지 거리 맞추기 위주, 아이언은 리듬만',
    steps: [
      { club: 'sw', balls: 20, focus: '30·50m 거리 맞추기' },
      { club: 'aw', balls: 20, focus: '50·70m 같은 스윙 크기 반복' },
      { club: 'pw', balls: 15, focus: '80~100m 컨트롤 샷' },
      { club: '7i', balls: 15, focus: '리듬 확인, 힘 빼기' },
    ],
  },
  {
    id: 'driver-60',
    title: '드라이버 집중 60구',
    // v18: Vision54's boxes and its balance, tempo and tension. The clubs and balls are v5's, so a session under way
    // keeps its step.
    summary: '균형·템포·긴장을 차례로, 드라이버는 정하고 들어가 느낌 하나로',
    steps: [
      { club: '9i', balls: 10, focus: '피니시에서 3초 서 있기' },
      { club: 'ut', balls: 10, focus: '템포 소리 3:1에 맞춰 쓸어 치기' },
      { club: '3w', balls: 10, focus: '그립과 어깨 힘을 빼고 치기' },
      { club: 'dr', balls: 25, focus: '뒤에서 정하고, 들어서면 느낌 하나로' },
      { club: 'pw', balls: 5, focus: '오늘 좋았던 공 하나 떠올리며 마무리' },
    ],
    notes: { feel: '예: 뒤에서 정하고 들어가니 망설임 없이 침', fix: '예: 공 앞에서 생각이 바뀐 공들이 오른쪽' },
  },
  {
    id: 'irons-80',
    title: '아이언 정타 80구',
    summary: '짧은 아이언부터 한 번호씩, 7번은 실전처럼',
    steps: [
      { club: 'pw', balls: 10, focus: '하프 스윙으로 정타' },
      { club: '9i', balls: 10, focus: '같은 리듬으로 풀 스윙' },
      { club: '8i', balls: 10, focus: '공 먼저, 디봇은 공 앞' },
      { club: '7i', balls: 15, focus: '목표를 바꿔 가며 실전처럼' },
      { club: '6i', balls: 10, focus: '힘 빼고 끝까지' },
      { club: '5i', balls: 10, focus: '쓸어 치듯 낮게' },
      { club: '7i', balls: 15, focus: '다시 7번, 오늘 찾은 느낌 확인' },
    ],
  },
];

/** The routines made on this phone (v8), looked up with the presets: the page sets them as it reads or changes them. */
let mine: readonly Routine[] = [];
export function setMyRoutines(list: readonly Routine[]): void {
  mine = list;
}

export const findRoutine = (id: string): Routine | null => ROUTINES.find((routine) => routine.id === id) ?? mine.find((routine) => routine.id === id) ?? null;

export const routineBalls = (routine: Routine): number => routine.steps.reduce((sum, step) => sum + step.balls, 0);

/** A step names a club, a whole number of balls above zero and something to work on. */
export const isRoutineStep = (step: RoutineStep): boolean => isClub(step.club) && Number.isInteger(step.balls) && step.balls > 0 && step.focus.length > 0;

// ---------- Routines made on the phone (v8) ----------

/** What a routine made on the phone may hold: 20 of them, a name of 30 characters, 12 steps of 1 to 100 balls, and a
 * line of 40 characters on what to work on, which may be left empty. */
export const MY_ROUTINES_MAX = 20;
export const ROUTINE_TITLE_MAX = 30;
export const STEPS_MAX = 12;
export const STEP_BALLS_MAX = 100;
export const FOCUS_MAX = 40;

/** A routine made on the phone, not a preset: its id starts with my-. */
export const isMyRoutine = (id: string): boolean => id.startsWith('my-');

const fold = (text: string, max: number): string => text.replace(/\s+/g, ' ').trim().slice(0, max);

/** A step as the editor holds it: the club, the balls as typed, and what to work on. */
export interface StepDraft {
  club: ClubId;
  balls: string;
  focus: string;
}

export type Built = { ok: true; routine: Routine } | { ok: false; error: string };

/** The editor's words as a routine, or what is wrong with them, said for the step it is in. */
export function buildRoutine(id: string, title: string, drafts: readonly StepDraft[]): Built {
  const name = fold(title, ROUTINE_TITLE_MAX);
  if (!name) return { ok: false, error: '이름을 적어 주세요.' };
  if (drafts.length === 0) return { ok: false, error: '단계를 하나 이상 더해 주세요.' };
  if (drafts.length > STEPS_MAX) return { ok: false, error: `단계는 ${STEPS_MAX}개까지 둘 수 있어요.` };
  const steps: RoutineStep[] = [];
  for (const [i, draft] of drafts.entries()) {
    const typed = draft.balls.trim();
    const balls = Number(typed);
    if (!/^\d{1,3}$/.test(typed) || balls < 1 || balls > STEP_BALLS_MAX) return { ok: false, error: `${i + 1}단계 공은 1부터 ${STEP_BALLS_MAX} 사이로 적어 주세요.` };
    steps.push({ club: draft.club, balls, focus: fold(draft.focus, FOCUS_MAX) });
  }
  return { ok: true, routine: { id, title: name, summary: '', steps } };
}

function parseMyStep(value: unknown): RoutineStep | null {
  if (!value || typeof value !== 'object') return null;
  const s = value as Record<string, unknown>;
  if (!isClub(s.club) || !Number.isInteger(s.balls) || (s.balls as number) < 1 || (s.balls as number) > STEP_BALLS_MAX) return null;
  if (typeof s.focus !== 'string' || s.focus.length > FOCUS_MAX) return null;
  return { club: s.club, balls: s.balls as number, focus: s.focus };
}

/** A routine made on the phone as kept: an id of its own, a name, and 1 to 12 readable steps. */
export function parseMyRoutine(value: unknown): Routine | null {
  if (!value || typeof value !== 'object') return null;
  const r = value as Record<string, unknown>;
  if (typeof r.id !== 'string' || !/^my-[\w-]{1,64}$/.test(r.id)) return null;
  if (typeof r.title !== 'string' || !r.title.trim() || r.title.length > ROUTINE_TITLE_MAX) return null;
  if (!Array.isArray(r.steps) || r.steps.length === 0 || r.steps.length > STEPS_MAX) return null;
  const steps = r.steps.map(parseMyStep);
  if (steps.some((step) => step === null)) return null;
  return { id: r.id, title: r.title, summary: '', steps: steps as RoutineStep[] };
}

/** The routines made on the phone: every one readable, ids unique, at most 20. One bad entry makes the list unreadable. */
export function parseMyRoutines(value: unknown): Routine[] | null {
  if (!Array.isArray(value) || value.length > MY_ROUTINES_MAX) return null;
  const list = value.map(parseMyRoutine);
  if (list.some((routine) => routine === null)) return null;
  if (new Set(list.map((routine) => routine!.id)).size !== list.length) return null;
  return list as Routine[];
}
