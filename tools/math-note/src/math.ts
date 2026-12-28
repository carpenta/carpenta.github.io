// The small markup the chapters are written in, read into a tree (no DOM here, so tests and the build share it).
//
// Running text: `$…$` holds math, `**…**` a key word.
// Math: letters are variables (italic) except sin, cos and tan; `-` is a minus sign; `^x` / `_x` raise or lower the next
// digit run, character or {group}; \frac{a}{b}, \sqrt{x}, \overline{AB} and \text{words} do what TeX does.

export type M =
  | { t: 's'; v: string }
  | { t: 'v'; v: string }
  | { t: 'fn'; v: string }
  | { t: 'text'; v: string }
  | { t: 'sup' | 'sub' | 'sqrt' | 'over'; b: M[] }
  | { t: 'frac'; n: M[]; d: M[] };

export type T = { t: 'plain'; v: string } | { t: 'math'; m: M[] } | { t: 'term'; v: string };

export const FUNCS = ['sin', 'cos', 'tan'] as const;
const COMMANDS = ['frac', 'sqrt', 'overline', 'text'] as const;

export class MarkupError extends Error {}

/** Reads one math string. Throws MarkupError on an unknown command or an unclosed group. */
export function parseMath(src: string): M[] {
  let i = 0;

  const group = (): M[] => {
    if (src[i] !== '{') throw new MarkupError(`expected { at ${i} in "${src}"`);
    i += 1;
    const body = seq('}');
    if (src[i] !== '}') throw new MarkupError(`unclosed { in "${src}"`);
    i += 1;
    return body;
  };

  const rawGroup = (): string => {
    if (src[i] !== '{') throw new MarkupError(`expected { at ${i} in "${src}"`);
    const end = src.indexOf('}', i);
    if (end < 0) throw new MarkupError(`unclosed { in "${src}"`);
    const v = src.slice(i + 1, end);
    i = end + 1;
    return v;
  };

  /** What ^ or _ applies to: a {group}, a digit run, or one character. */
  const script = (): M[] => {
    if (src[i] === '{') return group();
    const digits = /^\d+/.exec(src.slice(i));
    if (digits) {
      i += digits[0].length;
      return [{ t: 's', v: digits[0] }];
    }
    const ch = src[i];
    if (ch === undefined) throw new MarkupError(`nothing to raise or lower at the end of "${src}"`);
    i += 1;
    return /[A-Za-z]/.test(ch) ? [{ t: 'v', v: ch }] : [{ t: 's', v: ch === '-' ? '−' : ch }];
  };

  const seq = (close: string | null): M[] => {
    const out: M[] = [];
    const text = (v: string) => {
      const last = out[out.length - 1];
      if (last?.t === 's') last.v += v;
      else out.push({ t: 's', v });
    };
    while (i < src.length && src[i] !== close) {
      const ch = src[i];
      if (ch === '\\') {
        const name = /^[a-z]+/.exec(src.slice(i + 1))?.[0] ?? '';
        if (!(COMMANDS as readonly string[]).includes(name)) throw new MarkupError(`unknown command \\${name} in "${src}"`);
        i += 1 + name.length;
        if (name === 'frac') {
          const n = group();
          out.push({ t: 'frac', n, d: group() });
        } else if (name === 'sqrt') out.push({ t: 'sqrt', b: group() });
        else if (name === 'overline') out.push({ t: 'over', b: group() });
        else out.push({ t: 'text', v: rawGroup() });
      } else if (ch === '^' || ch === '_') {
        i += 1;
        out.push({ t: ch === '^' ? 'sup' : 'sub', b: script() });
      } else if (ch === '{') {
        out.push(...group());
      } else if (ch === '}') {
        throw new MarkupError(`unopened } in "${src}"`);
      } else if (/[A-Za-z]/.test(ch)) {
        let run = /^[A-Za-z]+/.exec(src.slice(i))![0];
        i += run.length;
        while (run) {
          const fn = FUNCS.find((f) => run.startsWith(f));
          if (fn) {
            out.push({ t: 'fn', v: fn });
            run = run.slice(fn.length);
          } else {
            out.push({ t: 'v', v: run[0] });
            run = run.slice(1);
          }
        }
      } else {
        i += 1;
        text(ch === '-' ? '−' : ch === '*' ? '×' : ch);
      }
    }
    return out;
  };

  const tree = seq(null);
  if (i < src.length) throw new MarkupError(`unopened } in "${src}"`);
  return tree;
}

