// 지난 라운드 (v50): one hole of a round recorded hole by hole, fixed in a sheet of its own. Its par as three chips; the
// clubs as 기록's capsules (드라이버, 티샷 on a par 3; 그린까지, or 세컨 and 어프로치 where the hole was split in 상세; 퍼터);
// the penalties and the mulligans as the menu's steppers; 넣기's foot with the hole's score. Counted with 기록's own
// functions, so a shot taken off goes with its tag and any OB the tag added. Nothing is kept until 완료, and then the
// round goes back to its place through `keep`, with no mark of the fix.
import { hasFinishedHole } from './history';
import { icon } from './icons';
import {
  AREA_LABELS,
  MAX_COUNT,
  PARTS,
  PARS,
  PART_LABELS,
  bump,
  bumpPart,
  formatToPar,
  isPart,
  isSplit,
  partOf,
  played,
  strokes,
  type Hole,
  type Part,
  type Round,
} from './round';
import { h, setText } from './dom';

export interface FixHole {
  round: Round;
  index: number;
  /** The line under the title: the round's day and course. */
  where: string;
  /** Puts the fixed round in its place; false when it could not be saved (the round's window says so). */
  keep: (next: Round) => boolean;
}

type Club = 'driver' | 'approach' | Part | 'putts';
const PENS = ['ob', 'bunker', 'hazard', 'mulligan'] as const;
type Pen = (typeof PENS)[number];

/** 기록's names (main.ts LABELS): the middle count is 그린까지, or its two parts. */
const NAMES: Record<Club | Pen, string> = {
  driver: '드라이버', approach: AREA_LABELS.approach, second: PART_LABELS.second, short: PART_LABELS.short, putts: '퍼터',
  ob: 'OB', bunker: '벙커', hazard: '해저드', mulligan: '멀리건',
};
/** 벙커 is noted only, and a mulligan is not a stroke: the menu's line under the name says so. */
const UNCOUNTED: readonly Pen[] = ['bunker', 'mulligan'];
// 기록's capsule glyphs, and the menu's stepper glyphs.
const PLUS = icon('plus', 24, '', 2.4);
const MINUS = icon('minus', 24, '', 2.4);

const valueOf = (x: Hole, key: Club | Pen): number => (isPart(key) ? partOf(x, key) : x[key]);
/** The count a + adds to: the middle count holds 세컨 and 어프로치 both, within 15. */
const ceilingOf = (x: Hole, key: Club | Pen): number => (isPart(key) || key === 'approach' ? x.approach : x[key]);

