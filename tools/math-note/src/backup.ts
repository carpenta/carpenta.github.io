// One file with every note, to keep elsewhere or move to another phone (Quiet Note's way). Loading adds what is missing
// and never throws away what is here: a chapter with a note on both keeps this phone's words, takes the sentences kept
// on either, and is counted so the page can say so.
import { localDate } from './dates';
import { hasWords, parseNotes, type Note } from './notes';

export const BACKUP_APP = 'math-note';
export const BACKUP_TYPE = 'application/json';

export const backupName = (now: Date): string => `math-note-backup-${localDate(now)}.json`;

export function backupText(notes: readonly Note[], now: Date): string {
  return `${JSON.stringify({ app: BACKUP_APP, version: 1, exportedAt: now.toISOString(), notes }, null, 2)}\n`;
}

export function parseBackup(text: string): Note[] | null {
  let value: unknown;
  try {
    value = JSON.parse(text.replace(/^﻿/, ''));
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object') return null;
  const file = value as Record<string, unknown>;
  if (file.app !== BACKUP_APP || file.version !== 1) return null;
  return parseNotes(file.notes);
}

export interface Merged {
  notes: Note[];
  /** Chapters the file had and this phone did not, or had without words. */
  added: number;
  /** Chapters written differently on both: this phone's words were kept. */
  kept: number;
}

const sameWords = (a: Note, b: Note) => a.understood === b.understood && a.why === b.why && a.wonder === b.wonder;

export function mergeBackup(here: readonly Note[], file: readonly Note[]): Merged {
  const notes = [...here];
  let added = 0;
  let kept = 0;
  for (const theirs of file) {
    const i = notes.findIndex((n) => n.chapter === theirs.chapter);
    const ours = notes[i];
    if (!ours) {
      notes.push(theirs);
      added += 1;
    } else if (!hasWords(ours)) {
      notes[i] = { ...theirs, status: ours.status ?? theirs.status };
      if (hasWords(theirs)) added += 1;
    } else {
      if (!sameWords(ours, theirs)) kept += 1;
      notes[i] = { ...ours, status: ours.status ?? theirs.status, kept: [...new Set([...ours.kept, ...theirs.kept])] };
    }
  }
  return { notes, added, kept };
}
