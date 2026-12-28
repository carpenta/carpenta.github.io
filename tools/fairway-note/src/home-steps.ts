// The first visit's line about the home screen (v52, the user's call). An iPhone's home-screen app keeps its own storage
// apart from Safari (Apple, WWDC23 "What's new in web apps"): records made in Safari do not follow it there. So the line
// is on the course picker of the first visit, before anything is recorded, and its sheet gives this phone's steps (both
// phones' where it cannot tell). Nothing here makes a request.

export type HomePhone = 'ios' | 'android' | 'other';

/**
 * Whose steps to show, from the User-Agent and the touch points: an iPad asks for the desktop site and says it is a Mac,
 * but a Mac has no touch screen.
 */
export function homePhone(ua: string, touchPoints = 0): HomePhone {
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

/**
 * Opens the steps in `dialog` (#home-steps) for `phone`: the iPhone's with its note that its home-screen app keeps its own
 * records, the Android's, or both. `onSeen` runs on 알겠어요 alone, after the sheet has closed; Escape keeps the line and
 * gives the focus back to `opener`, as the app's other sheets do (WebKit does not focus a button it clicks, so the
 * browser's own return had nothing to go back to).
 */
export function openHomeSteps(dialog: HTMLDialogElement, phone: HomePhone, opener: HTMLElement, onSeen: () => void): void {
  const parts: [string, boolean][] = [['hs-ios', phone !== 'android'], ['hs-android', phone !== 'ios'], ['hs-then', phone !== 'android']];
  for (const [id, shown] of parts) {
    const part = dialog.querySelector<HTMLElement>(`#${id}`);
    if (part) part.hidden = !shown;
  }
  const ok = dialog.querySelector<HTMLButtonElement>('#hs-ok');
  let wasSeen = false;
  const seen = () => {
    wasSeen = true;
    dialog.close();
    onSeen();
  };
  ok?.addEventListener('click', seen, { once: true });
  dialog.addEventListener('close', () => {
    ok?.removeEventListener('click', seen);
    if (!wasSeen) opener.focus();
  }, { once: true });
  dialog.showModal();
}
