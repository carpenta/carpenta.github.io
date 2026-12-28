// The open Bible texts the app carries, so a chosen passage shows its verses on the leaf. Only texts free to put in an
// app are here: 개역한글 (its copyright ended 2011-12-31, the Korean Bible Society's own table says), and in English the
// Berean Standard Bible (public domain since 2023) and the King James Version. 개역개정, 새번역 and NIV need a licence.
// One file a book (scripts/bible-texts.ts writes them), loaded when a passage first needs it; 개역한글 is precached so it
// opens offline, the English texts are kept once read (scripts/service-worker.ts). Their words are never changed.
import type { Ref } from './refs';

export const TEXTS = [
  { code: 'krv', name: '개역한글', lang: 'ko', credit: '성경전서 개역한글판 (대한성서공회, 1961)' },
  { code: 'bsb', name: 'BSB', lang: 'en', credit: 'The Holy Bible, Berean Standard Bible (public domain)' },
  { code: 'kjv', name: 'KJV', lang: 'en', credit: 'King James Version, 1769 (public domain outside the UK)' },
] as const;

export type TextCode = (typeof TEXTS)[number]['code'];
export const DEFAULT_TEXT: TextCode = 'krv';
export const isTextCode = (value: unknown): value is TextCode => TEXTS.some((t) => t.code === value);
export const textOf = (code: TextCode) => TEXTS.find((t) => t.code === code)!;

export interface Verse {
  n: number;
  words: string;
}

/** The verses a reference names in a chapter: all of it when it names none, those past the chapter's end left out. */
export function pickVerses(chapter: readonly string[], ref: Pick<Ref, 'from' | 'to'>): Verse[] {
  const first = ref.from ?? 1;
  const last = Math.min(ref.to ?? (ref.from === null ? chapter.length : ref.from), chapter.length);
  const verses: Verse[] = [];
  for (let n = first; n <= last; n++) verses.push({ n, words: chapter[n - 1] });
  return verses;
}

const FILES = import.meta.glob<string[][]>('./bible/*/*.json', { import: 'default' });
const loading = new Map<string, Promise<string[][]>>();

/** A book's chapters in a text, each its verses' words; rejects when the file cannot be had (offline, never read). */
export function bookIn(text: TextCode, book: string): Promise<string[][]> {
  const key = `./bible/${text}/${book}.json`;
  let promise = loading.get(key);
  if (!promise) {
    const load = FILES[key];
    if (!load) return Promise.reject(new Error(`no ${key}`));
    promise = load();
    promise.catch(() => loading.delete(key));
    loading.set(key, promise);
  }
  return promise;
}

/** A chapter's verses in a text. */
export const chapterIn = async (text: TextCode, ref: Pick<Ref, 'book' | 'chapter'>): Promise<string[]> => (await bookIn(text, ref.book))[ref.chapter - 1] ?? [];
