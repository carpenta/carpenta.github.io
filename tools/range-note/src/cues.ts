// Swing cues: a feel found in practice, written as steps, shown again on the practice screen.
import { isClub, type ClubId } from './clubs';

export interface Cue {
  id: string;
  title: string;
  steps: string[];
  /** The club it belongs to, or '' for any club. */
  club: ClubId | '';
  pinned: boolean;
  /** Local date it was written, YYYY-MM-DD. */
  date: string;
}

export const TITLE_MAX = 40;
export const STEP_MAX = 80;
export const STEPS_MAX = 8;
export const CUES_MAX = 100;

/** Steps from free text: one per line, or split at arrows (→, ->) and numbered prefixes removed. */
export function splitSteps(text: string): string[] {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n|→|->/)
    .map((step) => step.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, '').replace(/\s+/g, ' ').trim().slice(0, STEP_MAX))
    .filter(Boolean)
    .slice(0, STEPS_MAX);
}

/** The cue shown while practising: the newest one for the club in hand, else the pinned one. */
export function cueFor(cues: readonly Cue[], club: ClubId | null): Cue | null {
  if (club) {
    const own = cues.filter((cue) => cue.club === club).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))[0];
    if (own) return own;
  }
  return cues.find((cue) => cue.pinned) ?? null;
}

/** Pins one cue and unpins the rest; pinning the pinned one unpins it. */
export function togglePin(cues: readonly Cue[], id: string): Cue[] {
  const target = cues.find((cue) => cue.id === id);
  const pin = target ? !target.pinned : false;
  return cues.map((cue) => ({ ...cue, pinned: pin && cue.id === id }));
}

const isText = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max;

export function parseCue(value: unknown): Cue | null {
  if (!value || typeof value !== 'object') return null;
  const c = value as Record<string, unknown>;
  if (!isText(c.id, 64) || !c.id || !isText(c.title, TITLE_MAX) || typeof c.pinned !== 'boolean') return null;
  if (!(c.club === '' || isClub(c.club))) return null;
  if (typeof c.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(c.date)) return null;
  if (!Array.isArray(c.steps) || c.steps.length === 0 || c.steps.length > STEPS_MAX) return null;
  if (!c.steps.every((step) => isText(step, STEP_MAX) && step.length > 0)) return null;
  return { id: c.id, title: c.title, steps: [...(c.steps as string[])], club: c.club as ClubId | '', pinned: c.pinned, date: c.date };
}

export function parseCues(value: unknown): Cue[] | null {
  if (!Array.isArray(value) || value.length > CUES_MAX) return null;
  const list = value.map(parseCue);
  if (list.some((cue) => cue === null)) return null;
  if (new Set(list.map((cue) => cue!.id)).size !== list.length) return null;
  if (list.filter((cue) => cue!.pinned).length > 1) return null;
  return list as Cue[];
}
