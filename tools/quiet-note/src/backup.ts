// One file with every note and page, to keep elsewhere or move to another phone (Range Note's way). Importing adds
// what is missing and never replaces what is here: a day written on both keeps this phone's note, and says so.
import { localDate } from './dates';
import { parseEntries, parsePages, type Entry, type Page } from './notes';

export const BACKUP_APP = 'quiet-note';
export const BACKUP_TYPE = 'application/json';

export interface BackupData {
  entries: Entry[];
  pages: Page[];
}

export const backupName = (now: Date): string => `quiet-note-backup-${localDate(now)}.json`;

export function backupText(data: BackupData, now: Date): string {
  return `${JSON.stringify({ app: BACKUP_APP, version: 2, exportedAt: now.toISOString(), entries: data.entries, pages: data.pages }, null, 2)}\n`;
}

export function parseBackup(text: string): BackupData | null {
  let value: unknown;
  try {
    value = JSON.parse(text.replace(/^﻿/, ''));
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object') return null;
  const file = value as Record<string, unknown>;
  // Version 1 files hold v1's notes; parseEntries reads them into 묵상 and 기도 as it does stored ones.
  if (file.app !== BACKUP_APP || (file.version !== 1 && file.version !== 2)) return null;
  const entries = parseEntries(file.entries);
  const pages = parsePages(file.pages);
  if (!entries || !pages) return null;
  return { entries, pages };
}

export interface Merged {
  data: BackupData;
  added: { entries: number; pages: number };
  /** Days the file and this phone both have, written differently: this phone's note was kept. */
  kept: number;
}

const same = (a: Entry, b: Entry) => JSON.stringify({ ...a, updatedAt: 0 }) === JSON.stringify({ ...b, updatedAt: 0 });

export function mergeBackup(here: BackupData, file: BackupData): Merged {
  const days = new Map(here.entries.map((e) => [e.date, e]));
  const newEntries = file.entries.filter((e) => !days.has(e.date));
  const kept = file.entries.filter((e) => days.has(e.date) && !same(days.get(e.date)!, e)).length;
  const names = new Set(here.pages.map((p) => p.name));
  const newPages = file.pages.filter((p) => !names.has(p.name));
  const entries = [...here.entries, ...newEntries].sort((a, b) => (a.date < b.date ? 1 : -1));
  return {
    data: { entries, pages: [...here.pages, ...newPages] },
    added: { entries: newEntries.length, pages: newPages.length },
    kept,
  };
}
