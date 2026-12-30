import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildId, CACHE_PREFIX, precacheFiles, serviceWorkerSource } from '../scripts/service-worker';
import { phoneOf } from '../src/install';
import { NAME } from '../src/name';
import { devCsp } from '../vite.config';

const file = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const page = file('index.html');

describe('the offline worker', () => {
  it('precaches every built file but itself, source maps and dot files, in order', () => {
    expect(precacheFiles(['sw.js', 'index.html', 'assets\\a.js', 'assets/a.js.map', '.DS_Store', 'icon-192.png'])).toEqual(['assets/a.js', 'icon-192.png', 'index.html']);
  });
  it('gets a new id when any file changes, whatever the order', () => {
    const a = [{ path: 'a', content: '1' }, { path: 'b', content: '2' }];
    expect(buildId(a)).toBe(buildId([...a].reverse()));
    expect(buildId(a)).not.toBe(buildId([{ path: 'a', content: '1' }, { path: 'b', content: '3' }]));
  });
  it('waits for the page to say when to take over, and clears only its own old caches', () => {
    const source = serviceWorkerSource({ files: ['index.html'], buildId: 'abc' });
    expect(source).toContain(`const CACHE = "${CACHE_PREFIX}abc";`);
    expect(source).toContain(`key.startsWith("${CACHE_PREFIX}") && key !== CACHE`);
    expect(source.split("self.addEventListener('activate'")[0]).not.toContain('skipWaiting');
  });
});

describe('the page', () => {
  it('carries one name everywhere', () => {
    const manifest = JSON.parse(file('public/manifest.webmanifest')) as { name: string; short_name: string };
    expect([manifest.name, manifest.short_name]).toEqual([NAME, NAME]);
    expect(page).toContain(`<title>${NAME}</title>`);
    expect(page).toContain(`apple-mobile-web-app-title" content="${NAME}"`);
  });
  it('may load only its own files, and ask no one but the weather service', () => {
    expect(page).toContain("default-src 'self'; script-src 'self'; connect-src https://api.open-meteo.com; img-src 'self' data:");
    expect(devCsp(page)).toContain("connect-src 'self' ws: wss: https://api.open-meteo.com;");
  });
  it('tells an iPad from a Mac by its touch screen', () => {
    const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
    expect([phoneOf(mac, 5), phoneOf(mac), phoneOf('… iPhone; …'), phoneOf('… Android 15; …')]).toEqual(['ios', 'other', 'ios', 'android']);
  });
});
