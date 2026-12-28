// Measures the Mac at three paces and keeps the latest answer in memory. It only reads: every command is fixed here, runs
// without a shell, and has a time limit. Nothing a visitor sends can reach a command.
import { execFile } from 'node:child_process';
import { readdir, statfs } from 'node:fs/promises';
import { cpus, homedir, totalmem, uptime } from 'node:os';
import { join } from 'node:path';
import { HISTORY_LENGTH, HISTORY_STEP_SEC, type Program, type Status } from '../src/status.ts';
import type { Config } from './config.ts';
import {
  parseBackupSettings, parseContainers, parseContainerUse, parseLatestBackup, parseLaunchctl, parseNetworkBytes, parsePressure,
  parseSwap, parseUpdates, parseUsedMemory,
} from './parse.ts';

export interface Ran {
  ok: boolean;
  /** The command is not installed. */
  missing: boolean;
  /** Both streams: softwareupdate splits its answer over them. */
  out: string;
}
export type Run = (command: string, args: readonly string[], timeoutMs?: number) => Promise<Ran>;

/** launchd starts programs with a bare PATH, so the places Docker installs itself are added. */
const PATH = ['/usr/bin', '/bin', '/usr/sbin', '/sbin', '/usr/local/bin', '/opt/homebrew/bin', join(homedir(), '.docker/bin'), join(homedir(), '.orbstack/bin')].join(':');

export const run: Run = (command, args, timeoutMs = 10_000) =>
  new Promise((done) => {
    execFile(command, [...args], { timeout: timeoutMs, maxBuffer: 8 * 2 ** 20, env: { ...process.env, PATH, LC_ALL: 'C' } }, (error, stdout, stderr) => {
      done({ ok: !error, missing: (error as NodeJS.ErrnoException | null)?.code === 'ENOENT', out: `${stdout}\n${stderr}` });
    });
  });

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

export function cpuTimes(): { busy: number; total: number } {
  let [busy, total] = [0, 0];
  for (const { times } of cpus()) {
    const all = times.user + times.nice + times.sys + times.irq + times.idle;
    total += all;
    busy += all - times.idle;
  }
  return { busy, total };
}

export interface Source {
  run: Run;
  now: () => number;
  cpuTimes: () => { busy: number; total: number };
  disk: () => Promise<{ usedBytes: number; totalBytes: number } | null>;
  /** Folder of the launchd files whose programs are watched. */
  launchAgents: string;
}

const thisMac: Source = {
  run,
  now: Date.now,
  cpuTimes,
  disk: async () => {
    try {
      const volume = await statfs('/System/Volumes/Data');
      return { usedBytes: (volume.blocks - volume.bavail) * volume.bsize, totalBytes: volume.blocks * volume.bsize };
    } catch {
      return null;
    }
  },
  launchAgents: join(homedir(), 'Library/LaunchAgents'),
};

