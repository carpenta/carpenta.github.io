import { describe, expect, it } from 'vitest';
import { demoStatus } from '../src/demo.ts';
import { diskSize, duration, judge, memorySize, programName, speed, toUnits, when, type Unit } from '../src/health.ts';
import { HISTORY_STEP_SEC, type Container, type Program, type Status } from '../src/status.ts';

const NOW = new Date(2026, 11, 27, 12, 0);
const status = (change: (status: Status) => void = () => {}): Status => {
  const made = structuredClone(demoStatus(NOW));
  change(made);
  return made;
};
const unit = (id: string, change?: (status: Status) => void): Unit => {
  const found = toUnits(status(change), NOW).find((item) => item.id === id);
  if (!found) throw new Error(`no unit ${id}`);
  return found;
};

describe('the demo', () => {
  it('starts with everything fine', () => {
    expect(judge(toUnits(demoStatus(NOW), NOW))).toMatchObject({ level: 'ok', title: '모두 잘 돌고 있습니다', problems: [] });
  });

  it('gives the same rack for the same moment', () => {
    expect(demoStatus(NOW)).toEqual(demoStatus(NOW));
  });

  it('keeps every made-up number in range, at any time of day', () => {
    for (let hour = 0; hour < 24 * 14; hour += 1) {
      const made = demoStatus(new Date(NOW.getTime() + hour * 3_600_000));
      for (const value of [made.cpu.usedPct ?? -1, ...made.history.cpu]) expect(value >= 0 && value <= 60).toBe(true);
      expect(judge(toUnits(made, new Date(made.takenAt))).level).toBe('ok');
    }
  });

  it('shows each fault a visitor sets off, the worst first', () => {
    const units = toUnits(demoStatus(NOW, new Set(['container', 'program', 'disk'])), NOW);
    const verdict = judge(units);
    expect(verdict.title).toBe('세 가지를 봐 주세요');
    expect(verdict.problems.map(({ id }) => id).sort()).toEqual(['container:web', 'disk', 'program:com.example.photo-sorter']);
  });
});

describe('the machine', () => {
  it.each([[0.5, 'ok'], [0.85, 'warn'], [0.95, 'down']] as const)('calls a disk %f full %s', (share, level) => {
    expect(unit('disk', (made) => { made.disk = { usedBytes: share * 1e12, totalBytes: 1e12 }; }).level).toBe(level);
  });

  it('goes by memory pressure, not by how much is in use', () => {
    const nearlyAll = (pressure: Status['memory']['pressure']) => unit('memory', (made) => {
      made.memory = { ...made.memory, usedBytes: made.memory.totalBytes * 0.97, pressure };
    }).level;
    expect([nearlyAll('normal'), nearlyAll('warn'), nearlyAll('critical'), nearlyAll('unknown')]).toEqual(['ok', 'warn', 'down', 'unknown']);
  });

  it('warns about the processor only after five busy minutes', () => {
    const after = (cpu: number[]) => unit('cpu', (made) => { made.history.cpu = cpu; made.cpu.usedPct = 99; }).level;
    const busyFor = (seconds: number) => after([10, ...Array<number>(seconds / HISTORY_STEP_SEC).fill(95)]);
    expect(busyFor(300 - HISTORY_STEP_SEC)).toBe('ok');
    expect(busyFor(300)).toBe('warn');
  });
});

