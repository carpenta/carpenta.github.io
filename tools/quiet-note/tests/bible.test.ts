import { describe, expect, it } from 'vitest';
import { bookIn, chapterIn, DEFAULT_TEXT, isTextCode, pickVerses, TEXTS, textOf } from '../src/bible';
import { BOOKS } from '../src/books';

describe('the texts', () => {
  it('carries 개역한글 first, then BSB and KJV, each named as it asks to be', () => {
    expect(TEXTS.map((t) => [t.code, t.name, t.lang])).toEqual([['krv', '개역한글', 'ko'], ['bsb', 'BSB', 'en'], ['kjv', 'KJV', 'en']]);
    expect(DEFAULT_TEXT).toBe('krv');
    expect(textOf('krv').credit).toContain('성경전서 개역한글판');
    expect(textOf('krv').credit).toContain('대한성서공회');
    expect(isTextCode('bsb')).toBe(true);
    expect(isTextCode('GAE')).toBe(false);
  });
});

describe('the verses a reference names', () => {
  const chapter = ['one', 'two', 'three', 'four'];

  it('takes the chapter whole, one verse, or a range, and leaves out what runs past its end', () => {
    expect(pickVerses(chapter, { from: null, to: null }).map((v) => v.n)).toEqual([1, 2, 3, 4]);
    expect(pickVerses(chapter, { from: 2, to: null })).toEqual([{ n: 2, words: 'two' }]);
    expect(pickVerses(chapter, { from: 2, to: 3 }).map((v) => v.words)).toEqual(['two', 'three']);
    expect(pickVerses(chapter, { from: 3, to: 9 }).map((v) => v.n)).toEqual([3, 4]);
    expect(pickVerses(chapter, { from: 5, to: null })).toEqual([]);
  });
});

describe('the books', () => {
  it('holds every book in every text, with the chapters the app counts', async () => {
    for (const text of TEXTS) {
      for (const book of BOOKS) {
        const chapters = await bookIn(text.code, book.code);
        expect(chapters.length, `${text.code} ${book.code}`).toBe(book.chapters);
        expect(chapters.every((verses) => verses.length > 0), `${text.code} ${book.code}`).toBe(true);
      }
    }
  });

  it('reads 요 3:16 in each text, word for word', async () => {
    const ref = { book: 'jhn', chapter: 3 };
    expect((await chapterIn('krv', ref))[15]).toBe('하나님이 세상을 이처럼 사랑하사 독생자를 주셨으니 이는 저를 믿는 자마다 멸망치 않고 영생을 얻게 하려 하심이니라');
    expect((await chapterIn('bsb', ref))[15]).toMatch(/^For God so loved the world that He gave His one and only Son/);
    expect((await chapterIn('kjv', ref))[15]).toMatch(/^For God so loved the world, that he gave his only begotten Son/);
    // 요한1서 is 요한일서 in 개역한글's own file; the app's code finds it all the same.
    expect((await bookIn('krv', '1jn')).length).toBe(5);
  });

  it('refuses a book it does not have, and a chapter past the book\'s end is empty', async () => {
    await expect(bookIn('krv', 'nope')).rejects.toThrow('no ./bible/krv/nope.json');
    expect(await chapterIn('kjv', { book: 'jud', chapter: 2 })).toEqual([]);
  });
});
