// The notes as an Obsidian vault folder: a daily note a day named by its date, a file a topic and a prayer, and a file a
// chapter with a heading a verse, so [[로마서 5장#8절|롬 5:8]] lands on the verse. Topics and prayers go in the daily
// note's properties as quoted links. Nothing here leaves the phone until the reader saves the zip.
import { versionName } from './books';
import { localDate } from './dates';
import { tokenize, type Target } from './links';
import { STATUS_LABEL, TODO_DONE, type Entry, type Page } from './notes';
import { chapterKey, chapterTitle, passageTitle, refLabel, type Ref } from './refs';
import { entryTargets } from './graph';
import { zipStore } from './zip';

export const VAULT = '묵상 노트';
export const exportName = (now: Date): string => `quiet-note-obsidian-${localDate(now)}.zip`;

export interface OutFile {
  path: string;
  text: string;
}

const quote = (text: string) => `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

/** A link as Obsidian reads it; a passage goes to its chapter's file, at its first verse's heading. */
export function obsidianLink(target: Target, label: string | null): string {
  if (target.kind === 'passage') {
    const { ref } = target;
    const at = ref.from === null ? '' : `#${ref.from}절`;
    return `[[${chapterTitle(ref)}${at}|${label ?? refLabel(ref)}]]`;
  }
  const name = target.kind === 'date' ? target.date : target.name;
  return label ? `[[${name}|${label}]]` : `[[${name}]]`;
}

/** The text with each link written as Obsidian reads it; a bare 롬 5:8 becomes a link too. */
export function toMarkdown(text: string): string {
  return tokenize(text)
    .map((t) => (t.kind === 'text' ? t.text : obsidianLink(t.target, t.target.kind === 'passage' ? t.label : t.alias)))
    .join('');
}

const kindOf = (pages: Page[], name: string) => pages.find((p) => p.name === name)?.kind ?? 'topic';

const unique = <T>(items: T[]) => [...new Set(items)];

export function dailyNote(entry: Entry, pages: Page[]): string {
  const names = unique(entryTargets(entry).flatMap((t) => (t.kind === 'page' ? [t.name] : [])));
  const topics = names.filter((n) => kindOf(pages, n) !== 'prayer');
  const prayers = names.filter((n) => kindOf(pages, n) === 'prayer');
  const props = [`date: ${entry.date}`];
  if (entry.passage) {
    props.push(`passage: ${quote(`[[${chapterTitle(entry.passage)}]]`)}`);
    props.push(`version: ${versionName(entry.passage.version)}`);
  }
  if (topics.length) props.push('topics:', ...topics.map((n) => `  - ${quote(`[[${n}]]`)}`));
  if (prayers.length) props.push('prayers:', ...prayers.map((n) => `  - ${quote(`[[${n}]]`)}`));
  if (entry.todo.trim() && entry.todoDone) props.push(`todo: ${TODO_DONE[entry.todoDone]}`);
  const body: string[] = [];
  if (entry.passage) body.push(`# ${passageTitle(entry.passage)}`);
  if (entry.verse.trim()) {
    const lines = entry.verse.trim().split('\n').map((line) => `> ${toMarkdown(line)}`.trimEnd());
    if (entry.passage) lines.push('>', `> — ${obsidianLink({ kind: 'passage', ref: entry.passage }, refLabel(entry.passage))}, ${versionName(entry.passage.version)}`);
    body.push(lines.join('\n'));
  }
  for (const [title, field] of [['보인 것', 'seen'], ['오늘 할 일', 'todo'], ['기도', 'prayer']] as const) {
    if (entry[field].trim()) body.push(`## ${title}\n\n${toMarkdown(entry[field].trim())}`);
  }
  return `---\n${props.join('\n')}\n---\n${body.length ? `\n${body.join('\n\n')}\n` : ''}`;
}

/** Every chapter the notes name, with the verses named in it and the days that name each. */
function chapters(entries: Entry[], pages: Page[]): Map<string, { ref: Ref; verses: Map<number, Set<string>> }> {
  const out = new Map<string, { ref: Ref; verses: Map<number, Set<string>> }>();
  const add = (ref: Ref, date: string | null) => {
    const key = chapterKey(ref);
    let chapter = out.get(key);
    if (!chapter) out.set(key, (chapter = { ref: { ...ref, from: null, to: null }, verses: new Map() }));
    if (ref.from !== null && date) {
      const days = chapter.verses.get(ref.from) ?? new Set<string>();
      days.add(date);
      chapter.verses.set(ref.from, days);
    }
  };
  for (const entry of entries) for (const t of entryTargets(entry)) if (t.kind === 'passage') add(t.ref, entry.date);
  for (const page of pages) {
    if (page.kind !== 'passage') continue;
    const target = tokenize(`[[${page.name}]]`)[0];
    if (target?.kind === 'link' && target.target.kind === 'passage') add(target.target.ref, null);
  }
  return out;
}

export function vaultFiles(entries: Entry[], pages: Page[]): OutFile[] {
  const files: OutFile[] = [];
  for (const entry of [...entries].sort((a, b) => (a.date < b.date ? -1 : 1))) files.push({ path: `${VAULT}/daily/${entry.date}.md`, text: dailyNote(entry, pages) });
  for (const [, { ref, verses }] of chapters(entries, pages)) {
    const title = chapterTitle(ref);
    const memo = pages.find((p) => p.kind === 'passage' && p.name === title)?.memo.trim() ?? '';
    const parts = [memo && toMarkdown(memo)];
    for (const verse of [...verses.keys()].sort((a, b) => a - b)) {
      parts.push(`## ${verse}절\n\n${[...verses.get(verse)!].sort().map((d) => `- [[${d}]]`).join('\n')}`);
    }
    files.push({ path: `${VAULT}/passages/${title}.md`, text: `${parts.filter(Boolean).join('\n\n')}\n` });
  }
  const linked = new Set(entries.flatMap((e) => entryTargets(e).flatMap((t) => (t.kind === 'page' ? [t.name] : []))));
  for (const page of pages) {
    if (page.kind === 'prayer') {
      const props = ['---', `status: ${STATUS_LABEL[page.status ?? 'open']}`, `started: ${page.createdAt}`, '---'];
      const parts = [props.join('\n'), page.memo.trim() && toMarkdown(page.memo.trim())];
      if (page.answers.length) parts.push(`## 응답\n\n${page.answers.map((a) => `- ${a.date}: ${toMarkdown(a.text.replace(/\n+/g, ' '))}`).join('\n')}`);
      files.push({ path: `${VAULT}/prayers/${page.name}.md`, text: `${parts.filter(Boolean).join('\n\n')}\n` });
    } else if (page.kind === 'topic') {
      files.push({ path: `${VAULT}/topics/${page.name}.md`, text: `---\ncreated: ${page.createdAt}\n---\n\n${toMarkdown(page.memo.trim())}\n` });
    }
    linked.delete(page.name);
  }
  // A topic only linked to, never given a memo, still gets its file, so the link is no dangling one.
  for (const name of [...linked].sort()) files.push({ path: `${VAULT}/topics/${name}.md`, text: '' });
  return files;
}

export function vaultZip(entries: Entry[], pages: Page[], now: Date): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  return zipStore(vaultFiles(entries, pages).map((f) => ({ path: f.path, data: encoder.encode(f.text) })), now);
}
