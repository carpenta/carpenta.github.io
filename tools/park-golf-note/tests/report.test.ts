import { describe, expect, it } from 'vitest';
import { addPenalty, newRound, renamePlayer, setPar, setPlayerCount, setShots, setVenue, type Round } from '../src/round';
import { dateLabel, insights, mailtoHref, reportSubject, reportText } from '../src/report';

const DAY = new Date(2026, 10, 19, 9, 0);

function play(r: Round, hole: number, shots: number[]): Round {
  return shots.reduce((acc, n, player) => setShots(acc, hole, player, n), r);
}

/** 김 and 2번 over A·B; 김 has a hole-in-one on A3, 2번 a penalty on A1. */
function group(): Round {
  let r = setVenue(renamePlayer(setPlayerCount(newRound(DAY), 2), 0, '김'), '탄천 파크골프장');
  r = setPar(r, 1, 4);
  r = play(r, 0, [3, 3]);
  r = addPenalty(r, 0, 1);
  r = play(r, 1, [4, 4]);
  r = play(r, 2, [1, 3]);
  return r;
}

describe('report', () => {
  it('writes dates the Korean way', () => {
    expect(dateLabel('2026-11-19')).toBe('2026년 11월 19일');
    expect(dateLabel('2027-01-05')).toBe('2027년 1월 5일');
  });

  it('names the round, its holes and the score of a single player in the subject', () => {
    expect(reportSubject(newRound(DAY))).toBe('파크골프 2026년 11월 19일 18홀');
    expect(reportSubject(play(newRound(DAY), 0, [4]))).toBe('파크골프 2026년 11월 19일 18홀 4타 (+1)');
  });

  it('names the leader of a group in the subject, or the leaders when they tie', () => {
    expect(reportSubject(group())).toBe('탄천 파크골프장 2026년 11월 19일 18홀 · 1위 김 8타');
    const tied = play(setVenue(setPlayerCount(newRound(DAY), 3), ''), 0, [3, 3, 4]);
    expect(reportSubject(tied)).toBe('파크골프 2026년 11월 19일 18홀 · 공동 1위 1번·2번 3타');
  });

  it('lists the ranking, totals, each course hole by hole, hole-in-ones and penalties', () => {
    const text = reportText(group());
    expect(text).toContain('탄천 파크골프장 · 2026년 11월 19일 · 18홀 (A코스·B코스)');
    expect(text).toContain('[순위] 모두 끝낸 3홀 기준');
    expect(text).toContain('1위 김 8타 (-2)');
    expect(text).toContain('2위 2번 12타 (+2)');
    expect(text).toContain('김: 8타 (-2) · 3홀 · 홀인원 1');
    expect(text).toContain('2번: 12타 (+2) · 3홀 · 벌타 1회(2타)');
    expect(text).toContain('A코스 (Par 28)');
    expect(text).toContain('Par 3 4 3 3 3 3 3 3 3');
    expect(text).toContain('김 3 4 1 - - - - - - = 8');
    expect(text).toContain('2번 5 4 3 - - - - - - = 12');
    expect(text).not.toContain('B코스 (Par');
    expect(text).toContain('홀인원: 김 A코스 3번 홀');
    expect(text).toContain('[정리]');
  });

  it('says so when nothing is entered yet', () => {
    expect(reportText(newRound(DAY))).toBe('파크골프 · 2026년 11월 19일 · 18홀 (A코스·B코스)\n\n아직 적은 타수가 없습니다.');
  });

  it('opens the mail app with the subject and report and no recipient', () => {
    const r = group();
    const url = new URL(mailtoHref(r));
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('');
    expect(url.searchParams.get('subject')).toBe(reportSubject(r));
    expect(url.searchParams.get('body')).toBe(reportText(r));
  });

  it('sums up the round in plain sentences', () => {
    const notes = insights(group());
    expect(notes).toContain('1위는 김입니다(3홀 8타).');
    expect(notes).toContain('홀인원을 축하합니다: 김 A코스 3번 홀.');
    expect(notes).toContain('벌타: 2번 1회(2타). 벌타는 모두 2타입니다.');
    expect(insights(play(renamePlayer(setPlayerCount(newRound(DAY), 2), 0, '김철수'), 0, [3, 3]))).toContain('김철수·2번이 1홀 3타로 공동 1위입니다.');
    expect(insights(play(renamePlayer(setPlayerCount(newRound(DAY), 2), 1, '이영희'), 0, [3, 3]))).toContain('1번·이영희가 1홀 3타로 공동 1위입니다.');
    expect(notes.some((s) => s.startsWith('김: 가장 잘한 홀 A코스 3번 홀(-2)'))).toBe(true);
    const tied = insights(play(setPlayerCount(newRound(DAY), 2), 0, [3, 3]));
    expect(tied).toContain('1번·2번이 1홀 3타로 공동 1위입니다.');
    expect(insights(newRound(DAY))).toEqual([]);
  });
});
