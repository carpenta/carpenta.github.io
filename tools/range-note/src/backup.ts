// One file with every past session and swing cue, to keep elsewhere or move to another phone. The open session stays
// on the device. Importing adds what is missing and never replaces what is there.
import { parseCues, type Cue } from './cues';
import { localDate, parseHistory, type Session } from './session';

export const BACKUP_APP = 'range-note';
export const BACKUP_TYPE = 'application/json';

export interface BackupData {
  history: Session[];
  cues: Cue[];
}

export const backupName = (now: Date): string => `range-note-backup-${localDate(now)}.json`;

export function backupText(data: BackupData, now: Date): string {
  return `${JSON.stringify({ app: BACKUP_APP, version: 2, exportedAt: now.toISOString(), history: data.history, cues: data.cues }, null, 2)}\n`;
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
  // Version 2 (v3 of the app) carries notes; a version 1 file, written before notes, still imports.
  if (file.app !== BACKUP_APP || (file.version !== 1 && file.version !== 2)) return null;
  const history = parseHistory(file.history);
  const cues = parseCues(file.cues);
  if (!history || !cues) return null;
  return { history, cues };
}

export interface Merged {
  data: BackupData;
  added: { sessions: number; cues: number };
}

/** Adds the file's sessions and cues whose ids are new. A pinned cue stays pinned only if none is pinned here. */
export function mergeBackup(here: BackupData, file: BackupData): Merged {
  const sessionIds = new Set(here.history.map((s) => s.id));
  const newSessions = file.history.filter((s) => !sessionIds.has(s.id));
  const cueIds = new Set(here.cues.map((c) => c.id));
  let pinned = here.cues.some((c) => c.pinned);
  const newCues = file.cues
    .filter((c) => !cueIds.has(c.id))
    .map((c) => {
      const keep = c.pinned && !pinned;
      if (keep) pinned = true;
      return { ...c, pinned: keep };
    });
  const history = [...here.history, ...newSessions].sort((a, b) => b.startedAt - a.startedAt);
  return { data: { history, cues: [...here.cues, ...newCues] }, added: { sessions: newSessions.length, cues: newCues.length } };
}
