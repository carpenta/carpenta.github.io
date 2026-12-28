// Mishit patterns (v12): when one mishit piles up on the row in hand, a line on what usually causes it and what to try
// (sources in docs/DESIGN.md). The rows keep counts, not the order of the balls, so the rule reads the whole row. Pure.
import { MISSES, type Block, type Miss } from './session';

/** A pattern: a mishit tagged 3 times or more, on a fifth of the row's balls or more, the row 5 balls or more. */
export const HINT_LEAST = 3;
export const HINT_SHARE = 0.2;
export const HINT_MIN_BALLS = 5;

/** What usually causes each mishit and what to try, and since v19 how to check it: the right hand hung to find the
 * distance from the ball (Butch Harmon), or the feet together to bring the low point back to one place (Pete Cowen). */
export const HINT_TEXT: Record<Miss, string> = {
  fat: '최저점이 공 뒤에 와요. 왼발에 먼저 압력을 싣고 손을 공 앞에 두세요. 수건을 공 뒤 20cm에 두면 바로 보여요. 계속되면 발을 모으고 10구 쳐서 최저점을 한곳에 모으세요.',
  top: '몸이 일찍 펴지거나 체중이 오른발에 남으면 최저점이 들려요. 숙인 자세 그대로 왼발로 넘어가며 공 앞 동전까지 쓸고 지나가세요. 너무 멀리 서도 몸이 일어서요. 오른손을 늘어뜨려 왼손 위로 오면 먼 거예요.',
  shank: '내려오며 체중이 발끝으로 쏠리면 공이 호젤에 맞아요. 발바닥 가운데에 체중을 두세요. 오른손을 떼어 늘어뜨렸을 때 샤프트 아래로 내려오면 너무 가까이 선 거예요.',
};

export interface MissHint {
  miss: Miss;
  count: number;
  of: number;
}

/** The mishit to say something about on this row, the most tagged one (뒤땅, then 탑볼, then 생크 when even); else null. */
export function missHint(row: Block): MissHint | null {
  if (row.balls < HINT_MIN_BALLS) return null;
  let best: MissHint | null = null;
  for (const miss of MISSES) {
    const count = row[miss];
    if (count < HINT_LEAST || count / row.balls < HINT_SHARE) continue;
    if (!best || count > best.count) best = { miss, count, of: row.balls };
  }
  return best;
}

/** Whether a closed hint shows again: once 3 more of the same mishit come on the row. */
export const showsAgain = (hint: MissHint, closedAt: number | undefined): boolean => closedAt === undefined || hint.count >= closedAt + HINT_LEAST;
