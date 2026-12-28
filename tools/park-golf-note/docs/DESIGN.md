# Park Golf Note — park golf scorecard for a group

## Contract

Static GitHub Pages application for keeping one park golf round on a phone for up to four players. The scorer taps each player's strokes on a large keypad after every hole; totals, the ranking and a per-player analysis update on every tap.

- Rules follow the Korea Park Golf Association (대한파크골프협회): 「파크골프 경기 규칙」 (revised 2024-02-05) and 「경기용구 설치물 파크골프장 공인 및 검정 규정」 (revised 2026-07-14).
  - A group is three or four players (rules art. 4), so a round has one to four players.
  - A course is nine holes, par 33 with four par 3, four par 4 and one par 5. Courses are named A to D for 18, 27 and 36 holes (standard art. 8).
  - Every penalty is two strokes (rules art. 8).
  - Strokes are summed hole by hole and course by course (rules art. 9).
- A round is one to four nine-hole courses played in order. Each course has a name (A–D by default) and nine pars of 3, 4 or 5, all 3 until the player picks them from the hole sign. Courses named A–D show the official hole-sign colour: red, blue, yellow, white (standard art. 9).
- Each player's hole holds shots (1–10, 0 for not entered) and penalties (0–5). Hole strokes = shots + 2 × penalties, counted once shots are entered. One shot without a penalty is a hole-in-one, counted apart from the score distribution.
- The ranking compares only holes every player has finished. Tied players share a place. Competitions break ties by their own notice (sudden death or back-count), which the note does not try to guess.
- From the second hole the note shows the order of play (rules art. 14). The lowest score on the previous hole plays first. A tie goes back to earlier holes, then to the order the players were entered, which is the draw on the first hole.
- The round is saved to one localStorage key (`park-golf-note:round:v1`) so it survives reloads.
  - Opening the page writes nothing. The first edit saves the round and asks once for persistent storage (`navigator.storage.persist()`, failures ignored).
  - A stored value this version cannot read is never overwritten or removed. Such a value is broken, out of shape, or written by a newer version. It is first copied to `park-golf-note:corrupt:<timestamp>` (newest 3 kept). If that copy fails, the round is not saved.
  - Starting a new round keeps the players, venue, courses and pars and clears the scores.
- Nothing is sent over the network. There is no account, analytics, sessionStorage, IndexedDB or cookie, and Cache Storage holds only the app's own built files (see Offline).
  - A CSP meta tag sets `connect-src 'none'`.
  - It limits scripts, styles and images to the same origin, with no inline style elements.
- Results leave the device only when the player asks.
  - "이메일로 보내기" is a `mailto:` link with the subject and a plain-text report: ranking, totals, every played course hole by hole, and notes. It has no recipient.
  - "공유하기" calls the Web Share API, falling back to copying the report to the clipboard.
- If storage is unavailable, the app keeps working in memory and says so.
- Stale rounds and other tabs
  - Saved rounds carry `lastEdited` (ms). A round with entries whose last edit is at least 12 hours old is offered to continue or replace on load; without `lastEdited`, a round from an earlier date is offered.
  - Replacing asks for confirmation. Continuing saves the round so the offer does not return.
  - A save from another tab replaces the open tab's round through the `storage` event. If another tab removes the saved round, the open tab keeps its round in memory and saves it on the next edit.

Out of scope: round history, courses that are not nine holes, five or more players, competition tie-breaks, signatures, GPS distances, a built-in course list (public course data has no per-hole pars), other languages.

## Architecture

TypeScript + Vite, no runtime code dependencies, no UI framework. The one bundled asset from elsewhere is the font Pretendard.

- `src/round.ts` — pure model.
  - The `Round`, `Course` and `Score` types and their limits.
  - Score entry, penalties and clearing; setup changes (players, courses, names, pars, venue).
  - Totals per player and per course; ranking with shared places.
  - The order of play, score names and distribution, and `analyzePlayer()`.
- `src/storage.ts` — validates and restores a saved round. Every field is checked: date, venue, players, courses and pars, and the score grid against the number of courses and players. Unreadable values are copied aside before any write. Storage exceptions are caught.
- `src/report.ts` — the plain-text report, its subject and the `mailto:` link, plus the notes shown on the page (with the right 이/가 particle after names).
- `src/offline.ts` — registers the service worker and shows the update prompt.
- `scripts/service-worker.ts` — builds `dist/sw.js`; a small plugin in `vite.config.ts` calls it after the build.
- `src/wake.ts` — keeps the screen on while the page is visible.
- `src/layout.ts` — publishes the sticky summary's height for the scroll offset.
- `src/main.ts` — renders everything from the current round after every change, using DOM nodes rather than HTML strings.
  - Sections: setup card, summary, hole tabs, hole card, scorecard, results and send.
  - The keypad selection (which player the next tap writes to) is page state, not saved.
- `scripts/make-icons.mjs` — renders the home-screen PNGs once with Playwright Chromium; the output is committed.

## Offline

- `dist/sw.js` is generated at build time.
  - It lists every built file: `index.html`, `assets/*`, icons and manifest, but not itself, source maps or dot files.
  - Its build ID is the first 12 hex digits of a SHA-256 over the file names and contents.
  - All paths are relative to the worker, so it works at `/tools/park-golf-note/` and its scope is that folder.
