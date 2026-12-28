// The public page's made-up Mac. Nothing here comes from a real machine: the names are inventions and the numbers are waves
// worked out from the clock, so the same moment always gives the same rack.
import { HISTORY_LENGTH, HISTORY_STEP_SEC, type Status } from './status.ts';

export const FAULTS = { container: '컨테이너 멈추기', program: '프로그램 오류 내기', disk: '디스크 채우기' } as const;
export type Fault = keyof typeof FAULTS;

const GB = 1e9;
const HOUR = 3_600_000;

/** A value that wanders between 0 and 1 without ever repeating in an obvious way. */
const wave = (at: number, period: number, shift: number) =>
  0.5 + 0.3 * Math.sin(at / period + shift) + 0.2 * Math.sin(at / (period * 0.37) + shift * 2.1);

/** The restlessness of a real reading: another value from 0 to 1 every few seconds, always the same for the same moment. */
const jitter = (at: number, shift: number) => Math.abs(Math.sin(Math.floor(at / 5_000) * 12.9898 + shift) * 43_758.5453) % 1;

const cpuAt = (at: number) => 4 + 30 * wave(at, 610_000, 1) ** 2 + 13 * jitter(at, 1) ** 3;
const netInAt = (at: number) => 60_000 + 4_200_000 * wave(at, 430_000, 4) ** 3 * (0.35 + 0.65 * jitter(at, 2));
const netOutAt = (at: number) => 30_000 + 1_900_000 * wave(at, 520_000, 2) ** 3 * (0.35 + 0.65 * jitter(at, 3));

export function demoStatus(now: Date, faults: ReadonlySet<Fault> = new Set()): Status {
  const at = now.getTime();
  const steps = Array.from({ length: HISTORY_LENGTH }, (_, index) => at - (HISTORY_LENGTH - index) * HISTORY_STEP_SEC * 1000);
  const rounded = (values: number[]) => values.map((value) => Math.round(value * 10) / 10);
  const lastNight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 3, 12);
  if (lastNight > now) lastNight.setDate(lastNight.getDate() - 1);

  return {
    version: 1,
    takenAt: now.toISOString(),
    host: { name: '맥 미니', os: 'macOS 27.2', chip: 'Apple M4', uptimeSec: 41 * 86_400 + (at % (20 * HOUR)) / 1000 },
    cpu: { usedPct: cpuAt(at), cores: 10 },
    memory: { usedBytes: (8.6 + 1.2 * wave(at, 400_000, 3)) * 2 ** 30, totalBytes: 16 * 2 ** 30, swapBytes: 0.4 * 2 ** 30, pressure: 'normal' },
    disk: { usedBytes: (faults.has('disk') ? 478 : 312) * GB, totalBytes: 494 * GB },
    network: { inPerSec: netInAt(at), outPerSec: netOutAt(at) },
    history: { cpu: rounded(steps.map(cpuAt)), netIn: rounded(steps.map(netInAt)), netOut: rounded(steps.map(netOutAt)) },
    docker: {
      state: 'ok',
      containers: [
        { name: 'database', state: 'running', health: 'healthy', exitCode: null, cpuPct: 1 + 2 * wave(at, 90_000, 1), memBytes: 412 * 2 ** 20 },
        { name: 'photos', state: 'running', health: 'healthy', exitCode: null, cpuPct: 2 + 5 * wave(at, 70_000, 5), memBytes: 890 * 2 ** 20 },
        faults.has('container')
          ? { name: 'web', state: 'exited', health: 'none', exitCode: 1, cpuPct: null, memBytes: null }
          : { name: 'web', state: 'running', health: 'none', exitCode: null, cpuPct: 0.4 + wave(at, 50_000, 3), memBytes: 124 * 2 ** 20 },
      ],
    },
    programs: [
      { label: 'com.example.notes-sync', loaded: true, pid: 812, lastExit: 0, keepAlive: true },
      faults.has('program')
        ? { label: 'com.example.photo-sorter', loaded: true, pid: null, lastExit: 78, keepAlive: false }
        : { label: 'com.example.photo-sorter', loaded: true, pid: null, lastExit: 0, keepAlive: false },
    ],
    backup: { state: 'ok', lastAt: lastNight.toISOString() },
    updates: { state: 'ok', pending: [] },
  };
}
