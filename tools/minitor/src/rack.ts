// Draws the units as the fronts of rack equipment and keeps them up to date in place, so an open drawer stays open and
// the focus stays where it is. Names come from the Mac, so every text goes in as text, never as markup.
import type { Kind, Level, Unit } from './health.ts';
import { drawMini } from './mini.ts';
import { drawCaddy, drawDrive, drawLed, drawLouvres, drawScale } from './parts.ts';
import { HISTORY_LENGTH } from './status.ts';
import { drawing, shape } from './svg.ts';

function element<Name extends keyof HTMLElementTagNameMap>(name: Name, className = '', text = ''): HTMLElementTagNameMap[Name] {
  const made = document.createElement(name);
  if (className) made.className = className;
  if (text) made.textContent = text;
  return made;
}

/** Sets a text only when it changed: a screen reader reads the verdict out each time it is set. */
export function setText(target: Element, text: string): void {
  if (target.textContent !== text) target.textContent = text;
}

/** A front that changes with the numbers. Each kind of unit has the one its equipment would have. */
interface Front {
  node: Element;
  update?: (unit: Unit) => void;
}

const glass = (...inside: Element[]): HTMLElement => {
  const made = element('span', 'front glass');
  made.setAttribute('aria-hidden', 'true');
  made.append(...inside);
  return made;
};

const box = (x: number, y: number, width: number, height: number) =>
  `M${x.toFixed(2)} ${y.toFixed(2)}h${width.toFixed(2)}v${height.toFixed(2)}h${(-width).toFixed(2)}z`;

/** The last hour, a hair-thin stroke for each reading over a scale in minutes, ending in a point that is now. With
 * `below`, a second set hangs from the same line. */
function hour(): Front {
  const plot = element('span', 'plot');
  const svg = drawing('hour', HISTORY_LENGTH, 100);
  svg.setAttribute('preserveAspectRatio', 'none');
  const levels = shape(svg, 'path', { class: 'levels' });
  // Every second stroke is a path of its own, left out where the glass is too narrow to keep them apart.
  const strokes = (name: string) => [shape(svg, 'path', { class: name }), shape(svg, 'path', { class: `${name} between` })];
  const [below, above, line] = [strokes('below'), strokes('above'), shape(svg, 'polyline', { class: 'line' })];
  const now = element('i', 'now');
  plot.append(svg, now);
  return {
    node: glass(plot, drawScale(60)),
    update: ({ trace }) => {
      if (!trace) return;
      const floor = trace.below ? 68 : 100;
      const reach = (value: number, room: number) => Math.min(1, value / trace.top) * room;
      const start = HISTORY_LENGTH - trace.values.length;
      const draw = (paths: SVGElement[], values: number[], y: (value: number) => number) => paths.forEach((path, odd) =>
        path.setAttribute('d', values.map((value, index) => (index % 2 === odd ? `M${start + index + 0.5} ${floor}V${y(value).toFixed(1)}` : '')).join('')));
      levels.setAttribute('d', [0.25, 0.5, 0.75, 1].map((share) => `M0 ${floor - reach(trace.top * share, floor - 6)}H${HISTORY_LENGTH}`).join(''));
      draw(above, trace.values, (value) => floor - reach(value, floor - 6));
      draw(below, trace.below ?? [], (value) => floor + reach(value, 30));
      line.setAttribute('points', trace.values.map((value, index) => `${start + index + 0.5},${(floor - reach(value, floor - 6)).toFixed(1)}`).join(' '));
      now.hidden = trace.values.length === 0;
      now.style.top = `${floor - reach(trace.values.at(-1) ?? 0, floor - 6)}%`;
    },
  };
}

/** What fills up, as marks that light one by one, column after column from the left, over a scale in hundredths. */
function fill(columns: number, rows: number, mark: (column: number, row: number) => string): Front {
  const svg = drawing('marks', columns, rows);
  svg.setAttribute('preserveAspectRatio', 'none');
  const [free, used, edge] = [shape(svg, 'path', { class: 'free' }), shape(svg, 'path', { class: 'used' }), shape(svg, 'path', { class: 'edge' })];
  const marks = Array.from({ length: columns * rows }, (_, index) => mark(Math.floor(index / rows), index % rows));
  return {
    node: glass(svg, drawScale(50)),
    update: ({ fill: share = 0 }) => {
      const lit = Math.round(share * marks.length);
      used.setAttribute('d', marks.slice(0, lit).join(''));
      free.setAttribute('d', marks.slice(lit).join(''));
      edge.setAttribute('d', marks.slice(Math.max(0, lit - rows), lit).join(''));
    },
  };
}

