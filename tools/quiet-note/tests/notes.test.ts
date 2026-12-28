import { describe, expect, it } from 'vitest';
import { emptyEntry, isBlank, nameError, newPage, parseEntries, parsePages, putEntry, putPage, readTextCode, type Entry } from '../src/notes';

const entry = (date: string, extra: Partial<Entry> = {}): Entry => ({ ...emptyEntry(date), updatedAt: 1, ...extra });

describe('notes', () => {
  it('keeps a day\'s note only once something is written or a passage chosen', () => {
    expect(isBlank(entry('2026-12-07'))).toBe(true);
    expect(isBlank(entry('2026-12-07', { meditation: '  \n' }))).toBe(true);
    expect(isBlank(entry('2026-12-07', { meditation: '사랑' }))).toBe(false);
    expect(isBlank(entry('2026-12-07', { prayer: '감사' }))).toBe(false);
    expect(isBlank(entry('2026-12-07', { passage: { book: 'jhn', chapter: 3, from: 16, to: 21, version: 'krv' } }))).toBe(false);
  });

  it('puts a note in its day\'s place, newest first, and takes it out once blank', () => {
    let entries = putEntry([], entry('2026-12-05', { meditation: 'a' }));
    entries = putEntry(entries, entry('2026-12-07', { meditation: 'b' }));
    entries = putEntry(entries, entry('2026-12-06', { meditation: 'c' }));
    expect(entries.map((e) => e.date)).toEqual(['2026-12-07', '2026-12-06', '2026-12-05']);
    entries = putEntry(entries, entry('2026-12-06', { meditation: 'd' }));
    expect(entries.find((e) => e.date === '2026-12-06')?.meditation).toBe('d');
    entries = putEntry(entries, entry('2026-12-06'));
    expect(entries.map((e) => e.date)).toEqual(['2026-12-07', '2026-12-05']);
  });

  it('reads kept notes and refuses the whole value if any one is not a note', () => {
    const good = [entry('2026-12-05', { meditation: 'a' }), entry('2026-12-07', { passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'bsb' } })];
    expect(parseEntries(good)?.map((e) => e.date)).toEqual(['2026-12-07', '2026-12-05']);
    expect(parseEntries([...good, { date: '2026-12-08' }])).toBeNull();
    expect(parseEntries([entry('2026-02-30')])).toBeNull();
    expect(parseEntries([entry('2026-12-07', { passage: { book: 'rom', chapter: 17, from: null, to: null, version: 'krv' } })])).toBeNull();
    expect(parseEntries([entry('2026-12-07', { passage: { book: 'rom', chapter: 5, from: 8, to: 8, version: 'krv' } })])).toBeNull();
    expect(parseEntries([entry('2026-12-07', { passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'niv' as never } })])).toBeNull();
    expect(parseEntries('[]')).toBeNull();
    // A day twice keeps the first.
    expect(parseEntries([entry('2026-12-07', { meditation: '1' }), entry('2026-12-07', { meditation: '2' })])?.map((e) => e.meditation)).toEqual(['1']);
  });

  it('reads a v1 note: its verse, what was seen and the to-do as one 묵상, its society code as 개역한글', () => {
    const v1 = {
      date: '2026-12-05',
      passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'SAENEW' },
      verse: ' 우리가 아직 죄인 되었을 때에 ',
      seen: '먼저 사랑하심',
      todo: '',
      prayer: '감사',
      todoDone: 'done',
      updatedAt: 3,
    };
    expect(parseEntries([v1])).toEqual([{
      date: '2026-12-05',
      passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'krv' },
      meditation: '우리가 아직 죄인 되었을 때에\n\n먼저 사랑하심',
      prayer: '감사',
      updatedAt: 3,
    }]);
    for (const code of ['GAE', 'HAN', 'COGNEW']) expect(readTextCode(code)).toBe('krv');
    expect(readTextCode('kjv')).toBe('kjv');
    expect(readTextCode('NIV')).toBeNull();
    // A v1 note missing one of its three fields is not a note.
    expect(parseEntries([{ ...v1, todo: undefined }])).toBeNull();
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
