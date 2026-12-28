// Keys seen pressed under a finger (v26). iOS Safari sets :active on a tapped element only where a touch listener is on
// it or above it (WebKit bug 138816, open since 2014: https://bugs.webkit.org/show_bug.cgi?id=138816), so without one
// the metal keys (v17) never sink into their gap under a thumb on an iPhone, though they do under a mouse. One passive
// listener on the page that does nothing is the fix: it never holds a scroll and never stops a tap.

const nothing = (): void => undefined;

/** Listens for touches on `target` (the page), passively and to no end, so the phone shows a key pressed. */
export function showPresses(target: EventTarget): void {
  target.addEventListener('touchstart', nothing, { passive: true });
}
