// The records: one note a day, and the pages links lead to (a topic, a prayer, a chapter). What is kept is the reader's
// own words; the passage is a reference only, never the Bible's text.
import { bookByCode, isVersion, type VersionCode } from './books';
import { daysBetween, validDate } from './dates';
import { parseRef, type Ref } from './refs';

export interface Passage extends Ref {
  version: VersionCode;
}

export type TodoDone = 'done' | 'missed' | 'changed';
export const TODO_DONE: Record<TodoDone, string> = { done: '했음', missed: '못 함', changed: '바꿈' };
const isTodoDone = (value: unknown): value is TodoDone => value === 'done' || value === 'missed' || value === 'changed';

export interface Entry {
  /** YYYY-MM-DD, the note's key: one note a day. */
  date: string;
  passage: Passage | null;
  /** 붙잡은 구절: the verse as the reader copied it. */
  verse: string;
  /** 보인 것 */
  seen: string;
  /** 오늘 할 일 */
  todo: string;
  /** 기도 */
  prayer: string;
  /** How this note's 오늘 할 일 went, closed on a later morning. */
  todoDone: TodoDone | null;
  updatedAt: number;
}

export const TEXT_FIELDS = ['verse', 'seen', 'todo', 'prayer'] as const;
export type TextField = (typeof TEXT_FIELDS)[number];
/** The fields written in the reader's own words; the verse is the Bible's, so a topic's mentions are not looked for in it. */
export const OWN_FIELDS = ['seen', 'todo', 'prayer'] as const;

export const LIMITS = { verse: 1000, seen: 4000, todo: 400, prayer: 2000, memo: 2000, answer: 400, name: 40 } as const;

export const emptyEntry = (date: string): Entry => ({ date, passage: null, verse: '', seen: '', todo: '', prayer: '', todoDone: null, updatedAt: 0 });

/** Nothing written and no passage: a note that is not kept. */
export const isBlank = (entry: Entry): boolean => entry.passage === null && TEXT_FIELDS.every((field) => !entry[field].trim());

const isText = (value: unknown): value is string => typeof value === 'string';
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1;

export function parsePassage(value: unknown): Passage | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  const book = typeof p.book === 'string' ? bookByCode(p.book) : undefined;
  if (!book || !isCount(p.chapter) || p.chapter > book.chapters || !isVersion(p.version)) return null;
  if (!(p.from === null || isCount(p.from)) || !(p.to === null || isCount(p.to))) return null;
  if (p.to !== null && (p.from === null || (p.to as number) <= (p.from as number))) return null;
  return { book: book.code, chapter: p.chapter, from: p.from as number | null, to: p.to as number | null, version: p.version };
}

export function parseEntry(value: unknown): Entry | null {
  if (!value || typeof value !== 'object') return null;
  const e = value as Record<string, unknown>;
  if (!validDate(e.date) || !TEXT_FIELDS.every((field) => isText(e[field]))) return null;
  const passage = e.passage === null ? null : parsePassage(e.passage);
  if (e.passage !== null && !passage) return null;
  if (!(e.todoDone === null || isTodoDone(e.todoDone))) return null;
  if (typeof e.updatedAt !== 'number' || !Number.isFinite(e.updatedAt) || e.updatedAt < 0) return null;
  return { date: e.date, passage, verse: e.verse as string, seen: e.seen as string, todo: e.todo as string, prayer: e.prayer as string, todoDone: e.todoDone as TodoDone | null, updatedAt: e.updatedAt };
}

const newestFirst = (a: Entry, b: Entry) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);

/** The kept notes, newest first; null when any cannot be read, so the whole value is copied aside, never half-read. */
export function parseEntries(value: unknown): Entry[] | null {
  if (!Array.isArray(value)) return null;
  const entries: Entry[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    const entry = parseEntry(item);
    if (!entry) return null;
    if (seen.has(entry.date)) continue;
    seen.add(entry.date);
    entries.push(entry);
  }
  return entries.sort(newestFirst);
}

export const entryOn = (entries: Entry[], date: string): Entry | undefined => entries.find((e) => e.date === date);

/** The notes with this one put in its day's place, or taken out once blank; newest first. */
export function putEntry(entries: Entry[], entry: Entry): Entry[] {
  const rest = entries.filter((e) => e.date !== entry.date);
  return (isBlank(entry) ? rest : [...rest, entry]).sort(newestFirst);
}

