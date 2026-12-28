import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pixel, readPng, type Png } from './png';

const file = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url));
const png = (name: string) => readPng(file(`public/${name}`));
const manifest = JSON.parse(file('public/manifest.webmanifest').toString('utf8')) as {
  icons: { src: string; sizes: string; type: string; purpose?: string }[];
};

const transparentPixels = (p: Png) => {
  let n = 0;
  for (let i = 3; i < p.rgba.length; i += 4) if (p.rgba[i] !== 255) n++;
  return n;
};
/** The hole's three colours as the icon paints them: the flag's red, the pond's blue and the fairway's green. */
const share = (p: Png) => {
  let red = 0;
  let blue = 0;
  let green = 0;
  for (let i = 0; i < p.rgba.length; i += 4) {
    const [r, g, b, a] = p.rgba.subarray(i, i + 4);
    if (a < 255) continue;
    if (r > 150 && g < 100 && b < 100) red++;
    else if (b > 120 && b > r + 50 && b > g) blue++;
    else if (g > 130 && g > r + 30 && g > b + 50) green++;
  }
  const all = p.width * p.height;
  return { red: red / all, blue: blue / all, green: green / all };
};

describe('the app icon (v53): an aerial dogleg hole, every PNG rendered from one SVG master', () => {
  it('keeps its master as a 1024 square SVG beside the script that renders the PNGs', () => {
    const master = file('scripts/app-icon.svg').toString('utf8');
    expect(master).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 1024 1024">/);
    // make-icons.mjs moves the hole for each output and keeps the ground under it (see the script).
    expect(master).toContain('<g id="ground">');
    expect(master).toMatch(/<g id="hole"[ >]/);
  });

  it('lists each home-screen icon once for "any" and once for "maskable", each file the size it declares', () => {
    expect(manifest.icons).toEqual([
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ]);
    for (const icon of manifest.icons) {
      const p = png(icon.src);
      expect(`${p.width}x${p.height}`, icon.src).toBe(icon.sizes);
    }
  });

  it('gives iOS a 180×180 apple-touch-icon with no transparent pixel, since iOS paints transparency black', () => {
    const p = png('apple-touch-icon.png');
    expect([p.width, p.height]).toEqual([180, 180]);
    expect(transparentPixels(p)).toBe(0);
    // Written as RGB: no alpha channel at all.
    expect(p.colorType).toBe(2);
  });

  it('fills the maskable icons to their edges, so a launcher’s mask finds no transparent pixel', () => {
    for (const name of ['icon-maskable-192.png', 'icon-maskable-512.png']) {
      const p = png(name);
      expect(transparentPixels(p), name).toBe(0);
      expect(p.colorType, name).toBe(2);
    }
  });

  it('keeps the five PNGs under 600 KB together: the service worker precaches them on a first visit', () => {
    const names = ['apple-touch-icon.png', ...manifest.icons.map((icon) => icon.src)];
    expect(names).toHaveLength(5);
    const bytes = names.reduce((sum, name) => sum + file(`public/${name}`).length, 0);
    expect(bytes).toBeLessThan(600 * 1024);
  });

  it('rounds off the "any" icons’ corners: a desktop install shows a tile edge to edge, not a square', () => {
    for (const name of ['icon-192.png', 'icon-512.png']) {
      const p = png(name);
      const last = p.width - 1;
      for (const [x, y] of [[0, 0], [last, 0], [0, last], [last, last]]) expect(pixel(p, x, y)[3], `${name} corner ${x},${y}`).toBe(0);
      // Each edge's middle is the tile's own, so the tile runs edge to edge.
      for (const [x, y] of [[p.width / 2, 0], [0, p.height / 2], [last, p.height / 2], [p.width / 2, last]]) {
        expect(pixel(p, x, y)[3], `${name} edge ${x},${y}`).toBe(255);
      }
    }
  });

  it('draws the hole in every PNG: the flag’s red, the pond’s blue and the fairway’s green (the iron had none)', () => {
    for (const name of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png']) {
      const { red, blue, green } = share(png(name));
      expect(red, `${name} red`).toBeGreaterThan(0.002);
      expect(blue, `${name} blue`).toBeGreaterThan(0.01);
      expect(green, `${name} green`).toBeGreaterThan(0.05);
    }
  });

  it('draws the tab icon on a 32-unit square viewBox with no fixed size, so it scales to 16 and 20px', () => {
    const svg = file('public/favicon.svg').toString('utf8');
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 32 32">/);
    expect(svg).not.toMatch(/<svg[^>]*\s(width|height)=/);
  });
});
