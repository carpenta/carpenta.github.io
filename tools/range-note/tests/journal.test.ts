import { describe, expect, it } from 'vitest';
import { blockLabel, cell, clock, dateLabel, durationLabel, exportText, goalLabel, goalOutcome, journalRow, roundLine, MISS_LABEL, NOTE_LABEL, shortDate, timeLabel } from '../src/journal';
import { addBalls, addDirection, beginRound, newSession, playShot, setGoal, switchClub, type Session } from '../src/session';

const at = (h: number, m: number) => new Date(2026, 11, 3, h, m).getTime();

/** The 2026-12-03 practice the journal recorded: irons then the driver, 300 balls. */
function practice(): Session {
  let s = newSession(new Date(at(17, 2)), '인도어 연습장', '6i', 's1');
  s = addBalls(s, 200, at(17, 40));
  s = switchClub(s, 'dr');
  s = addBalls(s, 90, at(18, 0));
  for (const d of ['center', 'left', 'center', 'right', 'right', 'center', 'left', 'center', 'right', 'center'] as const) s = addDirection(s, d, at(18, 5));
  return { ...s, endedAt: at(18, 5), feel: '손목을 풀면서 스윙이 편해짐', stuck: '드라이버가 가운데로 안 감', next: '' };
}

describe('labels', () => {
  it('names the day of the week', () => {
    expect(dateLabel('2026-12-03')).toBe('2026-12-03 (목)');
    expect(shortDate('2026-12-06')).toBe('12월 6일 (일)');
  });

  it('writes times and durations the way the journal does', () => {
    expect(clock(at(7, 5))).toBe('07:05');
    expect(durationLabel(45)).toBe('45분');
    expect(durationLabel(60)).toBe('1시간');
    expect(durationLabel(63)).toBe('1시간 3분');
    expect(timeLabel(newSession(new Date(at(17, 2)), '', 'dr', 'x'))).toBe('17:02 시작');
    expect(timeLabel(practice())).toBe('17:02~18:05 (1시간 3분)');
  });

  it('shows how many checked balls went to the middle', () => {
    expect(blockLabel({ club: 'dr', balls: 100, left: 5, center: 12, right: 8, fat: 0, top: 0, shank: 0 })).toBe('드라이버 100(가운데 12/25)');
    expect(blockLabel({ club: '7i', balls: 200, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0 })).toBe('7번 아이언 200');
  });
});

describe('a journal cell', () => {
  it('is one line with pipes escaped, and — when empty', () => {
    expect(cell('a | b\n\n c ')).toBe('a \\| b / c');
    expect(cell('  \n ')).toBe('—');
    expect(cell('C:\\temp')).toBe('C:\\\\temp');
  });
});

describe('the journal row', () => {
  it('fills the practice table\'s six columns', () => {
    expect(journalRow(practice())).toBe(
      '| 2026-12-03 (목) | 인도어 연습장 · 17:02~18:05 (1시간 3분) | 300구 · 6번 아이언 200 → 드라이버 100(가운데 5/10) | 손목을 풀면서 스윙이 편해짐 | 드라이버가 가운데로 안 감 | — |',
    );
  });

  it('leaves out a club with no balls and puts the cue under the row', () => {
    const s = { ...switchClub(practice(), 'pw'), cue: '어드레스 견고히\n힘 빼기' };
    const text = exportText(s);
    expect(text.split('\n')[0]).not.toContain('피칭');
    expect(text).toMatch(/\n\n> 오늘 찾은 큐: 어드레스 견고히 \/ 힘 빼기$/);
  });

  it('copies only the row when no cue was found', () => {
    expect(exportText(practice())).toBe(journalRow(practice()));
  });
});

describe('notes in the journal copy (v3)', () => {
  it('puts what was felt and what to fix under the row, in the order written, each with its club, then the cue', () => {
    const s: Session = {
      ...practice(),
      cue: '어드레스 견고히',
      notes: [
        { kind: 'feel', text: '손목을 풀면 편함', club: '6i', at: at(17, 20) },
        { kind: 'fix', text: '오른쪽으로 밀림\n어드레스 확인', club: 'dr', at: at(17, 50) },
      ],
    };
    expect(exportText(s)).toBe(`${journalRow(s)}\n\n> 느낀 점(6번 아이언): 손목을 풀면 편함\n> 고칠 점(드라이버): 오른쪽으로 밀림 / 어드레스 확인\n> 오늘 찾은 큐: 어드레스 견고히`);
  });

  it('keeps the row alone when there are no notes and no cue, and labels the two kinds', () => {
    expect(exportText({ ...practice(), notes: [] })).toBe(journalRow(practice()));
    expect(NOTE_LABEL).toEqual({ feel: '느낀 점', fix: '고칠 점' });
  });
});

describe('mishits in the journal (v4)', () => {
  it('follow the centre\'s share inside the club\'s brackets, only those that happened', () => {
    expect(blockLabel({ club: '7i', balls: 30, left: 3, center: 12, right: 5, fat: 2, top: 1, shank: 0 })).toBe('7번 아이언 30(가운데 12/20, 뒤땅 2, 탑볼 1)');
    expect(blockLabel({ club: 'dr', balls: 20, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 1 })).toBe('드라이버 20(생크 1)');
    expect(blockLabel({ club: 'pw', balls: 40, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0 })).toBe('피칭 40');
    expect(MISS_LABEL).toEqual({ fat: '뒤땅', top: '탑볼', shank: '생크' });
  });
});

describe('the day\'s goal (v9)', () => {
  it('is said in words, and leads the journal copy\'s quoted lines with where it ended', () => {
    expect(goalLabel({ kind: 'miss', club: '7i', target: 10 })).toBe('7번 아이언 실수 10% 이하');
    expect(goalLabel({ kind: 'center', club: '', target: 50 })).toBe('모든 클럽 가운데 50% 이상');
    expect(goalOutcome({ count: 0, of: 0, value: null, met: null })).toBe('기록 없음');
    expect(goalOutcome({ count: 3, of: 25, value: 12, met: false })).toBe('12%, 못 미침');
    const s = setGoal({ ...addBalls(newSession(new Date(2026, 11, 4, 17, 0), '연습장', '7i', 'j'), 20, new Date(2026, 11, 4, 17, 30).getTime()), endedAt: new Date(2026, 11, 4, 18, 0).getTime() }, { kind: 'miss', club: '7i', target: 10 });
    expect(exportText(s).split('\n')[2]).toBe('> 오늘의 목표: 7번 아이언 실수 10% 이하 → 0%, 달성');
  });
});

describe('the virtual holes in the journal copy (v10)', () => {
  it('say the holes and shots played and how they went; nothing before the first shot', () => {
    const day = (h: number, m = 0) => new Date(2026, 11, 4, h, m).getTime();
    const begun = beginRound({ ...newSession(new Date(day(17)), '연습장', 'dr', 'j'), endedAt: day(18) }, [1, 2, 3, 4, 5, 6, 7, 8, 0]);
    expect(roundLine(null)).toBeNull();
    expect(roundLine(begun.round)).toBeNull();
    const s = playShot(playShot(begun, 'center', day(17, 10)), 'fat', day(17, 11));
    expect(roundLine(s.round)).toBe('실전 1홀: 2샷 · 가운데 1 · 왼쪽 0 · 오른쪽 0 · 뒤땅 1');
    expect(exportText(s).split('\n')).toContain('> 실전 1홀: 2샷 · 가운데 1 · 왼쪽 0 · 오른쪽 0 · 뒤땅 1');
  });
});