/** The latest earlier note in the week before `date` with a 오늘 할 일 written: the one the morning closes. */
export function previousTodo(entries: Entry[], date: string): Entry | null {
  return entries.find((e) => e.date < date && daysBetween(e.date, date) <= 7 && e.todo.trim() !== '') ?? null;
}

// ---------- Pages ----------

export type PageKind = 'topic' | 'prayer' | 'passage';
export const KIND_LABEL: Record<PageKind, string> = { topic: '주제', prayer: '기도', passage: '본문' };

export type PrayerStatus = 'open' | 'answered' | 'closed';
export const STATUS_LABEL: Record<PrayerStatus, string> = { open: '드리는 중', answered: '응답', closed: '마침' };
export const STATUSES: readonly PrayerStatus[] = ['open', 'answered', 'closed'];
const isStatus = (value: unknown): value is PrayerStatus => value === 'open' || value === 'answered' || value === 'closed';

export interface Answer {
  date: string;
  text: string;
}

export interface Page {
  /** The name links use: [[용서]]. A chapter's page is named as its title, 로마서 5장. */
  name: string;
  kind: PageKind;
  /** 내 메모 */
  memo: string;
  /** The day it was made (a prayer's 드리기 시작한 날). */
  createdAt: string;
  /** A prayer's; null for the other kinds. */
  status: PrayerStatus | null;
  /** A prayer's answers, as many as are written, oldest first. */
  answers: Answer[];
  updatedAt: number;
}

export function parsePage(value: unknown): Page | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  if (!isText(p.name) || !p.name.trim() || !isText(p.memo) || !validDate(p.createdAt)) return null;
  if (p.kind !== 'topic' && p.kind !== 'prayer' && p.kind !== 'passage') return null;
  if (p.kind === 'prayer' ? !isStatus(p.status) : p.status !== null) return null;
  if (!Array.isArray(p.answers) || !p.answers.every((a) => a && typeof a === 'object' && validDate(a.date) && isText(a.text))) return null;
  if (typeof p.updatedAt !== 'number' || !Number.isFinite(p.updatedAt) || p.updatedAt < 0) return null;
  const answers = (p.answers as Answer[]).map((a) => ({ date: a.date, text: a.text }));
  return { name: p.name, kind: p.kind, memo: p.memo, createdAt: p.createdAt, status: p.status as PrayerStatus | null, answers, updatedAt: p.updatedAt };
}

export function parsePages(value: unknown): Page[] | null {
  if (!Array.isArray(value)) return null;
  const pages: Page[] = [];
  const names = new Set<string>();
  for (const item of value) {
    const page = parsePage(item);
    if (!page) return null;
    if (names.has(page.name)) continue;
    names.add(page.name);
    pages.push(page);
  }
  return pages;
}

export const pageNamed = (pages: Page[], name: string): Page | undefined => pages.find((p) => p.name === name);

/** The pages with this one in its name's place; a topic or chapter page with nothing written is not kept. */
export function putPage(pages: Page[], page: Page): Page[] {
  const at = pages.findIndex((p) => p.name === page.name);
  const keep = page.kind === 'prayer' || page.memo.trim() !== '';
  if (at < 0) return keep ? [...pages, page] : pages;
  return keep ? pages.map((p, i) => (i === at ? page : p)) : pages.filter((_, i) => i !== at);
}

export const newPage = (name: string, kind: PageKind, date: string, now: number): Page => ({
  name, kind, memo: '', createdAt: date, status: kind === 'prayer' ? 'open' : null, answers: [], updatedAt: now,
});

/** Why a name cannot be a page's, or null. Obsidian keeps # | ^ : [ ] out of a link's name and / \ out of a file's. */
export function nameError(name: string): string | null {
  const value = name.trim();
  if (!value) return '이름을 적어 주세요.';
  if (value.length > LIMITS.name) return `이름은 ${LIMITS.name}자까지 쓸 수 있어요.`;
  if (/[#|^:[\]\\/"]/.test(value) || value.startsWith('.')) return '이름에는 # | ^ : [ ] / \\ " 를 쓸 수 없고, 점으로 시작할 수 없어요.';
  if (validDate(value) || /^\d{4}-\d{2}-\d{2}$/.test(value)) return '날짜 모양의 이름은 쓸 수 없어요.';
  if (parseRef(value)) return '장절 모양의 이름은 쓸 수 없어요.';
  return null;
}
