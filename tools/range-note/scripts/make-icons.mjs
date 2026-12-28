// Renders the app icons from the master drawing, scripts/app-icon.svg, with Playwright Chromium. No network.
// Run from tools/range-note: node scripts/make-icons.mjs [outDir]   (outDir defaults to public)
//
// Writes (as Fairway Note does):
//   apple-touch-icon.png (180): the master as drawn, opaque. iOS rounds the corners itself.
//   icon-192.png, icon-512.png: purpose "any", the corners cut round, for installs that show it as it is.
//   icon-maskable-192.png, icon-maskable-512.png: purpose "maskable", full bleed, the mark moved into the safe zone.
// Each PNG is drawn at four times its size and scaled down in steps, so the rings and the dotted flight resample
// smoothly. Before writing it checks that the mark's solid pixels stay inside the maskable safe zone (a centred circle
// with a radius of 40%) and stops if not. The output is committed in public/; rerun when the master changes.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? 'public';
const master = await readFile(new URL('./app-icon.svg', import.meta.url), 'utf8');
const MARK = /<g id="mark" transform="[^"]*">/;
if (!MARK.test(master)) throw new Error('scripts/app-icon.svg has no <g id="mark" transform="…">');
/** The maskable icons' mark: scaled about the mark's own middle into the centre. */
const maskable = master.replace(MARK, '<g id="mark" transform="translate(512 512) scale(.74) translate(-557 -545)">');
const TILE_RADIUS = 0.225;

const browser = await chromium.launch();
const page = await browser.newPage();

/** The largest distance of the mark's solid pixels from the centre, as a share of half the size. */
async function reach(svg) {
  return page.evaluate(async (svg) => {
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg.replace('<rect id="ground"', '<rect id="ground" display="none"')], { type: 'image/svg+xml' }));
    await img.decode();
    const ctx = new OffscreenCanvas(1024, 1024).getContext('2d');
    ctx.drawImage(img, 0, 0, 1024, 1024);
    const { data } = ctx.getImageData(0, 0, 1024, 1024);
    let far = 0;
    for (let y = 0; y < 1024; y++) {
      for (let x = 0; x < 1024; x++) {
        if (data[(y * 1024 + x) * 4 + 3] < 128) continue;
        far = Math.max(far, Math.hypot(x + 0.5 - 512, y + 0.5 - 512) / 512);
      }
    }
    return far;
  }, svg);
}

const inZone = await reach(maskable);
if (inZone > 0.8) throw new Error(`maskable mark reaches ${inZone.toFixed(3)} of the half size; the safe zone is 0.8`);

/** A PNG of the drawing at `size`, with its corners cut round when `radius` is given. */
async function render(svg, size, radius = 0) {
  const base64 = await page.evaluate(async ({ svg, size, radius }) => {
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await img.decode();
    let canvas = new OffscreenCanvas(size * 4, size * 4);
    canvas.getContext('2d').drawImage(img, 0, 0, size * 4, size * 4);
    while (canvas.width > size) {
      const next = new OffscreenCanvas(canvas.width / 2, canvas.height / 2);
      const ctx = next.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, 0, 0, next.width, next.height);
      canvas = next;
    }
    if (radius) {
      const cut = new OffscreenCanvas(size, size);
      const ctx = cut.getContext('2d');
      ctx.beginPath();
      ctx.roundRect(0, 0, size, size, size * radius);
      ctx.clip();
      ctx.drawImage(canvas, 0, 0);
      canvas = cut;
    }
    const blob = await canvas.convertToBlob({ type: 'image/png' });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let text = '';
    for (const b of bytes) text += String.fromCharCode(b);
    return btoa(text);
  }, { svg, size, radius });
  return Buffer.from(base64, 'base64');
}

await mkdir(out, { recursive: true });
const files = [
  ['apple-touch-icon.png', master, 180, 0],
  ['icon-192.png', master, 192, TILE_RADIUS],
  ['icon-512.png', master, 512, TILE_RADIUS],
  ['icon-maskable-192.png', maskable, 192, 0],
  ['icon-maskable-512.png', maskable, 512, 0],
];
for (const [name, svg, size, radius] of files) {
  const png = await render(svg, size, radius);
  await writeFile(join(out, name), png);
  console.log(`${name}  ${size}px  ${png.length} bytes`);
}
console.log(`maskable mark reach ${inZone.toFixed(3)} (limit 0.8)`);
await browser.close();
