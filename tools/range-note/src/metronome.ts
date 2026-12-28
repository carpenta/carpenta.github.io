// Plays the tempo's beeps with the Web Audio API (v11): no sound file and no network. A tap starts it, as phones ask.
import { beeps, type Tempo } from './tempo';

let context: AudioContext | null = null;
let timer = 0;

type AudioSessionLike = { type: string };
const audioSession = (): AudioSessionLike | undefined => (navigator as unknown as { audioSession?: AudioSessionLike }).audioSession;

/** A short beep at a time on the context's clock: a click's rise and a tenth of a second's fall. */
function tone(at: number, pitch: number): void {
  const ctx = context!;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = pitch;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.6, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + 0.13);
}

/** The beeps start this long after the call, in seconds, so the first is not cut short. */
const LEAD = 0.06;
/** When the latest swing's first beep sounds, on the page's clock (v24). */
let swung = 0;

/** One swing's beeps, the impact a fifth higher than the two before it. */
function swing(tempo: Tempo): void {
  if (!context) return;
  const start = context.currentTime + LEAD;
  const [backswing, top, impact] = beeps(tempo);
  tone(start + backswing, 880);
  tone(start + top, 880);
  tone(start + impact, 1320);
  swung = performance.now() + LEAD * 1000;
}

/** When the latest swing's first beep sounds on the page's clock (performance.now()): the tempo's display follows it (v24). */
export const swungAt = (): number => swung;

/**
 * Sounds a swing now and, when asked, again every few seconds; false where the browser cannot. iPhones mute a page's web
 * audio with the ringer switch unless the page asks to play (Safari 16.4 and later); the tempo, being asked for, does.
 */
export function play(tempo: Tempo): boolean {
  stop();
  try {
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return false;
    context ??= new Context();
    const session = audioSession();
    if (session) session.type = 'playback';
    void context.resume();
    swing(tempo);
  } catch {
    return false;
  }
  if (tempo.every) timer = window.setInterval(() => swing(tempo), tempo.every * 1000);
  return true;
}

/** Stops the repeating swings and gives the phone's audio back. */
export function stop(): void {
  if (timer) window.clearInterval(timer);
  timer = 0;
  const session = audioSession();
  if (session) session.type = 'auto';
}

/** Whether swings repeat now. */
export const playing = (): boolean => timer !== 0;
