import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

// `vite dev` only: it injects the CSS as inline <style> tags and reloads over a websocket, which the page's CSP blocks.
// The built page keeps the CSP as written.
function devServerCsp(): Plugin {
  return {
    name: 'minitor-dev-csp',
    apply: 'serve',
    transformIndexHtml: (html) =>
      html.replace("style-src 'self'", "style-src 'self' 'unsafe-inline'").replace("connect-src 'self'", "connect-src 'self' ws:"),
  };
}

// The bundled font's licence beside the built font files: the SIL OFL asks that every copy carry it.
function fontLicence(): Plugin {
  return {
    name: 'minitor-font-licence',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'assets/Pretendard-LICENSE.txt', source: readFileSync(new URL('./src/fonts/LICENSE.txt', import.meta.url)) });
    },
  };
}

export default defineConfig({
  base: './',
  // Fonts stay files of their own: the page's CSP allows no data: URLs.
  build: { target: 'es2022', assetsInlineLimit: 0 },
  plugins: [devServerCsp(), fontLicence()],
});
