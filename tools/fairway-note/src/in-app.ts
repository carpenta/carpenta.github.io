// In-app browsers (v47 for KakaoTalk, v55 for six more apps). A link tapped in a messenger, a portal's app or a social
// app opens in that app's own browser, and an app's web view keeps its own storage: rounds kept there do not show in
// the phone's Chrome or Safari, nor in the app on the home screen, and a web view cannot add the page to the home
// screen. So the first visit there says so once, with the way out to the phone's browser.
//
// Each app is told by the mark its browser adds to the User-Agent. KakaoTalk's developer documents name "KAKAOTALK",
// and its Talk Channel FAQ advises guiding people to an external browser, so its notice gives the steps in KakaoTalk's
// own menu. The other apps' menus differ by app and version and are not documented, so theirs says what the item is
// called in general, and every notice can copy the page's address to paste into Chrome or Safari. No app's URL scheme
// for opening an outside browser is used: the page never moves on its own. Nothing here makes a request.

export type InAppName = 'kakao' | 'naver' | 'band' | 'instagram' | 'facebook' | 'line' | 'daum';
export type InAppPhone = 'android' | 'ios' | 'other';
export interface InAppBrowser { app: InAppName; phone: InAppPhone }

/** Each app as Koreans call it. */
export const IN_APP_NAMES: Readonly<Record<InAppName, string>> = {
  kakao: '카카오톡', naver: '네이버', band: '밴드', instagram: '인스타그램', facebook: '페이스북', line: '라인', daum: '다음',
};

/**
 * The marks, in the order they are tried: KakaoTalk first, as before; Instagram before Facebook, whose code it runs on.
 * Each is matched as a word with its separator (NAVER's "(inapp;", BAND's and Line's "/"), so a browser of the same
 * company (NAVER's Whale) or a word that starts the same way is not taken for one.
 */
const MARKS: [InAppName, RegExp][] = [
  ['kakao', /KAKAOTALK/i],
  ['naver', /\bNAVER\(inapp;/],
  ['band', /\bBAND\//],
  ['instagram', /\bInstagram\s/],
  ['facebook', /\bFBAN\/|\bFBAV\/|\bFB_IAB\//],
  ['line', /\bLine\//],
  ['daum', /\bDaumApps\//],
];

/** Which app's in-app browser this is, and on which phone, from its User-Agent; null in a browser of its own. */
export function inAppBrowser(ua: string): InAppBrowser | null {
  const app = MARKS.find(([, mark]) => mark.test(ua))?.[0];
  if (!app) return null;
  const phone: InAppPhone = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) ? 'ios' : 'other';
  return { app, phone };
}

/** The notice's title. KakaoTalk's as since v47; the others name the app, so "다음" cannot be read as "next". */
export function inAppTitle(app: InAppName): string {
  return app === 'kakao' ? '카카오톡 안에서 열었어요' : `${IN_APP_NAMES[app]} 앱 안에서 열었어요`;
}

/** The address to paste into the phone's browser: this page as it was opened, without a fragment. */
export function pageAddress(href: string): string {
  const url = new URL(href);
  url.hash = '';
  return url.href;
}

/**
 * Opens the notice in `dialog` (#in-app) for `browser`: its title, and KakaoTalk's menu steps for that phone (both
 * phones' when it cannot tell) or the general steps for another app. 주소 복사 puts `address` on the clipboard, or shows
 * it to select where the clipboard cannot be written. `onClose` runs once, however the notice is put away (알겠어요, or
 * Escape), so it is not shown again.
 */
export function openInAppNotice(dialog: HTMLDialogElement, browser: InAppBrowser, address: string, onClose: () => void): void {
  const { app, phone } = browser;
  const part = (id: string) => dialog.querySelector<HTMLElement>(`#${id}`)!;
  part('ia-title').textContent = inAppTitle(app);
  const steps: [string, boolean][] = [
    ['ia-kakao-android', app === 'kakao' && phone !== 'ios'],
    ['ia-kakao-ios', app === 'kakao' && phone !== 'android'],
    ['ia-other', app !== 'kakao'],
  ];
  for (const [id, shown] of steps) part(id).hidden = !shown;
  const status = part('ia-status');
  const url = part('ia-url');
  const showAddress = () => {
    url.textContent = address;
    url.hidden = false;
    status.textContent = '복사하지 못했어요. 아래 주소를 길게 눌러 복사하세요.';
    const range = document.createRange();
    range.selectNodeContents(url);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };
  part('ia-copy').addEventListener('click', async () => {
    if (typeof navigator.clipboard?.writeText !== 'function') return showAddress();
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = '주소를 복사했어요. Chrome·Safari의 주소 칸에 붙여 넣으세요.';
    } catch {
      showAddress();
    }
  });
  part('ia-ok').addEventListener('click', () => dialog.close(), { once: true });
  dialog.addEventListener('close', onClose, { once: true });
  dialog.showModal();
}
