import { describe, expect, it } from 'vitest';
import { emptyEntry, isBlank, nameError, newPage, parseEntries, parsePages, previousTodo, putEntry, putPage, type Entry } from '../src/notes';

const entry = (date: string, extra: Partial<Entry> = {}): Entry => ({ ...emptyEntry(date), updatedAt: 1, ...extra });

describe('notes', () => {
  it('keeps a day\'s note only once something is written or a passage chosen', () => {
    expect(isBlank(entry('2026-12-07'))).toBe(true);
    expect(isBlank(entry('2026-12-07', { seen: '  \n' }))).toBe(true);
    expect(isBlank(entry('2026-12-07', { seen: '사랑' }))).toBe(false);
    expect(isBlank(entry('2026-12-07', { passage: { book: 'jhn', chapter: 3, from: 16, to: 21, version: 'GAE' } }))).toBe(false);
  });

  it('puts a note in its day\'s place, newest first, and takes it out once blank', () => {
    let entries = putEntry([], entry('2026-12-05', { seen: 'a' }));
    entries = putEntry(entries, entry('2026-12-07', { seen: 'b' }));
    entries = putEntry(entries, entry('2026-12-06', { seen: 'c' }));
    expect(entries.map((e) => e.date)).toEqual(['2026-12-07', '2026-12-06', '2026-12-05']);
    entries = putEntry(entries, entry('2026-12-06', { seen: 'd' }));
    expect(entries.find((e) => e.date === '2026-12-06')?.seen).toBe('d');
    entries = putEntry(entries, entry('2026-12-06'));
    expect(entries.map((e) => e.date)).toEqual(['2026-12-07', '2026-12-05']);
  });

  it('reads kept notes and refuses the whole value if any one is not a note', () => {
    const good = [entry('2026-12-05', { seen: 'a' }), entry('2026-12-07', { passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'HAN' } })];
    expect(parseEntries(good)?.map((e) => e.date)).toEqual(['2026-12-07', '2026-12-05']);
    expect(parseEntries([...good, { date: '2026-12-08' }])).toBeNull();
    expect(parseEntries([entry('2026-02-30')])).toBeNull();
    expect(parseEntries([entry('2026-12-07', { passage: { book: 'rom', chapter: 17, from: null, to: null, version: 'GAE' } })])).toBeNull();
    expect(parseEntries([entry('2026-12-07', { passage: { book: 'rom', chapter: 5, from: 8, to: 8, version: 'GAE' } })])).toBeNull();
    expect(parseEntries([entry('2026-12-07', { todoDone: 'maybe' as never })])).toBeNull();
    expect(parseEntries('[]')).toBeNull();
    // A day twice keeps the first.
    expect(parseEntries([entry('2026-12-07', { seen: '1' }), entry('2026-12-07', { seen: '2' })])?.map((e) => e.seen)).toEqual(['1']);
  });

  it('finds the to-do the morning closes: the latest in the week before, with words in it', () => {
    const entries = [entry('2026-12-06', { seen: 'no todo' }), entry('2026-12-05', { todo: '연락하기' }), entry('2026-11-20', { todo: '오래전' })];
    expect(previousTodo(entries, '2026-12-07')?.date).toBe('2026-12-05');
    expect(previousTodo(entries, '2026-12-05')).toBeNull();
    expect(previousTodo([entry('2026-11-29', { todo: '여드레 전' })], '2026-12-07')).toBeNull();
    expect(previousTodo([entry('2026-11-30', { todo: '이레 전' })], '2026-12-07')?.date).toBe('2026-11-30');
  });
});

describe('pages', () => {
  it('keeps a prayer always, and a topic or a chapter only while its memo has words', () => {
    let pages = putPage([], newPage('동생과 화해', 'prayer', '2026-10-03', 1));
    expect(pages[0]).toMatchObject({ kind: 'prayer', status: 'open', answers: [] });
    pages = putPage(pages, newPage('용서', 'topic', '2026-11-30', 1));
    expect(pages).toHaveLength(1);
    pages = putPage(pages, { ...newPage('용서', 'topic', '2026-11-30', 1), memo: '일곱 번씩 일흔 번' });
    expect(pages.map((p) => p.name)).toEqual(['동생과 화해', '용서']);
    pages = putPage(pages, { ...newPage('용서', 'topic', '2026-11-30', 2), memo: ' ' });
    expect(pages.map((p) => p.name)).toEqual(['동생과 화해']);
  });

  it('reads kept pages, a prayer with its status and answers', () => {
    const prayer = { ...newPage('동생과 화해', 'prayer', '2026-10-03', 1), status: 'answered', answers: [{ date: '2026-11-02', text: '먼저 연락이 왔다' }] };
    expect(parsePages([prayer, newPage('용서', 'topic', '2026-11-30', 1)])).toHaveLength(2);
    expect(parsePages([{ ...prayer, status: null }])).toBeNull();
    expect(parsePages([{ ...newPage('용서', 'topic', '2026-11-30', 1), status: 'open' }])).toBeNull();
    expect(parsePages([{ ...prayer, answers: [{ date: 'x', text: '' }] }])).toBeNull();
  });

  it('refuses names a link or a file cannot carry, and names that read as a day or a passage', () => {
    expect(nameError('동생과 화해')).toBeNull();
    expect(nameError(' ')).toBe('이름을 적어 주세요.');
    expect(nameError('a'.repeat(41))).toBe('이름은 40자까지 쓸 수 있어요.');
    for (const bad of ['용서#1', '용서|2', 'a^b', '시간: 아침', '[용서]', 'a/b', 'a\\b', '"인용"', '.숨김']) expect(nameError(bad), bad).toMatch(/쓸 수 없고/);
    expect(nameError('2026-12-07')).toBe('날짜 모양의 이름은 쓸 수 없어요.');
    expect(nameError('롬 5')).toBe('장절 모양의 이름은 쓸 수 없어요.');
    expect(nameError('시편 23편')).toBe('장절 모양의 이름은 쓸 수 없어요.');
  });
});
