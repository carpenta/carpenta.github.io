// An icon of the set (src/icon-set.ts) for the page's scripts, the same drawing the build puts into index.html.
import { SHAPES, type ShapeName, type SizeRole } from './icon-set';

const NS = 'http://www.w3.org/2000/svg';

export function icon(name: ShapeName, size: SizeRole = 'm'): SVGSVGElement {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.dataset.icon = name;
  svg.dataset.size = size;
  svg.innerHTML = SHAPES[name];
  return svg;
}
