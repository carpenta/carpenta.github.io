import { describe, expect, it } from 'vitest';
import { candidates, countLinks, entryTargets, firstLine, knownPages, linkedEntries, mentionEntries, nearby, todoLine, weekOf } from '../src/graph';
import { targetKey } from '../src/links';
import { emptyEntry, newPage, type Entry } from '../src/notes';

const entry = (date: string, extra: Partial<Entry> = {}): Entry => ({ ...emptyEntry(date), updatedAt: 1, ...extra });

const ENTRIES = [
  entry('2026-12-07', { passage: { book: 'jhn', chapter: 3, from: 16, to: 21, version: 'GAE' }, seen: '사랑이 먼저다. 롬 5:8과 같은 말. [[2026-11-30]]에 쓴 [[용서]]와 이어진다.', prayer: '[[동생과 화해]]: 먼저 말 꺼낼 용기를.', todo: '동생에게 연락하기' }),
  entry('2026-12-04', { seen: '성전을 깨끗하게.', todo: '아침 첫 10분', todoDone: 'done' }),
  entry('2026-11-30', { passage: { book: 'mat', chapter: 18, from: 21, to: 35, version: 'GAE' }, seen: '세는 것을 그만두는 것이 [[용서]]다. 오늘은 셌다.', prayer: '[[동생과 화해]]', todo: '세지 않기', todoDone: 'changed' }),
  entry('2026-10-21', { seen: '아버지는 용서를 묻지도 않고 먼저 달려갔다.' }),
];

describe('links between notes', () => {
  it('reads a note\'s passage as its first link, then its words\' links', () => {
    expect(entryTargets(ENTRIES[0]).map(targetKey)).toEqual(['passage:jhn 3', 'passage:rom 5', 'date:2026-11-30', 'page:용서', 'page:동생과 화해']);
  });

  it('finds the notes that link to a page, newest first, and those that name it without a link', () => {
    expect(linkedEntries('page:용서', ENTRIES).map((e) => e.date)).toEqual(['2026-12-07', '2026-11-30']);
    expect(mentionEntries('용서', ENTRIES).map((e) => e.date)).toEqual(['2026-10-21']);
    // One letter matches too much to be looked for.
    expect(mentionEntries('용', ENTRIES)).toEqual([]);
    // Only the reader's own words: a verse copied from the Bible is not a mention.
    expect(mentionEntries('사랑', [entry('2026-12-01', { verse: '사랑은 오래 참고' })])).toEqual([]);
  });

  it('counts what stands in the same notes, a link once a note, most first', () => {
    expect(nearby('page:용서', ENTRIES).map((c) => [c.key, c.count])).toEqual([
      ['page:동생과 화해', 2], ['date:2026-11-30', 1], ['passage:rom 5', 1], ['passage:mat 18', 1], ['passage:jhn 3', 1],
    ]);
    // A chapter counts as the chapter, not the verse named first.
    expect(nearby('page:용서', ENTRIES).find((c) => c.key === 'passage:rom 5')?.target).toEqual({ kind: 'passage', ref: { book: 'rom', chapter: 5, from: null, to: null } });
    expect(countLinks([entry('2026-12-01', { seen: '[[용서]] [[용서]] 롬 5:8 롬 5:1' })]).map((c) => c.count)).toEqual([1, 1]);
  });

  it('knows the pages kept and the topics only linked to', () => {
    const pages = [newPage('동생과 화해', 'prayer', '2026-10-03', 1), newPage('겨울 수련회', 'prayer', '2026-11-01', 1)];
    expect(knownPages(ENTRIES, pages)).toEqual([
      { name: '동생과 화해', kind: 'prayer', count: 2 },
      { name: '겨울 수련회', kind: 'prayer', count: 0 },
      { name: '용서', kind: 'topic', count: 2 },
    ]);
  });

  it('offers, after [[, the pages that start with what is typed, then other notes holding it, then a new topic', () => {
    const pages = [newPage('동생과 화해', 'prayer', '2026-10-03', 1), { ...newPage('용기', 'topic', '2026-11-01', 1), memo: '메모' }];
    const offered = candidates('용', ENTRIES, pages, '2026-12-07');
    expect(offered.map((c) => (c.kind === 'page' ? `page ${c.page.name}` : c.kind === 'entry' ? `entry ${c.entry.date}` : `new ${c.name}`))).toEqual([
      'page 용서', 'page 용기', 'entry 2026-11-30', 'entry 2026-10-21', 'new 용',
    ]);
    // The page typed in full is not offered again as new; today's own note is never offered.
    expect(candidates('용서', ENTRIES, pages, '2026-12-07').some((c) => c.kind === 'new')).toBe(false);
    expect(candidates('', ENTRIES, pages, '2026-12-07').every((c) => c.kind === 'page')).toBe(true);
  });
});

describe('the week', () => {
  const dates = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'];

  it('lists the seven days, counts those written, and what they linked to beside the days', () => {
    const week = weekOf(ENTRIES, dates);
    expect(week.days.map((d) => d.entry?.date ?? null)).toEqual([null, null, null, '2026-12-04', null, null, '2026-12-07']);
    expect(week.written).toBe(2);
    // Each once this week, so by their words: 동생과 화해, 롬 5, 요 3, 용서.
    expect(week.links.map((c) => c.key)).toEqual(['page:동생과 화해', 'passage:rom 5', 'passage:jhn 3', 'page:용서']);
    expect(week.todo).toEqual({ written: 2, done: 1, missed: 0, changed: 0, open: 1 });
  });

  it('says how the to-dos went in a line', () => {
    expect(todoLine({ written: 3, done: 2, missed: 0, changed: 1, open: 0 })).toBe('할 일 3개 중 했음 2, 바꿈 1');
    expect(todoLine({ written: 0, done: 0, missed: 0, changed: 0, open: 0 })).toBe('적은 할 일이 없어요.');
  });

  it('shows a note by its first words: what was seen, else the to-do, the prayer, the verse', () => {
    expect(firstLine(ENTRIES[2])).toBe('세는 것을 그만두는 것이 용서다. 오늘은 셌다.');
    expect(firstLine(entry('2026-12-01', { prayer: '\n  [[동생과 화해]]: 용기' }))).toBe('동생과 화해: 용기');
    expect(firstLine(entry('2026-12-01'))).toBe('');
  });
});
