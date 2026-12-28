// One file with every past session, swing cue and routine made on the phone, to keep elsewhere or move to another
// phone. The open session stays on the device. Importing adds what is missing and never replaces what is there.
import { parseCues, type Cue } from './cues';
import { MY_ROUTINES_MAX, parseMyRoutines, type Routine } from './routines';
import { localDate, parseHistory, type Session } from './session';

export const BACKUP_APP = 'range-note';
export const BACKUP_TYPE = 'application/json';

export interface BackupData {
  history: Session[];
  cues: Cue[];
  /** The routines made on the phone (v8, file version 3). */
  routines: Routine[];
}

export const backupName = (now: Date): string => `range-note-backup-${localDate(now)}.json`;

export function backupText(data: BackupData, now: Date): string {
  return `${JSON.stringify({ app: BACKUP_APP, version: 3, exportedAt: now.toISOString(), history: data.history, cues: data.cues, routines: data.routines }, null, 2)}\n`;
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
  // Version 3 (v8 of the app) carries the routines made on the phone; version 2 (v3, notes) and version 1 still import.
  if (file.app !== BACKUP_APP || (file.version !== 1 && file.version !== 2 && file.version !== 3)) return null;
  const history = parseHistory(file.history);
  const cues = parseCues(file.cues);
  const routines = file.version === 3 ? parseMyRoutines(file.routines) : [];
  if (!history || !cues || !routines) return null;
  return { history, cues, routines };
}

export interface Merged {
  data: BackupData;
  added: { sessions: number; cues: number; routines: number };
}

/**
 * Adds the file's sessions, cues and routines whose ids are new. A pinned cue stays pinned only if none is pinned here;
 * routines stop at the twenty a phone keeps.
 */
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
  const routineIds = new Set(here.routines.map((r) => r.id));
  const newRoutines = file.routines.filter((r) => !routineIds.has(r.id)).slice(0, Math.max(0, MY_ROUTINES_MAX - here.routines.length));
  const history = [...here.history, ...newSessions].sort((a, b) => b.startedAt - a.startedAt);
  return {
    data: { history, cues: [...here.cues, ...newCues], routines: [...here.routines, ...newRoutines] },
    added: { sessions: newSessions.length, cues: newCues.length, routines: newRoutines.length },
  };
}
