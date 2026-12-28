// Judges a Status: one unit for each thing in the rack, and one sentence for all of them. The only place that decides what
// counts as trouble. A value that could not be read is 'unknown' and never passes for fine.
import { HISTORY_STEP_SEC, type Container, type Program, type Status } from './status.ts';

export type Level = 'ok' | 'idle' | 'warn' | 'down' | 'unknown';
export type Kind = 'host' | 'cpu' | 'memory' | 'disk' | 'network' | 'docker' | 'container' | 'program' | 'backup' | 'updates';

export interface Unit {
  id: string;
  kind: Kind;
  name: string;
  /** A few words under the name: what it is, or how much of it there is. */
  sub: string;
  level: Level;
  /** The few characters on the front. */
  reading: string;
  /** One sentence on what is going on. It never names the unit: the page puts the name beside it. */
  note: string;
  /** Share in use, from 0 to 1, for what fills up. */
  fill?: number;
  /** The last hour, and the value at the top of its graph. `below` is drawn downwards from the same line. */
  trace?: { values: number[]; below?: number[]; top: number };
  rows: [string, string][];
}

const DAY = 24 * 60 * 60_000;
/** How many readings make five minutes. */
const FIVE_MINUTES = 300 / HISTORY_STEP_SEC;

const short = (value: number) => (value >= 10 ? String(Math.round(value)) : String(Math.round(value * 10) / 10));
/** Memory, counted in 1,024s as macOS does. */
export const memorySize = (bytes: number) => (bytes >= 2 ** 30 ? `${short(bytes / 2 ** 30)}GB` : `${Math.round(bytes / 2 ** 20)}MB`);
/** Disks, counted in 1,000s as macOS does. */
export const diskSize = (bytes: number) => (bytes >= 1e12 ? `${short(bytes / 1e12)}TB` : `${Math.round(bytes / 1e9)}GB`);
export const speed = (bytes: number) => (bytes >= 1e6 ? `${short(bytes / 1e6)}MB/s` : `${Math.round(bytes / 1e3)}KB/s`);
const percent = (share: number) => `${Math.round(share * 100)}%`;

export function duration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const [days, hours] = [Math.floor(minutes / 1440), Math.floor(minutes / 60) % 24];
  if (days > 0) return `${days}일`;
  return hours > 0 ? `${hours}시간` : `${minutes}분`;
}

