// 링크 공유용 그림(1200×630)을 언어별로 만든다. 문구는 src/data에서만 온다.
// 결과 public/og/<locale>.png는 커밋한다. 문구나 경력을 바꾸면 `npm run og`로 다시 만든다.
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { experience } from '../src/data/experience.ts';
import { profile } from '../src/data/profile.ts';
import { serve } from './serve-static.mjs';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const fontCss = await readFile(new URL('../src/styles/pretendard.css', import.meta.url), 'utf8');

const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function html(locale) {
  const path = experience.toReversed().map((job) => ({ company: job.company[locale], year: job.period[locale].match(/\d{4}/)[0] }));
  return `<!doctype html><html lang="${locale}"><meta charset="utf-8"><style>${fontCss}
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; padding: 76px 80px 70px; display: flex; flex-direction: column; background: #0d1320; color: #c9d2e3; font-family: 'Pretendard Variable'; -webkit-font-smoothing: antialiased; }
    :lang(ko) body { word-break: keep-all; }
    h1 { font-size: 92px; line-height: 1.1; font-weight: 700; letter-spacing: -0.02em; color: #eef2f9; }
    .role { margin-top: 16px; font-size: 46px; font-weight: 600; letter-spacing: -0.01em; color: #6ee7c5; }
    .line { margin-top: 30px; max-width: 980px; font-size: 38px; line-height: 1.45; font-weight: 500; text-wrap: balance; }
    ol { margin-top: auto; padding: 0; display: flex; justify-content: space-between; list-style: none; position: relative; }
    ol::before { content: ''; position: absolute; top: 9px; left: 0; right: 0; height: 2px; background: #3a4356; }
    li { position: relative; padding-top: 34px; font-size: 28px; font-weight: 600; color: #eef2f9; }
    li::before { content: ''; position: absolute; top: 0; left: 0; width: 20px; height: 20px; border-radius: 50%; background: #8f9bb3; }
    li:last-child::before { background: #6ee7c5; }
    li span { display: block; margin-top: 2px; font-size: 24px; font-weight: 500; color: #8f9bb3; }
  </style><body><h1>${escape(profile.name[locale])}</h1><p class="role">${escape(profile.share.role[locale])}</p><p class="line">${escape(profile.share.line[locale])}</p>
  <ol>${path.map(({ company, year }) => `<li>${escape(company)}<span>${year}</span></li>`).join('')}</ol></body></html>`;
}

await mkdir(`${publicDir}og`, { recursive: true });
const server = await serve(publicDir);
const browser = await chromium.launch();
try {
  for (const locale of ['ko', 'en']) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    // 서버와 같은 주소에서 열어야 글꼴의 /fonts/ 경로가 public/을 가리킨다.
    await page.route(`${server.url}/`, (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: html(locale) }));
    await page.goto(`${server.url}/`, { waitUntil: 'networkidle' });
    const problem = await page.evaluate(async () => {
      await document.fonts.ready;
      const pieces = [...document.fonts];
      if (!pieces.some((f) => f.status === 'loaded') || pieces.some((f) => f.status === 'error')) return 'Pretendard did not load';
      if (document.documentElement.scrollHeight > 630 || document.documentElement.scrollWidth > 1200) return 'the text does not fit';
      return null;
    });
    if (problem) throw new Error(`${problem} (${locale})`);
    await page.screenshot({ path: `${publicDir}og/${locale}.png` });
    await page.close();
    console.log(`wrote public/og/${locale}.png`);
  }
} finally {
  await browser.close();
  await server.close();
}
