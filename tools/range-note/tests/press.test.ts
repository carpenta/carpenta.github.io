import { describe, expect, it, vi } from 'vitest';
import { showPresses } from '../src/press';

// iOS Safari applies :active to a tapped element only where a touch listener is on it or above it (WebKit bug 138816,
// open since 2014), so without one the metal keys never sink under a thumb on an iPhone (v26).
describe('showing a key pressed under a finger (v26)', () => {
  it('listens for touches on the page once, passively, doing nothing with them', () => {
    const target = { addEventListener: vi.fn() };
    showPresses(target as unknown as EventTarget);
    expect(target.addEventListener).toHaveBeenCalledTimes(1);
    const [type, listener, options] = target.addEventListener.mock.calls[0];
    expect(type).toBe('touchstart');
    expect(options).toEqual({ passive: true });
    const event = { preventDefault: vi.fn(), stopPropagation: vi.fn() };
    (listener as (e: unknown) => void)(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });
});
