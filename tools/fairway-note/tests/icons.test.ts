import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPES, type ShapeName } from '../src/icon-set';
import { icon, PEN_ICONS, type IconName } from '../src/icons';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const iconsSource = readFileSync(new URL('../src/icons.ts', import.meta.url), 'utf8');

/** The drawings the scripts draw (DESIGN.md's Icons table); index.html names its own. */
const SCRIPT_ICONS: IconName[] = [
  'chevron-up', 'chevron-down', 'chevron-left', 'chevron-right', 'chevrons-left', 'chevrons-right', 'plus', 'minus',
  'share', 'download', 'copy', 'mail', 'undo', 'contrast', 'history', 'driver', 'approach', 'putter', 'ob', 'hazard',
  'bunker', 'touch', 'blank',
];
/** The classes a drawing may carry: a detail line, a small solid, and the penalty glyphs' paints (style.css). */
const CLASSES = ['ic-d', 'ic-s', 'ic-grass', 'ic-water', 'ic-sand', 'ic-lip', 'stake-ob', 'stake-ob-side', 'stake-hazard', 'stake-hazard-side'];

/**
 * The subpaths of the 30 Tabler Icons files v25–v53 shipped (MIT; vendor/tabler/, deleted in v54), each as the first 16 hex
 * digits of its sha256: the shapes stay out of the repo now that their notice is gone. A subpath is a `d` cut before each
 * M or m with its spaces and commas dropped; the invisible 24 box (M0 0h24v24H0z) is left out. Made in tools/fairway-note:
 *   git ls-tree --name-only --full-name ca4bd63 vendor/tabler/ | rg '\.svg$' | while read -r f; do git show "ca4bd63:$f"; done
 *   | rg -o -r '$1' '\sd="([^"]+)"' | sd '[\s,]' '' | sd '([Mm])' '\n$1' | rg -v '^$' | rg -v -x -F 'M00h24v24H0z' | sort -u
 *   | while read -r s; do printf '%s' "$s" | shasum -a 256 | cut -c1-16; done | sort -u
 */
const TABLER_SUBPATHS = new Set([
  '0358d9f31b14be66', '03a1c9f6547b0119', '052022a1e6a156a2', '09bf82006b1eba26', '10cb1060ee281470',
  '18f935bb6ba0700a', '2049130de1e46501', '22f093cd4cc53ddf', '294a86d26198a4b0', '2abaa2ed23bbe5e0',
  '2ad86777d33011d5', '2ba6ff2485074e0b', '2bd8be0d66455d3c', '2e13a58986f4bab8', '318a816d59299fd7',
  '323255d56eaf34b5', '32a719a9ae457666', '352ee755ac59d3cc', '3c6c819fbfef38a1', '3e8c96a4113024fd',
  '4360bd6c360ccf61', '49af75e1b58cec74', '4d26c240c1a7defb', '58c3cccfe5e7560e', '59d7ad1617c8bab7',
  '5aecf725f5c2bbda', '5c9429f4cd2a058c', '62bc15787e773632', '632c6f06c792b834', '6505073727825d73',
  '693977184e7e71f4', '7040535687c7de63', '769c9f02abc26795', '88a2e2bbd890bd47', '890a3cf553a771eb',
  '8d0e68474a782c53', '92f7aa62b1fa6008', '9822cc7e133d4ece', '9b19481268e41257', 'a2704d2a62a28e8e',
  'a3f05296b7cfa5dd', 'a6c611de607f3786', 'ac39ffb49d40a5d2', 'bd3e6ce93863fdb1', 'be0015927101772f',
  'be04b906ad1ae3af', 'c158b7eba0536a25', 'c459e34520057864', 'c6819242974d5f2d', 'ca81e94912aacc29',
  'ccc56949f7e33d31', 'd03a4c8438cc2805', 'd1fd65603bad605b', 'd552d0b5ade72e52', 'dd40905d11c91449',
  'dd9facf1bcd4c14f', 'dddbefd0280bfb42', 'e7c4a0fa7017e98f', 'f01e7386cbd9433c', 'f6274701742f0f27',
  'f893c5e50b4afcb4', 'f914e7001b1a7aed', 'fbbacc22d27e2125', 'fcbd90fc8a89b784', 'fceb89e1b88472c6',
]);
/** Markup's subpaths as TABLER_SUBPATHS counts them: each `d` cut before every M or m, no spaces or commas, no 24 box. */
const subpaths = (markup: string) => [...markup.matchAll(/\sd="([^"]+)"/g)]
  .flatMap((m) => m[1].replace(/[\s,]/g, '').split(/(?=[Mm])/))
  .filter((s) => s && s !== 'M00h24v24H0z');
