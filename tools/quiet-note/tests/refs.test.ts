import { describe, expect, it } from 'vitest';
import { BOOK_WORDS, BOOKS, bookByCode, bookByName, chapterWord, versionName } from '../src/books';
import { addDays, dayTitle, daysBetween, rangeLabel, sevenDays, shortDate, validDate, weekday } from '../src/dates';
import { chapterKey, chapterTitle, findRefs, parseRef, passageTitle, readUrl, refLabel, verseLabel } from '../src/refs';

describe('the books', () => {
  it('holds the 66 books in order, 39 and 27, with the 1,189 chapters of the society\'s list', () => {
    expect(BOOKS).toHaveLength(66);
    expect(BOOKS.filter((b) => b.testament === 'old')).toHaveLength(39);
    expect(BOOKS.reduce((n, b) => n + b.chapters, 0)).toBe(1189);
    expect(BOOKS[0]).toEqual({ code: 'gen', name: '창세기', short: '창', chapters: 50, testament: 'old' });
    expect(BOOKS.at(-1)).toMatchObject({ code: 'rev', name: '요한계시록', short: '계', chapters: 22 });
    expect(new Set(BOOKS.map((b) => b.code)).size).toBe(66);
    expect(new Set(BOOKS.map((b) => b.short)).size).toBe(66);
  });

  it('uses the society\'s codes, which are not always the usual ones: Jonah is jnh', () => {
    expect(bookByName('요나')?.code).toBe('jnh');
    expect(bookByName('아가')?.code).toBe('sng');
    expect(bookByName('요엘')?.chapters).toBe(3);
    expect(bookByCode('php')?.name).toBe('빌립보서');
  });

  it('finds a book by its name, its abbreviation, or 개역한글\'s name', () => {
    expect(bookByName('요한1서')?.code).toBe('1jn');
    expect(bookByName('요일')?.code).toBe('1jn');
    expect(bookByName('요한일서')?.code).toBe('1jn');
    expect(bookByName('요')?.code).toBe('jhn');
    expect(bookByName('창세')).toBeUndefined();
  });

  it('tries the longer words first, so 요한1서 and 요일 are never read as 요', () => {
    expect(BOOK_WORDS.indexOf('요한1서')).toBeLessThan(BOOK_WORDS.indexOf('요'));
    expect(BOOK_WORDS.indexOf('요일')).toBeLessThan(BOOK_WORDS.indexOf('요'));
  });

  it('counts 시편 in 편 and the rest in 장, and names the versions', () => {
    expect(chapterWord(bookByCode('psa')!)).toBe('편');
    expect(chapterWord(bookByCode('rom')!)).toBe('장');
    expect(versionName('GAE')).toBe('개역개정');
    expect(versionName('COGNEW')).toBe('공동번역 개정판');
  });
});

