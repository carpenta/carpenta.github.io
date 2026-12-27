// Reads what the macOS and Docker commands print. Every function here is pure, takes the text and returns null (or an
// empty list) when the text is not what it expects, so a changed format shows up as "could not read", not a wrong number.
import type { Container, Pressure } from '../src/status.ts';

/** `vm_stat`: the memory apps hold (anonymous minus purgeable), wired memory and the compressor, as Activity Monitor counts it. */
export function parseUsedMemory(text: string): number | null {
  const pageSize = Number(/page size of (\d+) bytes/.exec(text)?.[1]);
  const pages = (name: string) => Number(new RegExp(`^${name}:\\s+(\\d+)`, 'm').exec(text)?.[1]);
  const bytes =
    pageSize * (pages('Anonymous pages') - pages('Pages purgeable') + pages('Pages wired down') + pages('Pages occupied by compressor'));
  return Number.isFinite(bytes) ? bytes : null;
}

/** `sysctl -n kern.memorystatus_vm_pressure_level` */
export function parsePressure(text: string): Pressure {
  return ({ '1': 'normal', '2': 'warn', '4': 'critical' } as Record<string, Pressure>)[text.trim()] ?? 'unknown';
}

/** `sysctl -n vm.swapusage` */
export function parseSwap(text: string): number | null {
  const match = /used = ([\d.]+)([KMG])/.exec(text);
  return match ? Number(match[1]) * { K: 2 ** 10, M: 2 ** 20, G: 2 ** 30 }[match[2] as 'K' | 'M' | 'G'] : null;
}

/** `netstat -ibn`: bytes since boot over the physical (en) interfaces. Counted from the row's end: the address can be missing. */
export function parseNetworkBytes(text: string): { in: number; out: number } | null {
  let found = false;
  const total = { in: 0, out: 0 };
  for (const line of text.split('\n')) {
    const cells = line.trim().split(/\s+/);
    if (!/^en\d+\*?$/.test(cells[0]) || !cells[2]?.startsWith('<Link#')) continue;
    const [received, sent] = [Number(cells.at(-5)), Number(cells.at(-2))];
    if (!Number.isFinite(received) || !Number.isFinite(sent)) continue;
    found = true;
    total.in += received;
    total.out += sent;
  }
  return found ? total : null;
}

function jsonLines(text: string): Record<string, unknown>[] {
  return text.split('\n').flatMap((line) => {
    try {
      const value: unknown = JSON.parse(line);
      return value && typeof value === 'object' ? [value as Record<string, unknown>] : [];
    } catch {
      return [];
    }
  });
}

const STATES: readonly string[] = ['running', 'exited', 'paused', 'restarting', 'created', 'dead'] satisfies Container['state'][];

/** `docker ps -a --format json`. Takes the name and the state only: labels, mounts and commands stay out of the page. */
export function parseContainers(text: string): Container[] {
  return jsonLines(text).flatMap((row) => {
    const [name, state, detail] = [row.Names, row.State, row.Status].map((value) => (typeof value === 'string' ? value : ''));
    if (!name || !STATES.includes(state)) return [];
    const health = /\((?:health: )?(healthy|unhealthy|starting)\)/.exec(detail)?.[1] ?? 'none';
    const exit = /^Exited \((\d+)\)/.exec(detail)?.[1];
    return [{
      name,
      state: state as Container['state'],
      health: health as Container['health'],
      exitCode: exit === undefined ? null : Number(exit),
      cpuPct: null,
      memBytes: null,
    }];
  });
}

const UNITS: Record<string, number> = { B: 1, kB: 1e3, KB: 1e3, MB: 1e6, GB: 1e9, KiB: 2 ** 10, MiB: 2 ** 20, GiB: 2 ** 30, TiB: 2 ** 40 };

/** `docker stats --no-stream --format json`, by container name. */
export function parseContainerUse(text: string): Map<string, { cpuPct: number | null; memBytes: number | null }> {
  return new Map(jsonLines(text).flatMap((row) => {
    if (typeof row.Name !== 'string') return [];
    const cpu = /^([\d.]+)%$/.exec(String(row.CPUPerc));
    const mem = /^([\d.]+)\s*([A-Za-z]+)/.exec(String(row.MemUsage));
    const unit = mem ? UNITS[mem[2]] : undefined;
    return [[row.Name, { cpuPct: cpu ? Number(cpu[1]) : null, memBytes: mem && unit ? Math.round(Number(mem[1]) * unit) : null }] as const];
  }));
}

/** `launchctl list`: label to process id and last exit status. */
export function parseLaunchctl(text: string): Map<string, { pid: number | null; lastExit: number | null }> {
  return new Map(text.split('\n').flatMap((line) => {
    const match = /^(-|\d+)\t(-|-?\d+)\t(.+)$/.exec(line);
    if (!match) return [];
    const number = (cell: string) => (cell === '-' ? null : Number(cell));
    return [[match[3], { pid: number(match[1]), lastExit: number(match[2]) }] as const];
  }));
}

/** `softwareupdate -l --no-scan`: the names of what is waiting, or null when the answer is not one it knows. */
export function parseUpdates(text: string): string[] | null {
  const found = [...text.matchAll(/^\s*Title: (.+?), Version: ([^,]*),/gm)].map(([, title, version]) =>
    title.includes(version) ? title : `${title} ${version}`);
  return found.length > 0 || /No new software available/.test(text) ? found : null;
}

/** The last backup, from the Time Machine settings (`plutil -convert xml1`). */
export function parseBackupSettings(xml: string): string | null {
  const dates = [...xml.matchAll(/<key>SnapshotDates<\/key>\s*<array>([\s\S]*?)<\/array>/g)]
    .flatMap(([, list]) => [...list.matchAll(/<date>([^<]+)<\/date>/g)].map(([, date]) => Date.parse(date)))
    .filter(Number.isFinite);
  return dates.length > 0 ? new Date(Math.max(...dates)).toISOString() : null;
}

/** The last backup, from the path `tmutil latestbackup` prints. Its time is the Mac's local time. */
export function parseLatestBackup(text: string): string | null {
  const match = /(\d{4})-(\d\d)-(\d\d)-(\d\d)(\d\d)(\d\d)/.exec(text);
  if (!match) return null;
  const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
  return new Date(year, month - 1, day, hour, minute, second).toISOString();
}
