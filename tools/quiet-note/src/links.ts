// Links inside what the reader writes, Obsidian's way: [[용서]], [[용서|용서한 일]], [[2026-11-30]], [[롬 5:8]], and a
// reference typed bare in a sentence (롬 5:8). Links are never stored apart from the words: they are read from the text
// each time, so the text is the one record and the export carries it as it is.
import { monthDay, validDate } from './dates';
import { chapterKey, findRefs, parseRef, refLabel, type Ref } from './refs';

export type Target =
  | { kind: 'date'; date: string }
  | { kind: 'passage'; ref: Ref }
  | { kind: 'page'; name: string };

export type Token =
  | { kind: 'text'; text: string; start: number; end: number }
  /** `bare`: a reference typed without brackets. `label`: the words shown. */
  | { kind: 'link'; target: Target; label: string; start: number; end: number; bare: boolean; alias: string | null };

const WIKI = /\[\[([^[\]|\n]+?)(?:\|([^[\]\n]+?))?\]\]/g;

/** What a link's target names: a day's note, a passage, or a page (a topic or a prayer). */
export function classify(raw: string): Target {
  const value = raw.trim();
  if (validDate(value)) return { kind: 'date', date: value };
  const ref = parseRef(value);
  if (ref) return { kind: 'passage', ref };
  return { kind: 'page', name: value };
}

/** One key per thing linked to: a day, a chapter (every verse of 로마서 5장 is the one page), a page by name. */
export function targetKey(target: Target): string {
  if (target.kind === 'date') return `date:${target.date}`;
  if (target.kind === 'passage') return `passage:${chapterKey(target.ref)}`;
  return `page:${target.name}`;
}

/** The words a link shows when it has no alias: 11월 30일, 롬 5:8, 용서. */
export function targetLabel(target: Target): string {
  if (target.kind === 'date') return monthDay(target.date);
  if (target.kind === 'passage') return refLabel(target.ref);
  return target.name;
}

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const plainPart = (start: number, end: number) => {
    if (end <= start) return;
    const part = text.slice(start, end);
    let at = 0;
    for (const found of findRefs(part)) {
      if (found.start > at) tokens.push({ kind: 'text', text: part.slice(at, found.start), start: start + at, end: start + found.start });
      tokens.push({ kind: 'link', target: { kind: 'passage', ref: found.ref }, label: part.slice(found.start, found.end), start: start + found.start, end: start + found.end, bare: true, alias: null });
      at = found.end;
    }
    if (at < part.length) tokens.push({ kind: 'text', text: part.slice(at), start: start + at, end });
  };
  let at = 0;
  for (const m of text.matchAll(WIKI)) {
    plainPart(at, m.index);
    const target = classify(m[1]);
    const alias = m[2]?.trim() || null;
    const label = alias ?? (target.kind === 'date' ? monthDay(target.date) : m[1].trim());
    tokens.push({ kind: 'link', target, label, start: m.index, end: m.index + m[0].length, bare: false, alias });
    at = m.index + m[0].length;
  }
  plainPart(at, text.length);
  return tokens;
}

/** The text as it reads, each link as the words it shows. */
export const plain = (text: string): string => tokenize(text).map((t) => (t.kind === 'text' ? t.text : t.label)).join('');

export const targetsIn = (text: string): Target[] => tokenize(text).flatMap((t) => (t.kind === 'link' ? [t.target] : []));

/** Where `name` first stands in the text outside any link, or -1. Korean particles stay outside: 용서를 holds 용서. */
export function plainIndex(text: string, name: string): number {
  if (!name) return -1;
  for (const t of tokenize(text)) {
    if (t.kind !== 'text') continue;
    const i = t.text.indexOf(name);
    if (i >= 0) return t.start + i;
  }
  return -1;
}

/** The text with the first plain `name` made a link (용서를 → [[용서]]를), or null when it has none. */
export function linkFirst(text: string, name: string): string | null {
  const i = plainIndex(text, name);
  return i < 0 ? null : `${text.slice(0, i)}[[${name}]]${text.slice(i + name.length)}`;
}

export interface Snip {
  before: string;
  match: string;
  after: string;
}

/** A line around the first `needle` in the text as it reads, the needle apart so it can be set bold. */
export function snip(text: string, needle: string, room = 16): Snip {
  const flat = plain(text).replace(/\s+/g, ' ').trim();
  const i = needle ? flat.indexOf(needle) : -1;
  if (i < 0) return { before: '', match: '', after: flat.length > room * 3 ? `${flat.slice(0, room * 3)}…` : flat };
  const from = Math.max(0, i - room);
  const to = i + needle.length + room * 2;
  return {
    before: `${from > 0 ? '…' : ''}${flat.slice(from, i)}`,
    match: needle,
    after: `${flat.slice(i + needle.length, to)}${to < flat.length ? '…' : ''}`,
  };
}

/** The `[[` the caret is inside, still open: what was typed after it, and where it starts. */
export function openLink(text: string, caret: number): { start: number; query: string } | null {
  const before = text.slice(0, caret);
  const m = /\[\[([^[\]|#^:\n]{0,40})$/.exec(before);
  return m ? { start: m.index, query: m[1] } : null;
}
