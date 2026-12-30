// Paints the picture's sheets with Playwright Chromium and writes them to src/scene. No network.
// Run from tools/inner-practice: bun run paint [outDir] [name…]   e.g. bun run paint src/scene land-day-fair
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const [out = 'src/scene', ...only] = process.argv.slice(2);
const HOURS = ['dawn', 'day', 'dusk', 'night'];
const jobs = HOURS.flatMap((hour) => [
  ...['clear', 'clouds', 'grey'].map((kind) => [`sky-${hour}-${kind}`, 'sky', hour, kind, 1.5, 1.1, 0.88]),
  ...['fair', 'snow'].map((cover) => [`land-${hour}-${cover}`, 'land', hour, cover, 2, 1.3, 0.74]),
]).filter(([name]) => !only.length || only.includes(name));
const built = await Bun.build({ entrypoints: ['scripts/paint/page.ts'], target: 'browser', format: 'iife' });
if (!built.success) throw new AggregateError(built.logs);
const code = await built.outputs[0].text();
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
let total = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage();
  await page.addScriptTag({ content: code });
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [name, what, ...args] = job;
    const image = Buffer.from(await page.evaluate(([fn, a]) => globalThis[fn](...a), [what, args]), 'base64');
    await writeFile(join(out, `${name}.webp`), image);
    total += image.length;
    console.log(`${name}  ${Math.round(image.length / 1024)} KB`);
  }
}));
await browser.close();
console.log(`${Math.round(total / 1024)} KB in all`);
