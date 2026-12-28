import { describe, expect, it } from 'vitest';
import { homeParts, homePhone } from '../src/home-steps';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

describe('whose steps the home-screen sheet shows (v23, as Fairway Note v52)', () => {
  it('tells an iPhone, an iPad asking for the desktop site, an Android phone and anything else apart', () => {
    expect(homePhone(IPHONE, 5)).toBe('ios');
    // An iPad says it is a Mac, but a Mac has no touch screen.
    expect(homePhone(MAC, 5)).toBe('ios');
    expect(homePhone(MAC, 0)).toBe('other');
    expect(homePhone(ANDROID, 5)).toBe('android');
    expect(homePhone(WINDOWS)).toBe('other');
  });

  it('shows the iPhone\'s steps with its note that its home-screen app keeps its own records, the Android\'s, or both', () => {
    expect(homeParts('ios')).toEqual({ ios: true, android: false, then: true });
    expect(homeParts('android')).toEqual({ ios: false, android: true, then: false });
    expect(homeParts('other')).toEqual({ ios: true, android: true, then: true });
  });
});