/** Memory is a row of 96 marks with a longer one every eighth; a disk is a map of 360 blocks. */
const memory = () => fill(96, 1, (column) => box(column + 0.2, column % 8 === 0 ? 0 : 0.2, 0.6, column % 8 === 0 ? 1 : 0.8));
const disk = () => fill(60, 6, (column, row) => box(column + 0.1, row + 0.11, 0.8, 0.78));

function still(className: string, drawn: Element): Front {
  const node = element('span', `front ${className}`);
  node.setAttribute('aria-hidden', 'true');
  node.append(drawn);
  return { node };
}

const FRONTS: Record<Kind, () => Front> = {
  host: () => still('bay', drawMini()),
  cpu: hour,
  memory,
  disk,
  network: hour,
  docker: () => still('window', drawCaddy()),
  container: () => still('window', drawCaddy()),
  program: () => still('', drawLouvres()),
  backup: () => still('window', drawDrive()),
  updates: () => still('', drawLouvres()),
};

/** Said beside the reading, so a light's colour is never the only sign. */
const SAID: Partial<Record<Level, string>> = { warn: '확인 필요', down: '확인 필요' };

function createUnit(id: string, kind: Kind) {
  const root = element('li', 'unit');
  root.dataset.kind = kind;
  const button = element('button', 'face');
  button.type = 'button';
  const tray = element('div', 'tray');
  tray.id = `tray-${id.replace(/[^\w-]/g, '_')}`;
  button.setAttribute('aria-controls', tray.id);

  const front = FRONTS[kind]();
  const [name, sub, reading, flag] = [element('span', 'name'), element('span', 'sub'), element('span', 'reading'), element('span', 'flag')];
  const [who, what] = [element('span', 'who'), element('span', 'what')];
  who.append(name, sub);
  what.append(reading, flag);
  button.append(drawLed(), who, front.node, what);
  const heading = element('h3');
  heading.append(button);

  const inside = element('div', 'inside');
  const note = element('p', 'note');
  const rows = element('dl');
  inside.append(note);
  let large: Front | null = null;
  if (kind === 'cpu' || kind === 'network') {
    large = hour();
    const figure = element('figure');
    const axis = element('div', 'axis');
    axis.append(...['60분 전', '30분 전', '지금'].map((text) => element('span', '', text)));
    figure.append(large.node, axis, element('figcaption', '', kind === 'cpu' ? '지난 한 시간의 사용률' : '지난 한 시간의 속도. 선 위는 받기, 아래는 보내기입니다.'));
    inside.append(figure);
  }
  inside.append(rows);
  tray.append(inside);
  root.append(heading, tray);

  const setOpen = (open: boolean) => {
    root.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    tray.inert = !open;
  };
  setOpen(false);
  const behavior = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  button.addEventListener('click', async () => {
    setOpen(!root.classList.contains('open'));
    // A drawer that opens below the edge of a phone would look as if nothing had happened.
    await Promise.allSettled(tray.getAnimations().map(({ finished }) => finished));
    if (root.classList.contains('open')) root.scrollIntoView({ block: 'nearest', behavior: behavior() });
  });

  return {
    root,
    update(unit: Unit) {
      root.dataset.level = unit.level;
      setText(name, unit.name);
      name.title = unit.name;
      setText(sub, unit.sub);
      setText(flag, SAID[unit.level] ?? '');
      setText(reading, unit.reading);
      setText(note, unit.note);
      front.update?.(unit);
      large?.update?.(unit);
      const cells = unit.rows.flatMap(([term, value]) => [term, value]);
      if (rows.children.length !== cells.length) rows.replaceChildren(...cells.map((_, index) => element(index % 2 === 0 ? 'dt' : 'dd')));
      cells.forEach((text, index) => setText(rows.children[index], text));
    },
    show() {
      setOpen(true);
      root.scrollIntoView({ block: 'center', behavior: behavior() });
      button.focus({ preventScroll: true });
    },
  };
}

const MACHINE: readonly Kind[] = ['host', 'cpu', 'memory', 'disk', 'network'];

export function createRacks(machine: HTMLElement, services: HTMLElement) {
  const drawn = new Map<string, ReturnType<typeof createUnit>>();
  return {
    update(units: Unit[]): void {
      const ids = new Set(units.map(({ id }) => id));
      for (const [id, { root }] of drawn) {
        if (ids.has(id)) continue;
        root.remove();
        drawn.delete(id);
      }
      const next = new Map([[machine, machine.firstElementChild], [services, services.firstElementChild]]);
      for (const unit of units) {
        let item = drawn.get(unit.id);
        if (!item) drawn.set(unit.id, (item = createUnit(unit.id, unit.kind)));
        item.update(unit);
        const rack = MACHINE.includes(unit.kind) ? machine : services;
        const place = next.get(rack) ?? null;
        if (item.root === place) next.set(rack, place.nextElementSibling);
        else rack.insertBefore(item.root, place);
      }
    },
    show: (id: string) => drawn.get(id)?.show(),
  };
}
