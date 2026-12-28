// The start screen's line about the home screen (v23, after Fairway Note's v52). A browser may clear the storage of a
// site left unopened (Safari: after seven days of use with no visit), while an app opened from the home screen counts its
// own days of use (WebKit, 2020-03-24). An iPhone's home-screen app keeps its own storage apart from Safari, so its
// sheet says how records made in Safari come over: a backup file. Nothing here makes a request.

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

/** The sheet's parts for `phone`: the iPhone's steps with its note on its own records, the Android's, or both. */
export function homeParts(phone: HomePhone): { ios: boolean; android: boolean; then: boolean } {
  return { ios: phone !== 'android', android: phone !== 'ios', then: phone !== 'android' };
}
