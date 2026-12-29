// The desert seen through an opening in a wall. Each answered question widens the opening; the light is the morning's
// or the evening's. The author wrote the book in the Arizona desert. On 오늘 the sun is the key that starts the questions:
// it stands above the mesa while there is something to write, and has set once the evening is written. In the pause it
// rises and sets with the breath.
const cactus = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path class="c1" d="M-11 0V-150a11 11 0 0 1 22 0V0zM-11-62h-22a19 19 0 0 1-19-19v-26a9 9 0 0 1 18 0v24a4 4 0 0 0 4 4h19zM11-44h26a19 19 0 0 0 19-19v-42a9 9 0 0 0-18 0v40a4 4 0 0 1-4 4H11z"/><path class="c2" d="M2-160a11 11 0 0 1 9 10V0H2zM47-114a9 9 0 0 1 9 9v42a19 19 0 0 1-19 19H11v-7h24a13 13 0 0 0 12-13z"/></g>`;
const STARS = [[90, 90], [210, 170], [330, 70], [470, 140], [610, 60], [720, 190], [820, 100], [150, 280], [560, 250], [690, 310], [400, 230], [260, 330], [90, 450], [330, 470], [470, 430], [790, 460]];

const SVG = `<svg aria-hidden="true"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset=".72" class="s2"/><stop offset="1" class="s3"/></linearGradient>
<linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g1"/><stop offset="1" class="g2"/></linearGradient></defs>
<rect width="900" height="820" fill="url(#sky)"/>
<g class="stars">${STARS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2.4 : 3.6}"/>`).join('')}</g>
<circle class="sun" cx="590" cy="640" r="74"/>
<path class="m1" d="M0 720c40-6 58-52 92-58 60-8 128-4 168 0 22 4 30 44 58 52 60 10 92-2 126-30 26-22 40-30 78-30h120c30 0 40 38 70 54 60 26 120 10 188 2v160H0z"/>
<path class="m2" d="M0 790c70-40 120-36 190-22 90 18 140 30 230 8 70-18 96-66 150-70 40-2 96-4 128 0 30 6 44 48 84 58 40 8 80 0 118-10v150H0z"/>
<path class="m2s" d="M698 706c30 6 44 48 84 58 40 8 80 0 118-10v150H740c-10-70-20-150-42-198z"/>
<path d="M0 850c160-46 320-30 470-10 170 22 300 0 430-24v384H0z" fill="url(#sand)"/>
<path class="way" d="M512 846c-40 26 70 44 20 82-56 42-190 60-170 122 14 44 96 70 74 150h250c20-96-110-120-112-172-2-50 96-58 104-106 6-42-110-46-92-76z"/>
<path class="dune" d="M0 1010c120-50 210-34 300 24 60 40 90 96 100 166H0z"/><path class="edge" d="M0 1010c120-50 210-34 300 24 60 40 90 96 100 166h-22c-14-62-46-112-96-146C200 1000 110 990 0 1034z"/>
${cactus(176, 1010, 1.25)}${cactus(742, 934, .8)}${cactus(842, 1150, 1.7)}
</svg>`;

export type Sun = 'key' | 'low' | 'set' | 'breath';
export interface Scene {
  /** `over` lies on the picture: 오늘's key, or the pause's words. `sun` is for those two. */
  show(opening: number, light: 'am' | 'pm', sun?: Sun, over?: string): void;
}

export function drawScene(el: HTMLElement): Scene {
  el.innerHTML = `<div class="hole">${SVG}</div><div id="start"></div>`;
  const svg = el.querySelector('svg')!, key = el.querySelector<HTMLElement>('#start')!;
  const wide = matchMedia('(min-width: 861px)'), lying = matchMedia('(min-aspect-ratio: 3/2)');
  let whole = false, breath = false, drawn = '';
  // A phone shows a low band of it, lower still when it lies on its side. 오늘 keeps the sky from the sun up, where the key is; the other screens keep the
  // horizon in the middle, and the pause a tall sky. The style sheet works out the sun's place from the same three numbers.
  const frame = () => {
    const [top, height] = wide.matches ? [0, 1200] : breath ? [250, 760] : whole ? [lying.matches ? 484 : 460, 560] : [470, 560];
    svg.setAttribute('viewBox', `0 ${top} 900 ${height}`);
    svg.setAttribute('preserveAspectRatio', `xMid${whole && !breath ? 'YMin' : 'YMid'} slice`);
    el.style.setProperty('--top', String(top));
    el.style.setProperty('--tall', String(height));
  };
  for (const query of [wide, lying]) query.addEventListener('change', frame);
  frame();
  return {
    show(opening, light, sun, over = '') {
      whole = sun !== undefined;
      breath = sun === 'breath';
      frame();
      el.style.setProperty('--open', String(opening));
      el.dataset.sun = sun ?? 'low';
      if (drawn !== over) key.innerHTML = drawn = over;
      document.documentElement.dataset.light = light;
    },
  };
}