/** Reads running text: plain words, $math$ and **key words**. Throws MarkupError on an unclosed $ or **. */
export function parseText(src: string): T[] {
  const out: T[] = [];
  let i = 0;
  let plain = '';
  const flush = () => {
    if (plain) out.push({ t: 'plain', v: plain });
    plain = '';
  };
  while (i < src.length) {
    if (src[i] === '$') {
      const end = src.indexOf('$', i + 1);
      if (end < 0) throw new MarkupError(`unclosed $ in "${src}"`);
      flush();
      out.push({ t: 'math', m: parseMath(src.slice(i + 1, end)) });
      i = end + 1;
    } else if (src.startsWith('**', i)) {
      const end = src.indexOf('**', i + 2);
      if (end < 0) throw new MarkupError(`unclosed ** in "${src}"`);
      flush();
      out.push({ t: 'term', v: src.slice(i + 2, end) });
      i = end + 2;
    } else {
      plain += src[i];
      i += 1;
    }
  }
  flush();
  return out;
}

const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

/** A math tree as plain characters, for matching words and for a line's label. */
export function mathPlain(m: M[]): string {
  return m.map((n) => {
    switch (n.t) {
      case 's': case 'v': case 'fn': case 'text': return n.v;
      case 'sup': {
        const inner = mathPlain(n.b);
        return /^\d+$/.test(inner) ? [...inner].map((d) => SUP[d]).join('') : `^(${inner})`;
      }
      case 'sub': return `_${mathPlain(n.b)}`;
      case 'sqrt': return `√(${mathPlain(n.b)})`;
      case 'over': return mathPlain(n.b);
      case 'frac': return `${mathPlain(n.n)}/${mathPlain(n.d)}`;
    }
  }).join('');
}

const RELATION = '=<>≤≥≠≈≡≅∽';
const SIGN = '+−×÷±';
/** Characters a stretch between relations may hold before it breaks after its signs too: about a 360px column. */
export const MATH_LONG = 30;

/**
 * A line of math cut into pieces that each stay on one line, as TeX breaks inline math, never inside brackets: after a
 * relation, after a comma (a list), and, in a stretch between relations too long for a phone, after a sign.
 * Only a sign with a space after it counts, so a minus sign that starts a number (−6) stays with the number.
 */
export function mathPieces(nodes: M[]): M[][] {
  type Part = { m: M[]; brk: 'rel' | 'sign' | null };
  const parts: Part[] = [{ m: [], brk: null }];
  let depth = 0;
  for (const n of nodes) {
    if (n.t !== 's') {
      parts[parts.length - 1].m.push(n);
      continue;
    }
    let start = 0;
    for (let i = 0; i < n.v.length; i += 1) {
      const ch = n.v[i];
      if (ch === '(' || ch === '[') depth += 1;
      else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
      else if (ch === ' ' && i > 0) {
        const before = n.v[i - 1];
        const brk = depth > 0 ? null : RELATION.includes(before) || before === ',' ? 'rel' : SIGN.includes(before) ? 'sign' : null;
        if (!brk) continue;
        if (i > start) parts[parts.length - 1].m.push({ t: 's', v: n.v.slice(start, i) });
        parts[parts.length - 1].brk = brk;
        parts.push({ m: [], brk: null });
        start = i + 1;
      }
    }
    if (start < n.v.length) parts[parts.length - 1].m.push({ t: 's', v: n.v.slice(start) });
  }

  const pieces: M[][] = [];
  let stretch: Part[] = [];
  const close = () => {
    const long = stretch.map((p) => mathPlain(p.m)).join(' ').length > MATH_LONG;
    let piece: M[] = [];
    stretch.forEach((p, i) => {
      piece.push(...p.m);
      if (i === stretch.length - 1 || long) {
        if (piece.length) pieces.push(piece);
        piece = [];
      } else piece.push({ t: 's', v: ' ' });
    });
    stretch = [];
  };
  for (const p of parts) {
    stretch.push(p);
    if (p.brk === 'rel') close();
  }
  if (stretch.length) close();
  return pieces;
}

/** Running text as plain characters. */
export function plain(src: string): string {
  return parseText(src).map((t) => (t.t === 'math' ? mathPlain(t.m) : t.v)).join('');
}

/** True when the text is only math and spaces: nothing to translate, so no long press. */
export function onlyMath(src: string): boolean {
  return parseText(src).every((t) => t.t === 'math' || (t.t === 'plain' && !/[A-Za-z가-힣]/.test(t.v)));
}