const tablers = (s: string) => TABLER_SUBPATHS.has(createHash('sha256').update(s).digest('hex').slice(0, 16));

// v54 (the user's pick of three concepts, B+): every icon is the app's own drawing, the golf set in src/icon-set.ts.
describe('the golf set, the app’s own icons (v54)', () => {
  // v25–v53 vendored Tabler Icons 3.52.0 (MIT) for the UI icons; with every drawing ours, the set and its notice went.
  it('vendors no icon set: no vendor folder, no Tabler file or notice the build could ship', () => {
    expect(existsSync(new URL('../vendor/', import.meta.url))).toBe(false);
    expect(readdirSync(new URL('../src/', import.meta.url)).filter((f) => /tabler/i.test(f))).toEqual([]);
    expect(readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8')).not.toMatch(/tabler|LICENSE\.txt'[^)]*vendor/i);
  });

  // v54 found 멀리건's arrow still Tabler's rotate-clockwise arc and arrowhead after the files and their notice went: drawn
  // anew, and no drawing may share a subpath with the Tabler files again.
  it('shares no subpath with the Tabler files v25–v53 shipped: every drawing in the set is drawn anew', () => {
    expect(TABLER_SUBPATHS.size).toBe(65);
    const drawn = Object.entries(SHAPES).flatMap(([name, inner]) => subpaths(inner).map((s) => ({ at: name, s })));
    expect(drawn.length).toBeGreaterThan(50);   // it reads the set's paths, so it cannot pass on none
    expect(drawn.filter(({ s }) => tablers(s)).map(({ at, s }) => `${at}: ${s}`)).toEqual([]);
  });

  it('and no other path the app ships does: index.html, the scripts and styles, the public files', () => {
    const files = [
      'index.html',
      ...readdirSync(new URL('../src/', import.meta.url), { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|css)$/.test(f)).map((f) => `src/${f}`),
      ...readdirSync(new URL('../public/', import.meta.url), { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.svg')).map((f) => `public/${f}`),
    ];
    const drawn = files.flatMap((file) => subpaths(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')).map((s) => ({ at: file, s })));
    expect(drawn.length).toBeGreaterThan(100);
    expect(drawn.filter(({ s }) => tablers(s)).map(({ at, s }) => `${at}: ${s}`)).toEqual([]);
  });

  it('draws every icon in the family’s terms: shapes on the 24 grid, no colour and no line in the markup, detail and solids by class', () => {
    for (const [name, inner] of Object.entries(SHAPES)) {
      expect(inner, name).toMatch(/^(<(path|circle|rect|ellipse)\b[^<>]*\/>)+$/);
      expect(inner, name).not.toMatch(/stroke-width|fill=|stroke=|fill-opacity|#[0-9a-f]{3,8}\b|rgb|url\(/i);
      const classes = [...inner.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(' '));
      expect(classes.filter((c) => !CLASSES.includes(c)), name).toEqual([]);
      // Every number inside the grid's 24 units.
      for (const n of inner.match(/-?\d*\.?\d+/g)!.map(Number)) expect(Math.abs(n), name).toBeLessThanOrEqual(24);
    }
  });

  // An icon names its size role and the stylesheet's tokens give it the family's line, 2.6 below 16px (the chip and badge
  // roles; 'sizes every icon by its role' reads those rules).
  it('draws each icon the scripts use from the set in a size role, its line from the tokens, and imports only those', () => {
    for (const name of SCRIPT_ICONS) {
      const svg = icon(name, 'card');
      expect(svg, name).toContain(`>${SHAPES[name as ShapeName]}</svg>`);
      expect(svg, name).toMatch(/^<svg data-icon="[\w-]+" data-size="card" /);
      expect(svg, name).not.toContain('stroke-width');
      expect(icon(name, 'chip'), name).toContain('data-size="chip"');
    }
    // Each drawing the scripts draw is imported by name, so the bundle carries those and not the whole set.
    const imported = /import \{([^}]+)\} from '\.\/icon-set'/.exec(iconsSource)![1].split(',').map((s) => s.trim()).filter(Boolean);
    expect(imported).toHaveLength(SCRIPT_ICONS.length);
    expect(iconsSource).not.toMatch(/SHAPES|import \* as|vendor\/|tabler|import\.meta\.glob/i);
  });

  it('names every icon in index.html by a drawing in the set for the build to fill, and draws no UI icon by hand there', () => {
    const named = [...html.matchAll(/<svg\b[^>]*\bdata-icon="([\w-]+)"[^>]*><\/svg>/g)].map((m) => m[1]);
    expect(named.length).toBeGreaterThanOrEqual(30);
    for (const name of new Set(named)) expect(Object.keys(SHAPES), name).toContain(name);
    // Each placeholder carries only what the build needs (its drawing, its size role (v54), a class), and no attribute twice.
    for (const [whole, attrs] of html.matchAll(/<svg\b([^>]*\bdata-icon="[\w-]+"[^>]*)><\/svg>/g)) {
      const names = [...attrs.matchAll(/\s([\w-]+)="/g)].map((m) => m[1]);
      expect(new Set(names).size, whole).toBe(names.length);
      expect(names.filter((name) => !['data-icon', 'data-size', 'class'].includes(name)), whole).toEqual([]);
      expect(/\bdata-size="(chip|badge|pill|row|ctl|nav|card|home)"/.test(attrs), whole).toBe(true);
    }
    // The only drawn SVGs left are the course and the badge's scorecard mark (v31: the grain went with the drawing's
    // texture; v54: the home-screen card's phone glyph went for v52's picture).
    const drawn = [...html.matchAll(/<svg\b([^>]*)>/g)].map((m) => m[1]).filter((attrs) => !/\bdata-icon=/.test(attrs));
    expect(drawn.map((attrs) => /\b(?:id|class|data-glyph)="([\w-]+)/.exec(attrs)?.[1])).toEqual(['course-art', 'bm']);
    // Chrome's ⋮ menu in the Android steps is the set's dots: the bundled font has no ⋮.
    expect(html).not.toContain('⋮');
    expect(named).toContain('dots');
  });
});

describe('the icon tokens (v54)', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  /** Each size role and its size: a chip's arrows, a badge, a pill, the menu row's ›, a control, the bar and tiles, the card's glyphs, 홈. */
  const ROLES = { chip: 12, badge: 14, pill: 16, row: 18, ctl: 20, nav: 22, card: 24, home: 26 } as const;
  const once = (name: string) => css.match(new RegExp(`--ic-${name}:`, 'g'))?.length ?? 0;

  it('sizes every icon by its role from tokens each defined once, and sizes none in px', () => {
    for (const [role, px] of Object.entries(ROLES)) {
      expect(once(role), role).toBe(1);
      expect(css, role).toContain(`--ic-${role}: ${px}px;`);
      expect(css, role).toContain(`svg[data-size='${role}'] { width: var(--ic-${role}); height: var(--ic-${role});`);
    }
    expect(once('card-big')).toBe(1);
    expect(css).toContain('--ic-card-big: 28px;');
    // The line: the family's for every icon, 2.6 for the two roles below 16px, each token defined once.
    for (const [name, value] of [['line', '1.75'], ['line-sm', '2.6']]) {
      expect(once(name), name).toBe(1);
      expect(css, name).toContain(`--ic-${name}: ${value};`);
    }
    expect(css).toContain('svg[data-icon] { stroke-width: var(--ic-line); }');
    for (const role of ['chip', 'badge']) expect(css, role).toMatch(new RegExp(`svg\\[data-size='${role}'\\] \\{[^}]*stroke-width: var\\(--ic-line-sm\\);`));
    // The golf set's detail at its own line, hidden below 16px; its solids in the icon's colour.
    expect(once('detail')).toBe(1);
    expect(css).toContain('--ic-detail: 1.2;');
    expect(css).toContain('svg[data-icon] .ic-d { stroke-width: var(--ic-detail); }');
    expect(css).toContain("svg:is([data-size='chip'], [data-size='badge']) .ic-d { display: none; }");
    expect(css).toContain('svg[data-icon] .ic-s { fill: currentColor; stroke: none; }');
    // No rule gives an icon a line of its own number (the tab bar's 1.5 of v39–v53 is the family's line now): the tokens,
    // or the capsules' --mark-line.
    const lined = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, selector, body]) => /\bsvg\b/.test(selector) && /stroke-width:\s*[\d.]+\s*(;|$)/.test(body))
      .map(([, selector]) => selector.trim());
    expect(lined).toEqual([]);
    // No rule gives an icon a size in px of its own: a context takes a token (the capsules' --mark, the kebab's em and
    // the first-visit badge's calc are sizes of their own kind).
    const sized = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, selector, body]) => /\bsvg\b/.test(selector) && /(?:^|;)\s*(?:width|height):\s*[\d.]+px/.test(body))
      .map(([, selector]) => selector.trim());
    expect(sized).toEqual([]);
  });
});

