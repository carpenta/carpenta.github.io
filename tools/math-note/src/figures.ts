// What a chapter's drawing may hold. A figure is the inside of an <svg viewBox="0 0 w h">, read with DOMParser at
// run time (render.ts); the rules here keep it to plain shapes styled by the stylesheet, and tests/content.test.ts
// checks every figure against them. No colour, width or font in the markup: the classes give all three.

export const TAGS = ['g', 'line', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'text'] as const;

export const ATTRS = [
  'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'd', 'points', 'class', 'text-anchor', 'transform',
] as const;

/**
 * ln: a line in ink. soft: a guide or grid line. acc: the part the text is about, in navy. dash: dashed.
 * fill: a light navy area. dot: a solid point. lbl: a label. sm: a smaller label. it: an italic label (a variable).
 * none: no fill (for a closed shape drawn as a line).
 */
export const CLASSES = ['ln', 'soft', 'acc', 'dash', 'fill', 'dot', 'lbl', 'sm', 'it', 'none', 'open'] as const;

/** What is wrong with a figure's markup; empty when it keeps to the rules. */
export function figureProblems(svg: string): string[] {
  const problems: string[] = [];
  const open: string[] = [];
  const tag = /<(\/?)([A-Za-z][\w-]*)((?:\s+[\w-]+="[^"]*")*)\s*(\/?)>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = tag.exec(svg))) {
    const between = svg.slice(last, m.index);
    if (between.trim() && open[open.length - 1] !== 'text') problems.push(`text outside <text>: "${between.trim()}"`);
    if (/[<>]/.test(between)) problems.push(`stray < or > near "${between.trim()}"`);
    last = tag.lastIndex;
    const [, closing, name, attrs, selfClosing] = m;
    if (!(TAGS as readonly string[]).includes(name)) problems.push(`tag <${name}> is not allowed`);
    if (closing) {
      if (open.pop() !== name) problems.push(`</${name}> closes nothing open`);
      continue;
    }
    for (const a of attrs.matchAll(/([\w-]+)="([^"]*)"/g)) {
      const [, attr, value] = a;
      if (!(ATTRS as readonly string[]).includes(attr)) problems.push(`attribute ${attr} is not allowed`);
      if (attr === 'class') for (const c of value.split(/\s+/).filter(Boolean)) if (!(CLASSES as readonly string[]).includes(c)) problems.push(`class "${c}" is not allowed`);
      if (attr === 'transform' && !/^((translate|rotate)\([-\d.\s,]+\)\s*)+$/.test(value)) problems.push(`transform "${value}" is not allowed`);
    }
    if (!selfClosing) open.push(name);
  }
  const tail = svg.slice(last);
  if (tail.trim()) problems.push(`markup left over: "${tail.trim().slice(0, 40)}"`);
  if (open.length) problems.push(`unclosed <${open.join('>, <')}>`);
  // XML knows only these entities: write −, °, × and the rest as characters.
  if (/&(?!(lt|gt|amp);)/.test(svg)) problems.push('an entity other than &lt; &gt; &amp; (write the character itself)');
  return problems;
}