export function createCollector(config: Config, source: Source = thisMac) {
  const status: Status = {
    version: 1,
    takenAt: new Date(source.now()).toISOString(),
    host: { name: config.name, os: '', chip: cpus()[0]?.model ?? '', uptimeSec: uptime() },
    cpu: { usedPct: null, cores: cpus().length },
    memory: { usedBytes: null, totalBytes: totalmem(), swapBytes: null, pressure: 'unknown' },
    disk: null,
    network: null,
    history: { cpu: [], netIn: [], netOut: [] },
    docker: { state: 'unknown', containers: [] },
    programs: [],
    backup: { state: 'unknown', lastAt: null },
    updates: { state: 'unknown', pending: [] },
  };

  let lastCpu = source.cpuTimes();
  let lastNet: { in: number; out: number; at: number } | null = null;
  let step = Math.floor(source.now() / 1000 / HISTORY_STEP_SEC);
  let bucket: Status['history'] = { cpu: [], netIn: [], netOut: [] };

  /** Every few seconds: processor, memory, disk and network. */
  async function machine(): Promise<void> {
    const [memory, pressure, swap, net, disk] = await Promise.all([
      source.run('vm_stat', []),
      source.run('sysctl', ['-n', 'kern.memorystatus_vm_pressure_level']),
      source.run('sysctl', ['-n', 'vm.swapusage']),
      source.run('netstat', ['-ibn']),
      source.disk(),
    ]);
    const now = source.now();

    const cpu = source.cpuTimes();
    const elapsed = cpu.total - lastCpu.total;
    status.cpu.usedPct = elapsed > 0 ? Math.min(100, Math.max(0, ((cpu.busy - lastCpu.busy) / elapsed) * 100)) : null;
    lastCpu = cpu;

    status.memory.usedBytes = memory.ok ? parseUsedMemory(memory.out) : null;
    status.memory.pressure = pressure.ok ? parsePressure(pressure.out) : 'unknown';
    status.memory.swapBytes = swap.ok ? parseSwap(swap.out) : null;
    status.disk = disk;

    const bytes = net.ok ? parseNetworkBytes(net.out) : null;
    const seconds = lastNet ? (now - lastNet.at) / 1000 : 0;
    // The counters start again when an interface comes back, so a step backwards is not a speed.
    status.network = bytes && lastNet && seconds > 0 && bytes.in >= lastNet.in && bytes.out >= lastNet.out
      ? { inPerSec: (bytes.in - lastNet.in) / seconds, outPerSec: (bytes.out - lastNet.out) / seconds }
      : null;
    lastNet = bytes && { ...bytes, at: now };

    remember(now);
    status.host.uptimeSec = uptime();
    status.takenAt = new Date(now).toISOString();
  }

  /** Averages each step into the hour the page draws. */
  function remember(now: number): void {
    const current = Math.floor(now / 1000 / HISTORY_STEP_SEC);
    if (current !== step) {
      for (const key of ['cpu', 'netIn', 'netOut'] as const) {
        if (bucket[key].length > 0) status.history[key] = [...status.history[key], Math.round(mean(bucket[key]) * 10) / 10].slice(-HISTORY_LENGTH);
      }
      bucket = { cpu: [], netIn: [], netOut: [] };
      step = current;
    }
    if (status.cpu.usedPct !== null) bucket.cpu.push(status.cpu.usedPct);
    if (status.network) {
      bucket.netIn.push(status.network.inPerSec);
      bucket.netOut.push(status.network.outPerSec);
    }
  }

  async function docker(): Promise<Status['docker']> {
    const list = await source.run('docker', ['ps', '-a', '--format', 'json']);
    if (list.missing) return { state: 'absent', containers: [] };
    if (!list.ok) return { state: /connect to the docker|docker daemon/i.test(list.out) ? 'stopped' : 'unknown', containers: [] };
    const containers = parseContainers(list.out).filter(({ name }) => !config.ignoreContainers.includes(name));
    if (containers.some(({ state }) => state === 'running')) {
      const use = await source.run('docker', ['stats', '--no-stream', '--format', 'json'], 15_000);
      const byName = parseContainerUse(use.ok ? use.out : '');
      for (const container of containers) Object.assign(container, byName.get(container.name));
    }
    return { state: 'ok', containers: containers.sort((a, b) => a.name.localeCompare(b.name)) };
  }

  async function programs(): Promise<Program[]> {
    const files = (await readdir(source.launchAgents).catch(() => [] as string[])).filter((file) => file.endsWith('.plist'));
    const installed = new Map<string, boolean>();
    await Promise.all(files.map(async (file) => {
      const read = (key: string) => source.run('plutil', ['-extract', key, 'raw', '-o', '-', join(source.launchAgents, file)]);
      const [label, keepAlive] = await Promise.all([read('Label'), read('KeepAlive')]);
      if (label.ok) installed.set(label.out.trim(), keepAlive.ok && keepAlive.out.trim() === 'true');
    }));
    const list = await source.run('launchctl', ['list']);
    if (!list.ok) return status.programs;
    const loaded = parseLaunchctl(list.out);
    return (config.programs ?? [...installed.keys()])
      .filter((label) => !config.ignorePrograms.includes(label))
      .sort()
      .map((label) => ({
        label,
        loaded: loaded.has(label),
        pid: loaded.get(label)?.pid ?? null,
        lastExit: loaded.get(label)?.lastExit ?? null,
        keepAlive: installed.get(label) ?? false,
      }));
  }

  /** Every quarter of a minute: containers and programs. */
  async function services(): Promise<void> {
    [status.docker, status.programs] = await Promise.all([docker(), programs()]);
  }

  async function backup(): Promise<Status['backup']> {
    const target = await source.run('tmutil', ['destinationinfo']);
    if (/No destinations configured/.test(target.out)) return { state: 'off', lastAt: null };
    // Both ways of reading the last backup need Full Disk Access. Without it the page says it could not check.
    const [progress, settings] = await Promise.all([
      source.run('tmutil', ['status']),
      source.run('plutil', ['-convert', 'xml1', '-o', '-', '/Library/Preferences/com.apple.TimeMachine.plist']),
    ]);
    let lastAt = settings.ok ? parseBackupSettings(settings.out) : null;
    if (!lastAt) {
      const latest = await source.run('tmutil', ['latestbackup'], 30_000);
      lastAt = latest.ok ? parseLatestBackup(latest.out) : null;
    }
    if (progress.ok && /Running = 1;/.test(progress.out)) return { state: 'running', lastAt };
    return { state: lastAt ? 'ok' : 'unknown', lastAt };
  }

  /** Every ten minutes: backups, updates (macOS's own last answer, without asking Apple again) and the version. */
  async function upkeep(): Promise<void> {
    const [backedUp, updates, version] = await Promise.all([
      backup(),
      source.run('softwareupdate', ['-l', '--no-scan'], 60_000),
      source.run('sw_vers', ['-productVersion']),
    ]);
    const pending = parseUpdates(updates.out);
    status.backup = backedUp;
    status.updates = pending ? { state: 'ok', pending } : { state: 'unknown', pending: [] };
    status.host.os = version.ok ? `macOS ${version.out.trim()}` : '';
  }

  const timers = new Set<NodeJS.Timeout>();
  /** Runs a job, then waits before the next round, so a slow command never piles up on itself. */
  function repeat(job: () => Promise<void>, everyMs: number): void {
    const round = async () => {
      try {
        await job();
      } catch (error) {
        console.error(`${new Date().toISOString()} ${job.name}:`, error);
      }
      const timer = setTimeout(() => {
        timers.delete(timer);
        void round();
      }, everyMs);
      timers.add(timer);
    };
    void round();
  }

  return {
    status: () => status,
    machine,
    services,
    upkeep,
    start() {
      repeat(machine, 5_000);
      repeat(services, 15_000);
      repeat(upkeep, 600_000);
    },
    stop() {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
    },
  };
}
