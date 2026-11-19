// Renders the home-screen icons (PNG) once with Playwright Chromium. Run: node scripts/make-icons.mjs
// The output is committed in public/; rerun only when the icon design changes.
import { chromium } from '@playwright/test';

// Full-bleed square so the icon also works when the OS masks it to a circle or squircle.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <rect width="24" height="24" fill="#1B5E3F"/>
  <g transform="translate(2.4 2.4) scale(.8)">
    <ellipse cx="12" cy="19.2" rx="8.2" ry="2.3" fill="#5FAE62"/><path d="M14.6 4v14.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><path d="M14.6 4.2 20.4 6.6 14.6 9z" fill="#E53935"/><circle cx="8.2" cy="15.4" r="3.3" fill="#fff"/><circle cx="7.2" cy="14.4" r=".9" fill="#1B5E3F" opacity=".18"/>
  </g>
</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  await page.screenshot({ path: `public/${name}`, omitBackground: false });
  console.log(`wrote public/${name}`);
}
await browser.close();
