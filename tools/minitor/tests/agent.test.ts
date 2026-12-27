import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createCollector, type Ran, type Source } from '../agent/collect.ts';
import { DEFAULTS, loadConfig, readConfig } from '../agent/config.ts';
import {
  parseBackupSettings, parseContainers, parseContainerUse, parseLatestBackup, parseLaunchctl, parseNetworkBytes, parsePressure,
  parseSwap, parseUpdates, parseUsedMemory,
} from '../agent/parse.ts';
import { launchAgent } from '../agent/plist.ts';
import { createAgentServer, listen, loadPage } from '../agent/server.ts';
import { demoStatus } from '../src/demo.ts';
import { HISTORY_LENGTH, HISTORY_STEP_SEC } from '../src/status.ts';

// The commands' own output, with made-up names and numbers.
const VM_STAT = `Mach Virtual Memory Statistics: (page size of 16384 bytes)
Pages free:                                    12608.
Pages wired down:                             100000.
Pages purgeable:                               10000.
Anonymous pages:                              400000.
Pages stored in compressor:                   338024.
Pages occupied by compressor:                 110000.
`;
const NETSTAT = `Name       Mtu   Network       Address            Ipkts Ierrs     Ibytes    Opkts Oerrs     Obytes  Coll
lo0        16384 <Link#1>                          900     0     999999      900     0     999999     0
en0        1500  <Link#14>   02:00:00:00:00:01      10     0       5000       10     0       2000     0
en0        1500  192.0.2     192.0.2.7              10     -       5000       10     -       2000     -
en1*       1500  <Link#15>                           1     0        500        1     0        100     0
`;
const PS = [
  { Names: 'web', State: 'running', Status: 'Up 3 days (healthy)', Labels: 'secret=1', Command: '"serve --token abc"' },
  { Names: 'queue', State: 'exited', Status: 'Exited (137) 2 hours ago' },
  { Names: 'cache', State: 'running', Status: 'Up 4 seconds (health: starting)' },
].map((row) => JSON.stringify(row)).join('\n');
const STATS = '{"Name":"web","CPUPerc":"1.25%","MemUsage":"410MiB / 7.6GiB"}\n{"Name":"cache","CPUPerc":"--","MemUsage":"-- / --"}';
const LAUNCHCTL = 'PID\tStatus\tLabel\n812\t0\tcom.example.sync\n-\t78\tcom.example.sorter\n-\t-15\tcom.example.stopped\n';
const UPDATES = `Software Update Tool

Software Update found the following new or updated software:
* Label: Command Line Tools for Xcode 27.3-27.3
\tTitle: Command Line Tools for Xcode 27.3, Version: 27.3, Size: 525423KiB, Recommended: YES,
* Label: Safari
\tTitle: Safari, Version: 27.1, Size: 1KiB, Recommended: YES, Action: restart,
`;

