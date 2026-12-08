// Builds dist/sw.js: the offline service worker with the list of built files and a build ID (Range Note's, renamed).
// Used by the Vite plugin in vite.config.ts and by the unit tests; never shipped as is.
import { createHash } from 'node:crypto';

export const CACHE_PREFIX = 'quiet-note-';

/** The cache for Bible texts kept once read. Outlives each version's cache: the texts never change, only their list. */
export const TEXTS_CACHE = `${CACHE_PREFIX}texts`;

/** The text precached so a passage opens offline from the first day: 개역한글, src/bible.ts's DEFAULT_TEXT. */
export const PRECACHED_TEXT = 'krv';

const BIBLE_DIR = 'assets/bible/';
const readOnDemand = (path: string): boolean => path.startsWith(BIBLE_DIR) && !path.startsWith(`${BIBLE_DIR}${PRECACHED_TEXT}/`);

/** Every built file but the worker itself, source maps and dot files, with forward slashes, in order. */
function builtFiles(paths: string[]): string[] {
  return paths
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => path !== 'sw.js' && !path.endsWith('.map') && !path.split('/').some((part) => part.startsWith('.')))
    .sort();
}

/** Files the worker precaches: every built file but the other texts' books. */
export function precacheFiles(paths: string[]): string[] {
  return builtFiles(paths).filter((path) => !readOnDemand(path));
}

/** The other texts' books (BSB, KJV): fetched when a passage first needs one, then kept in TEXTS_CACHE. */
export function onReadFiles(paths: string[]): string[] {
  return builtFiles(paths).filter(readOnDemand);
}

/** Short content hash of the built files, so any change to them makes a new cache and a new worker. */
export function buildId(files: { path: string; content: string | Uint8Array }[]): string {
  const hash = createHash('sha256');
  for (const file of [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))) {
    hash.update(file.path).update('\0').update(file.content).update('\0');
  }
  return hash.digest('hex').slice(0, 12);
}

/**
 * The worker: cache-first for the precached files and for navigations to the tool's page; the books in onRead are
 * fetched once and kept. A new version copies the books it already holds (hashed names, so the same name is the same
 * file) instead of downloading 개역한글 again. It never activates itself; the page posts SKIP_WAITING when the user
 * chooses to reopen. Paths are relative to the worker, so it works under any subpath.
 */
export function serviceWorkerSource({ files, onRead, buildId: id }: { files: string[]; onRead: string[]; buildId: string }): string {
  return `// Quiet Note offline worker. Generated at build time; do not edit.
const CACHE = ${JSON.stringify(CACHE_PREFIX + id)};
const TEXTS = ${JSON.stringify(TEXTS_CACHE)};
const FILES = ${JSON.stringify(files, null, 2)};
const ON_READ = ${JSON.stringify(onRead, null, 2)};
const href = (file) => new URL(file, self.location.href).href;
const PRECACHED = new Set(FILES.map(href));
const KEPT = new Set(ON_READ.map(href));
const INDEX = href('index.html');

async function fill(cache, file) {
  const url = href(file);
  if (file.startsWith(${JSON.stringify(BIBLE_DIR)})) {
    const held = await caches.match(url);
    if (held) return cache.put(url, held);
  }
  const response = await fetch(new Request(url, { cache: 'reload' }));
  if (!response.ok) throw new Error(url + ' answered ' + response.status);
  return cache.put(url, response);
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(FILES.map((file) => fill(cache, file)))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith(${JSON.stringify(CACHE_PREFIX)}) && key !== CACHE && key !== TEXTS).map((key) => caches.delete(key)),
      ))
      .then(() => caches.open(TEXTS))
      .then((texts) => texts.keys().then((requests) => Promise.all(
        requests.filter((request) => !KEPT.has(request.url)).map((request) => texts.delete(request)),
      ))),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function kept(request, path) {
  const texts = await caches.open(TEXTS);
  const hit = await texts.match(path);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await texts.put(path, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const path = url.origin + url.pathname;
  if (KEPT.has(path)) {
    event.respondWith(kept(request, path));
    return;
  }
  let key;
  if (request.mode === 'navigate') {
    if (path !== self.registration.scope && path !== INDEX) return;
    key = INDEX;
  } else if (PRECACHED.has(path)) {
    key = path;
  } else {
    return;
  }
  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(key)).then((hit) => hit || fetch(request)),
  );
});
`;
}
