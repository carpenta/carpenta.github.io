// The words a session is shown and copied with: dates, times, and one row of the golf journal's practice table
// (| 일자 | 장소 · 시간 | 공 · 클럽 | 몸의 느낌 | 막힌 것 | 다음 연습 |).
import { clubName } from './clubs';
import { goalResult, minutes, MISSES, OUTCOMES, played, totals, type Block, type Goal, type GoalResult, type Miss, type NoteKind, type Round, type Session } from './session';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const pad = (n: number) => String(n).padStart(2, '0');

const parts = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return { y, m, d, weekday: WEEKDAYS[new Date(y, m - 1, d).getDay()] };
};

/** 2026-12-03 (목), the journal's date cell. */
export function dateLabel(date: string): string {
  return `${date} (${parts(date).weekday})`;
}

/** 12월 3일 (목), for the screen. */
export function shortDate(date: string): string {
  const { m, d, weekday } = parts(date);
  return `${m}월 ${d}일 (${weekday})`;
}

/** 17:02, local time. */
export function clock(ms: number): string {
  const date = new Date(ms);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** 45분, 1시간, 1시간 3분. */
export function durationLabel(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}분`;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}

/** 17:02~18:05 (1시간 3분), or 17:02 시작 before any ball. */
export function timeLabel(session: Session): string {
  const mins = minutes(session);
  const end = session.endedAt ?? session.lastBallAt;
  if (mins === null || end === null) return `${clock(session.startedAt)} 시작`;
  return `${clock(session.startedAt)}~${clock(end)} (${durationLabel(mins)})`;
}

/** 방향: 가운데 12 · 왼쪽 5 · 오른쪽 8, or '' when no flight was checked. */
export function directionLabel(block: Pick<Block, 'left' | 'center' | 'right'>): string {
  const checked = block.left + block.center + block.right;
  if (checked === 0) return '';
  return `가운데 ${block.center}/${checked}`;
}

/** The three mishits as the app names them (v4). */
export const MISS_LABEL: Record<Miss, string> = { fat: '뒤땅', top: '탑볼', shank: '생크' };

/** 뒤땅 2 · 탑볼 1 style parts: only the mishits that happened, in a fixed order. */
export const missParts = (block: Pick<Block, Miss>): string[] => MISSES.filter((miss) => block[miss] > 0).map((miss) => `${MISS_LABEL[miss]} ${block[miss]}`);

/** 드라이버 100(가운데 12/25), and the mishits after it: 7번 아이언 30(가운데 12/20, 뒤땅 2, 탑볼 1). */
export function blockLabel(block: Block): string {
  const parts = [directionLabel(block), ...missParts(block)].filter(Boolean);
  return `${clubName(block.club)} ${block.balls}${parts.length ? `(${parts.join(', ')})` : ''}`;
}

/** 300구 · 7번 아이언 200 → 드라이버 100(가운데 12/25), or '' with no balls. */
export function ballsLabel(session: Session): string {
  const blocks = played(session);
  if (blocks.length === 0) return '';
  return `${totals(blocks).balls}구 · ${blocks.map(blockLabel).join(' → ')}`;
}

/** A table cell: one line, pipes escaped, empty as —. */
export function cell(text: string): string {
  const line = text.replace(/\r\n?/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean).join(' / ');
  return line ? line.replace(/\\/g, '\\\\').replace(/\|/g, '\\|') : '—';
}

export const JOURNAL_HEADER = '| 일자 | 장소 · 시간 | 공 · 클럽 | 몸의 느낌 | 막힌 것 | 다음 연습 |';

export function journalRow(session: Session): string {
  const cells = [
    dateLabel(session.date),
    `${session.place} · ${timeLabel(session)}`,
    ballsLabel(session),
    session.feel,
    session.stuck,
    session.next,
  ].map(cell);
  return `| ${cells.join(' | ')} |`;
}

/** The two kinds of note written while practising, as the app names them (v3). */
export const NOTE_LABEL: Record<NoteKind, string> = { feel: '느낀 점', fix: '고칠 점' };

/** A note on one line: its lines joined by " / ". */
const oneLine = (text: string) => text.replace(/\r\n?/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean).join(' / ');

/**
 * What 일지용 복사 copies: the row, then as quotes under it the notes written while practising, in the order written,
 * each with its club, and the cue found that day last. The row's six columns stay the journal table's.
 */
export function exportText(session: Session): string {
  // The day's goal and where it ended first (v9), then the notes in the order written, then the cue.
  const lines = session.goal ? [`> 오늘의 목표: ${goalLabel(session.goal)} → ${goalOutcome(goalResult(session.blocks, session.goal))}`] : [];
  const round = roundLine(session.round);
  if (round) lines.push(`> ${round}`);
  lines.push(...session.notes.map((note) => `> ${NOTE_LABEL[note.kind]}(${clubName(note.club)}): ${oneLine(note.text)}`));
  const cue = oneLine(session.cue);
  if (cue) lines.push(`> 오늘 찾은 큐: ${cue}`);
  return lines.length ? `${journalRow(session)}\n\n${lines.join('\n')}` : journalRow(session);
}

/** A goal in words (v9): 7번 아이언 실수 10% 이하, 모든 클럽 가운데 50% 이상. */
export function goalLabel(goal: Goal): string {
  const club = goal.club ? clubName(goal.club) : '모든 클럽';
  return goal.kind === 'miss' ? `${club} 실수 ${goal.target}% 이하` : `${club} 가운데 ${goal.target}% 이상`;
}

/** Where a goal ended: 8%, 달성 · 12%, 못 미침 · 기록 없음. */
export const goalOutcome = (result: GoalResult): string => (result.value === null ? '기록 없음' : `${result.value}%, ${result.met ? '달성' : '못 미침'}`);

/** The virtual holes in words (v10): 실전 9홀: 23샷 · 가운데 9 · 왼쪽 5 · 오른쪽 4 · 뒤땅 3; null before the first shot. */
export function roundLine(round: Round | null): string | null {
  if (!round) return null;
  const t = round.tally;
  const shots = OUTCOMES.reduce((sum, k) => sum + t[k], 0);
  if (shots === 0) return null;
  const holes = round.laps * round.order.length + (round.hole < round.order.length ? round.hole : 0);
  const misses = MISSES.filter((miss) => t[miss] > 0).map((miss) => `${MISS_LABEL[miss]} ${t[miss]}`);
  return [`실전 ${holes}홀: ${shots}샷`, `가운데 ${t.center}`, `왼쪽 ${t.left}`, `오른쪽 ${t.right}`, ...misses].join(' · ');
}
