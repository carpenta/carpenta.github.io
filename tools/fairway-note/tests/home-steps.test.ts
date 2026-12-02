import { describe, expect, it } from 'vitest';
import { homePhone } from '../src/home-steps';

// v52: the first visit's home-screen steps are this phone's, both phones' where it cannot tell.
const SAFARI_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const SAFARI_IPAD_OLD = 'Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1 Mobile/15E148 Safari/604.1';
const SAFARI_MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';
const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Mobile Safari/537.36';
const CHROME_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/124.0.6367.88 Mobile/15E148 Safari/604.1';
const CHROME_WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

describe("the home screen's steps (v52)", () => {
  it("are an iPhone's on an iPhone or iPad, the iPad that says it is a Mac too", () => {
    expect(homePhone(SAFARI_IPHONE)).toBe('ios');
    expect(homePhone(CHROME_IPHONE)).toBe('ios');
    expect(homePhone(SAFARI_IPAD_OLD)).toBe('ios');
    expect(homePhone(SAFARI_MAC, 5)).toBe('ios');
  });

  it("are an Android's on Android", () => {
    expect(homePhone(CHROME_ANDROID, 5)).toBe('android');
  });

  it("are both phones' on a computer or a browser it cannot tell", () => {
    expect(homePhone(SAFARI_MAC)).toBe('other');
    expect(homePhone(SAFARI_MAC, 0)).toBe('other');
    expect(homePhone(CHROME_WINDOWS)).toBe('other');
    expect(homePhone('')).toBe('other');
  });
});
