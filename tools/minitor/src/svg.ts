const SVG = 'http://www.w3.org/2000/svg';

export function drawing(className: string, width: number, height: number): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  if (className) svg.setAttribute('class', className);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}

export function shape(parent: Element, name: string, attributes: Record<string, string | number>): SVGElement {
  const made = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) made.setAttribute(key, String(value));
  parent.append(made);
  return made;
}

type Stop = [offset: number, colour: string, opacity?: number];

/** Adds a gradient and answers with the paint that names it. */
export function gradient(defs: Element, id: string, name: 'linearGradient' | 'radialGradient', attributes: Record<string, number | string>, stops: Stop[]): string {
  const made = shape(defs, name, { id, ...attributes });
  for (const [offset, colour, opacity = 1] of stops) shape(made, 'stop', { offset, 'stop-color': colour, 'stop-opacity': opacity });
  return `url(#${id})`;
}
