import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { buildId, onReadFiles, precacheFiles, serviceWorkerSource } from './scripts/service-worker.ts';
import { SHAPES, SIZES } from './src/icon-set.ts';

// After the build (public files included), writes dist/sw.js with the built files, the books kept once read and a
// content hash (Range Note's).
function offlineServiceWorker(): Plugin {
  let outDir = '';
  return {
    name: 'quiet-note-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const paths = (readdirSync(outDir, { recursive: true }) as string[]).filter((path) => statSync(join(outDir, path)).isFile());
      const files = precacheFiles(paths);
      const onRead = onReadFiles(paths);
      const id = buildId([...files, ...onRead].map((path) => ({ path, content: readFileSync(join(outDir, path)) })));
      writeFileSync(join(outDir, 'sw.js'), serviceWorkerSource({ files, onRead, buildId: id }));
    },
  };
}

/** The bundled fonts' licence files, beside the built font files: the SIL OFL asks that every copy carry its licence. */
export const FONT_LICENCES = ['Pretendard-LICENSE.txt', 'NotoSerifKR-LICENSE.txt'] as const;

function fontLicences(): Plugin {
  let root = '';
  return {
    name: 'quiet-note-font-licences',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    generateBundle() {
      for (const name of FONT_LICENCES) this.emitFile({ type: 'asset', fileName: `assets/${name}`, source: readFileSync(join(root, 'src/fonts', name)) });
    },
  };
}

/** Fills index.html's `<svg data-icon="name" data-size="role"></svg>` placeholders with the set's drawing. */
export function fillIcons(html: string): string {
  return html.replace(/<svg\b([^>]*)><\/svg>/g, (whole, attrs: string) => {
    const name = /\bdata-icon="([\w-]+)"/.exec(attrs)?.[1];
    if (!name) return whole;
    const size = /\bdata-size="([a-z]+)"/.exec(attrs)?.[1];
    if (!size || !(SIZES as readonly string[]).includes(size)) throw new Error(`index.html: the icon "${name}" names no size role (data-size)`);
    if (!Object.hasOwn(SHAPES, name)) throw new Error(`index.html: no icon "${name}" in src/icon-set.ts`);
    return `<svg${attrs} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SHAPES[name as keyof typeof SHAPES]}</svg>`;
  });
}

function iconSet(): Plugin {
  return { name: 'quiet-note-icons', transformIndexHtml: fillIcons };
}

// `vite dev` only: it injects the CSS as inline <style> tags and reloads over a websocket, which the page's CSP
// (style-src 'self', connect-src 'none') blocks. The built page keeps the CSP as written.
export function devCsp(html: string): string {
  return html.replace(/(<meta http-equiv="Content-Security-Policy" content=")([^"]*)/, (_whole, head: string, policy: string) =>
    head + policy.replace("style-src 'self'", "style-src 'self' 'unsafe-inline'").replace("connect-src 'none'", "connect-src 'self' ws: wss:"),
  );
}

function devServerCsp(): Plugin {
  return { name: 'quiet-note-dev-csp', apply: 'serve', transformIndexHtml: devCsp };
}

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    // assetsInlineLimit 0: the 2 KB digits font would otherwise become a data: URL, which the CSP's default-src 'self' blocks.
    assetsInlineLimit: 0,
    // Each Bible book a module of its own under assets/bible/<text>/, so the worker can tell 개역한글 (precached) from the
    // English texts (kept once read). A module, not a fetched file: the CSP's connect-src 'none' stays.
    rolldownOptions: {
      output: {
        chunkFileNames: (chunk) => {
          const text = /\/src\/bible\/(\w+)\/[\w-]+\.json$/.exec(chunk.facadeModuleId ?? '')?.[1];
          return text ? `assets/bible/${text}/[name]-[hash].js` : 'assets/[name]-[hash].js';
        },
      },
    },
  },
  plugins: [iconSet(), fontLicences(), offlineServiceWorker(), devServerCsp()],
});
