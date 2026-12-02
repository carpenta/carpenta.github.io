import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPES, type ShapeName } from '../src/icon-set';
import { icon, PEN_ICONS, type IconName } from '../src/icons';
import { tablerInner } from '../src/tabler';

const vendor = (name: string) => readFileSync(new URL(`../vendor/tabler/${name}.svg`, import.meta.url), 'utf8');
const FILES = readdirSync(new URL('../vendor/tabler/', import.meta.url)).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4));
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

describe('the vendored Tabler files (v25)', () => {
  it('takes a Tabler file’s shapes and drops its invisible bounding box', () => {
    expect(tablerInner(vendor('menu-2'))).toBe('<path d="M4 6l16 0"/><path d="M4 12l16 0"/><path d="M4 18l16 0"/>');
    for (const name of FILES) {
      const inner = tablerInner(vendor(name));
      expect(inner, name).not.toContain('stroke="none"');
      expect(inner, name).toMatch(/^(<(path|circle|rect|line|polyline|polygon|ellipse)\b[^<>]*\/>)+$/);
    }
  });
});

// v54 (the user's pick of three concepts, B+): every icon is the app's own drawing, the golf set in src/icon-set.ts.
describe('the golf set, the app’s own icons (v54)', () => {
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
