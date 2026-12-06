import { describe, expect, it } from 'vitest';
import { IN_APP_NAMES, inAppBrowser, inAppTitle, pageAddress } from '../src/in-app';

// v47: KakaoTalk's in-app browser tells itself by "KAKAOTALK" in its User-Agent (as KakaoTalk's developer documents say);
// the notice shows the steps of that phone's KakaoTalk menu. v55: six more apps whose links open in their own browser,
// each told by the mark its in-app browser adds to the User-Agent. The strings below are written in the shape each app
// is known to send; the real phones are checked by hand (docs/HANDOFF.md).
const KAKAO_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0.6367.82 Mobile Safari/537.36;KAKAOTALK 2410590';
const KAKAO_TALK_CHANNEL = 'Mozilla/5.0 (Linux; Android 14; SM-S901N; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/125.0.0.0 Mobile Safari/537.36 KAKAOTALK/11.1.2 (PFINAPP)';
const KAKAO_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.8.5';
const WV = 'Mozilla/5.0 (Linux; Android 14; SM-S918N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0.6367.82 Mobile Safari/537.36';
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Mobile Safari/537.36';
const SAFARI_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const SAMSUNG_INTERNET = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36';
const NAVER_WHALE = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Whale/3.25.232.20 Mobile Safari/537.36';

const APPS: [string, string, 'android' | 'ios'][] = [
  ['naver', `${IOS} NAVER(inapp; search; 2000; 12.10.1)`, 'ios'],
  ['naver', `${WV} NAVER(inapp; search; 2000; 12.10.1)`, 'android'],
  ['band', `${WV} BAND/14.3.1 (Android)`, 'android'],
  ['band', `${IOS} BAND/14.3.1 (iOS)`, 'ios'],
  ['instagram', `${IOS} Instagram 337.0.3.23.54 (iPhone15,2; iOS 17_5; ko_KR; ko; scale=3.00; 1179x2556; 614088254)`, 'ios'],
  ['instagram', `${WV} Instagram 337.0.0.35.102 Android (34/14; 450dpi; 1080x2340; samsung; SM-S918N; dm3q; qcom; ko_KR; 614088254)`, 'android'],
  ['facebook', `${IOS} [FBAN/FBIOS;FBAV/470.0.0.40.103;FBBV/615284539;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/17.5;FBSS/3;FBID/phone;FBLC/ko_KR;FBOP/5]`, 'ios'],
  ['facebook', `${WV} [FB_IAB/FB4A;FBAV/470.0.0.43.108;]`, 'android'],
  ['line', `${IOS} Safari Line/14.8.0`, 'ios'],
  ['line', `${WV} Line/14.8.1/IAB`, 'android'],
  ['daum', `${IOS} DaumApps/8.9.0 DaumDevice/mobile`, 'ios'],
  ['daum', `${WV} DaumApps/8.9.0 DaumDevice/mobile`, 'android'],
];

describe("KakaoTalk's in-app browser (v47)", () => {
  it('is told by KAKAOTALK in the User-Agent, with the phone it runs on', () => {
    expect(inAppBrowser(KAKAO_ANDROID)).toEqual({ app: 'kakao', phone: 'android' });
    expect(inAppBrowser(KAKAO_TALK_CHANNEL)).toEqual({ app: 'kakao', phone: 'android' });
    expect(inAppBrowser(KAKAO_IPHONE)).toEqual({ app: 'kakao', phone: 'ios' });
    expect(inAppBrowser('Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.8.5')).toEqual({ app: 'kakao', phone: 'ios' });
    // KakaoTalk on a computer, or a phone it cannot tell: the notice gives both phones' steps.
    expect(inAppBrowser('Mozilla/5.0 (Windows NT 10.0; Win64; x64) KAKAOTALK 3.4.5')).toEqual({ app: 'kakao', phone: 'other' });
  });
});

describe("other apps' in-app browsers (v55)", () => {
  it.each(APPS)('tells %s by its mark, with the phone it runs on', (app, ua, phone) => {
    expect(inAppBrowser(ua)).toEqual({ app, phone });
  });

  it('takes KakaoTalk, then Instagram, before a mark another app shares', () => {
    expect(inAppBrowser(`${KAKAO_ANDROID} Line/14.8.1`)?.app).toBe('kakao');
    // Instagram runs on Facebook's code and may carry its marks as well.
    expect(inAppBrowser(`${IOS} Instagram 337.0.3.23.54 (iPhone15,2) [FBAN/FBIOS;FBAV/470.0.0.40.103]`)?.app).toBe('instagram');
  });

  it("is none in a phone's own browser, nor on words that only look like a mark", () => {
    for (const ua of [CHROME_ANDROID, SAFARI_IPHONE, SAMSUNG_INTERNET, NAVER_WHALE, '', `${CHROME_ANDROID} Timeline/2.0`, `${CHROME_ANDROID} Bandwidth/1`]) {
      expect(inAppBrowser(ua), ua).toBeNull();
    }
  });

  it('names each app as Koreans call it, in a title that reads as a sentence', () => {
    expect(IN_APP_NAMES).toEqual({ kakao: '카카오톡', naver: '네이버', band: '밴드', instagram: '인스타그램', facebook: '페이스북', line: '라인', daum: '다음' });
    // KakaoTalk's title as before; the others say 앱, so "다음" cannot be read as "next".
    expect(inAppTitle('kakao')).toBe('카카오톡 안에서 열었어요');
    expect(inAppTitle('naver')).toBe('네이버 앱 안에서 열었어요');
    expect(inAppTitle('daum')).toBe('다음 앱 안에서 열었어요');
  });
});

describe('the address to copy (v55)', () => {
  it('is the page without its fragment, its query kept', () => {
    expect(pageAddress('https://carpenta.github.io/tools/fairway-note/')).toBe('https://carpenta.github.io/tools/fairway-note/');
    expect(pageAddress('https://carpenta.github.io/tools/fairway-note/#hole-3')).toBe('https://carpenta.github.io/tools/fairway-note/');
    expect(pageAddress('https://carpenta.github.io/tools/fairway-note/index.html?from=band#top')).toBe('https://carpenta.github.io/tools/fairway-note/index.html?from=band');
  });
});
