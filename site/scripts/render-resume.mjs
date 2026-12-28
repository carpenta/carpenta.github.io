import { mkdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { serve } from './serve-static.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const TARGETS = [
  { page: '/resume/', file: '조일환_이력서.pdf' },
  { page: '/en/resume/', file: 'Cho_Il-hwan_Resume.pdf' },
];

await stat(`${dist}resume/index.html`).catch(() => {
  throw new Error('site/dist/resume/index.html not found. Run "npm run build" first.');
});
await mkdir(`${dist}resume`, { recursive: true });

const server = await serve(dist);
const browser = await chromium.launch();
try {
  for (const target of TARGETS) {
    const page = await browser.newPage();
    await page.goto(server.url + target.page, { waitUntil: 'networkidle' });
    const fontReady = await page.evaluate(async () => {
      await document.fonts.ready;
      // 글꼴이 조각으로 나뉘어 있어, 한 조각만 실패해도 그 글자들이 다른 글꼴로 찍힌다.
      const pieces = [...document.fonts].filter((f) => f.family.replace(/["']/g, '') === 'Pretendard Variable');
      return pieces.some((f) => f.status === 'loaded') && pieces.every((f) => f.status !== 'error');
    });
    if (!fontReady) throw new Error(`Pretendard did not load for ${target.page}`);
    await page.pdf({ path: `${dist}resume/${target.file}`, format: 'A4', printBackground: true, preferCSSPageSize: true });
    await page.close();
    console.log(`wrote dist/resume/${target.file}`);
  }
} finally {
  await browser.close();
  await server.close();
}
