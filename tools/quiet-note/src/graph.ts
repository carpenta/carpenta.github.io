// What links make of the notes: which notes lead to a page, which name it without a link, what stands beside it, the
// names offered as [[ is typed, and the week read back.
import { plain, plainIndex, targetKey, targetLabel, tokenize, type Target } from './links';
import { OWN_FIELDS, TEXT_FIELDS, type Entry, type Page, type PageKind } from './notes';

/** Every link of a note: its passage first (a link to that chapter), then its fields' links in order. */
export function entryTargets(entry: Entry): Target[] {
  const targets: Target[] = [];
  if (entry.passage) {
    const { book, chapter, from, to } = entry.passage;
    targets.push({ kind: 'passage', ref: { book, chapter, from, to } });
  }
  for (const field of TEXT_FIELDS) for (const t of tokenize(entry[field])) if (t.kind === 'link') targets.push(t.target);
  return targets;
}

export const entryKeys = (entry: Entry): Set<string> => new Set(entryTargets(entry).map(targetKey));

/** The notes that link to `key`, newest first. */
export const linkedEntries = (key: string, entries: Entry[]): Entry[] => entries.filter((e) => entryKeys(e).has(key));

/** Names under two letters match too much text to be looked for. */
export const MENTION_MIN = 2;

/** The notes that name a page in their own words without linking to it (Obsidian's unlinked mentions), newest first. */
export function mentionEntries(name: string, entries: Entry[]): Entry[] {
  if (name.length < MENTION_MIN) return [];
  const key = targetKey({ kind: 'page', name });
  return entries.filter((e) => !entryKeys(e).has(key) && OWN_FIELDS.some((f) => plainIndex(e[f], name) >= 0));
}

export interface Count {
  target: Target;
  key: string;
  count: number;
}

const byCount = (a: Count, b: Count) => b.count - a.count || (targetLabel(a.target) < targetLabel(b.target) ? -1 : 1);

/** Links counted once a note, over the notes given, most first; `skip` leaves out the page's own key. */
export function countLinks(entries: Entry[], skip: string | null = null): Count[] {
  const counts = new Map<string, Count>();
  for (const entry of entries) {
    const seen = new Set<string>();
    for (const target of entryTargets(entry)) {
      const key = targetKey(target);
      if (key === skip || seen.has(key)) continue;
      seen.add(key);
      const c = counts.get(key);
      if (c) c.count += 1;
      // A chapter is counted as the chapter, whichever verse of it was named first.
      else counts.set(key, { target: target.kind === 'passage' ? { kind: 'passage', ref: { ...target.ref, from: null, to: null } } : target, key, count: 1 });
    }
  }
  return [...counts.values()].sort(byCount);
}

/** What stands in the same notes as the page: 같은 글에 함께 나온 것. */
export const nearby = (key: string, entries: Entry[]): Count[] => countLinks(linkedEntries(key, entries), key);

export interface Known {
  name: string;
  kind: Exclude<PageKind, 'passage'>;
  count: number;
}

/** Every page a link can name: those kept (topics and prayers) and topics only linked to so far, by name. */
export function knownPages(entries: Entry[], pages: Page[]): Known[] {
  const counts = new Map<string, number>();
  for (const c of countLinks(entries)) if (c.target.kind === 'page') counts.set(c.target.name, c.count);
  const known = new Map<string, Known>();
  for (const page of pages) if (page.kind !== 'passage') known.set(page.name, { name: page.name, kind: page.kind, count: counts.get(page.name) ?? 0 });
  for (const [name, count] of counts) if (!known.has(name)) known.set(name, { name, kind: 'topic', count });
  return [...known.values()];
}

export type Candidate =
  | { kind: 'page'; page: Known }
  | { kind: 'entry'; entry: Entry }
  | { kind: 'new'; name: string };

const PAGES_SHOWN = 5;
const ENTRIES_SHOWN = 3;

/**
 * What to offer after [[ as `query` is typed: pages whose name holds it (those starting with it first, then the most
 * linked), earlier notes that hold it in their words, and a new topic of that name when no page has it.
 */
export function candidates(query: string, entries: Entry[], pages: Page[], today: string): Candidate[] {
  const q = query.trim();
  const found = knownPages(entries, pages)
    .filter((p) => p.name.includes(q))
    .sort((a, b) => Number(b.name.startsWith(q)) - Number(a.name.startsWith(q)) || b.count - a.count || (a.name < b.name ? -1 : 1))
    .slice(0, PAGES_SHOWN)
    .map((page): Candidate => ({ kind: 'page', page }));
  const notes = q
    ? entries.filter((e) => e.date !== today && TEXT_FIELDS.some((f) => plain(e[f]).includes(q))).slice(0, ENTRIES_SHOWN).map((entry): Candidate => ({ kind: 'entry', entry }))
    : [];
  const fresh: Candidate[] = q && !found.some((c) => c.kind === 'page' && c.page.name === q) ? [{ kind: 'new', name: q }] : [];
  return [...found, ...notes, ...fresh];
}

// ---------- The week ----------

export interface TodoTally {
  written: number;
  done: number;
  missed: number;
  changed: number;
  open: number;
}

export interface Week {
  days: { date: string; entry: Entry | null }[];
  written: number;
  links: Count[];
  todo: TodoTally;
}

export function weekOf(entries: Entry[], dates: string[]): Week {
  const days = dates.map((date) => ({ date, entry: entries.find((e) => e.date === date) ?? null }));
  const written = days.flatMap((d) => (d.entry ? [d.entry] : []));
  const todo: TodoTally = { written: 0, done: 0, missed: 0, changed: 0, open: 0 };
  for (const e of written) {
    if (!e.todo.trim()) continue;
    todo.written += 1;
    todo[e.todoDone ?? 'open'] += 1;
  }
  return { days, written: written.length, links: countLinks(written).filter((c) => c.target.kind !== 'date'), todo };
}

/** 할 일 3개 중 했음 2, 바꿈 1 */
export function todoLine(t: TodoTally): string {
  if (!t.written) return '적은 할 일이 없어요.';
  const parts = [['했음', t.done], ['못 함', t.missed], ['바꿈', t.changed], ['아직 안 닫음', t.open]].filter(([, n]) => n).map(([label, n]) => `${label} ${n}`);
  return `할 일 ${t.written}개 중 ${parts.join(', ')}`;
}

/** The note's first words to show in a list: what was seen, else the to-do, the prayer, the verse. */
export function firstLine(entry: Entry): string {
  for (const field of ['seen', 'todo', 'prayer', 'verse'] as const) {
    const line = plain(entry[field]).split('\n').map((s) => s.trim()).find(Boolean);
    if (line) return line;
  }
  return '';
}
