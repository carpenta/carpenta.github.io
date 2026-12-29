// Adding the app to the phone's home screen. An iPhone keeps a home-screen app's storage apart from Safari's, so the
// steps are offered before the first record is written.
export type Phone = 'ios' | 'android' | 'other';

/** An iPad asks for the desktop site and says it is a Mac, but a Mac has no touch screen. */
export function phoneOf(ua: string, touchPoints = 0): Phone {
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1)) return 'ios';
  return /Android/i.test(ua) ? 'android' : 'other';
}

export const STEPS: Record<Phone, readonly string[]> = {
  ios: ['사파리에서 이 페이지를 열고 공유 버튼을 누릅니다.', '‘홈 화면에 추가’를 고릅니다.', '오른쪽 위의 ‘추가’를 누릅니다.'],
  android: ['크롬 오른쪽 위의 메뉴(점 세 개)를 누릅니다.', '‘홈 화면에 추가’ 또는 ‘앱 설치’를 고릅니다.', '안내에 따라 설치합니다.'],
  other: ['휴대폰의 사파리나 크롬에서 이 주소를 엽니다.', '공유 버튼이나 메뉴에서 ‘홈 화면에 추가’를 고릅니다.'],
};

export const installed = (): boolean => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

interface InstallPrompt extends Event { prompt(): Promise<unknown> }
let waiting: InstallPrompt | null = null;
/** Chrome offers its own install sheet once; it is held until the reader asks for it. */
export function holdInstallPrompt(changed: () => void): void {
  window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); waiting = event as InstallPrompt; changed(); });
  window.addEventListener('appinstalled', () => { waiting = null; changed(); });
}
export const canPrompt = (): boolean => waiting !== null;
export async function promptInstall(): Promise<void> { const p = waiting; waiting = null; await p?.prompt(); }
