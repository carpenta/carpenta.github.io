// Renders the app icons from the master drawing, scripts/app-icon.svg, with Playwright Chromium. No network.
// Run from tools/fairway-note: node scripts/make-icons.mjs [outDir]   (outDir defaults to public)
//
// Writes:
//   apple-touch-icon.png (180): the master as drawn, opaque. iOS rounds the corners, and the hole keeps clear of them.
//   icon-192.png, icon-512.png: purpose "any", the same with its corners cut round, for installs that show it as it is.
//   icon-maskable-192.png, icon-maskable-512.png: purpose "maskable", full bleed, the hole moved into the safe zone.
// public/favicon.svg is drawn by hand for 16-20px (fewer, bolder shapes) and is not written here.
//
// Each PNG is drawn at four times its size and halved twice, so the mottled rough, the tree crowns and the dotted line
// resample smoothly, and the script writes the PNG itself: RGB where every pixel is opaque (no alpha channel at all for
// iOS to fill black), each row with the filter that leaves the least to compress, at zlib's level 9. The service worker
// precaches every icon, so their size counts on a first visit.
// Before writing anything it checks where the hole's solid pixels fall: within 90% of iOS's corner curve as drawn, and
// inside the maskable safe zone (a centred circle with a radius of 40%) once moved. It stops if either fails. The output
// is committed in public/; rerun when the master changes, into a scratch folder first to compare.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? 'public';
const master = await readFile(new URL('./app-icon.svg', import.meta.url), 'utf8');

/** The maskable icons' hole: its smallest enclosing circle (centre 511, 583.5, radius 522 as drawn) scaled into the zone. */
const MASKABLE_HOLE = 'translate(512 512) scale(.77) translate(-511 -583.5)';
/** The "any" icons' corner radius, a share of their size. */
const TILE_RADIUS = 0.225;
/** iOS's corner curve, close to a squircle with this exponent; the hole stays within 90% of it. */
const SQUIRCLE = 5;

const HOLE = /<g id="hole" transform="[^"]*">/;
if (!HOLE.test(master)) throw new Error('scripts/app-icon.svg has no <g id="hole" transform="…">');
const maskable = master.replace(HOLE, `<g id="hole" transform="${MASKABLE_HOLE}">`);
/** The hole alone: the ground and the light hidden. */
const holeOnly = (svg) => svg.replace('<g id="ground">', '<g id="ground" display="none">').replace('<g id="light">', '<g id="light" display="none">');

const browser = await chromium.launch();
const page = await browser.newPage();

/** How far the hole's solid pixels (alpha 128 or more) reach at 1024: the largest squircle and circle radius, as shares of 512. */
async function reach(svg) {
  return page.evaluate(async ({ svg, n }) => {
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await img.decode();
    const ctx = new OffscreenCanvas(1024, 1024).getContext('2d');
    ctx.drawImage(img, 0, 0, 1024, 1024);
    const { data } = ctx.getImageData(0, 0, 1024, 1024);
    let squircle = 0;
    let circle = 0;
    for (let y = 0; y < 1024; y++) {
      for (let x = 0; x < 1024; x++) {
        if (data[(y * 1024 + x) * 4 + 3] < 128) continue;
        const dx = Math.abs(x + 0.5 - 512) / 512;
        const dy = Math.abs(y + 0.5 - 512) / 512;
        squircle = Math.max(squircle, (dx ** n + dy ** n) ** (1 / n));
        circle = Math.max(circle, Math.hypot(dx, dy));
      }
    }
    return { squircle, circle };
  }, { svg, n: SQUIRCLE });
}

/** A PNG of RGBA pixels: RGB when every pixel is opaque, each row with the filter whose output sums smallest. */
function encodePng(size, rgba) {
  const opaque = rgba.every((v, i) => i % 4 !== 3 || v === 255);
  const ch = opaque ? 3 : 4;
  const stride = size * ch;
  const px = Buffer.alloc(size * stride);
  for (let i = 0, j = 0; i < rgba.length; i += 4) for (let c = 0; c < ch; c++) px[j++] = rgba[i + c];
  const rows = Buffer.alloc(size * (stride + 1));
  const row = Buffer.alloc(stride + 1);
  for (let y = 0; y < size; y++) {
    let best = Infinity;
    for (let filter = 0; filter < 5; filter++) {
      row[0] = filter;
      let sum = 0;
      for (let x = 0; x < stride; x++) {
        const left = x >= ch ? px[y * stride + x - ch] : 0;
        const up = y > 0 ? px[(y - 1) * stride + x] : 0;
        const corner = x >= ch && y > 0 ? px[(y - 1) * stride + x - ch] : 0;
        let predict = 0;
        if (filter === 1) predict = left;
        else if (filter === 2) predict = up;
        else if (filter === 3) predict = (left + up) >> 1;
        else if (filter === 4) {
          const p = left + up - corner;
          const [pa, pb, pc] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
          predict = pa <= pb && pa <= pc ? left : pb <= pc ? up : corner;
        }
        const value = (px[y * stride + x] - predict) & 255;
        row[x + 1] = value;
        sum += value < 128 ? value : 256 - value;
      }
      if (sum < best) {
        best = sum;
        row.copy(rows, y * (stride + 1));
      }
    }
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = opaque ? 2 : 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows, { level: 9, memLevel: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** The SVG as a PNG at `size`: drawn at four times the size and halved twice; `round` cuts the corners off. */
async function render(svg, size, { round = false } = {}) {
  const base64 = await page.evaluate(async ({ svg, size, round, radius }) => {
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await img.decode();
    let canvas = new OffscreenCanvas(size * 4, size * 4);
    const first = canvas.getContext('2d');
    if (round) {
      first.beginPath();
      first.roundRect(0, 0, size * 4, size * 4, size * 4 * radius);
      first.clip();
    }
    first.drawImage(img, 0, 0, size * 4, size * 4);
    for (const step of [size * 2, size]) {
      const next = new OffscreenCanvas(step, step);
      const ctx = next.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, 0, 0, step, step);
      canvas = next;
    }
    const bytes = new Uint8Array(canvas.getContext('2d').getImageData(0, 0, size, size).data.buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(binary);
  }, { svg, size, round, radius: TILE_RADIUS });
  return encodePng(size, Buffer.from(base64, 'base64'));
}

const drawn = await reach(holeOnly(master));
const moved = await reach(holeOnly(maskable));
console.log(`hole as drawn: ${(drawn.squircle * 100).toFixed(1)}% of iOS's corner curve (at most 90%)`);
console.log(`hole in the maskable icons: within ${(moved.circle * 50).toFixed(1)}% of the size from the centre (the safe zone is 40%)`);
if (drawn.squircle > 0.9 || moved.circle > 0.8) {
  await browser.close();
  throw new Error('the hole leaves its zone: move it in scripts/app-icon.svg or change MASKABLE_HOLE');
}

await mkdir(out, { recursive: true });
const outputs = [
  ['apple-touch-icon.png', master, 180, false],
  ['icon-192.png', master, 192, true],
  ['icon-512.png', master, 512, true],
  ['icon-maskable-192.png', maskable, 192, false],
  ['icon-maskable-512.png', maskable, 512, false],
];
for (const [name, svg, size, round] of outputs) {
  await writeFile(join(out, name), await render(svg, size, { round }));
  console.log(`wrote ${join(out, name)}`);
}
await browser.close();