describe('reading the commands', () => {
  it('counts used memory as Activity Monitor does', () => {
    expect(parseUsedMemory(VM_STAT)).toBe(600_000 * 16_384);
    expect(parseUsedMemory('something else')).toBeNull();
  });

  it('reads pressure and swap', () => {
    expect(['1\n', '2', '4', '9', ''].map(parsePressure)).toEqual(['normal', 'warn', 'critical', 'unknown', 'unknown']);
    expect(parseSwap('total = 5120.00M  used = 3520.50M  free = 1599.50M  (encrypted)')).toBe(3520.5 * 2 ** 20);
    expect(parseSwap('')).toBeNull();
  });

  it('adds up the physical interfaces once each, with or without an address', () => {
    expect(parseNetworkBytes(NETSTAT)).toEqual({ in: 5500, out: 2100 });
    expect(parseNetworkBytes('')).toBeNull();
  });

  it('takes a container’s name and state, and nothing that could hold a secret', () => {
    const containers = parseContainers(PS);
    expect(containers.map(({ name, state, health, exitCode }) => [name, state, health, exitCode])).toEqual([
      ['web', 'running', 'healthy', null], ['queue', 'exited', 'none', 137], ['cache', 'running', 'starting', null],
    ]);
    expect(JSON.stringify(containers)).not.toMatch(/secret|token/);
  });

  it('reads container use, leaving out what Docker does not know yet', () => {
    expect(Object.fromEntries(parseContainerUse(STATS))).toEqual({ web: { cpuPct: 1.25, memBytes: 410 * 2 ** 20 }, cache: { cpuPct: null, memBytes: null } });
  });

  it('reads launchd’s list', () => {
    expect(Object.fromEntries(parseLaunchctl(LAUNCHCTL))).toEqual({
      'com.example.sync': { pid: 812, lastExit: 0 }, 'com.example.sorter': { pid: null, lastExit: 78 }, 'com.example.stopped': { pid: null, lastExit: -15 },
    });
  });

  it('tells no updates from an answer it cannot read', () => {
    expect(parseUpdates(UPDATES)).toEqual(['Command Line Tools for Xcode 27.3', 'Safari 27.1']);
    expect(parseUpdates('Software Update Tool\n\nNo new software available.\n')).toEqual([]);
    expect(parseUpdates('Scan finished with error')).toBeNull();
  });

  it('reads the last backup both ways', () => {
    const list = (...dates: string[]) => `<key>SnapshotDates</key>\n<array>${dates.map((date) => `<date>${date}</date>`).join('')}</array>`;
    expect(parseBackupSettings(list('2026-12-25T18:00:00Z', '2026-12-26T18:12:00Z') + list('2026-12-01T00:00:00Z'))).toBe('2026-12-26T18:12:00.000Z');
    expect(parseBackupSettings('<dict/>')).toBeNull();
    expect(parseLatestBackup('/Volumes/Backup/2026-12-27-031200.backup')).toBe(new Date(2026, 11, 27, 3, 12).toISOString());
    expect(parseLatestBackup('tmutil: latestbackup requires Full Disk Access privileges.')).toBeNull();
  });
});

describe('settings', () => {
  it('are all optional', () => {
    expect(loadConfig('/nowhere/config.json')).toEqual(DEFAULTS);
    expect(readConfig('{"port": 5000}')).toEqual({ ...DEFAULTS, port: 5000 });
  });

  it.each(['{"prot": 5000}', '{"port": 80}', '{"port": "4190"}', '{"allowedHosts": ["https://mini.example"]}', '{"ignoreContainers": "web"}', '[]'])('refuse %s', (text) => {
    expect(() => readConfig(text)).toThrow();
  });
});

