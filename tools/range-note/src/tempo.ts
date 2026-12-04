// The tempo sound (v11): three beeps a swing, the backswing's start, its top and impact. The backswing takes three times
// the downswing in a full swing and twice it in the short game, the ratios Tour Tempo reports from tour players' swings
// (sources in docs/DESIGN.md). Pure: the page plays the beeps (metronome.ts).

export type Ratio = 3 | 2;
export type Pace = 'fast' | 'mid' | 'slow';
export type Every = 0 | 5 | 10;

export interface Tempo {
  ratio: Ratio;
  pace: Pace;
  /** Seconds between swings, or 0 to sound one swing. */
  every: Every;
}

export const DEFAULT_TEMPO: Tempo = { ratio: 3, pace: 'mid', every: 10 };
export const PACES: readonly Pace[] = ['fast', 'mid', 'slow'];
export const EVERY: readonly Every[] = [0, 5, 10];
export const PACE_LABEL: Record<Pace, string> = { fast: '빠르게', mid: '보통', slow: '느리게' };

/**
 * The backswing in seconds: 21, 24 and 27 frames of 30 a second for 3:1 (Tour Tempo's numbers), and 14, 16 and 18 for
 * 2:1 (the app's choice for the short game); the downswing is a third or a half of it.
 */
const BACKSWING: Record<Ratio, Record<Pace, number>> = {
  3: { fast: 21 / 30, mid: 24 / 30, slow: 27 / 30 },
  2: { fast: 14 / 30, mid: 16 / 30, slow: 18 / 30 },
};

/** When the three beeps sound, in seconds from the first: the backswing's start, its top, and impact. */
export function beeps(tempo: Tempo): [number, number, number] {
  const back = BACKSWING[tempo.ratio][tempo.pace];
  return [0, back, back + back / tempo.ratio];
}

/** The tempo in words: 3:1 · 보통 · 10초마다. */
export const tempoLabel = (tempo: Tempo): string => `${tempo.ratio}:1 · ${PACE_LABEL[tempo.pace]} · ${tempo.every ? `${tempo.every}초마다` : '한 번'}`;

/** The swing in seconds: 백스윙 0.8초 · 다운스윙 0.27초. */
export function tempoSeconds(tempo: Tempo): string {
  const [, top, impact] = beeps(tempo);
  return `백스윙 ${Number(top.toFixed(2))}초 · 다운스윙 ${Number((impact - top).toFixed(2))}초`;
}

/** A tempo kept with the settings, or null when it is not one. */
export function parseTempo(value: unknown): Tempo | null {
  if (!value || typeof value !== 'object') return null;
  const t = value as Record<string, unknown>;
  if ((t.ratio !== 3 && t.ratio !== 2) || !PACES.includes(t.pace as Pace) || !EVERY.includes(t.every as Every)) return null;
  return { ratio: t.ratio, pace: t.pace as Pace, every: t.every as Every };
}
