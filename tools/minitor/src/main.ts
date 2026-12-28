import './fonts.css';
import './styles.css';
import { demoStatus, FAULTS, type Fault } from './demo.ts';
import { judge, toUnits } from './health.ts';
import { drawLed, installParts } from './parts.ts';
import { createRacks, setText } from './rack.ts';
import type { Status } from './status.ts';

const EVERY = 5_000;
/** Six missed answers in a row. Counted on this device's own clock, which need not agree with the Mac's. */
const SILENT_AFTER = 30_000;

function byId(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (!found) throw new Error(`#${id} is missing`);
  return found;
}

const live = document.documentElement.dataset.source === 'live';
installParts();
byId('answer').querySelector('h1')?.prepend(drawLed());
const racks = createRacks(byId('machine'), byId('services'));
const [clock, host, verdict, problems, unread] = ['clock', 'host', 'verdict', 'problems', 'unread'].map(byId);

const clockTime = (date: Date) => date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

function show(status: Status): void {
  const units = toUnits(status, new Date());
  const result = judge(units);
  racks.update(units);
  setText(host, status.host.name);
  setText(verdict, result.title);
  byId('answer').dataset.level = result.level;
  if (problems.children.length !== result.problems.length) {
    problems.replaceChildren(...result.problems.map(() => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.append(drawLed(), document.createElement('strong'), document.createElement('span'));
      button.addEventListener('click', () => racks.show(button.dataset.unit ?? ''));
      item.append(button);
      return item;
    }));
  }
  result.problems.forEach(({ id, name, note, level }, index) => {
    const button = problems.children[index].firstElementChild as HTMLButtonElement;
    button.dataset.unit = id;
    button.dataset.level = level;
    setText(button.children[1], name);
    setText(button.children[2], note);
  });
  unread.hidden = result.unread.length === 0;
  setText(unread, `확인하지 못한 것: ${result.unread.map(({ name }) => name).join(', ')}`);
}

/** Runs now, then again a while after each round ends, and rests while nobody is looking. */
function keepUp(round: () => void | Promise<void>): () => void {
  let timer = 0;
  let running = false;
  const go = async () => {
    if (running) return;
    running = true;
    clearTimeout(timer);
    await round();
    running = false;
    if (!document.hidden) timer = window.setTimeout(go, EVERY);
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void go();
  });
  void go();
  return () => void go();
}

function startDemo(): void {
  const faults = new Set<Fault>();
  const refresh = () => {
    const now = new Date();
    show(demoStatus(now, faults));
    setText(clock, `${clockTime(now)} 기준`);
  };
  for (const [fault, label] of Object.entries(FAULTS) as [Fault, string][]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      if (!faults.delete(fault)) faults.add(fault);
      button.setAttribute('aria-pressed', String(faults.has(fault)));
      refresh();
    });
    byId('faults').append(button);
  }
  keepUp(refresh);
}

function startLive(): void {
  let heard: { takenAt: string; at: Date } | null = null;
  const started = Date.now();
  setText(verdict, '맥 미니에 묻고 있습니다');
  keepUp(async () => {
    try {
      const response = await fetch('./api/status', { cache: 'no-store', signal: AbortSignal.timeout(8_000) });
      if (!response.ok) throw new Error(`status ${response.status}`);
      const status = (await response.json()) as Status;
      if (status.version !== 1) throw new Error(`unknown version ${status.version}`);
      // An answer with an old time on it means the agent is up but has stopped measuring: that is silence too.
      if (status.takenAt !== heard?.takenAt) {
        heard = { takenAt: status.takenAt, at: new Date() };
        document.body.classList.remove('silent');
        show(status);
        setText(clock, `${clockTime(heard.at)} 기준`);
      }
    } catch (error) {
      console.warn(error);
    }
    if (Date.now() - (heard?.at.getTime() ?? started) < SILENT_AFTER) return;
    document.body.classList.add('silent');
    byId('answer').dataset.level = 'unknown';
    setText(verdict, '맥 미니에서 소식이 없습니다');
    problems.replaceChildren();
    unread.hidden = false;
    setText(unread, heard ? `${clockTime(heard.at)}에 마지막으로 들었습니다. 아래는 그때의 값입니다.` : '맥 미니가 켜져 있는지, Minitor가 돌고 있는지 확인해 주세요.');
  });
}

if (live) startLive();
else startDemo();