describe('collecting', () => {
  const folder = mkdtempSync(join(tmpdir(), 'minitor-'));
  afterAll(() => rmSync(folder, { recursive: true, force: true }));
  for (const name of ['sync', 'sorter']) writeFileSync(join(folder, `com.example.${name}.plist`), '');

  const failed: Ran = { ok: false, missing: false, out: '' };
  const said = (out: string): Ran => ({ ok: true, missing: false, out });
  function mac(answers: Record<string, Ran> = {}) {
    let [now, busy, bytes] = [Date.UTC(2026, 11, 27, 3, 0, 0), 0, 0];
    const asked: string[] = [];
    const source: Source = {
      now: () => now,
      cpuTimes: () => ({ busy, total: (now / 1000) * 100 }),
      disk: async () => ({ usedBytes: 1, totalBytes: 2 }),
      launchAgents: folder,
      run: async (command, args) => {
        const line = [command, ...args].join(' ');
        asked.push(line);
        const answer = Object.entries(answers).find(([start]) => line.startsWith(start));
        if (answer) return answer[1];
        if (command === 'vm_stat') return said(VM_STAT);
        if (command === 'netstat') return said(`en0 1500 <Link#1> 1 0 ${bytes} 1 0 ${bytes / 2} 0`);
        if (command === 'docker') return said(args[0] === 'ps' ? PS : STATS);
        if (command === 'launchctl') return said(LAUNCHCTL);
        if (command === 'plutil' && args[1] === 'Label') return said(`${/com\.example\.\w+/.exec(args.at(-1) ?? '')?.[0]}\n`);
        if (command === 'plutil' && args[1] === 'KeepAlive') return args.at(-1)?.includes('sync') ? said('true\n') : failed;
        return failed;
      },
    };
    return { source, asked, pass: (seconds: number, cpuPct: number, received: number) => { now += seconds * 1000; busy += seconds * cpuPct; bytes += received; } };
  }

  it('turns counters into a share and a speed', async () => {
    const { source, pass } = mac();
    const collector = createCollector(DEFAULTS, source);
    await collector.machine();
    expect(collector.status()).toMatchObject({ cpu: { usedPct: null }, network: null });
    pass(5, 40, 10_000);
    await collector.machine();
    expect(collector.status()).toMatchObject({ cpu: { usedPct: 40 }, network: { inPerSec: 2000, outPerSec: 1000 }, memory: { pressure: 'unknown' } });
  });

  it('does not call a counter that started over a speed', async () => {
    const { source, pass } = mac();
    const collector = createCollector(DEFAULTS, source);
    pass(5, 0, 10_000);
    await collector.machine();
    pass(5, 0, -9_000);
    await collector.machine();
    expect(collector.status().network).toBeNull();
  });

  it('keeps an hour of averages, one for every 20 seconds', async () => {
    const { source, pass } = mac();
    const collector = createCollector(DEFAULTS, source);
    for (let step = 0; step < HISTORY_LENGTH + 10; step += 1) {
      pass(HISTORY_STEP_SEC / 2, 20, 0);
      await collector.machine();
      pass(HISTORY_STEP_SEC / 2, 40, 0);
      await collector.machine();
    }
    expect(HISTORY_LENGTH * HISTORY_STEP_SEC).toBe(3600);
    expect(collector.status().history.cpu).toEqual(Array(HISTORY_LENGTH).fill(30));
  });

  it('puts containers and programs together, without the ones to ignore', async () => {
    const collector = createCollector({ ...DEFAULTS, ignoreContainers: ['queue'] }, mac().source);
    await collector.services();
    expect(collector.status().docker).toMatchObject({ state: 'ok', containers: [{ name: 'cache', memBytes: null }, { name: 'web', memBytes: 410 * 2 ** 20 }] });
    expect(collector.status().programs).toEqual([
      { label: 'com.example.sorter', loaded: true, pid: null, lastExit: 78, keepAlive: false },
      { label: 'com.example.sync', loaded: true, pid: 812, lastExit: 0, keepAlive: true },
    ]);
  });

  it('tells Docker being off from Docker not being there', async () => {
    const state = async (answer: Ran) => {
      const collector = createCollector(DEFAULTS, mac({ docker: answer }).source);
      await collector.services();
      return collector.status().docker.state;
    };
    expect(await state({ ok: false, missing: true, out: '' })).toBe('absent');
    expect(await state({ ok: false, missing: false, out: 'failed to connect to the docker API at unix:///x.sock' })).toBe('stopped');
    expect(await state({ ok: false, missing: false, out: 'something else' })).toBe('unknown');
  });

  it('says a backup is unread instead of guessing', async () => {
    const backup = async (answers: Record<string, Ran>) => {
      const collector = createCollector(DEFAULTS, mac(answers).source);
      await collector.upkeep();
      return collector.status().backup;
    };
    expect(await backup({ 'tmutil destinationinfo': { ok: false, missing: false, out: 'tmutil: No destinations configured.' } })).toEqual({ state: 'off', lastAt: null });
    expect(await backup({ 'tmutil destinationinfo': said('Name : Disk') })).toEqual({ state: 'unknown', lastAt: null });
    expect(await backup({ 'tmutil destinationinfo': said('Name : Disk'), 'tmutil latestbackup': said('/Volumes/B/2026-12-27-031200.backup') })).toMatchObject({ state: 'ok' });
  });

  it('only ever runs commands that read', async () => {
    const { source, asked } = mac({ 'tmutil destinationinfo': said('Name : Disk') });
    const collector = createCollector(DEFAULTS, source);
    await Promise.all([collector.machine(), collector.services(), collector.upkeep()]);
    const reads = /^(vm_stat|sysctl -n \S+|netstat -ibn|docker (ps|stats) .*|plutil -(extract|convert) .* -o - .*|launchctl list|tmutil (destinationinfo|status|latestbackup)|softwareupdate -l --no-scan|sw_vers -productVersion)$/;
    expect(asked.filter((line) => !reads.test(line))).toEqual([]);
  });
});

