import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { buildId, precacheFiles, serviceWorkerSource } from './scripts/service-worker.ts';

// After the build (public files included), writes dist/sw.js with the built files and a content hash.
function offlineServiceWorker(): Plugin {
  let outDir = '';
  return {
    name: 'inner-practice-service-worker',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    closeBundle() {
      const files = precacheFiles((readdirSync(outDir, { recursive: true }) as string[]).filter((path) => statSync(join(outDir, path)).isFile()));
      const id = buildId(files.map((path) => ({ path, content: readFileSync(join(outDir, path)) })));
      writeFileSync(join(outDir, 'sw.js'), serviceWorkerSource({ files, buildId: id }));
    },
  };
}

/** The bundled fonts' licence files, beside the built font files: the SIL OFL asks that every copy carry its licence. */
export const FONT_LICENCES = ['Pretendard-LICENSE.txt', 'NotoSerifKR-LICENSE.txt'] as const;
function fontLicences(): Plugin {
  let root = '';
  return {
    name: 'inner-practice-font-licences',
    apply: 'build',
    configResolved(config) { root = config.root; },
    generateBundle() {
      for (const name of FONT_LICENCES) this.emitFile({ type: 'asset', fileName: `assets/${name}`, source: readFileSync(join(root, 'src/fonts', name)) });
    },
  };
}

// `vite dev` only: it injects the CSS as inline <style> tags and reloads over a websocket, which the page's CSP blocks.
// The built page keeps the CSP as written.
export function devCsp(html: string): string {
  return html.replace(/(<meta http-equiv="Content-Security-Policy" content=")([^"]*)/, (_whole, head: string, policy: string) =>
    head + policy.replace("style-src 'self'", "style-src 'self' 'unsafe-inline'").replace("connect-src 'none'", "connect-src 'self' ws: wss:"),
  );
}

export default defineConfig({
  base: './',
  // assetsInlineLimit 0: a small file would otherwise become a data: URL, which the CSP's default-src 'self' blocks.
  build: { target: 'es2022', assetsInlineLimit: 0 },
  plugins: [fontLicences(), offlineServiceWorker(), { name: 'inner-practice-dev-csp', apply: 'serve', transformIndexHtml: devCsp }],
});
