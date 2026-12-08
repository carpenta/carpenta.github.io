// A note per chapter: where the reader is with it, what they understood in their own words, and the sentences they
// kept from the lesson. Parsing never trusts what was stored: a note it cannot read makes the whole list unreadable,
// so storage.ts copies the stored value aside instead of losing it.

export const STATUSES = ['reading', 'understood'] as const;
export type Status = (typeof STATUSES)[number];

/** The note's three fields, in the order the page shows them. */
export const FIELDS = ['understood', 'why', 'wonder'] as const;
export type Field = (typeof FIELDS)[number];

export interface Note {
  chapter: string;
  status: Status | null;
  understood: string;
  why: string;
  wonder: string;
  /** Sentences kept from the lesson, by their English text as the chapter writes it. */
  kept: string[];
  updatedAt: number;
}

export const LIMITS = { text: 20_000, kept: 300, sentence: 600 } as const;

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const emptyNote = (chapter: string): Note => ({ chapter, status: null, understood: '', why: '', wonder: '', kept: [], updatedAt: 0 });

/** True when the reader wrote or kept something. */
export const hasWords = (note: Note): boolean => FIELDS.some((f) => note[f].trim() !== '') || note.kept.length > 0;

/** True when there is nothing to keep: no words, no kept sentence, no status. */
export const isBlank = (note: Note): boolean => !hasWords(note) && note.status === null;

export function parseNote(value: unknown): Note | null {
  if (!value || typeof value !== 'object') return null;
  const n = value as Record<string, unknown>;
  if (typeof n.chapter !== 'string' || !ID.test(n.chapter)) return null;
  if (!(n.status === null || (STATUSES as readonly unknown[]).includes(n.status))) return null;
  for (const f of FIELDS) if (typeof n[f] !== 'string' || (n[f] as string).length > LIMITS.text) return null;
  if (!Array.isArray(n.kept) || n.kept.length > LIMITS.kept) return null;
  if (!n.kept.every((s) => typeof s === 'string' && s.length > 0 && s.length <= LIMITS.sentence)) return null;
  if (typeof n.updatedAt !== 'number' || !Number.isFinite(n.updatedAt) || n.updatedAt < 0) return null;
  return {
    chapter: n.chapter,
    status: n.status as Status | null,
    understood: n.understood as string,
    why: n.why as string,
    wonder: n.wonder as string,
    kept: [...new Set(n.kept as string[])],
    updatedAt: n.updatedAt,
  };
}

/** A list of notes, one per chapter; null when any of them cannot be read or a chapter comes twice. */
export function parseNotes(value: unknown): Note[] | null {
  if (!Array.isArray(value)) return null;
  const notes: Note[] = [];
  for (const item of value) {
    const note = parseNote(item);
    if (!note || notes.some((n) => n.chapter === note.chapter)) return null;
    notes.push(note);
  }
  return notes;
}

export const noteFor = (notes: readonly Note[], chapter: string): Note | undefined => notes.find((n) => n.chapter === chapter);

/** The list with this note in its chapter's place; a blank note is dropped, so nothing is stored for it. */
export function putNote(notes: readonly Note[], note: Note): Note[] {
  const rest = notes.filter((n) => n.chapter !== note.chapter);
  return isBlank(note) ? rest : [...rest, note];
}

/** Keeps a sentence, or lets it go when it is kept already. */
export function toggleKept(note: Note, sentence: string): Note {
  const kept = note.kept.includes(sentence) ? note.kept.filter((s) => s !== sentence) : [...note.kept, sentence].slice(-LIMITS.kept);
  return { ...note, kept };
}

/** The first line the reader wrote, for a list of notes. */
export function firstLine(note: Note): string {
  for (const f of FIELDS) {
    const line = note[f].split('\n').map((l) => l.trim()).find(Boolean);
    if (line) return line;
  }
  return '';
}