describe('containers', () => {
  const judged = (change: Partial<Container>) => unit('container:web', (made) => {
    made.docker.containers = [{ name: 'web', state: 'running', health: 'none', exitCode: null, cpuPct: 1, memBytes: 1, ...change }];
  });
  it.each([
    [{}, 'ok', '실행 중'],
    [{ health: 'unhealthy' }, 'warn', '이상 있음'],
    [{ health: 'starting' }, 'idle', '준비 중'],
    [{ state: 'restarting' }, 'warn', '다시 켜는 중'],
    [{ state: 'exited', exitCode: 0 }, 'idle', '꺼 둠'],
    [{ state: 'exited', exitCode: 143 }, 'idle', '꺼 둠'],
    [{ state: 'exited', exitCode: 137 }, 'down', '멈춤'],
    [{ state: 'dead' }, 'down', '멈춤'],
  ] as [Partial<Container>, string, string][])('%o is %s', (change, level, reading) => {
    expect(judged(change)).toMatchObject({ level, reading });
  });

  it('warns when Docker itself is off, and does not when it was never installed', () => {
    expect(unit('docker', (made) => { made.docker = { state: 'stopped', containers: [] }; }).level).toBe('warn');
    expect(unit('docker', (made) => { made.docker = { state: 'absent', containers: [] }; }).level).toBe('idle');
  });
});

describe('programs', () => {
  const judged = (change: Partial<Program>) => unit('program:com.example.job', (made) => {
    made.programs = [{ label: 'com.example.job', loaded: true, pid: null, lastExit: 0, keepAlive: false, ...change }];
  });
  it.each([
    [{ pid: 12 }, 'ok', '실행 중'],
    [{ pid: 12, lastExit: 1 }, 'ok', '실행 중'],
    [{}, 'idle', '쉬는 중'],
    [{ lastExit: -15 }, 'idle', '쉬는 중'],
    [{ keepAlive: true }, 'warn', '멈춤'],
    [{ lastExit: 78 }, 'down', '오류로 끝남'],
    [{ loaded: false, lastExit: null }, 'idle', '꺼 둠'],
  ] as [Partial<Program>, string, string][])('%o is %s', (change, level, reading) => {
    expect(judged(change)).toMatchObject({ level, reading });
  });
});

describe('backups and updates', () => {
  it('warns after three days without a backup', () => {
    const after = (days: number) => unit('backup', (made) => { made.backup.lastAt = new Date(NOW.getTime() - days * 86_400_000).toISOString(); }).level;
    expect([after(1), after(2.9), after(3)]).toEqual(['ok', 'ok', 'warn']);
  });

  it('does not pass off an unread backup as a good one', () => {
    const units = toUnits(status((made) => { made.backup = { state: 'unknown', lastAt: null }; }), NOW);
    expect(judge(units)).toMatchObject({ level: 'unknown', title: '확인한 것은 모두 괜찮습니다' });
    expect(judge(units).unread.map(({ id }) => id)).toEqual(['backup']);
  });

  it('mentions a waiting update without raising an alarm', () => {
    expect(unit('updates', (made) => { made.updates.pending = ['macOS 27.3']; })).toMatchObject({ level: 'idle', reading: '1개 대기' });
  });
});

describe('words', () => {
  it('writes sizes, speeds and times the way macOS does', () => {
    expect([memorySize(16 * 2 ** 30), memorySize(410 * 2 ** 20), diskSize(494e9), diskSize(2e12)]).toEqual(['16GB', '410MB', '494GB', '2TB']);
    expect([speed(3_140_000), speed(420_000)]).toEqual(['3.1MB/s', '420KB/s']);
    expect([duration(90), duration(5 * 3600), duration(41.6 * 86_400)]).toEqual(['1분', '5시간', '41일']);
    expect(when(new Date(2026, 11, 27, 3, 12).toISOString(), NOW)).toBe('오늘 03:12');
    expect(when(new Date(2026, 11, 26, 23, 5).toISOString(), NOW)).toBe('어제 23:05');
    expect(when(new Date(2026, 11, 20, 9, 0).toISOString(), NOW)).toBe('12월 20일 09:00');
  });

  it('drops the reversed domain from a launchd label', () => {
    expect(['homebrew.mxcl.redis', 'com.example.notes-sync', 'org.example.mail.fetch', 'plain'].map(programName)).toEqual(['redis', 'notes-sync', 'mail.fetch', 'plain']);
  });
});