describe('the golf icons, golf objects in the family (v31)', () => {
  // Up to v30 OB read as a pencil, 해저드 as a crayon and 벙커 as a pair of lips (design critique). Each is now a golf
  // object on the family's 24px grid at its 1.75 line, its colour from a class.
  it('draws the penalty icons as the family does: the 24px grid, the card’s size and the family’s line, round caps and joins, no tint or colour in the markup', () => {
    for (const [name, svg] of Object.entries(PEN_ICONS)) {
      expect(svg, name).toMatch(/^<svg[^>]* viewBox="0 0 24 24"/);
      // v54: the line from the tokens by the size role (the card's 24px at 1.75), none written in the markup.
      expect(svg, name).toContain('data-size="card"');
      expect(svg, name).not.toContain('stroke-width');
      expect(svg, name).toContain('stroke-linecap="round" stroke-linejoin="round"');
      expect(svg, name).not.toMatch(/fill-opacity|url\(|#[0-9a-f]{3,8}\b|rgb/i);
    }
  });

  it('stands OB and 해저드 as the same post in different ground: white on grass, red at water', () => {
    expect(PEN_ICONS.ob).toContain('class="stake-ob"');
    expect(PEN_ICONS.hazard).toContain('class="stake-hazard"');
    const post = (svg: string) => /<path class="stake-[a-z]+" d="([^"]+)"/.exec(svg)![1];
    expect(post(PEN_ICONS.ob)).toBe(post(PEN_ICONS.hazard));
    const ground = (svg: string) => svg.replace(/<path class="stake-[a-z]+" d="[^"]+"\/>/, '');
    expect(ground(PEN_ICONS.ob)).not.toBe(ground(PEN_ICONS.hazard));
    // No pencil: no band across the post.
    expect(PEN_ICONS.ob).not.toContain('stake-band');
  });

  // The critique of v31's first pass: OB's white post was 1.1:1 on its button, an empty outline beside two filled icons.
  // v54: the post is a stake, its top pointed; the shaded side follows the slope inside the line.
  it('builds each post as a solid: a lit face and, inside its line, a shaded side, so the white post is not an empty outline', () => {
    const half = 0.875; // half the family's 1.75 line
    for (const cls of ['stake-ob', 'stake-hazard']) {
      const svg = cls === 'stake-ob' ? PEN_ICONS.ob : PEN_ICONS.hazard;
      const n = String.raw`([\d.]+)`;
      const m = new RegExp(`<path class="${cls}" d="M${n} ${n} ${n} ${n}l${n} ${n}V${n}H[\\d.]+z"/><path class="${cls}-side" d="M${n} ${n}l${n} ${n}v${n}H[\\d.]+z"/>`).exec(svg);
      expect(m, cls).not.toBeNull();
      const [x, shoulder, apexX, apexY, dx, dy, bottom, sx, sy, sdx, sdy, sh] = m!.slice(1).map(Number);
      const w = 2 * (apexX - x);
      // A symmetric point: down to the right shoulder as far as from the left.
      expect(dx, cls).toBeCloseTo(apexX - x);
      expect(dy, cls).toBeCloseTo(shoulder - apexY);
      // Wide enough for its fill to show inside the 1.75 line at 20px.
      expect(w, cls).toBeGreaterThanOrEqual(6);
      // The side: from the post's middle to the inside of its line, top to bottom, so the line stays whole. At the top it
      // follows the slope, the line's inside standing half the line's width off the slope, measured square to it.
      const slope = dy / dx;
      expect(sx, cls).toBeCloseTo(apexX);
      expect(sx + sdx, cls).toBeCloseTo(x + w - half);
      expect(sy, cls).toBeCloseTo(apexY + half * Math.hypot(1, slope), 1);
      expect(sdy, cls).toBeCloseTo(slope * sdx, 1);
      expect(sy + sdy + sh, cls).toBeCloseTo(bottom - half);
    }
  });

  // v54: with its lip on the far side, a detail line in the sand's darker edge; still nothing on it.
  it('draws the bunker as sand seen from above: one bean of sand and its lip, nothing on it (grains read as a cookie, a ball as an eye)', () => {
    expect(PEN_ICONS.bunker).toMatch(/^<svg[^>]*><path class="ic-sand" d="[^"]+"\/><path class="ic-lip ic-d" d="[^"]+"\/><\/svg>$/);
  });
});