/** Opens the fixing of hole `f.index` of a kept round in `dialog` (an empty <dialog>). */
export function openFixHole(dialog: HTMLDialogElement, f: FixHole): void {
  const before = f.round.holes[f.index];
  let hole: Hole = before;
  const clubKeys: Club[] = isSplit(before) ? ['driver', ...PARTS, 'putts'] : ['driver', 'approach', 'putts'];
  const nameOf = (key: Club | Pen) => (key === 'driver' && hole.par === 3 ? '티샷' : NAMES[key]);

  /** The round with this hole as it now stands; the hole it stopped on counts once fixed, as after 라운드 마치기. */
  const fixed = (): Round => {
    const next: Round = { ...f.round, holes: f.round.holes.map((x, i) => (i === f.index ? hole : x)) };
    if (f.index === f.round.current && played(hole)) next.closed = true;
    return next;
  };
  const change = (key: Club | Pen, delta: number) => {
    hole = isPart(key) ? bumpPart(hole, key, delta) : bump(hole, key, delta);
    draw();
  };

  const parButtons = PARS.map((par) => {
    const b = h('button', { type: 'button', 'aria-pressed': 'false' }, String(par));
    b.addEventListener('click', () => {
      hole = { ...hole, par };
      draw();
    });
    return b;
  });
  const parRow = h('div', { class: 'fix-par', role: 'group', 'aria-labelledby': 'fix-par-name' }, h('span', { id: 'fix-par-name' }, 'Par'), ...parButtons);

  // 기록's capsule: the top half adds one, the bottom half takes one off, the count on the midline between them.
  const clubs = clubKeys.map((key) => {
    const name = h('span', { class: 'fix-name', id: `fix-name-${key}` });
    const plus = h('button', { type: 'button', class: 'step plus' });
    plus.innerHTML = `<span>${PLUS}</span>`;
    const minus = h('button', { type: 'button', class: 'step minus' });
    minus.innerHTML = `<span>${MINUS}</span>`;
    const count = h('span', { class: 'count', 'aria-hidden': 'true' });
    const spoken = h('span', { class: 'sr-only' });
    plus.addEventListener('click', () => change(key, 1));
    minus.addEventListener('click', () => change(key, -1));
    const box = h('div', { class: 'fix-club', 'data-key': key }, name,
      h('div', { class: 'pill', role: 'group', 'aria-labelledby': `fix-name-${key}` }, plus, h('span', { class: 'num-row' }, count, spoken), minus));
    return { key, name, plus, minus, count, spoken, box };
  });

  // The menu's stepper (멀리건): − count +, the name and, for what adds no stroke, the line saying so.
  const pens = PENS.map((key) => {
    const name = h('b', { id: `fix-pen-${key}` }, NAMES[key]);
    const minus = h('button', { type: 'button', class: 'step-sm', 'aria-label': `${NAMES[key]} 하나 빼기` });
    minus.innerHTML = icon('minus', 20);
    const out = h('output', { class: 'step-count', 'aria-labelledby': `fix-pen-${key}` });
    const plus = h('button', { type: 'button', class: 'step-sm', 'aria-label': `${NAMES[key]} 하나 더하기` });
    plus.innerHTML = icon('plus', 20);
    minus.addEventListener('click', () => change(key, -1));
    plus.addEventListener('click', () => change(key, 1));
    const row = h('div', { class: 'fix-pen' },
      h('span', { class: 'fix-pen-t' }, name, UNCOUNTED.includes(key) ? h('small', {}, '타수에 넣지 않아요') : ''),
      h('span', { class: 'stepper' }, minus, out, plus));
    return { key, minus, out, plus, row };
  });

  const total = h('p', { id: 'fix-total', class: 'qe-total' });
  const none = h('p', { id: 'fix-none', class: 'muted small', role: 'status', hidden: '' }, '끝낸 홀이 하나는 있어야 저장할 수 있어요.');
  const cancel = h('button', { id: 'fix-cancel', type: 'button', class: 'btn' }, '취소');
  const done = h('button', { id: 'fix-done', type: 'button', class: 'btn primary' }, '완료');

  function draw(): void {
    parButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(PARS[i] === hole.par)));
    for (const c of clubs) {
      const label = nameOf(c.key);
      const n = valueOf(hole, c.key);
      setText(c.name, label);
      setText(c.count, String(n));
      c.count.classList.toggle('zero', n === 0);
      setText(c.spoken, `${label} ${n}`);
      c.plus.setAttribute('aria-label', `${label} 하나 더하기`);
      c.minus.setAttribute('aria-label', `${label} 하나 빼기`);
      c.minus.disabled = n === 0;
      c.plus.disabled = ceilingOf(hole, c.key) >= MAX_COUNT;
    }
    for (const p of pens) {
      const n = hole[p.key];
      setText(p.out, String(n));
      p.minus.disabled = n === 0;
      p.plus.disabled = n >= MAX_COUNT;
    }
    const s = strokes(hole);
    setText(total, played(hole) ? `${s}타 (${formatToPar(s - hole.par)})` : '기록 없음');
    // A round with nothing finished is dropped on reading, so it is not kept.
    const keepable = hasFinishedHole(fixed());
    none.hidden = keepable;
    done.disabled = !keepable;
  }

  done.addEventListener('click', () => {
    const next = fixed();
    if (!hasFinishedHole(next)) return;
    // Closed first, so the focus is back on the hole's column before the round's window is drawn again.
    dialog.close();
    if (JSON.stringify(hole) === JSON.stringify(before)) return;
    f.keep(next);
  });
  cancel.addEventListener('click', () => dialog.close());

  dialog.replaceChildren(
    h('div', { class: 'qe-head' }, h('h2', { id: 'fix-title' }, `${f.index + 1}번 홀 고치기`), h('p', { id: 'fix-where', class: 'muted small' }, f.where)),
    parRow,
    h('div', { class: 'fix-clubs', 'data-n': String(clubs.length) }, ...clubs.map((c) => c.box)),
    h('div', { class: 'fix-pens' }, ...pens.map((p) => p.row)),
    none,
    // 넣기's foot (v49): the score keeps its width, 취소 and 완료 together beside it or under it.
    h('div', { class: 'qe-foot' }, h('div', { class: 'qe-sum' }, total), h('div', { class: 'qe-acts' }, cancel, done)),
  );
  draw();
  dialog.showModal();
}
