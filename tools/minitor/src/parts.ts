// The small parts of the rack, each drawn the way the real part is built, so they hold up when looked at closely:
// the lights, the scales printed on the glass, and the fronts of equipment that has nothing to plot.
import { drawing, gradient, shape } from './svg.ts';

/** The shading every part shares. Goes into the page once, before the first part is drawn. */
export function installParts(): void {
  const svg = drawing('defs', 0, 0);
  const defs = shape(svg, 'defs', {});
  const down = { x1: 0, y1: 0, x2: 0, y2: 1 };
  gradient(defs, 'led-well', 'radialGradient', {}, [[0.8, '#000', 0.5], [1, '#000', 0]]);
  gradient(defs, 'led-ring', 'linearGradient', { x1: 0.2, y1: 0, x2: 0.8, y2: 1 }, [[0, '#ffffff'], [0.28, '#c9ced2'], [0.5, '#747b81'], [0.72, '#b4babf'], [1, '#4b5156']]);
  gradient(defs, 'led-bore', 'linearGradient', { x1: 0.2, y1: 0, x2: 0.8, y2: 1 }, [[0, '#3a3f44'], [0.55, '#8d9499'], [1, '#f6f8f9']]);
  gradient(defs, 'led-depth', 'radialGradient', { cx: 0.5, cy: 0.52 }, [[0.4, '#000', 0], [0.8, '#000', 0.24], [1, '#000', 0.68]]);
  gradient(defs, 'led-core', 'radialGradient', {}, [[0, '#fff', 0.95], [0.35, '#fff', 0.5], [1, '#fff', 0]]);
  gradient(defs, 'led-shine', 'linearGradient', down, [[0, '#fff', 0.95], [1, '#fff', 0.06]]);
  gradient(defs, 'hole', 'linearGradient', down, [[0, '#000'], [0.5, '#0d0f11'], [1, '#33393e']]);
  gradient(defs, 'slit', 'linearGradient', down, [[0, '#000'], [0.6, '#191c1f'], [1, '#4a5157']]);
  gradient(defs, 'lever', 'linearGradient', down, [[0, '#5a6167'], [0.08, '#3a4045'], [0.5, '#2a2e32'], [0.92, '#1b1e21'], [1, '#0c0e0f']]);

  // A mesh of six-sided holes, punched through: dark at the top where the sheet shades it, lit on the lower lip.
  const mesh = shape(defs, 'pattern', { id: 'mesh', width: 6, height: 10, patternUnits: 'userSpaceOnUse' });
  const hex = (x: number, y: number) => `M${x} ${y - 2.7}l2.35 1.35v2.7l-2.35 1.35l-2.35 -1.35v-2.7z`;
  for (const [x, y] of [[3, 2.8], [0, 7.8], [6, 7.8]]) {
    shape(mesh, 'path', { d: hex(x, y + 0.6), class: 'lip' });
    shape(mesh, 'path', { d: hex(x, y), fill: 'url(#hole)' });
  }
  document.body.append(svg);
}

/** A panel light: a turned metal ring, a black seat, and a ribbed lens with the die glowing behind it. */
export function drawLed(): HTMLElement {
  const led = document.createElement('span');
  led.className = 'led';
  const svg = drawing('', 40, 40);
  const circle = (r: number, attributes: Record<string, string | number>) => shape(svg, 'circle', { cx: 20, cy: 20, r, ...attributes });
  circle(20, { fill: 'url(#led-well)' });
  circle(17.4, { fill: 'url(#led-ring)' });
  circle(16.5, { fill: 'none', stroke: '#fff', 'stroke-width': 0.4, opacity: 0.55 });
  circle(15, { fill: 'url(#led-bore)' });
  circle(13.5, { fill: '#060708' });
  circle(12, { class: 'lens' });
  const ribs = Array.from({ length: 36 }, (_, index) => {
    const angle = (index / 36) * 2 * Math.PI;
    const at = (radius: number) => `${(20 + Math.cos(angle) * radius).toFixed(2)} ${(20 + Math.sin(angle) * radius).toFixed(2)}`;
    return `M${at(8.6)}L${at(11.6)}`;
  });
  shape(svg, 'path', { d: ribs.join(''), stroke: '#fff', 'stroke-width': 0.45, opacity: 0.32 });
  circle(12, { fill: 'url(#led-depth)' });
  for (const radius of [8.4, 6.4]) circle(radius, { fill: 'none', stroke: '#fff', 'stroke-width': 0.4, opacity: 0.3 });
  circle(8.6, { fill: 'url(#led-core)', class: 'core' });
  shape(svg, 'rect', { x: 18.3, y: 18.3, width: 3.4, height: 3.4, rx: 0.5, fill: '#fff', class: 'core' });
  shape(svg, 'path', { d: 'M11.5 25.4A10.2 10.2 0 0 0 28.5 25.4A11.6 11.6 0 0 1 11.5 25.4z', fill: '#fff', opacity: 0.5 });
  shape(svg, 'ellipse', { cx: 17.2, cy: 13.2, rx: 6, ry: 3.3, fill: 'url(#led-shine)', transform: 'rotate(-20 17.2 13.2)' });
  led.append(svg);
  return led;
}

