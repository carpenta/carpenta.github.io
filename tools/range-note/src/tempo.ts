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

// ---------- The tempo on its display (v24): a bar of LEDs, the left end the ball and the right end the top ----------

export const METER_CELLS = 20;
/** How far back the cells the head passed still glow dim, and how long a beep's cell flashes, in seconds. */
const TRAIL = 0.1;
const FLASH = 0.15;
/** The sheet's preview rests this long between its silent swings. */
export const PREVIEW_REST = 1.2;

export type Cell = 'on' | 'dim' | 'off';
export type Phase = 'back' | 'down' | 'rest';
export interface MeterFrame {
  phase: Phase;
  cells: Cell[];
}

/** Where the head stands `t` seconds into a swing, 0 at the ball and 1 at the top, or null outside the swing. */
function headAt(tempo: Tempo, t: number): number | null {
  const [, top, impact] = beeps(tempo);
  if (t < 0 || t >= impact) return null;
  return t < top ? t / top : 1 - (t - top) / (impact - top);
}

/**
 * The display `t` seconds after a swing's first beep. The head runs from the ball out to the top over the backswing and
 * back over the downswing, so it crosses the bar three times as fast coming down in a full swing (twice in the short
 * game), reaching each end on its beep; the cells it passed in the last tenth of a second stay dim behind it, more of
 * them the faster it goes. The ball's cell flashes at impact and stays dim between swings. With motion reduced no head
 * runs: the two ends stay dim and light with their beeps.
 */
export function meterFrame(tempo: Tempo, t: number, motion = true, n = METER_CELLS): MeterFrame {
  const [, top, impact] = beeps(tempo);
  const phase: Phase = t >= 0 && t < top ? 'back' : t >= top && t < impact ? 'down' : 'rest';
  const cells: Cell[] = Array.from({ length: n }, () => 'off');
  const cell = (pos: number) => Math.round(pos * (n - 1));
  const beep = (at: number) => t >= at && t < at + FLASH;
  if (!motion) {
    cells[0] = beep(0) || beep(impact) ? 'on' : 'dim';
    cells[n - 1] = beep(top) ? 'on' : 'dim';
    return { phase, cells };
  }
  if (phase === 'rest') {
    cells[0] = beep(impact) ? 'on' : 'dim';
    return { phase, cells };
  }
  for (let k = 1; k <= 10; k++) {
    const pos = headAt(tempo, Math.max(0, t - (TRAIL * k) / 10));
    if (pos !== null) cells[cell(pos)] = 'dim';
  }
  cells[cell(headAt(tempo, t) ?? 0)] = 'on';
  return { phase, cells };
}

/** The whole seconds to the next swing while swings repeat, a full `every` as one begins, or null for one swing. */
export function nextSwing(tempo: Tempo, t: number): number | null {
  if (!tempo.every) return null;
  return Math.min(tempo.every, Math.max(1, Math.ceil(tempo.every - t)));
}

/** Where the sheet's preview stands `elapsed` seconds after it began: a swing and a rest, again and again. */
export function previewTime(tempo: Tempo, elapsed: number): number {
  const [, , impact] = beeps(tempo);
  return elapsed % (impact + PREVIEW_REST);
}
