import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { buildId, precacheFiles, serviceWorkerSource } from './scripts/service-worker.ts';
import { SHAPES, type ShapeName } from './src/icon-set.ts';

// After the build (public files included), writes dist/sw.js with every built file and a content hash.
function offlineServiceWorker(): Plugin {
  let outDir = '';
  return {
    name: 'fairway-note-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const paths = (readdirSync(outDir, { recursive: true }) as string[]).filter((path) => statSync(join(outDir, path)).isFile());
      const files = precacheFiles(paths);
      const id = buildId(files.map((path) => ({ path, content: readFileSync(join(outDir, path)) })));
      writeFileSync(join(outDir, 'sw.js'), serviceWorkerSource({ files, buildId: id }));
    },
  };
}

// The bundled font's licence text beside the built font files: the SIL OFL asks that every copy carry it (v24).
function fontLicence(): Plugin {
  let root = '';
  return {
    name: 'fairway-note-font-licence',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'assets/Pretendard-LICENSE.txt', source: readFileSync(join(root, 'src/fonts/LICENSE.txt')) });
    },
  };
}

// The UI icons in index.html from the app's own golf set (v54, src/icon-set.ts): each `<svg data-icon="name"
// data-size="role">` gets that drawing, so no script draws them. Its size and line come from the stylesheet's icon tokens
// by its role, so a placeholder without one, or naming no drawing of the set, is refused.
function iconSet(): Plugin {
  let root = '';
  return {
    name: 'fairway-note-icons',
    configResolved(config) {
      root = config.root;
    },
    transformIndexHtml(html) {
      return html.replace(/<svg\b([^>]*)><\/svg>/g, (whole, attrs: string) => {
        const name = /\bdata-icon="([\w-]+)"/.exec(attrs)?.[1];
        if (!name) return whole;
        if (!/\bdata-size="[a-z]+"/.test(attrs)) throw new Error(`index.html: the icon "${name}" names no size role (data-size)`);
        if (!Object.hasOwn(SHAPES, name)) throw new Error(`index.html: no icon "${name}" in src/icon-set.ts`);
        return `<svg${attrs} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SHAPES[name as ShapeName]}</svg>`;
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'assets/Tabler-LICENSE.txt', source: readFileSync(join(root, 'vendor/tabler/LICENSE')) });
    },
  };
}

// `vite dev` only: it injects the CSS as inline <style> tags and reloads over a websocket, which the page's CSP
// (style-src 'self', connect-src 'none') blocks, so the dev page showed unstyled. The built page keeps the CSP as written.
export function devCsp(html: string): string {
  return html.replace(/(<meta http-equiv="Content-Security-Policy" content=")([^"]*)/, (_whole, head: string, policy: string) =>
    head + policy.replace("style-src 'self'", "style-src 'self' 'unsafe-inline'").replace("connect-src 'none'", "connect-src 'self' ws: wss:"),
  );
}

function devServerCsp(): Plugin {
  return { name: 'fairway-note-dev-csp', apply: 'serve', transformIndexHtml: devCsp };
}

export default defineConfig({
  base: './',
  build: { target: 'es2022' },
  plugins: [iconSet(), fontLicence(), offlineServiceWorker(), devServerCsp()],
});
