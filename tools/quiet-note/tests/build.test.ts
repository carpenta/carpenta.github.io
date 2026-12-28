import { describe, expect, it } from 'vitest';
import { buildId, CACHE_PREFIX, onReadFiles, PRECACHED_TEXT, precacheFiles, serviceWorkerSource, TEXTS_CACHE } from '../scripts/service-worker';
import { DEFAULT_TEXT } from '../src/bible';
import { devCsp, fillIcons, FONT_LICENCES } from '../vite.config';

describe('the offline worker', () => {
  it('precaches every built file but itself, source maps and dot files, in order', () => {
    expect(precacheFiles(['sw.js', 'index.html', 'assets\\a.js', 'assets/a.js.map', '.DS_Store', 'assets/.hidden/x', 'icon-192.png'])).toEqual(['assets/a.js', 'icon-192.png', 'index.html']);
  });

  it('precaches 개역한글 and keeps the other texts\' books only once read', () => {
    const paths = ['index.html', 'assets/bible/krv/gen-a.js', 'assets/bible/bsb/gen-b.js', 'assets/bible/kjv/gen-c.js', 'assets/index-d.js'];
    expect(PRECACHED_TEXT).toBe(DEFAULT_TEXT);
    expect(precacheFiles(paths)).toEqual(['assets/bible/krv/gen-a.js', 'assets/index-d.js', 'index.html']);
    expect(onReadFiles(paths)).toEqual(['assets/bible/bsb/gen-b.js', 'assets/bible/kjv/gen-c.js']);
  });

  it('keeps the read books across versions, and drops the ones a version no longer lists', () => {
    const source = serviceWorkerSource({ files: ['index.html'], onRead: ['assets/bible/bsb/gen-b.js'], buildId: 'abc' });
    expect(TEXTS_CACHE).toBe('quiet-note-texts');
    expect(source).toContain('const TEXTS = "quiet-note-texts";');
    expect(source).toContain('key !== CACHE && key !== TEXTS');
    expect(source).toContain('!KEPT.has(request.url)');
    expect(source).toContain('"assets/bible/bsb/gen-b.js"');
  });

  it('gets a new id when any file changes, whatever the order', () => {
    const a = [{ path: 'a', content: '1' }, { path: 'b', content: '2' }];
    expect(buildId(a)).toBe(buildId([...a].reverse()));
    expect(buildId(a)).not.toBe(buildId([{ path: 'a', content: '1' }, { path: 'b', content: '3' }]));
  });

  it('names its cache after the app and waits for the page to say when to take over', () => {
    const source = serviceWorkerSource({ files: ['index.html'], onRead: [], buildId: 'abc' });
    expect(CACHE_PREFIX).toBe('quiet-note-');
    expect(source).toContain('const CACHE = "quiet-note-abc";');
    expect(source).toContain("event.data.type === 'SKIP_WAITING'");
    expect(source.split("self.addEventListener('activate'")[0]).not.toContain('skipWaiting');
  });
});

describe('the page build', () => {
  const page = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; style-src 'self'; object-src 'none'" />`;

  it('relaxes the CSP for vite dev only where vite needs it', () => {
    expect(devCsp(page)).toContain("style-src 'self' 'unsafe-inline'");
    expect(devCsp(page)).toContain("connect-src 'self' ws: wss:");
    expect(devCsp(page)).toContain("object-src 'none'");
  });

  it('draws each icon placeholder, and refuses an unknown icon or one without a size', () => {
    expect(fillIcons('<svg data-icon="today" data-size="nav"></svg>')).toMatch(/^<svg data-icon="today" data-size="nav" viewBox="0 0 24 24" fill="none" stroke="currentColor"[^>]*><path /);
    expect(fillIcons('<svg class="x"></svg>')).toBe('<svg class="x"></svg>');
    expect(() => fillIcons('<svg data-icon="nope" data-size="nav"></svg>')).toThrow('no icon "nope"');
    expect(() => fillIcons('<svg data-icon="today"></svg>')).toThrow('names no size role');
  });

  it('carries both fonts\' licences into the build', () => {
    expect(FONT_LICENCES).toEqual(['Pretendard-LICENSE.txt', 'NotoSerifKR-LICENSE.txt']);
  });
});
