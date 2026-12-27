// The one shape both halves share: agent/ measures it on the Mac, src/demo.ts makes it up for the public page, and
// src/health.ts judges it. Sizes are bytes and dates are ISO strings. A value that could not be read is null or
// 'unknown', never a guess, so the page can say so.

/** The hour the page draws: one averaged value every 20 seconds. */
export const HISTORY_STEP_SEC = 20;
export const HISTORY_LENGTH = 3600 / HISTORY_STEP_SEC;

export type Pressure = 'normal' | 'warn' | 'critical' | 'unknown';

export interface Container {
  name: string;
  state: 'running' | 'exited' | 'paused' | 'restarting' | 'created' | 'dead';
  health: 'healthy' | 'unhealthy' | 'starting' | 'none';
  /** The exit code of a container that has stopped. */
  exitCode: number | null;
  cpuPct: number | null;
  memBytes: number | null;
}

export interface Program {
  label: string;
  loaded: boolean;
  pid: number | null;
  /** launchd's last exit status: 0 is a clean end, a negative number is the signal that ended it. */
  lastExit: number | null;
  /** launchd is told to keep it running at all times, so not running is a fault. */
  keepAlive: boolean;
}

export interface Status {
  version: 1;
  takenAt: string;
  host: { name: string; os: string; chip: string; uptimeSec: number };
  cpu: { usedPct: number | null; cores: number };
  memory: { usedBytes: number | null; totalBytes: number; swapBytes: number | null; pressure: Pressure };
  disk: { usedBytes: number; totalBytes: number } | null;
  network: { inPerSec: number; outPerSec: number } | null;
  /** One value a step, oldest first, for up to an hour. */
  history: { cpu: number[]; netIn: number[]; netOut: number[] };
  docker: { state: 'ok' | 'stopped' | 'absent' | 'unknown'; containers: Container[] };
  programs: Program[];
  backup: { state: 'ok' | 'running' | 'off' | 'unknown'; lastAt: string | null };
  updates: { state: 'ok' | 'unknown'; pending: string[] };
}
