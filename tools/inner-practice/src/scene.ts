// The picture on top: from a hill with an old road, down to a town by a lake, mountains behind it. It is painted by
// scripts/paint for each hour, under an open or a closed sky, green or under snow; here the sheets are laid over each
// other with the sun between them. The picture is seen through an opening that widens with each answered question. On 오늘
// the sun is the key that starts the questions; in the pause it rises and sets with the breath. At night it is the moon.
import type { Hour, Weather } from './sky';

const SHEETS = import.meta.glob<string>('./scene/*.webp', { eager: true, query: '?url', import: 'default' });
const sheet = (name: string) => SHEETS[`./scene/${name}.webp`];
const SVG = `<svg aria-hidden="true"><image width="900" height="830" preserveAspectRatio="none"/></svg>
<svg aria-hidden="true"><defs><radialGradient id="halo"><stop offset=".36" stop-color="var(--halo)"/><stop offset=".6" stop-color="var(--halo)" stop-opacity=".32"/><stop offset="1" stop-color="var(--halo)" stop-opacity="0"/></radialGradient><radialGradient id="disc"><stop offset=".3" stop-color="var(--core)"/><stop offset="1" stop-color="var(--sun)"/></radialGradient></defs>
<g class="rise"><circle cx="590" cy="640" r="200" fill="url(#halo)" opacity="var(--shine)"/><circle class="sun" cx="590" cy="640" r="74" fill="url(#disc)"/><path fill="#6f7bab" opacity="var(--moon)" d="M540 612c8-20 34-28 46-12s-4 26-20 30-30-4-26-18zM606 592c10-6 24 0 22 10s-18 12-24 4-4-10 2-14zM612 652c12-12 36-8 38 8s-18 30-34 24-14-22-4-32zM556 668c8-4 20 2 18 12s-16 12-22 4-4-12 4-16z"/></g></svg>
<svg aria-hidden="true" class="land"><image width="900" height="1200" preserveAspectRatio="none"/></svg>
<svg aria-hidden="true"><defs><linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--fog)" stop-opacity="0"/><stop offset=".24" stop-color="var(--fog)" stop-opacity=".7"/><stop offset=".46" stop-color="var(--fog)" stop-opacity=".9"/><stop offset=".72" stop-color="var(--fog)" stop-opacity=".4"/><stop offset="1" stop-color="var(--fog)" stop-opacity=".16"/></linearGradient></defs><rect y="590" width="900" height="610" fill="url(#fog)" opacity="0"/></svg><div class="fall"></div>`;
/** How thick the air stands over the valley. */
const FOG: Record<Weather, number> = { clear: 0, clouds: 0, overcast: 0.14, fog: 1, rain: 0.42, snow: 0.3 };

export type Sun = 'key' | 'up' | 'low' | 'breath';
export interface Scene {
  /** `over` lies on the picture: 오늘's key, or the pause's words. `sun` is for those two, and for 오늘 once the evening is written. */
  show(opening: number, sun?: Sun, over?: string): void;
  under(hour: Hour, weather: Weather): void;
}

export function drawScene(el: HTMLElement): Scene {
  el.innerHTML = `<div class="hole">${SVG}</div><div id="start"></div>`;
  const sheets = [...el.querySelectorAll('svg')], [sky, land] = el.querySelectorAll('image'), air = sheets[3].querySelector('rect')!, key = el.querySelector<HTMLElement>('#start')!;
  const wide = matchMedia('(min-width: 861px)'), lying = matchMedia('(min-aspect-ratio: 3/2)');
  let whole = false, breath = false, drawn = '';
  // A phone shows a low band of it, lower still when it lies on its side. 오늘 keeps the sky from the sun up, where the key is; the other screens keep the
  // horizon in the middle, and the pause a tall sky. The style sheet works out the sun's place from the same three numbers.
  const frame = () => {
    const [top, height] = wide.matches ? [0, 1200] : breath ? [250, 760] : whole ? [lying.matches ? 484 : 460, 560] : [470, 560];
    for (const svg of sheets) {
      svg.setAttribute('viewBox', `0 ${top} 900 ${height}`);
      svg.setAttribute('preserveAspectRatio', `xMid${whole && !breath ? 'YMin' : 'YMid'} slice`);
    }
    el.style.setProperty('--top', String(top));
    el.style.setProperty('--tall', String(height));
  };
  for (const query of [wide, lying]) query.addEventListener('change', frame);
  frame();
  const put = (image: SVGImageElement, name: string) => { if (image.getAttribute('href') !== sheet(name)) image.setAttribute('href', sheet(name)); };
  return {
    show(opening, sun, over = '') {
      whole = sun !== undefined;
      breath = sun === 'breath';
      frame();
      el.style.setProperty('--open', String(opening));
      el.dataset.sun = sun ?? 'low';
      if (drawn !== over) key.innerHTML = drawn = over;
    },
    under(hour, weather) {
      Object.assign(document.documentElement.dataset, { light: hour, weather });
      put(sky, `sky-${hour}-${weather === 'clear' || weather === 'clouds' ? weather : 'grey'}`);
      put(land, `land-${hour}-${weather === 'snow' ? 'snow' : 'fair'}`);
      air.setAttribute('opacity', String(FOG[weather]));
    },
  };
}
