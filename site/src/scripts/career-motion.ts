import type { DrawingId } from '../data/types';
import { randomFrom, range, shuffle, spread } from '../lib/drawings';
import { clamp, ease, mix, SCENES, type Brush } from '../lib/scenes';

/**
 * 스크롤이 곧 시간인 첫 화면. 스크롤한 만큼 세로 노선이 자라 원을 하나씩 지나고, 그림 다섯 장이 진행된다.
 * HomePage가 움직임 줄이기 설정이 아닐 때만 <html>에 .motion을 붙이고, 이 파일은 그때만 일한다.
 * 스크립트가 돌지 않으면 빌드 때 그린 노선과 그림이 그대로 보인다.
 */
const root = document.documentElement;
/** 노선이 자라는 자리. 화면 높이에 대한 비율이다. */
const FRONT = 0.66;
const PIXELS = Math.min(2, window.devicePixelRatio || 1);
/** 장면이 화면에 멈추는 크기. story.css의 조건과 같다. */
const roomy = window.matchMedia('(min-width: 861px) and (min-height: 620px)');

const strokeOf = (scope: Element, selector: string) => {
  const el = scope.querySelector(selector);
  return el ? getComputedStyle(el).stroke : '#000';
};
const hidden = <K extends 'canvas' | 'div' | 'span'>(tag: K, className = '') => {
  const el = document.createElement(tag);
  el.className = className;
  el.setAttribute('aria-hidden', 'true');
  return el;
};

/* ---------- 세로 노선 ---------- */

const WIDTH = 72;
const STRANDS = 14;