- The page registers it with `new URL('./sw.js', document.baseURI)` in production builds only, when the browser supports service workers. A failed registration is ignored.
- Install fetches every listed file with `cache: 'reload'` into `park-golf-note-<build ID>`, bypassing the HTTP cache.
- Fetch is cache-first in two cases, and a miss falls back to the network:
  - same-origin GETs of precached files;
  - navigations to the tool's folder or its `index.html`, which get the cached page.
- The worker never calls `skipWaiting` on its own.
  - When a new worker is waiting, a small fixed button "새 버전이 있습니다 · 다시 열기" appears above the hole bar.
  - Tapping it posts `SKIP_WAITING`, and the page reloads on `controllerchange`.
- Activate deletes only older `park-golf-note-` caches.

## UI

Most players are older, so the page is built for reading in sunlight and tapping with a thumb:

- Light theme, `word-break: keep-all` for Korean. The bundled Pretendard (400 and 800, `src/fonts.css`) draws the page, because Android and Linux draw Hangul and digits wider in their own fonts, which pushed totals out of their boxes. The system font shows until it has loaded. Body text 18px; every label at least 15px and at least 7:1 against its background. Colour never carries meaning alone (score names and hole-in-ones are written out).
- Buttons are at least 56px tall. On screens 700px tall or less they are 48px, and at 320px wide every key and row is still at least 44px. There is no long press, swipe or double tap. `touch-action: manipulation` and no text selection on buttons keep rapid taps from zooming.
- Summary and hole tabs
  - A sticky summary shows each player's total and score against par. The name has its own line above the total, so the summary keeps its height as totals grow and the keypad never moves under the thumb. The count of finished holes, which the hole tabs also show, is dropped on short screens and, with four players, on phone widths. A name longer than four syllables is cut here only. In landscape the summary scrolls away to leave room for the hole card.
  - Hole tabs run one row per course, marked ✓ when every player has finished the hole.
- The hole card
  - It holds the course chip and title, a par radio group with roving tabindex and arrow keys, and one row per player.
  - Each row has the player's strokes, how they add up ("3 + 벌타 1", 홀인원, the score name) and a "벌타 +2" button.
  - Below the rows sits a 2 × 6 keypad: 1–10 and a tall "지우기".
  - A number sets the selected player's shots and moves to the next player still to enter. Tapping a row selects that player for a correction.
- Previous/next hole buttons sit in a fixed bottom bar padded for the home indicator. Moving across courses reads "B코스 1번 ▶".
  - Before the first score, with the setup open, the main button reads "1번 홀 적기 ▶": it folds the setup and shows the hole, so nobody skips the first hole.
  - On the last hole it reads "결과 보기 ▶" and scrolls to the results.
- Changing hole scrolls the hole card just under the sticky summary when it is not fully visible. The offset follows the summary's measured height (`--summary-h`). At 375×553 (iPhone SE Safari) with four players, the title, par choice, every row and both keypad rows fit between the summary and the bar.
- Setup card
  - It holds player count and names, venue, number of holes, and per-course A–D buttons and names.
  - It folds into one line when the player goes to a hole or enters the first score.
  - Reducing players or courses that have scores asks first.
- The scorecard has one table per course and fits 360px without horizontal scrolling. The names' column fits three syllables; longer names wrap. Hole numbers jump to that hole. A course whose pars are not the standard layout gets a note to check them.
- One polite live region announces each entry ("A코스 3번 홀 김 3타", "… 홀인원") and each hole change. The page holds a Screen Wake Lock while visible; it is feature-detected, errors are ignored, and it is re-requested on `visibilitychange`.
- The link back to the site (`../../`) is always visible but small and low in the header. A web app manifest and PNG icons let the page open standalone from the home screen.

## Verification

- Vitest unit tests
  - Model: entry, penalties, hole-in-ones, next player to enter, totals, ranking and ties, order of play across courses, score names and distribution, standard course layout, course colours, setup changes, carry-over to a new round, stale rounds.
  - Storage: every validation, exceptions, keeping unreadable values aside.
  - Report: subject, body, `mailto:` and particles.
  - The generated worker, run against a fake worker global, and the wake lock.
- Playwright Chromium e2e
  - Recording a group by keypad with penalties and a hole-in-one; totals, ranking, scorecard and order of play.
  - Setup, folding and confirmations; par choice with the standard-layout note and arrow keys; moving across courses and from the scorecard; from the setup to the first hole and from the last hole to the results; corrections, clearing and a penalty noted before the shots.
  - Saving: reload and a new round keeping the setup; broken or newer saved data kept aside; no save on open; storage failure; stale rounds and midnight; other tabs.
  - The live region, email, share and copy.
  - Phones and accessibility
    - 375×600, 375×553 and 390×664 with four players fit the hole card and bar; 320px wide.
    - Names, totals, tables and keys stay inside their boxes at 320, 360 and 412px with four players over 36 holes, and the summary keeps its height.
    - Button heights, label size and 7:1 contrast, and disabled keys.
    - The wake lock with and without support, and the manifest.
  - The bundled font and its licence. Offline reload after the first visit, the built worker's precache list, and the update prompt.
  - Every test also checks for no console errors or CSP violations. The first test also checks for no external requests and no storage beyond the round key. Separate tests check the back link and that there is no horizontal scroll at 360px.
