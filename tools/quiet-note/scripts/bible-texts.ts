// Splits the open Bible texts into one file a book, for the app to load the book a passage is in.
//   bun scripts/bible-texts.ts <folder with krv_holybible.jsonl, kjv.jsonl, bsb.jsonl>
// The files come from github.com/crizin/bible-db (data/krv, data/kjv, data/bsb), one verse a line:
// {"book": 1, "code": "GEN", "name_kr": "창세기", "chapter": 1, "verse": 1, "text": "…"}.
// Writes src/bible/<text>/<book>.json: the book's chapters, each its verses' words in order (verse n at n - 1).
// The words are kept as given: the texts' terms ask that they not be changed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BOOKS } from '../src/books.ts';

const SOURCES = [
  { code: 'krv', file: 'krv_holybible.jsonl' },
  { code: 'kjv', file: 'kjv.jsonl' },
  { code: 'bsb', file: 'bsb.jsonl' },
] as const;

interface Line { book: number; name_kr: string; chapter: number; verse: number; text: string }

/** 개역한글 names John's letters 요한일서 · 이서 · 삼서, where the app keeps 개역개정's 요한1서 · 2서 · 3서. */
const sameName = (name: string): string => name.replace(/^요한([일이삼])서$/, (_whole, n: string) => `요한${'일이삼'.indexOf(n) + 1}서`);

const from = process.argv[2];
if (!from) throw new Error('usage: bun scripts/bible-texts.ts <folder with the .jsonl files>');
const out = resolve(import.meta.dirname, '../src/bible');

for (const source of SOURCES) {
  const books: string[][][] = BOOKS.map(() => []);
  for (const raw of readFileSync(join(from, source.file), 'utf8').split('\n')) {
    if (!raw.trim()) continue;
    const line = JSON.parse(raw) as Line;
    const book = BOOKS[line.book - 1];
    if (!book) throw new Error(`${source.code}: no book ${line.book}`);
    if (sameName(line.name_kr) !== book.name) throw new Error(`${source.code}: book ${line.book} is ${line.name_kr}, the app's is ${book.name}`);
    if (line.chapter < 1 || line.chapter > book.chapters) throw new Error(`${source.code}: ${book.name} ${line.chapter} is past its ${book.chapters} chapters`);
    if (line.verse < 1) throw new Error(`${source.code}: ${book.name} ${line.chapter}:${line.verse}`);
    const chapters = books[line.book - 1];
    const verses = (chapters[line.chapter - 1] ??= []);
    if (verses[line.verse - 1] !== undefined) throw new Error(`${source.code}: ${book.name} ${line.chapter}:${line.verse} twice`);
    verses[line.verse - 1] = line.text;
  }
  mkdirSync(join(out, source.code), { recursive: true });
  let verses = 0;
  const gaps: string[] = [];
  for (const [i, book] of BOOKS.entries()) {
    const chapters = books[i];
    if (chapters.length !== book.chapters) throw new Error(`${source.code}: ${book.name} has ${chapters.length} chapters, not ${book.chapters}`);
    for (const [c, chapter] of chapters.entries()) {
      if (!chapter) throw new Error(`${source.code}: ${book.name} ${c + 1} is missing`);
      for (let v = 0; v < chapter.length; v++) {
        if (chapter[v] === undefined) {
          chapter[v] = '';
          gaps.push(`${book.short} ${c + 1}:${v + 1}`);
        }
      }
      verses += chapter.length;
    }
    writeFileSync(join(out, source.code, `${book.code}.json`), JSON.stringify(chapters));
  }
  console.log(`${source.code}: ${verses} verses${gaps.length ? `, numbered with no words: ${gaps.join(', ')}` : ''}`);
}