describe('the server', () => {
  const dist = mkdtempSync(join(tmpdir(), 'minitor-dist-'));
  mkdirSync(join(dist, 'assets'));
  writeFileSync(join(dist, 'index.html'), '<html data-source="demo"></html>');
  writeFileSync(join(dist, 'assets/page.js'), 'page');
  writeFileSync(join(dist, 'assets/face.woff2'), 'face');
  writeFileSync(join(dist, 'notes.txt'), 'not a page file');
  const server = createAgentServer({ files: loadPage(dist), status: () => demoStatus(new Date(0)), allowedHosts: ['mini.example.ts.net'] });
  let port = 0;
  beforeAll(async () => { port = await listen(server, 0); });
  afterAll(() => {
    server.close();
    rmSync(dist, { recursive: true, force: true });
  });

  // node:http, because fetch does not let a caller choose the Host header.
  const ask = (path: string, { method = 'GET', host = 'localhost' } = {}) =>
    new Promise<{ code: number; body: string; headers: Record<string, unknown> }>((done, fail) => {
      request({ port, host: '127.0.0.1', path, method, headers: { Host: host } }, (response) => {
        let body = '';
        response.on('data', (chunk) => { body += chunk; }).on('end', () => done({ code: response.statusCode ?? 0, body, headers: response.headers }));
      }).on('error', fail).end();
    });

  it('listens on this Mac alone', () => {
    expect(server.address()).toMatchObject({ address: '127.0.0.1' });
  });

  it('serves the page in live mode, its files and the status', async () => {
    expect((await ask('/')).body).toBe('<html data-source="live"></html>');
    expect((await ask('/assets/page.js?v=1')).body).toBe('page');
    // Names under assets/ carry a hash, so a phone need not fetch the fonts every time.
    expect((await ask('/assets/face.woff2')).headers).toMatchObject({ 'content-type': 'font/woff2', 'cache-control': 'private, max-age=31536000, immutable' });
    expect((await ask('/')).headers).toMatchObject({ 'cache-control': 'no-store' });
    const status = await ask('/api/status');
    expect(JSON.parse(status.body)).toMatchObject({ version: 1, host: { name: '맥 미니' } });
    expect(status.headers).toMatchObject({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
    expect(status.headers).not.toHaveProperty('access-control-allow-origin');
  });

  it('answers to its own names and no others', async () => {
    expect((await ask('/api/status', { host: `127.0.0.1:${port}` })).code).toBe(200);
    expect((await ask('/api/status', { host: 'mini.example.ts.net' })).code).toBe(200);
    expect((await ask('/api/status', { host: 'attacker.example' })).code).toBe(403);
    expect((await ask('/', { host: 'mini.example.ts.net.attacker.example' })).code).toBe(403);
  });

  it('only reads, and only what it listed', async () => {
    for (const method of ['POST', 'PUT', 'DELETE']) expect((await ask('/api/status', { method })).code).toBe(405);
    for (const path of ['/notes.txt', '/../package.json', '/%2e%2e/package.json', '/assets', '/api/other']) expect((await ask(path)).code, path).toBe(404);
  });

  it('asks for a build when there is no page', () => {
    expect(() => loadPage(join(dist, 'missing'))).toThrow(/bun run build/);
  });
});

it('writes a launchd file that survives odd characters in a path', () => {
  const file = launchAgent({ node: '/opt/node', script: '/Users/me/A & B/main.ts', log: '/tmp/log' });
  expect(file).toContain('<string>/Users/me/A &amp; B/main.ts</string>');
  expect(file).toContain('<key>KeepAlive</key><true/>');
});
