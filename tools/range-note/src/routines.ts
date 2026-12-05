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
import type { Miss } from './session';

export interface RoutineStep {
  club: ClubId;
  balls: number;
  /** What to work on with this club, one line. */
  focus: string;
  /** Why the step is there (v22), from the sources in docs/DESIGN.md; shown under 다음 as the step is coming up. */
  why?: string;
  /** How to tell it went right (v22), one short line on the routine's strip. */
  check?: string;
}

/**
 * What a routine says at a step's end, by what the step's balls show (v22): {n} the balls in question, {side} 왼쪽 or
 * 오른쪽, {pct} the middle's share of the checked balls, {m} the mishits. A routine that says nothing of a case gets
 * src/review.ts's own line for it.
 */
export interface RoutineReview {
  miss?: Partial<Record<Miss, string>>;
  missAny?: string;
  side?: string;
  good?: string;
  few?: string;
}

export interface Routine {
  id: string;
  title: string;
  /** One line under the title in the picker. */
  summary: string;
  steps: RoutineStep[];
  /** The examples in the note asked at each step's end, by kind (v6): what this routine wants written down. */
  notes?: { feel: string; fix: string };
  /** What a step's end reads first (v22): where the balls went, how they were struck, or both. */
  measure?: 'direction' | 'contact' | 'both';
  review?: RoutineReview;
}

