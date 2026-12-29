// The part of the window left above the on-screen keyboard. iOS lays the page out under the keyboard and moves it, so a
// question's screen takes its height and place from the visual viewport and its buttons stay above the keys.
export function followViewport(root: HTMLElement, body: HTMLElement): void {
  const vv = window.visualViewport;
  if (!vv) return;
  let width = 0;
  let full = 0;
  const place = () => {
    if (vv.scale > 1.01) return; // Zoomed in by the reader: leave the page where they put it.
    if (vv.width !== width) { width = vv.width; full = 0; }
    full = Math.max(full, vv.height);
    root.style.setProperty('--vh', `${Math.round(vv.height)}px`);
    root.style.setProperty('--vt', `${Math.round(vv.offsetTop)}px`);
    const keys = full - vv.height > 120 && document.activeElement instanceof HTMLTextAreaElement;
    if (keys === body.classList.contains('keys')) return;
    body.classList.toggle('keys', keys);
    if (keys) requestAnimationFrame(() => document.activeElement?.scrollIntoView({ block: 'nearest' }));
  };
  vv.addEventListener('resize', place);
  vv.addEventListener('scroll', place);
  place();
}
