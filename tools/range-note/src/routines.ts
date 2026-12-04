// Practice routines (v5), chosen as a treadmill's programs are: a list of steps, one club and a number of balls each,
// with what to work on. Each step ends with a note on that club, then the next club comes up.
//
// The shapes follow what range coaches agree on (sources in docs/DESIGN.md): wedges first and wedges last with the
// long clubs in the middle (MyGolfSpy's scratch golfer's 100-ball routine), 50 to 100 balls a session (Golf
// Distillery), more short game than driver (a Korean column: 30 drives and 100 short-game shots beat 300 drives), and
// hybrids and woods alongside the driver when working on driving (PGA). The ball counts are this app's defaults.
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
    summary: '유틸·우드로 올라가 드라이버를 25구',
    steps: [
      { club: '9i', balls: 10, focus: '몸 풀기, 하프 스윙' },
      { club: 'ut', balls: 10, focus: '쓸어 치기' },
      { club: '3w', balls: 10, focus: '정타와 탄도' },
      { club: 'dr', balls: 25, focus: '매 샷 루틴, 페어웨이 폭 안에' },
      { club: 'pw', balls: 5, focus: '리듬 찾고 마무리' },
    ],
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

export const findRoutine = (id: string): Routine | null => ROUTINES.find((routine) => routine.id === id) ?? null;

export const routineBalls = (routine: Routine): number => routine.steps.reduce((sum, step) => sum + step.balls, 0);

/** A step names a club, a whole number of balls above zero and something to work on. */
export const isRoutineStep = (step: RoutineStep): boolean => isClub(step.club) && Number.isInteger(step.balls) && step.balls > 0 && step.focus.length > 0;