export const ROUTINES: readonly Routine[] = [
  {
    id: 'basic-100',
    title: '기본 100구',
    summary: '웨지로 풀고, 아이언과 드라이버, 웨지로 마무리',
    measure: 'both',
    steps: [
      { club: 'aw', balls: 15, focus: '25·50·75m 짧은 스윙으로 몸 풀기', why: '웨지로 시작해 웨지로 끝내는 것이 연습장 루틴들이 함께 권하는 순서예요.', check: '세 거리를 번갈아, 스윙 크기만 바꿔 치기' },
      { club: '9i', balls: 15, focus: '하프 스윙에서 풀 스윙으로', why: '스윙을 조금씩 키우며 몸과 리듬을 풀어요.', check: '하프와 풀 스윙의 템포가 같으면 성공' },
      { club: '7i', balls: 20, focus: '목표 하나, 매 공 프리샷 루틴', why: '매 공 목표와 프리샷 루틴을 두면 연습이 실전에 가까워져요.', check: '공마다 목표를 정하고 같은 순서로 섰는지' },
      { club: 'dr', balls: 15, focus: '페어웨이 폭을 정해 두고 치기', why: '폭을 정해 두어야 가운데를 셀 수 있어요.', check: '정한 폭 안에 든 공만 가운데로 누르기' },
      { club: 'ut', balls: 15, focus: '쓸어 치는 정타', why: '드라이버 곁에 유틸과 우드를 함께 치면 긴 클럽의 감을 이어 가요.', check: '매트를 깊게 찍지 않고 쓸면 성공' },
      { club: 'sw', balls: 20, focus: '75·50·25m로 거리 줄이며 마무리', why: '웨지로 끝내며 거리감을 남기고 마쳐요.', check: '거리를 줄일수록 스윙 크기만 작게' },
    ],
  },
  {
    // Low point (v6): the club's lowest point just ahead of the ball and in the same place every time, through the
    // drills coaches give for it (sources in docs/DESIGN.md). A towel behind the ball and a coin ahead of it show, on a
    // mat, the heavy strike a mat hides; each step's note asks where the club met the mat.
    id: 'low-point-80',
    title: '로우포인트 80구',
    summary: '수건과 동전으로 매트가 숨기는 뒤땅을 드러내고, 최저점을 공 앞으로',
    measure: 'contact',
    steps: [
      { club: 'pw', balls: 15, focus: '9시-3시 펀치, 손을 공 앞에 두고 끊어 치기', why: '손이 공 앞에 있으면 최저점도 공 앞으로 가요.', check: '임팩트 뒤에도 손이 헤드보다 앞이면 성공' },
      { club: '9i', balls: 15, focus: '접은 수건을 공 뒤 20cm에, 건드리지 않기', why: '매트는 뒤땅을 숨겨요. 수건은 클럽이 공 뒤를 먼저 쳤는지 바로 알려 줘요.', check: '수건이 그대로면 성공' },
      { club: '7i', balls: 15, focus: '공 앞 5cm 동전까지 쓸고 지나가기', why: '최저점이 공 앞이면 공을 먼저 맞히고 그다음 매트를 스쳐요.', check: '동전이 밀리거나 스치면 성공' },
      { club: '8i', balls: 10, focus: '오른발을 뒤로 빼 발끝만, 압력은 왼발로', why: '오른발에 기대지 못하게 해 압력을 왼발에 두는 드릴이에요.', check: '끝까지 넘어지지 않고 서면 성공' },
      { club: '7i', balls: 25, focus: '풀스윙, 임팩트 때 왼골반을 왼발목 앞으로', why: '앞 단계의 드릴을 풀스윙에 옮겨요. 골반이 앞서면 최저점도 공 앞에 머물러요.', check: '피니시에서 왼골반이 왼발 위에 있는지' },
    ],
    notes: { feel: '예: 동전까지 쓸고 지나감, 손이 공 앞에 있었음', fix: '예: 수건을 두 번 건드림, 스친 자리가 공 뒤' },
    review: {
      miss: {
        fat: '뒤땅 {n}구: 최저점이 공 뒤예요. 왼발에 먼저 압력을 싣고 손을 공 앞에 두세요. 수건을 다시 깔아 보세요.',
        top: '탑볼 {n}구: 몸이 일찍 펴지면 최저점이 들려요. 숙인 자세 그대로 동전까지 쓸고 지나가세요.',
      },
      good: '실수 {m}구: 클럽이 공 앞 어디를 스쳤는지 느낀 점에 적어 두세요.',
    },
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
    measure: 'direction',
    steps: [
      { club: 'pw', balls: 15, focus: '스틱이나 클럽을 발끝 앞에, 목표선과 평행하게', why: '바닥에 놓은 클럽이 정렬을 눈으로 보여 줘요.', check: '발끝 선이 스틱과 나란하면 성공' },
      { club: '9i', balls: 15, focus: '공 앞 50cm 스팟에 페이스 먼저, 발은 그다음', why: '페이스를 먼저 목표에 맞추고 몸은 그다음에 맞춰요.', check: '선 뒤에도 페이스가 스팟을 보는지' },
      { club: '8i', balls: 15, focus: '9시-3시 스윙, 공이 스팟 위로 출발하게', why: '공이 출발하는 방향은 대부분 임팩트 때 페이스가 정해요.', check: '공이 스팟 위를 지나면 성공, 휨은 따로' },
      { club: 'dr', balls: 15, focus: '두 깃발 사이를 가운데로 정하고 치기', why: '두 목표 사이를 창으로 정하고 몇 구가 지나가는지 세요.', check: '창 안에 든 공만 가운데로 누르기' },
      { club: '7i', balls: 20, focus: '매 공 목표를 바꾸고, 스팟부터 다시 잡기', why: '공마다 목표를 바꾸는 연습이 실전에 가까워요.', check: '공마다 다른 목표와 새 스팟' },
    ],
    notes: { feel: '예: 스팟에 페이스를 먼저 맞추니 곧게 출발', fix: '예: 출발은 곧은데 끝에서 오른쪽으로 휨' },
    review: {
      side: '{side} {n}구: 원인을 짐작하기보다 다음 공 전에 스틱과 스팟부터 다시 맞추고, 스팟 위로 출발했는지 보세요.',
      good: '가운데 {pct}%: 공이 스팟 위로 출발했는지, 어디서 휘었는지 느낀 점에 남기세요.',
      few: '이 루틴은 방향을 눌러야 결과를 볼 수 있어요. 공마다 왼쪽 · 가운데 · 오른쪽을 눌러 주세요.',
    },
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
    measure: 'contact',
    steps: [
      { club: '7i', balls: 10, focus: '발 모으고 풀스윙, 넘어지지 않게', why: '발을 모으면 팔이 몸통 회전에 맞춰지고 아크의 바닥이 한곳에 머물러요(코웬).', check: '피니시까지 넘어지지 않으면 성공' },
      { club: '8i', balls: 15, focus: '발 모아 백스윙, 탑에서 왼발 딛고 치기', why: '내딛는 스텝으로 하체가 먼저 가는 순서를 익혀요(해링턴).', check: '왼발이 닿은 뒤에 팔이 내려오는지' },
      { club: '7i', balls: 15, focus: '전환에 왼발로 체중, 오른팔꿈치는 옆구리로', why: '다운스윙을 왼발 체중과 오른팔꿈치로 시작해요(페닉의 매직 무브).', check: '전환에서 오른팔꿈치가 옆구리로 오는지' },
      { club: 'dr', balls: 20, focus: '탑에서 골반 먼저, 어깨는 따라오게', why: '어깨부터 돌면 공 바깥을 친다고 봤어요. 골반이 먼저예요(호건).', check: '어깨가 먼저 돈 공은 고칠 점에 적기' },
      { club: '7i', balls: 20, focus: '빈스윙 한 번, 같은 순서로 공 하나', why: '빈스윙으로 순서를 확인하고 바로 공을 쳐요(페닉).', check: '빈스윙과 같은 순서로 느껴지면 성공' },
    ],
    notes: { feel: '예: 왼발을 딛고 내려오니 공이 먼저 맞음', fix: '예: 드라이버에서 어깨가 먼저 돎, 그 공들이 뒤땅' },
    review: {
      missAny: '실수 {m}구: 순서가 흐트러지면 발을 모으고 몇 구 쳐서 아크의 바닥을 다시 모으세요(코웬).',
      good: '실수 {m}구: 무엇이 먼저 움직였는지 느낀 점에 적어 두세요.',
    },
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
    measure: 'contact',
    steps: [
      { club: '9i', balls: 10, focus: '오른손 늘어뜨려 공과의 거리 맞추기', why: '오른손을 떼어 늘어뜨리면 잡았던 자리 맞은편으로 와야 해요(하먼).', check: '샤프트 아래면 가깝고, 왼손 위면 멀어요' },
      { club: '7i', balls: 15, focus: '빈스윙이 스친 자리 보고 공 놓기', why: '빈스윙이 매트를 스친 곳이 아크의 바닥이에요(페닉 · 니클라우스).', check: '공을 그 자리에 두고 같은 곳을 스치는지' },
      { club: '7i', balls: 15, focus: '엉덩이부터 접고, 팔은 툭 늘어뜨리기', why: '엉덩이에서 접고 팔을 늘어뜨리는 것이 니클라우스의 셋업이에요.', check: '팔이 어깨 아래로 힘없이 늘어지면 성공' },
      { club: 'dr', balls: 15, focus: '클럽을 허벅지에 대 몸이 보는 곳 확인', why: '몸이 보는 곳은 발끝 선이 아니라 허벅지 선이에요(페닉).', check: '허벅지에 댄 클럽이 목표선과 나란한지' },
      { club: 'dr', balls: 15, focus: '클럽 가운데 두고 선 뒤, 손만 왼쪽으로', why: '어깨 · 골반 · 무릎을 먼저 맞추고 손만 옮기는 드라이버 순서예요(김수현).', check: '손을 옮긴 뒤에도 어깨와 골반이 그대로인지' },
    ],
    notes: { feel: '예: 손을 늘어뜨리니 그립 자리와 맞음, 정타가 늘어남', fix: '예: 허벅지 선이 오른쪽을 봄, 드라이버도 오른쪽으로' },
    review: {
      miss: {
        shank: '생크 {n}구: 오른손을 떼어 늘어뜨려 보세요. 샤프트 아래로 오면 너무 가까이 선 거예요(하먼).',
        top: '탑볼 {n}구: 너무 멀리 서도 몸이 일어서요. 늘어뜨린 오른손이 왼손 위로 오면 멀어요(하먼).',
        fat: '뒤땅 {n}구: 빈스윙이 스친 자리에 공을 다시 놓아 보세요.',
      },
      side: '{side} {n}구: 클럽을 허벅지에 대어 몸이 보는 곳이 목표선과 나란한지 다시 보세요(페닉).',
      good: '실수 {m}구: 셋업에서 무엇을 맞췄는지 느낀 점에 남기세요.',
    },
  },
  {
    id: 'short-70',
    title: '숏게임 70구',
    summary: '웨지 거리 맞추기 위주, 아이언은 리듬만',
    measure: 'contact',
    steps: [
      { club: 'sw', balls: 20, focus: '30·50m 거리 맞추기', why: '드라이버보다 숏게임을 많이 치는 것이 루틴들이 함께 권하는 것이에요.', check: '두 거리를 번갈아, 거리 차이가 일정한지' },
      { club: 'aw', balls: 20, focus: '50·70m 같은 스윙 크기 반복', why: '스윙 크기를 하나로 정해 같은 거리를 되풀이해요.', check: '같은 크기로 친 공이 비슷한 거리에 모이는지' },
      { club: 'pw', balls: 15, focus: '80~100m 컨트롤 샷', why: '풀스윙보다 작게 쳐 거리와 탄도를 다뤄요.', check: '끝까지 휘두르지 않고도 목표 거리에 가는지' },
      { club: '7i', balls: 15, focus: '리듬 확인, 힘 빼기', why: '웨지 다음 아이언은 세기보다 리듬을 보는 단계예요.', check: '힘을 빼고도 정타가 나오면 성공' },
    ],
  },
  {
    id: 'driver-60',
    title: '드라이버 집중 60구',
    // v18: Vision54's boxes and its balance, tempo and tension. The clubs and balls are v5's, so a session under way
    // keeps its step.
    summary: '균형·템포·긴장을 차례로, 드라이버는 정하고 들어가 느낌 하나로',
    measure: 'direction',
    steps: [
      { club: '9i', balls: 10, focus: '피니시에서 3초 서 있기', why: 'Vision54가 꼽는 몸의 상태 셋 가운데 균형이에요.', check: '3초 동안 발이 바닥에 붙어 있으면 성공' },
      { club: 'ut', balls: 10, focus: '템포 소리 3:1에 맞춰 쓸어 치기', why: '셋 가운데 템포예요. 템포 소리는 직접 켜요.', check: '탑과 임팩트가 소리에 맞는지' },
      { club: '3w', balls: 10, focus: '그립과 어깨 힘을 빼고 치기', why: '셋 가운데 긴장이에요.', check: '힘이 들어간 공은 고칠 점에 적기' },
      { club: 'dr', balls: 25, focus: '뒤에서 정하고, 들어서면 느낌 하나로', why: '샷 전에 정하고, 스윙하는 동안에는 느낌 하나만 둬요(Vision54).', check: '들어선 뒤 생각이 바뀐 공은 고칠 점에' },
      { club: 'pw', balls: 5, focus: '오늘 좋았던 공 하나 떠올리며 마무리', why: '실수는 바로 잊고 좋은 샷은 오래 기억해요(로텔라).', check: '좋았던 공 하나를 느낀 점에 적으면 성공' },
    ],
    notes: { feel: '예: 뒤에서 정하고 들어가니 망설임 없이 침', fix: '예: 공 앞에서 생각이 바뀐 공들이 오른쪽' },
    review: {
      side: '{side} {n}구: 뒤에서 목표를 다시 정하고, 들어서면 느낌 하나만 가져가세요(Vision54).',
      missAny: '실수 {m}구: 그립과 어깨 힘을 빼고 템포 소리에 맞춰 보세요(균형 · 템포 · 긴장).',
      good: '가운데 {pct}%: 좋았던 공의 느낌을 느낀 점에 적어 두세요(로텔라).',
    },
  },
  {
    id: 'irons-80',
    title: '아이언 정타 80구',
    summary: '짧은 아이언부터 한 번호씩, 7번은 실전처럼',
    measure: 'contact',
    steps: [
      { club: 'pw', balls: 10, focus: '하프 스윙으로 정타', why: '작은 스윙에서 정타부터 찾아요.', check: '공이 페이스 가운데에 맞는 느낌' },
      { club: '9i', balls: 10, focus: '같은 리듬으로 풀 스윙', why: '하프에서 찾은 리듬을 풀 스윙으로 옮겨요.', check: '하프와 풀 스윙의 템포가 같게' },
      { club: '8i', balls: 10, focus: '공 먼저, 디봇은 공 앞', why: '공을 먼저 맞히고 매트는 그 뒤에 스쳐요. 로우포인트 루틴과 같은 원리예요.', check: '스친 자리가 공 앞이면 성공' },
      { club: '7i', balls: 15, focus: '목표를 바꿔 가며 실전처럼', why: '목표를 바꿔 가며 치는 연습이 실전에 가까워요.', check: '공마다 다른 목표를 정했는지' },
      { club: '6i', balls: 10, focus: '힘 빼고 끝까지', why: '긴 아이언에서도 짧은 아이언과 같은 리듬을 지켜요.', check: '피니시까지 균형을 지키면 성공' },
      { club: '5i', balls: 10, focus: '쓸어 치듯 낮게', why: '긴 아이언은 찍기보다 낮게 쓸어 치는 느낌으로 정타를 찾아요.', check: '매트를 깊게 찍지 않았는지' },
      { club: '7i', balls: 15, focus: '다시 7번, 오늘 찾은 느낌 확인', why: '처음 친 7번으로 돌아와 오늘 찾은 것을 확인해요.', check: '앞의 7번보다 실수가 줄었는지' },
    ],
    review: {
      good: '실수 {m}구: 잘 맞은 공의 느낌을 느낀 점에 적어 두세요.',
    },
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
