# Range Note — driving range log

## Contract

Static GitHub Pages application for recording a practice session at an indoor driving range on a phone, one hand, one session at a time, and keeping the finished ones on the device.

- A session is a list of blocks in the order practised. Each block is one club with a ball count and, optionally, the flight of some balls: left, centre or right. A direction tap counts one ball and its direction; `+10` and `+1` count balls whose flight was not checked. A block's count never falls below its checked balls, and never exceeds 999.
- Changing clubs keeps the club hit and starts a new block; a club with no balls yet is replaced instead of kept as an empty row, and choosing the club in hand changes nothing. A club may come back later in the session.
- 되돌리기 undoes the last change (a count or a club change), back to the session's start. The undo history is in memory only.
- The session starts when the first club is chosen. Its time runs from then to the last change of a count; the finish sheet shows both as editable times. Finishing asks for how it felt, what got stuck, what to practise next and a swing cue found that day; what is typed is kept on the open session as it is typed. A session with no balls cannot be saved; discarding one with balls asks first.
- A finished session moves to the past sessions, with its empty blocks dropped. Its journal row is `| date (weekday) | place · start~end (duration) | balls · club count → club count(centre n/m) | feel | stuck | next |`, one line per cell, `|` escaped as `\|`, empty cells as `—`, and the day's cue quoted under it. 일지용 복사 copies it; 공유 hands it to the Web Share API.
- Swing cues have a title, a club or none (공통), steps (one per line, or split at →) and a pin. While practising, the newest cue for the club in hand is shown at the top, else the pinned one; one cue is pinned at most, and the first common cue is pinned on its own.
- Storage: localStorage keys `range-note:session:v1` (the open session), `range-note:history:v1`, `range-note:cues:v1` and `range-note:prefs:v1` (the last place and the last backup date). Opening the page writes nothing. Every value is validated strictly on read; a value this version cannot read is copied to `range-note:corrupt:<ms>` (newest three kept) before the key is used again, and if the copy fails the key is never written. The first save asks for persistent storage. A save in another tab replaces this tab's state through the `storage` event. Without storage the app works in memory and says so.
- Backup: one JSON file (`app: "range-note"`, `version: 1`, past sessions and cues), saved as a download or shared as a file where the browser can. Importing adds sessions and cues whose ids are new and never replaces or removes anything; a pinned cue stays pinned only if none is pinned already.
- Nothing is sent over the network; there is no account, analytics, sessionStorage, IndexedDB or cookie. A CSP meta tag sets `connect-src 'none'` and limits scripts, styles and images to the same origin with no inline style. Cache Storage holds only the app's own built files.
- After the first visit the app opens and records offline. A new version waits until the user taps the prompt.
- While a session is open the Screen Wake Lock keeps the screen on, where the browser allows it.

Out of scope: launch monitors and distances, sync between devices, photos and video, other languages.

## Architecture

TypeScript + Vite, no UI framework. The one runtime dependency is a bundled font (see DEPENDENCIES.md).

- `src/clubs.ts` — the clubs in bag order, ids and names.
- `src/session.ts` — the session model and every change a tap makes, totals, time, and strict parsing of stored sessions.
- `src/cues.ts` — swing cues: steps from free text, the cue shown for a club, pinning, parsing.
- `src/journal.ts` — dates, times, labels and the journal row.
- `src/stats.ts` — sums by month and by club.
- `src/storage.ts` — the store: strict reads, the corrupt copy and the locked key, writes that report failure.
- `src/backup.ts` — the backup file: writing, parsing and merging.
- `src/wake.ts` — the wake lock, wanted only while a session is open.
- `src/offline.ts`, `scripts/service-worker.ts` — the offline worker (precache with a content hash, cache-first, an update prompt), as in Fairway Note.
- `src/icon-set.ts`, `src/icons.ts` — the app's own icons on a 24-unit grid; the build fills `index.html`'s `<svg data-icon data-size>` placeholders with the same drawings.
- `src/main.ts` — the page: state, rendering from nodes (never HTML strings), sheets and handlers.
- `scripts/make-icons.mjs` — renders the app icons from `scripts/app-icon.svg` with Playwright Chromium and checks the maskable safe zone.

## UI

- Three tabs at the bottom: 연습, 지난 연습, 스윙 큐. A top bar with the way back to the site (`../../`) at every width, the place and time of the open session, 마치기 and the menu.
- While a session is open, a dock above the tab bar holds the club in hand and its count (both open sheets), the three direction buttons, 되돌리기, `+1` and `+10`. The record above it is the only part that scrolls, so the counters stay under the thumb on every phone size.
- Sheets open from the bottom (`<dialog>`), close on their × or a tap on the backdrop. Choosing a club is one sheet, also opened over the finish and cue sheets; the page has no `<select>`, which WebKit flags under this CSP (see WEBKIT-QA.md).
- One design system, counted: opaque surfaces on three neutral levels, the accent on one main action per screen (`+10`, 저장하고 마치기, 일지용 복사), chosen things in one rule (a white face with a green edge; on the dark tab bar, the brightest ink and an accent rule), three radii (round only for square icon buttons), two shadows for floating things only, five type sizes in rem and three weights. Fields are 17px so iOS does not zoom into them. `tests/ui-rules.test.ts` keeps these rules.
- Data bars are one colour: the centre's share of a block's checked balls, and balls per club in the month.

## Verification

- Unit tests (Vitest): the model, journal row, cues, store, backup, sums, wake lock, offline worker and build plugins, and the stylesheet's and page's rules.
- End to end (Playwright): the same suite on Chromium (port 4176, in CI) and on WebKit with an iPhone 13 profile (port 4186, run locally). Every test fails on any console error, which includes CSP violations. The suite covers counting, undo, club changes, typed counts, finishing and the journal row, the kept finish notes, discarding, cues by club and pin, backup and import in a second context, the corrupt copy, a save from another tab, a session left open from an earlier day, the month's sums and deleting, no request outside the page with the app opening offline, and three phone sizes (360×640, 375×553, 390×844): no sideways scroll, every dock and tab button whole, on screen and 44px or more, the record keeping 150px, fields 16px or more.
- What a test cannot see on a real phone (safe-area insets, the home-screen app, storage eviction, the wake lock) is listed in WEBKIT-QA.md as steps with an empty results table.