/** A drawing measured in the page's own pixels, for parts that keep their size while the front gets wider. */
function stretch(className: string): SVGSVGElement {
  const svg = drawing(className, 1, 1);
  svg.removeAttribute('viewBox');
  return svg;
}

/** The scale printed along the foot of the glass: `count` divisions, every fifth longer and every tenth longest. */
export function drawScale(count: number): SVGSVGElement {
  const svg = stretch('scale');
  for (let index = 0; index <= count; index += 1) {
    const x = `${(index / count) * 100}%`;
    const long = index % 10 === 0 ? 5 : index % 5 === 0 ? 3.5 : 2;
    shape(svg, 'line', { x1: x, x2: x, y1: 0, y2: long, class: index % 10 === 0 ? 'tenth' : 'unit-mark' });
  }
  return svg;
}

/** A drive caddy: the mesh its air goes through, and the lever that lets it out. */
export function drawCaddy(): SVGSVGElement {
  const svg = stretch('caddy');
  shape(svg, 'rect', { width: '100%', height: '100%', fill: 'url(#mesh)' });
  const lever = shape(svg, 'svg', { x: '100%', overflow: 'visible' });
  shape(lever, 'rect', { x: -34, y: 0, width: 34, height: 44, class: 'plate' });
  shape(lever, 'path', { d: 'M-34 0V44', class: 'seam' });
  shape(lever, 'rect', { x: -26.5, y: 6.5, width: 19, height: 31, rx: 2.5, class: 'lip' });
  shape(lever, 'rect', { x: -27, y: 6, width: 20, height: 31, rx: 2.5, fill: '#050607' });
  shape(lever, 'rect', { x: -26, y: 7, width: 18, height: 29, rx: 1.8, fill: 'url(#lever)' });
  shape(lever, 'path', { d: Array.from({ length: 7 }, (_, rib) => `M-23 ${20.5 + rib * 2}h12`).join(''), stroke: '#000', 'stroke-width': 0.9, opacity: 0.75 });
  shape(lever, 'path', { d: Array.from({ length: 7 }, (_, rib) => `M-23 ${21.3 + rib * 2}h12`).join(''), stroke: '#fff', 'stroke-width': 0.5, opacity: 0.3 });
  shape(lever, 'path', { d: 'M-17 10.5l3.2 4.2h-6.4z', fill: '#c5cbd0' });
  return svg;
}

/** Louvres pressed out of the sheet: a dark slit under each hood, and light on the edge below it. */
export function drawLouvres(): SVGSVGElement {
  const svg = stretch('louvres');
  const [columns, rows] = [5, 6];
  for (let column = 0; column < columns; column += 1) {
    for (let row = 0; row < rows; row += 1) {
      const at = { x: `${(column / columns) * 100 + 0.8}%`, width: `${100 / columns - 1.6}%`, rx: 1.3 };
      const y = 2 + row * 7;
      shape(svg, 'rect', { ...at, y: y - 1.1, height: 2, class: 'hood' });
      shape(svg, 'rect', { ...at, y: y + 1, height: 3.4, class: 'lip' });
      shape(svg, 'rect', { ...at, y, height: 3.3, fill: 'url(#slit)' });
    }
  }
  return svg;
}

/** A tape drive: the slot with its flap, a pinhole, and the button that lets the tape out. */
export function drawDrive(): SVGSVGElement {
  const svg = stretch('drive');
  shape(svg, 'rect', { x: 0.5, y: 0.5, width: '100%', height: 43, class: 'plate' });
  const slot = shape(svg, 'svg', { width: '100%', height: 44, overflow: 'visible' });
  shape(slot, 'rect', { x: 8, y: 13.6, class: 'lip slit', height: 11, rx: 1.6 });
  shape(slot, 'rect', { x: 8, y: 12.6, class: 'slit', height: 11, rx: 1.6, fill: 'url(#slit)' });
  shape(slot, 'rect', { x: 9, y: 13.8, class: 'slit flap', height: 5, rx: 0.8 });
  const right = shape(svg, 'svg', { x: '100%', overflow: 'visible' });
  shape(right, 'rect', { x: -27, y: 13, width: 19, height: 11.5, rx: 2, class: 'lip' });
  shape(right, 'rect', { x: -27.5, y: 12.2, width: 20, height: 11.6, rx: 2, fill: '#050607' });
  shape(right, 'rect', { x: -26.7, y: 13, width: 18.4, height: 10, rx: 1.4, fill: 'url(#lever)' });
  shape(right, 'path', { d: 'M-17.5 15.2l3.4 3.6h-6.8zM-20.9 19.9h6.8v1.1h-6.8z', fill: '#d5dade' });
  shape(right, 'circle', { cx: -17.5, cy: 32.6, r: 1.5, class: 'lip' });
  shape(right, 'circle', { cx: -17.5, cy: 32, r: 1.4, fill: '#050607' });
  shape(svg, 'path', { d: Array.from({ length: 16 }, (_, rib) => `M${9 + rib * 3} 29.5v6`).join(''), class: 'ribs' });
  return svg;
}