function makeCable(career: HTMLElement) {
  const random = randomFrom(743915608);
  const strands = range(STRANDS).map((k) => ({
    wide: 3.5 + random() * 3.5,
    narrow: 1.5 + random() * 2.5,
    phase1: random() * 6.28,
    phase2: random() * 6.28,
    length1: 190 / (1 + (k % 2) * 0.5) / 6.283,
    length2: 190 / (1.6 + (k % 3) * 0.4) / 6.283,
    tone: k % 5,
  }));
  /** 원이 있는 곳. offset은 그 요소의 위에서 원 가운데까지, y는 경력 전체에서의 자리. */
  const rings = [...career.querySelectorAll<HTMLElement>('[data-year]')].map((el) => ({ el, year: Number(el.dataset.year), offset: 0, y: 0 }));
  // 원마다 가닥이 모이는 순서가 다르다. 모두 원 안(±4.6)이다.
  const places = rings.map(() => shuffle(STRANDS, random).map((place) => spread(place, STRANDS) * 4.6));

  const canvas = hidden('canvas', 'cable');
  const years = hidden('div', 'years');
  const year = years.appendChild(hidden('span'));
  career.prepend(canvas, years);
  career.classList.add('cabled');
  const ctx = canvas.getContext('2d');
  let tones: string[] = [];

  return {
    /** 색은 테마가, 크기와 원의 자리는 화면이 바뀔 때만 다시 읽는다. */
    measure() {
      tones = range(5).map((tone) => strokeOf(career, `.rope .s${tone}`));
      for (const ring of rings) {
        const style = getComputedStyle(ring.el, '::before');
        ring.offset = parseFloat(style.top) + parseFloat(style.height) / 2;
      }
      const style = getComputedStyle(rings[0].el, '::before');
      const centre = rings[0].el.getBoundingClientRect().left - career.getBoundingClientRect().left + parseFloat(style.left) + parseFloat(style.width) / 2;
      const height = Math.round(window.innerHeight * 1.6);
      canvas.width = WIDTH * PIXELS;
      canvas.height = height * PIXELS;
      canvas.style.cssText = `left: ${centre - WIDTH / 2}px; width: ${WIDTH}px; height: ${height}px`;
      years.style.left = `${centre - 84}px`;
    },
    draw(speed: number) {
      const box = career.getBoundingClientRect();
      const view = window.innerHeight;
      if (!ctx || box.top > view || box.bottom < 0) return;
      for (const ring of rings) ring.y = ring.el.getBoundingClientRect().top - box.top + ring.offset;
      const first = rings[0].y;
      const last = rings[rings.length - 1].y;
      const front = view * FRONT - box.top;

      let passed = -1;
      rings.forEach((ring, i) => {
        if (ring.y <= front) passed = i;
        ring.el.classList.toggle('on', ring.y <= front);
      });
      const current = rings[Math.max(passed, 0)];
      const next = rings[Math.min(passed + 1, rings.length - 1)];
      year.textContent = String(Math.floor(next.y > current.y ? mix(current.year, next.year, clamp((front - current.y) / (next.y - current.y))) : current.year));
      years.style.top = `${first - 11}px`;
      years.style.height = `${last - first + 22}px`;
      years.classList.toggle('on', passed >= 0);

      const height = canvas.height / PIXELS;
      const top = clamp((-box.top - view * 0.3) / (box.height - height)) * (box.height - height);
      canvas.style.transform = `translateY(${top}px)`;
      ctx.setTransform(PIXELS, 0, 0, PIXELS, 0, -top * PIXELS);
      ctx.clearRect(0, top, WIDTH, height);

      // 폰에서는 첫 화면의 세로 노선이 첫 원까지 내려오므로 그 원에서 시작한다.
      const lead = window.innerWidth > 860 ? 81 : 0;
      const from = Math.max(top, first - lead);
      const to = Math.min(top + height, box.height);
      const flow = window.scrollY * 0.006;
      const swell = 1 + speed * 0.9;
      /** 그 높이에서 k번째 가닥이 놓이는 자리. 원에 가까울수록 원 안으로 모인다. */
      const levelAt = (y: number) => {
        let i = 0;
        while (i < rings.length && rings[i].y <= y) i++;
        const above = rings[i - 1];
        const below = rings[i];
        const gap = above && below ? below.y - above.y : 400;
        const gather = Math.max(20, Math.min(44, gap * 0.2));
        const loose = swell * (above ? ease((y - above.y) / gather) : 1) * (below ? ease((below.y - y) / gather) : 1);
        const share = above && below ? ease((y - above.y) / gap) : above ? 0 : 1;
        const a = places[Math.max(0, i - 1)];
        const b = places[Math.min(rings.length - 1, i)];
        return {
          y,
          x: (k: number) => {
            const { wide, narrow, length1, length2, phase1, phase2 } = strands[k];
            return WIDTH / 2 + mix(a[k], b[k], share)
              + loose * (wide * Math.sin(y / length1 + phase1 + flow) + narrow * Math.sin(y / length2 + phase2 - flow * 0.7));
          },
        };
      };

      const heights = [to, ...rings.map((ring) => ring.y).filter((y) => y > from && y < to)];
      for (let y = from; y < to; y += 6) heights.push(y);
      const levels = heights.sort((a, b) => a - b).map(levelAt);
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 0.9;
      ctx.lineJoin = 'round';
      tones.forEach((tone, t) => {
        ctx.strokeStyle = tone;
        ctx.beginPath();
        strands.forEach((strand, k) => {
          if (strand.tone === t) levels.forEach(({ y, x }, i) => (i ? ctx.lineTo(x(k), y) : ctx.moveTo(x(k), y)));
        });
        ctx.stroke();
      });

      // 스크롤을 앞질러 노선을 타고 내려가는 점들.
      const spacing = 170;
      ctx.fillStyle = tones[0];
      ctx.beginPath();
      for (let n = 0; n * spacing < last - first; n++) {
        const y = first + ((n * spacing + window.scrollY * 1.3) % (last - first));
        if (y < from || y > Math.min(front, to)) continue;
        const x = levelAt(y).x((n * 5) % STRANDS);
        ctx.moveTo(x + 2.3, y);
        ctx.arc(x, y, 2.3, 0, 7);
      }
      ctx.fill();

      // 아직 가지 않은 쪽은 옅게, 처음과 끝은 흘러 나가듯 사라지게 한다.
      const fade = (start: number, end: number, before: number, after: number) => {
        const shade = ctx.createLinearGradient(0, start, 0, end);
        shade.addColorStop(0, `rgba(0, 0, 0, ${before})`);
        shade.addColorStop(1, `rgba(0, 0, 0, ${after})`);
        ctx.fillStyle = shade;
        ctx.fillRect(0, top, WIDTH, height);
      };
      ctx.globalCompositeOperation = 'destination-in';
      fade(front - 30, front + 50, 1, 0.2);
      if (from < first) fade(first - lead, first - lead * 0.4, 0, 1);
      if (to > last) fade(mix(last, box.height, 0.25), box.height, 1, 0);
    },
  };
}

/* ---------- 그림 ---------- */

