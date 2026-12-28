/**
 * Keeps the phone screen on while a session is open, so it does not lock between balls (Fairway Note's wake lock).
 * Uses the Screen Wake Lock API where it exists and quietly does nothing elsewhere: a refused or missing lock only
 * means the screen may turn off as usual. The browser drops the lock when the page is hidden, so it is asked for again
 * on return while still wanted.
 */

interface Sentinel {
  release(): Promise<void>;
}

export interface WakeDeps {
  navigator: { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } };
  document: {
    visibilityState: DocumentVisibilityState;
    addEventListener(type: 'visibilitychange', listener: () => void): void;
  };
}

export interface ScreenKeeper {
  /** Whether the screen should stay on now. */
  want(on: boolean): void;
}

export function screenKeeper(deps: WakeDeps = { navigator, document } as unknown as WakeDeps): ScreenKeeper {
  const wakeLock = deps.navigator.wakeLock;
  if (!wakeLock || typeof wakeLock.request !== 'function') return { want: () => undefined };
  let wanted = false;
  let lock: Sentinel | null = null;
  let asking = false;

  const request = async () => {
    if (lock || asking) return;
    asking = true;
    try {
      const next = await wakeLock.request('screen');
      if (wanted && deps.document.visibilityState === 'visible') lock = next;
      else void next.release().catch(() => {});
    } catch {
      // Not allowed (battery saver, no user activation, permissions policy): leave the screen as is.
    } finally {
      asking = false;
    }
  };

  const release = () => {
    const current = lock;
    lock = null;
    void current?.release().catch(() => {});
  };

  deps.document.addEventListener('visibilitychange', () => {
    if (wanted && deps.document.visibilityState === 'visible') void request();
    else release();
  });

  return {
    want(on) {
      wanted = on;
      if (on && deps.document.visibilityState === 'visible') void request();
      else if (!on) release();
    },
  };
}
