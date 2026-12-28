import { describe, expect, it, vi } from 'vitest';
import { screenKeeper, type WakeDeps } from '../src/wake';

function fake(supported = true) {
  const listeners: (() => void)[] = [];
  const released = vi.fn(async () => undefined);
  const request = vi.fn(async () => ({ release: released }));
  const deps = {
    navigator: supported ? { wakeLock: { request } } : {},
    document: { visibilityState: 'visible' as DocumentVisibilityState, addEventListener: (_: 'visibilitychange', l: () => void) => listeners.push(l) },
  };
  const hide = (state: DocumentVisibilityState) => { deps.document.visibilityState = state; listeners.forEach((l) => l()); };
  return { deps: deps as unknown as WakeDeps, request, released, hide };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('keeping the screen on', () => {
  it('asks once while a session is open and lets go when it closes', async () => {
    const { deps, request, released } = fake();
    const keeper = screenKeeper(deps);
    keeper.want(true);
    keeper.want(true);
    await settle();
    expect(request).toHaveBeenCalledTimes(1);
    keeper.want(false);
    await settle();
    expect(released).toHaveBeenCalledTimes(1);
  });

  it('asks again on return to the page, only while still wanted', async () => {
    const { deps, request, hide } = fake();
    const keeper = screenKeeper(deps);
    keeper.want(true);
    await settle();
    hide('hidden');
    hide('visible');
    await settle();
    expect(request).toHaveBeenCalledTimes(2);
    keeper.want(false);
    hide('hidden');
    hide('visible');
    await settle();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('does nothing where the browser has no wake lock or refuses it', async () => {
    expect(() => screenKeeper(fake(false).deps).want(true)).not.toThrow();
    const { deps, request } = fake();
    request.mockRejectedValueOnce(new Error('NotAllowedError'));
    screenKeeper(deps).want(true);
    await settle();
    expect(request).toHaveBeenCalledTimes(1);
  });
});