export function when(iso: string, now: Date): string {
  const date = new Date(iso);
  const midnight = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const days = Math.round((midnight(now) - midnight(date)) / DAY);
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  if (days === 0) return `오늘 ${time}`;
  if (days === 1) return `어제 ${time}`;
  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${time}`;
}

/** A launchd label without its reversed domain: homebrew.mxcl.redis is redis, com.example.notes is notes. */
export function programName(label: string): string {
  const parts = label.replace(/^homebrew\.mxcl\./, '').split('.');
  return parts.length > 2 ? parts.slice(2).join('.') : parts.join('.');
}

function machine(status: Status): Unit[] {
  const { host, cpu, memory, disk, network, history } = status;
  const average = history.cpu.length > 0 ? history.cpu.reduce((sum, value) => sum + value, 0) / history.cpu.length : null;
  const busy = history.cpu.length >= FIVE_MINUTES && history.cpu.slice(-FIVE_MINUTES).every((value) => value >= 90);
  const full = disk ? disk.usedBytes / disk.totalBytes : 0;
  const left = disk ? diskSize(disk.totalBytes - disk.usedBytes) : '';
  const peak = Math.max(1, ...history.netIn);
  const total = memorySize(memory.totalBytes);

  return [
    {
      id: 'host', kind: 'host', name: host.name, sub: host.chip, level: 'ok', reading: `켜진 지 ${duration(host.uptimeSec)}`,
      note: host.uptimeSec < 3600 ? '한 시간 안에 다시 켜졌습니다.' : '켜져 있습니다.',
      rows: [['켜진 지', duration(host.uptimeSec)], ['시스템', host.os || '확인 못 함'], ['칩', host.chip || '확인 못 함']],
    },
    {
      id: 'cpu', kind: 'cpu', name: 'CPU', sub: `코어 ${cpu.cores}개`, ...(cpu.usedPct === null
        ? { level: 'unknown', reading: '확인 못 함', note: '사용률을 아직 읽지 못했습니다.' }
        : { level: busy ? 'warn' : 'ok', reading: `${Math.round(cpu.usedPct)}%`, note: busy ? '5분 넘게 90% 이상 쓰고 있습니다.' : '여유가 있습니다.' }),
      trace: { values: history.cpu, top: 100 },
      rows: [['지금', cpu.usedPct === null ? '확인 못 함' : `${Math.round(cpu.usedPct)}%`], ['한 시간 평균', average === null ? '모으는 중' : `${Math.round(average)}%`], ['코어', `${cpu.cores}개`]],
    },
    {
      id: 'memory', kind: 'memory', name: '메모리', sub: memory.usedBytes === null ? total : `${memorySize(memory.usedBytes).replace(/GB$/, '')} / ${total}`,
      level: ({ normal: 'ok', warn: 'warn', critical: 'down', unknown: 'unknown' } as const)[memory.pressure],
      reading: memory.usedBytes === null ? '확인 못 함' : percent(memory.usedBytes / memory.totalBytes),
      note: { normal: '여유가 있습니다.', warn: '빠듯합니다. 느려질 수 있습니다.', critical: '모자랍니다. 프로그램이 멈출 수 있습니다.', unknown: '여유가 있는지 읽지 못했습니다.' }[memory.pressure],
      fill: memory.usedBytes === null ? 0 : memory.usedBytes / memory.totalBytes,
      rows: [
        ['쓰는 양', memory.usedBytes === null ? '확인 못 함' : `${memorySize(memory.usedBytes)} / ${memorySize(memory.totalBytes)}`],
        ['디스크로 밀려난 양', memory.swapBytes === null ? '확인 못 함' : memorySize(memory.swapBytes)],
      ],
    },
    disk
      ? {
          id: 'disk', kind: 'disk', name: '디스크', sub: `${left} 남음`, level: full >= 0.95 ? 'down' : full >= 0.85 ? 'warn' : 'ok', reading: percent(full),
          note: full >= 0.95 ? `거의 가득 찼습니다. ${left} 남았습니다.` : full >= 0.85 ? `많이 찼습니다. ${left} 남았습니다.` : `${left} 남았습니다.`,
          fill: full,
          rows: [['쓴 양', `${diskSize(disk.usedBytes)} / ${diskSize(disk.totalBytes)}`], ['남은 양', left]],
        }
      : { id: 'disk', kind: 'disk', name: '디스크', sub: '', level: 'unknown', reading: '확인 못 함', note: '용량을 읽지 못했습니다.', fill: 0, rows: [] },
    {
      id: 'network', kind: 'network', name: '네트워크', sub: '받기와 보내기', ...(network
        ? { level: 'ok', reading: speed(network.inPerSec + network.outPerSec), note: `받기 ${speed(network.inPerSec)}, 보내기 ${speed(network.outPerSec)}.` }
        : { level: 'unknown', reading: '확인 못 함', note: '오간 양을 아직 읽지 못했습니다.' }),
      trace: { values: history.netIn, below: history.netOut, top: Math.max(peak, ...history.netOut) },
      rows: network ? [['받기', speed(network.inPerSec)], ['보내기', speed(network.outPerSec)], ['한 시간 중 가장 빠른 받기', history.netIn.length > 0 ? speed(peak) : '모으는 중']] : [],
    },
  ];
}

/** Stopped on purpose: a clean end, or `docker stop` and launchd asking it to end (SIGTERM). */
const endedCleanly = (code: number | null) => code === null || code === 0 || code === 143 || code === -15;

function containerState({ state, health, exitCode }: Container): Pick<Unit, 'level' | 'reading' | 'note'> {
  if (state === 'running') {
    if (health === 'unhealthy') return { level: 'warn', reading: '이상 있음', note: '켜져 있지만 상태 검사를 통과하지 못했습니다.' };
    if (health === 'starting') return { level: 'idle', reading: '준비 중', note: '켜지는 중입니다.' };
    return { level: 'ok', reading: '실행 중', note: health === 'healthy' ? '상태 검사를 통과했습니다.' : '실행 중입니다.' };
  }
  if (state === 'restarting') return { level: 'warn', reading: '다시 켜는 중', note: '꺼졌다 켜지기를 되풀이하고 있습니다.' };
  if (state === 'dead' || !endedCleanly(exitCode)) {
    return { level: 'down', reading: '멈춤', note: exitCode === null ? '오류로 멈췄습니다.' : `오류로 멈췄습니다 (코드 ${exitCode}).` };
  }
  return { level: 'idle', reading: state === 'paused' ? '잠시 멈춤' : '꺼 둠', note: '일부러 꺼 둔 상태입니다.' };
}

function programState({ loaded, pid, lastExit, keepAlive }: Program): Pick<Unit, 'level' | 'reading' | 'note'> {
  if (!loaded) return { level: 'idle', reading: '꺼 둠', note: '등록만 되어 있고 켜져 있지 않습니다.' };
  if (pid !== null) return { level: 'ok', reading: '실행 중', note: '실행 중입니다.' };
  if (!endedCleanly(lastExit)) return { level: 'down', reading: '오류로 끝남', note: `마지막 실행이 오류로 끝났습니다 (코드 ${lastExit}).` };
  if (keepAlive) return { level: 'warn', reading: '멈춤', note: '늘 켜져 있어야 하는데 멈춰 있습니다.' };
  return { level: 'idle', reading: '쉬는 중', note: '정해진 때에만 돌고, 마지막 실행은 잘 끝났습니다.' };
}

function docker({ state, containers }: Status['docker']): Unit[] {
  const box = (level: Level, reading: string, note: string): Unit[] => [{ id: 'docker', kind: 'docker', name: 'Docker', sub: '컨테이너', level, reading, note, rows: [] }];
  if (state === 'absent') return box('idle', '없음', '이 맥에 설치되어 있지 않습니다.');
  if (state === 'stopped') return box('warn', '꺼짐', '꺼져 있어서 컨테이너가 하나도 돌지 않습니다.');
  if (state === 'unknown') return box('unknown', '확인 못 함', '컨테이너 목록을 읽지 못했습니다.');
  if (containers.length === 0) return box('idle', '비어 있음', '켜져 있고 컨테이너는 없습니다.');
  return containers.map((container) => ({
    id: `container:${container.name}`, kind: 'container', name: container.name, sub: 'Docker 컨테이너', ...containerState(container),
    rows: container.state === 'running'
      ? [['CPU', container.cpuPct === null ? '확인 못 함' : `${short(container.cpuPct)}%`], ['메모리', container.memBytes === null ? '확인 못 함' : memorySize(container.memBytes)]]
      : [],
  }));
}

function upkeep({ backup, updates }: Status, now: Date): Unit[] {
  const days = backup.lastAt ? Math.floor((now.getTime() - Date.parse(backup.lastAt)) / DAY) : 0;
  const last = backup.lastAt ? when(backup.lastAt, now) : '확인 못 함';
  const saved: Pick<Unit, 'level' | 'reading' | 'note'> =
    backup.state === 'off' ? { level: 'idle', reading: '안 씀', note: 'Time Machine을 쓰고 있지 않습니다.' }
    : backup.state === 'running' ? { level: 'ok', reading: '백업 중', note: '지금 백업하고 있습니다.' }
    : backup.state === 'unknown' ? { level: 'unknown', reading: '확인 못 함', note: '마지막 백업을 읽지 못했습니다. 전체 디스크 접근 권한이 필요합니다.' }
    : days >= 3 ? { level: 'warn', reading: `${days}일 전`, note: `${days}일 동안 백업하지 못했습니다.` }
    : { level: 'ok', reading: last, note: '제때 백업하고 있습니다.' };
  return [
    { id: 'backup', kind: 'backup', name: '백업', sub: 'Time Machine', ...saved, rows: backup.state === 'off' ? [] : [['마지막 백업', last]] },
    {
      id: 'updates', kind: 'updates', name: '업데이트', sub: 'macOS',
      ...(updates.state === 'unknown' ? { level: 'unknown', reading: '확인 못 함', note: '업데이트가 있는지 읽지 못했습니다.' }
        : updates.pending.length > 0 ? { level: 'idle', reading: `${updates.pending.length}개 대기`, note: '설치를 기다리는 업데이트가 있습니다.' }
        : { level: 'ok', reading: '최신', note: '기다리는 업데이트가 없습니다.' }),
      rows: updates.pending.map((title, index) => [`대기 ${index + 1}`, title]),
    },
  ];
}

export function toUnits(status: Status, now: Date): Unit[] {
  return [
    ...machine(status),
    ...docker(status.docker),
    ...status.programs.map((program): Unit => ({
      id: `program:${program.label}`, kind: 'program', name: programName(program.label), sub: '상시 실행', ...programState(program),
      rows: [['전체 이름', program.label]],
    })),
    ...upkeep(status, now),
  ];
}

export interface Verdict {
  level: Level;
  title: string;
  /** What to look at, the worst first. */
  problems: Unit[];
  unread: Unit[];
}

const COUNTS = ['', '한 가지', '두 가지', '세 가지', '네 가지', '다섯 가지'];

export function judge(units: Unit[]): Verdict {
  const down = units.filter(({ level }) => level === 'down');
  const problems = [...down, ...units.filter(({ level }) => level === 'warn')];
  const unread = units.filter(({ level }) => level === 'unknown');
  if (problems.length > 0) {
    return { level: down.length > 0 ? 'down' : 'warn', title: `${COUNTS[problems.length] ?? `${problems.length}가지`}를 봐 주세요`, problems, unread };
  }
  return unread.length > 0
    ? { level: 'unknown', title: '확인한 것은 모두 괜찮습니다', problems, unread }
    : { level: 'ok', title: '모두 잘 돌고 있습니다', problems, unread };
}