function makePicture(chapter: HTMLElement) {
  const scene = chapter.querySelector<HTMLElement>('.scene');
  const stage = chapter.querySelector<HTMLElement>('.stage');
  const figure = chapter.querySelector<HTMLElement>('.chapter-figure');
  const pic = chapter.querySelector<HTMLElement>('.pic');
  const svg = pic?.querySelector('svg');
  const canvas = hidden('canvas');
  const ctx = canvas.getContext('2d');
  if (!scene || !stage || !figure || !pic || !svg || !ctx) return null;
  const draw = SCENES[pic.dataset.picture as DrawingId]();
  pic.prepend(canvas);
  pic.classList.add('live');

  let brush: Brush = { ctx, mark: '', alert: '', lit: '' };
  let pin = 0;
  /** 지금 보이는 진행. 화면 밖이면 -1이고, 스크롤한 자리를 조금 늦게 따라간다. */
  let shown = -1;

  return {
    measure() {
      brush = { ctx, mark: strokeOf(svg, '.k'), alert: strokeOf(svg, '.r'), lit: strokeOf(svg, '.yl') };
      // 화면보다 큰 장면은 멈추면 아래가 잘리므로 그냥 흘러가게 둔다.
      scene.classList.toggle('free', !roomy.matches || stage.offsetHeight > window.innerHeight - 32);
      pin = Math.max(16, (window.innerHeight - stage.offsetHeight) / 2);
      stage.style.setProperty('--pin', `${pin}px`);
      canvas.width = Math.round(pic.clientWidth * PIXELS);
      canvas.height = Math.round(pic.clientHeight * PIXELS);
      shown = -1;
    },
    /** 아직 따라가는 중이면 true. */
    draw(elapsed: number): boolean {
      const view = window.innerHeight;
      const box = pic.getBoundingClientRect();
      if (box.bottom < -40 || box.top > view + 40) {
        figure.classList.remove('waiting');
        shown = -1;
        return false;
      }
      const track = scene.getBoundingClientRect();
      figure.style.setProperty('--away', (1 - ease((view * 1.02 - box.top) / (view * 0.62))).toFixed(3));
      const target = clamp(scene.classList.contains('free')
        ? (view * 0.95 - box.top) / (view * 0.52 + box.height / 2)
        : (pin - track.top + view * 0.55) / (track.height - stage.offsetHeight + view * 0.43));
      if (target === shown) return false;
      shown = shown < 0 ? target : mix(shown, target, 1 - Math.exp(-elapsed / 90));
      if (Math.abs(target - shown) < 0.0008) shown = target;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 450, 0, 0);
      draw(brush, shown);
      pic.style.setProperty('--late', String(ease((shown - 0.84) / 0.14)));
      pic.dataset.progress = shown.toFixed(3);
      return shown !== target;
    },
  };
}

/* ---------- 스크롤에 잇기 ---------- */

function start(career: HTMLElement) {
  const cable = makeCable(career);
  const pictures = [...career.querySelectorAll<HTMLElement>('.chapter')].map(makePicture).filter((picture) => picture !== null);
  const route = document.querySelector<HTMLElement>('.route');
  let queued = 0;
  let last = 0;
  let scrolled = window.scrollY;
  let speed = 0;

  const frame = (now: number) => {
    queued = 0;
    const elapsed = last ? Math.max(1, Math.min(64, now - last)) : 16;
    last = now;
    const rush = clamp(Math.abs(window.scrollY - scrolled) / elapsed / 3);
    scrolled = window.scrollY;
    speed = mix(speed, rush, 1 - Math.exp(-elapsed / 140));
    if (speed < 0.004) speed = 0;

    route?.style.setProperty('--leave', clamp(scrolled / (route.offsetTop + route.offsetHeight)).toFixed(3));
    cable.draw(speed);
    const moving = pictures.map((picture) => picture.draw(elapsed)).some(Boolean);
    if (moving || speed > 0) queue();
    else last = 0;
  };
  const queue = () => { queued ||= requestAnimationFrame(frame); };
  const measure = () => {
    pictures.forEach((picture) => picture.measure());
    cable.measure();
    queue();
  };

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', measure);
  new MutationObserver(measure).observe(root, { attributeFilter: ['data-theme'] });
  // 글꼴이 늦게 오거나 기술 설명을 펼치면 높이가 바뀐다.
  new ResizeObserver(measure).observe(career);
}

const career = document.querySelector<HTMLElement>('.career');
if (career && root.classList.contains('motion')) start(career);
