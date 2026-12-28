// The front of an M4 Mac mini, four units to the millimetre: 127 mm wide and 50 mm tall, on its narrower black foot.
import { drawing, gradient, shape } from './svg.ts';

export function drawMini(): SVGSVGElement {
  const svg = drawing('mini', 540, 236);
  const defs = shape(svg, 'defs', {});
  const down = { x1: 0, y1: 0, x2: 0, y2: 1 };
  // The sides turn away in a wide curve, so the light runs along them before the flat front begins.
  const body = gradient(defs, 'mini-body', 'linearGradient', {}, [
    [0, '#6f7479'], [0.012, '#a4a8ad'], [0.045, '#d4d7da'], [0.095, '#fbfbfc'], [0.17, '#e9ebed'], [0.3, '#dfe1e4'], [0.55, '#e5e7e9'],
    [0.8, '#dcdee1'], [0.9, '#f3f4f5'], [0.955, '#c3c7cb'], [0.988, '#8f9499'], [1, '#5f6469'],
  ]);
  const fall = gradient(defs, 'mini-fall', 'linearGradient', down, [[0, '#fff', 0.75], [0.05, '#fff', 0.2], [0.3, '#fff', 0], [0.7, '#000', 0], [0.96, '#000', 0.13], [1, '#000', 0.34]]);
  const hole = gradient(defs, 'mini-hole', 'linearGradient', down, [[0, '#050506'], [0.55, '#17191b'], [1, '#2b2e31']]);
  const rim = gradient(defs, 'mini-rim', 'linearGradient', down, [[0, '#83888d'], [0.5, '#b9bdc1'], [1, '#ffffff']]);
  const shadow = gradient(defs, 'mini-shadow', 'radialGradient', {}, [[0, '#000', 0.85], [0.6, '#000', 0.45], [1, '#000', 0]]);
  const glow = gradient(defs, 'mini-glow', 'radialGradient', {}, [[0, '#fff', 0.95], [0.25, '#fff', 0.5], [1, '#fff', 0]]);

  shape(svg, 'ellipse', { cx: 270, cy: 222, rx: 262, ry: 13, fill: shadow });
  shape(svg, 'path', { d: 'M62 206h416l-10 14q-2 3-6 3H78q-4 0-6-3z', fill: '#0b0c0d' });
  const outline = 'M16 32Q16 14 34 14H506Q524 14 524 32V196Q524 208 512 208H28Q16 208 16 196Z';
  shape(svg, 'path', { d: outline, fill: body });
  shape(svg, 'path', { d: outline, fill: fall });
  shape(svg, 'path', { d: 'M34 14.8H506', stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.95 });

  for (const x of [112, 172]) {
    shape(svg, 'rect', { x: x - 19.5, y: 104.5, width: 39, height: 15, rx: 7.5, fill: rim });
    shape(svg, 'rect', { x: x - 18, y: 106, width: 36, height: 12, rx: 6, fill: hole });
    shape(svg, 'rect', { x: x - 12.5, y: 110.4, width: 25, height: 3.2, rx: 1.2, fill: '#3d4145' });
    shape(svg, 'path', { d: Array.from({ length: 10 }, (_, pin) => `M${x - 10.4 + pin * 2.3} 111.2v1.6`).join(''), stroke: '#b08d4f', 'stroke-width': 0.9 });
  }
  shape(svg, 'circle', { cx: 392, cy: 112, r: 10.4, fill: rim });
  shape(svg, 'circle', { cx: 392, cy: 112, r: 8.8, fill: '#8d9297' });
  shape(svg, 'circle', { cx: 392, cy: 112, r: 7.2, fill: hole });
  shape(svg, 'circle', { cx: 444, cy: 112, r: 15, fill: glow, class: 'glow' });
  shape(svg, 'circle', { cx: 444, cy: 112, r: 3, fill: '#fff', stroke: '#9ea3a8', 'stroke-width': 0.8 });
  return svg;
}