describe('a reference', () => {
  it('reads the ways one is written', () => {
    expect(parseRef('롬 5:8')).toEqual({ book: 'rom', chapter: 5, from: 8, to: null });
    expect(parseRef('롬5:8')).toEqual({ book: 'rom', chapter: 5, from: 8, to: null });
    expect(parseRef('로마서 5:8-10')).toEqual({ book: 'rom', chapter: 5, from: 8, to: 10 });
    expect(parseRef('요 3:16~21')).toEqual({ book: 'jhn', chapter: 3, from: 16, to: 21 });
    expect(parseRef('로마서 5장')).toEqual({ book: 'rom', chapter: 5, from: null, to: null });
    expect(parseRef('로마서 5장 8절')).toEqual({ book: 'rom', chapter: 5, from: 8, to: null });
    expect(parseRef('로마서 5장 8~10절')).toEqual({ book: 'rom', chapter: 5, from: 8, to: 10 });
    expect(parseRef('시편 23편')).toEqual({ book: 'psa', chapter: 23, from: null, to: null });
    expect(parseRef('요일 4:8')).toEqual({ book: '1jn', chapter: 4, from: 8, to: null });
    expect(parseRef(' 롬 5 ')).toEqual({ book: 'rom', chapter: 5, from: null, to: null });
  });

  it('refuses a chapter the book does not have, a verse 0, a range that runs back, and words that are no book', () => {
    expect(parseRef('롬 17:1')).toBeNull();
    expect(parseRef('롬 5:0')).toBeNull();
    expect(parseRef('롬 5:10-8')).toBeNull();
    expect(parseRef('용서')).toBeNull();
    expect(parseRef('동생과 화해')).toBeNull();
    // A range of one verse is that verse.
    expect(parseRef('롬 5:8-8')).toEqual({ book: 'rom', chapter: 5, from: 8, to: null });
  });

  it('finds references in a sentence only with chapter and verse, and never inside a word', () => {
    expect(findRefs('롬 5:8과 같은 말. 요한1서 4:8도.').map((f) => refLabel(f.ref))).toEqual(['롬 5:8', '요일 4:8']);
    const found = findRefs('사랑이 먼저다. 롬 5:8과 같은 말.');
    expect(found).toHaveLength(1);
    expect('사랑이 먼저다. 롬 5:8과 같은 말.'.slice(found[0].start, found[0].end)).toBe('롬 5:8');
    // 7시 30분, 3장 and 오전 5:30 are no references: no colon, or the book's letter inside a word.
    expect(findRefs('7시 30분, 3장을 읽었다. 오전 5:30에 일어남. 필요 3:16')).toEqual([]);
    expect(findRefs('(롬 5:8)')).toHaveLength(1);
  });

  it('writes a reference short, as a chapter\'s title, its verses, and one key a chapter', () => {
    const ref = parseRef('로마서 5:8-10')!;
    expect(refLabel(ref)).toBe('롬 5:8-10');
    expect(chapterTitle(ref)).toBe('로마서 5장');
    expect(verseLabel(ref)).toBe('8~10절');
    expect(passageTitle(ref)).toBe('로마서 5장 8~10절');
    expect(chapterTitle(parseRef('시 23:1')!)).toBe('시편 23편');
    expect(passageTitle(parseRef('요 3')!)).toBe('요한복음 3장');
    expect(chapterKey(ref)).toBe(chapterKey(parseRef('롬 5:1')!));
  });

  it('opens the society\'s reading page at the passage, in the version chosen', () => {
    expect(readUrl(parseRef('요 3:16')!, 'GAE')).toBe('https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book=jhn&chap=3&sec=16');
    expect(readUrl(parseRef('욘 2')!, 'SAENEW')).toBe('https://www.bskorea.or.kr/bible/korbibReadpage.php?version=SAENEW&book=jnh&chap=2&sec=1');
  });
});

describe('dates', () => {
  it('knows a real calendar date', () => {
    expect(validDate('2026-12-07')).toBe(true);
    expect(validDate('2026-02-30')).toBe(false);
    expect(validDate('2026-1-7')).toBe(false);
    expect(validDate(20261207)).toBe(false);
  });

  it('counts days across months, years and summer time', () => {
    expect(addDays('2026-12-01', -1)).toBe('2026-11-30');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
    expect(daysBetween('2026-11-30', '2026-12-07')).toBe(7);
    expect(sevenDays('2026-12-07')).toEqual(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07']);
  });

  it('names days the way the page shows them', () => {
    expect(weekday('2026-12-07')).toBe('월');
    expect(dayTitle('2026-12-07')).toBe('12월 7일 월요일');
    expect(shortDate('2026-12-01')).toBe('12.1');
    expect(rangeLabel('2026-12-01', '2026-12-07')).toBe('12월 1일 ~ 7일');
    expect(rangeLabel('2026-11-28', '2026-12-04')).toBe('11월 28일 ~ 12월 4일');
  });
});
