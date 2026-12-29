// Keeps the screen lit while the reader breathes with the sun: a minute without a touch is enough for a phone to go dark.
let held: WakeLockSentinel | null = null;
let wanted = false;

export async function stayLit(on: boolean): Promise<void> {
  wanted = on;
  if (!on) { void held?.release(); held = null; return; }
  if (held && !held.released) return; // The browser lets go of it by itself when the page is hidden.
  try {
    const lock = (await navigator.wakeLock?.request('screen')) ?? null;
    if (wanted) held = lock; else void lock?.release();
  } catch { /* Refused, as when the battery is low: the screen goes dark as it always does. */ }
}
