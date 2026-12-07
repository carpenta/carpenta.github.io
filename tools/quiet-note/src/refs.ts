// Bible references: read from what the reader types (롬 5:8, 로마서 5장 8절, 시편 23편), written back short (롬 5:8) or as
// a chapter's title (로마서 5장), and opened on the Korean Bible Society's reading page, outside the app.
import { BOOK_WORDS, bookByCode, bookByName, chapterWord, type Book, type VersionCode } from './books';

export interface Ref {
  /** The society's book code. */
  book: string;
  chapter: number;
  /** The first verse, or null for the whole chapter. */
  from: number | null;
  /** The last verse of a range, or null for one verse. */
  to: number | null;
}

const WORDS = BOOK_WORDS.join('|');
const DASH = '[-~–]';
/** A reference in running text needs chapter and verse with a colon, so 7시 or 3장 in a sentence is never one. */
const IN_TEXT = new RegExp(`(^|[^가-힣A-Za-z0-9])(${WORDS}) ?(\\d{1,3}):(\\d{1,3})(?: ?${DASH} ?(\\d{1,3}))?(?![\\d:])`, 'g');
/** A whole reference: 롬 5:8, 롬 5:8-10, 롬 5 (a chapter). */
const WHOLE_COLON = new RegExp(`^(${WORDS}) ?(\\d{1,3})(?::(\\d{1,3})(?: ?${DASH} ?(\\d{1,3}))?)?$`);
/** A whole reference in words: 로마서 5장, 로마서 5장 8절, 로마서 5장 8~10절, 시편 23편. */
const WHOLE_WORDS = new RegExp(`^(${WORDS}) ?(\\d{1,3}) ?[장편](?: ?(\\d{1,3})(?: ?${DASH} ?(\\d{1,3}))? ?절)?$`);

function make(word: string, chapter: string, from?: string, to?: string): Ref | null {
  const book = bookByName(word);
  if (!book) return null;
  const c = Number(chapter);
  if (!Number.isInteger(c) || c < 1 || c > book.chapters) return null;
  const f = from === undefined ? null : Number(from);
  if (f !== null && f < 1) return null;
  let t = to === undefined ? null : Number(to);
  if (t !== null && f !== null && t < f) return null;
  if (t !== null && t === f) t = null;
  return { book: book.code, chapter: c, from: f, to: f === null ? null : t };
}

/** The reference a whole string names, or null. */
export function parseRef(text: string): Ref | null {
  const value = text.trim();
  const m = WHOLE_COLON.exec(value) ?? WHOLE_WORDS.exec(value);
  return m ? make(m[1], m[2], m[3], m[4]) : null;
}

export interface Found {
  start: number;
  end: number;
  ref: Ref;
}

/** References with chapter and verse in running text, as 롬 5:8 or 로마서 5:8-10, where they start and end. */
export function findRefs(text: string): Found[] {
  const found: Found[] = [];
  for (const m of text.matchAll(IN_TEXT)) {
    const ref = make(m[2], m[3], m[4], m[5]);
    if (!ref) continue;
    const start = m.index + m[1].length;
    found.push({ start, end: m.index + m[0].length, ref });
  }
  return found;
}

const book = (ref: Ref): Book => bookByCode(ref.book)!;

const verses = (ref: Ref, dash: string) => (ref.from === null ? '' : ref.to === null ? `${ref.from}` : `${ref.from}${dash}${ref.to}`);

/** 롬 5:8, 롬 5:8-10, 롬 5 */
export function refLabel(ref: Ref): string {
  const v = verses(ref, '-');
  return `${book(ref).short} ${ref.chapter}${v ? `:${v}` : ''}`;
}

/** 로마서 5장, 시편 23편: the passage page's name and its export file's. */
export const chapterTitle = (ref: Ref): string => `${book(ref).name} ${ref.chapter}${chapterWord(book(ref))}`;

/** 8절, 8~10절, or nothing for a whole chapter. */
export const verseLabel = (ref: Ref): string => (ref.from === null ? '' : `${verses(ref, '~')}절`);

/** 로마서 5장 8~10절 */
export const passageTitle = (ref: Ref): string => [chapterTitle(ref), verseLabel(ref)].filter(Boolean).join(' ');

/** The chapter a reference is in, as one key for every verse of it. */
export const chapterKey = (ref: Ref): string => `${ref.book} ${ref.chapter}`;

/** The society's reading page at the passage, in the version chosen (opened outside the app). */
export function readUrl(ref: Ref, version: VersionCode): string {
  return `https://www.bskorea.or.kr/bible/korbibReadpage.php?version=${version}&book=${ref.book}&chap=${ref.chapter}&sec=${ref.from ?? 1}`;
}
