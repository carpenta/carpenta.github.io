# Range Note — driving range log

## Contract

Static GitHub Pages application for recording a practice session at an indoor driving range on a phone, one hand, one session at a time, and keeping the finished ones on the device.

- A session is a list of blocks in the order practised. Each block is one club with a ball count and, optionally, the flight of some balls: left, centre or right. A direction tap counts one ball and its direction; `+10` and `+1` count balls whose flight was not checked. A block's count never falls below its checked balls, and never exceeds 999.
- Changing clubs keeps the club hit and starts a new block; a club with no balls yet is replaced instead of kept as an empty row, and choosing the club in hand changes nothing. A club may come back later in the session.
- 되돌리기 undoes the last change (a count or a club change), back to the session's start. It takes back the blocks, the time of the last ball and a routine's step only: notes and the finish sheet's words written since stay (v3; before, the whole earlier session came back and took typed words with it). The undo history is in memory only.
- Mishits (v4): 뒤땅 (fat), 탑볼 (topped) and 생크 (shank) are counted as directions are, a ball and its tag; a block's tagged balls, directions and mishits, are the floor for a typed or reduced count, and its mishits follow the centre's share in the journal row's brackets (`7번 아이언 30(가운데 12/20, 뒤땅 2)`). They live in the same record version 2 as notes (v3 never shipped alone), and a version 1 block reads as one with none.
- Routines (v5): a session may follow a preset, chosen as a treadmill's program is: steps in order, each a club, a number of balls and one line on what to work on (`src/routines.ts`: six presets of 60 to 100 balls). The session starts on the first step's club. A step counts the balls of the block in hand while that block's club is the step's. At its number the step's sheet asks once for a note on that club (a v3 note, with its club and time), then the next step's club is taken up; after the last step the finish sheet opens. 다음 단계 ends a step early, and closing the sheet keeps the step open for more balls. Moving on is undone as a club change is, the step coming back with its club; a step taken back below its number asks again when it gets there. The session keeps `routine: { id, step } | null` in record version 2 (so v3, v4 and v5 ship together); a routine id this version does not know is kept and followed by no screen, so a past session never becomes unreadable for a preset renamed or taken away. Routines made on the phone (v8) are followed as presets are: a name of up to 30 characters and 1 to 12 steps of 1 to 100 balls, what to work on optional, at most 20, kept under `range-note:routines:v1` and in the backup file. The picker lists them above the presets, each with a pencil to change or take it away. A step on the club already in hand starts a row of its own, so one club may come twice in a row.
  - The presets keep what the routines found agree on; their ball counts are this app's: wedges first and last with the long clubs between ([MyGolfSpy](https://mygolfspy.com/news-opinion/instruction/im-a-scratch-golfer-this-is-the-100-ball-range-routine-ive-used-for-decades/), [HackMotion](https://hackmotion.com/peter-finchs-driving-range-routine/)), 50 to 100 balls with a target and a pre-shot routine for each ([Golf Distillery](https://www.golfdistillery.com/golf-tips/additional/practice/driving-range-routine-1/), [Golf.com](https://golf.com/instruction/3-things-incorporate-driving-range-session-jason-birnbaum/)), more short game than driver ([이투데이 브라보](https://bravo.etoday.co.kr/view/atc_view/12691), [클리앙](https://www.clien.net/service/board/cm_golf/18176181)), and hybrids and woods alongside the driver ([PGA](https://pga.com/story/four-must-dos-every-time-you-practice-on-a-golf-driving-range)).
  - The low point routine (v6) puts the low point drills in order: a 9-to-3 punch with the hands ahead, a towel 20cm behind the ball, a coin 5cm ahead of it to brush, the trail foot back on its toe, then full swings with the lead hip past the lead ankle. A mat hides a heavy strike ([Golf.com, Yarwood](https://golf.com/instruction/practice-off-mats-winter-jonathan-yarwood/)); the towel and the coin give the feedback it does not ([HackMotion](https://hackmotion.com/low-point-control-drill/), [Golf Monthly](https://golfmonthly.com/tips/find-the-low-point-in-your-golf-swing-144893), [Golf.com, Jake Thurm](https://golf.com/instruction/3-ball-striking-drills-low-point-jake-thurm/), [GOLFTEC](https://golftec.com/blog-posts/move-your-low-point-to-hit-great-golf-shots)). Two 7-irons have an 8-iron between them: until v8 a step on the club in hand counted the balls before it.
  - The direction routine (v13) puts the aim before the swing: a stick or a club by the toes, parallel to the target line; the face aimed over a spot 50cm ahead of the ball before the feet are set; 9-to-3 swings starting the ball over that spot; the driver's fairway between two flags taken as 가운데; and a new target each ball. The face at impact mostly sets where a ball starts ([TrackMan, Face Angle](https://www.trackman.com/blog/what-is-face-angle)), and the start is read apart from the bend ([TrackMan, Launch Direction](https://trackman.com/blog/golf/what-is-launch-direction)). The face goes on the target before the body ([Golf.com, Tina Tombs](https://golf.com/instruction/nail-aim-alignment-before-every-shot/)), over a spot one to four feet ahead, with a club on the ground on the range ([Golf.com, Kellie Stenzel](https://golf.com/instruction/10-tips-aim-and-alignment-kellie-stenzel/), [이투데이, 홍희선](https://www.etoday.co.kr/news/view/403542)). Two targets make a window, with a goal of how many of ten go through it ([Golf.com, Luke Kerr-Dineen](https://golf.com/instruction/driving/the-high-pressure-range-drill-will-help-you-hit-more-fairways/)). A new target each ball rests on what the round (v10) rests on ([Fazeli et al. 2017](https://pubmed.ncbi.nlm.nih.gov/28449601/)). The swing's size, the spot's 50cm (inside the mat) and the balls are this app's. It has no path drill: a slice is an out-to-in path and a hook the opposite, so their drills are opposite ([GOLFTEC's headcover](https://scramble.golftec.com/blog/2018/04/rid-your-slice-learn-to-draw-with-a-headcover) is for the slice; [GOLFTEC](https://scramble.golftec.com/blog/2019/03/hit-straighter-drives-with-this-golf-swing-path-drill/) on both), and a preset cannot know which the player has.
  - A routine may carry its own examples for the step's note, one for each kind (v6); the low point routine's ask where the club met the mat, and the direction routine's (v13) how the ball started and bent. The others keep the notes' own examples.
- Notes while practising (v3): 느낀 점 (what was felt) and 고칠 점 (what to fix), each folded as the finish notes are (up to 400 characters), kept with the club in hand and the time it was written, at most 50 a session. They never count as a change for 되돌리기 and are taken away one at a time after asking.
- The day's goal (v9): one a session, set and changed from 목표 beside the notes' buttons. Fewer mishits (뒤땅, 탑볼 and 생크 per ball, at most the target) or more to the middle (of the balls whose direction was checked, at least the target), for one club or every club, the target a whole percentage. A strip under the ring shows where it stands, a bar to now with the target marked; 마치기, the past session and the journal copy say where it ended (`8%, 달성`, `12%, 못 미침`, `기록 없음`). It is not a count, so 되돌리기 leaves it. The session keeps `goal: { kind, club, target } | null` in record version 2; a record written before goals (v3 to v8) reads as one with none.
- Each club's trend (v9): on 지난 연습, a club's rate in each of its last eight sessions, oldest first, as a bar a session scaled to the row's highest rate (10% at least), with the first and the last rate in figures. The rate is mishits per ball, or the middle's share of the checked balls; a session counts for a club with 5 balls of it (3 checked for the middle), and a club shows once two sessions count, the clubs hit most first.
- The virtual nine holes (v10), 실전 모드: started from the start screen, a course of nine holes, par 36, played tee to green in 23 shots, no putts (`src/round.ts`). Each shot names its club, its distance and what it is for; a tap on the dock's direction, mishit or 결과 없이 plays it and moves on, the dock's top row being the shot (its club, changed for that shot alone by a tap, and its distance), +10 stepping aside. The holes are shuffled each lap, the 23 shots staying the same. During the round each club's balls go to that club's row, so the rows do not alternate shot by shot; how each shot went is tallied apart. 되돌리기 takes back the shot with where the lap stood. A lap over says so and offers another; 마치기, the past session and the journal copy say how the shots went. The session keeps `round | null` in record version 2; a record from before rounds reads as one with none, and a round this version cannot follow is dropped with its balls kept. Mixing clubs shot by shot follows the contextual interference studies in golf: worse while practising, better retained and transferred ([Fazeli et al. 2017](https://pubmed.ncbi.nlm.nih.gov/28449601/), [2024](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11235769/), [2018 chipping](https://informahealthcare.com/doi/full/10.1080/24748668.2018.1475199); small samples).
- The tempo sound (v11): three beeps a swing from 템포 beside the notes' buttons, the backswing's start, its top and impact, the last a fifth higher. A full swing at 3:1, Tour Tempo's 21, 24 and 27 frames of 30 a second for 빠르게, 보통 and 느리게 (0.8 s and 0.27 s at 보통), and the short game at 2:1 on 14, 16 and 18 frames, the app's choice; once, or every 5 or 10 seconds. Played with the Web Audio API, no file and no network; the last tempo started is kept in the settings (`tempo` in `range-note:prefs:v1`). While it repeats, a strip under the ring shows it with 멈추기; it stops when the session ends and when the page is put away. On iPhones (Safari 16.4 and later) it asks to play through the ringer switch (`navigator.audioSession.type = 'playback'`) while it sounds; not tried on a phone. The 3:1 comes mostly from Tour Tempo and those citing it ([Golf.com](https://golf.com/instruction/why-golf-swing-tempo-keys-distance/), [Garmin](https://www8.garmin.com/manuals/webhelp/truswing/EN-US/GUID-CC3A61DE-E455-4192-9DA6-C8B0B4EC4A07.html)); no peer-reviewed study was found.
- Mishit patterns (v12): when one mishit is tagged 3 times or more on the row in hand and makes a fifth of its balls or more (the row 5 balls or more), a strip says so (`7번 아이언 뒤땅 4/14구`) with what usually causes it and what to try; the most tagged mishit, 뒤땅 then 탑볼 then 생크 when even (`src/hints.ts`). In the round the row is the shot's club's. Rows keep counts, not the balls' order, so the rule reads the whole row. Closed, a hint comes back once 3 more of the same mishit come; closings are kept on the page only. The lines follow the low point sources above for 뒤땅, [GOLFTEC](https://www.golftec.com/blog-posts/why-you-top-the-ball-on-your-golf-swing) and [MyGolfSpy](https://mygolfspy.com/news-opinion/why-am-i-topping-the-ball-common-causes-and-quick-fixes/) for 탑볼, and [Golf Digest](https://www.golfdigest.com/story/oh--no--you-ve-got-the-shanks--here-s-how-you-can-get-rid-of-the) and [Golf.com](https://golf.com/instruction/3-moves-stop-shanking-golf-ball-jim-murphy/) for 생크.
- The session starts when the first club is chosen. Its time runs from then to the last change of a count; the finish sheet shows both as editable times. Finishing asks for how it felt, what got stuck, what to practise next and a swing cue found that day; what is typed is kept on the open session as it is typed. A session with no balls cannot be saved; discarding one with balls asks first.
- A finished session moves to the past sessions, with its empty blocks dropped. Its journal row is `| date (weekday) | place · start~end (duration) | balls · club count → club count(centre n/m) | feel | stuck | next |`, one line per cell, `|` escaped as `\|`, empty cells as `—`, and quoted under it the day's goal and where it ended (v9: `> 오늘의 목표: 7번 아이언 실수 10% 이하 → 6%, 달성`), the virtual holes played (v10: `> 실전 9홀: 23샷 · 가운데 9 · …`), the notes in the order written, each with its club (`> 느낀 점(7번 아이언): …`, lines joined by ` / `), then the day's cue. 일지용 복사 copies it; 공유 hands it to the Web Share API.
- Swing cues have a title, a club or none (공통), steps (one per line, or split at →) and a pin. While practising, the newest cue for the club in hand is shown at the top, else the pinned one; one cue is pinned at most, and the first common cue is pinned on its own.
- Storage: localStorage keys `range-note:session:v2` (the open session), `range-note:history:v2`, `range-note:cues:v1`, `range-note:routines:v1` (the routines made on the phone, v8) and `range-note:prefs:v1` (the last place and the last backup date). v3 moved sessions to v2 keys as their records gained notes (record `version: 2`; a `version: 1` record reads as one with no notes): while a v2 key is empty, its v1 key is read into it once and left as it is, so an earlier copy of the app still open somewhere never drops notes. Opening the page writes nothing. Every value is validated strictly on read; a value this version cannot read is copied to `range-note:corrupt:<ms>` (newest three kept) before the key is used again, and if the copy fails the key is never written. The first save asks for persistent storage. A save in another tab replaces this tab's state through the `storage` event. Without storage the app works in memory and says so.
- Backup: one JSON file (`app: "range-note"`, `version: 3` since v8, past sessions with their notes, cues and the routines made on the phone; `version: 2` and `version: 1` files still import, with no routines), saved as a download or shared as a file where the browser can. Importing adds sessions, cues and routines whose ids are new (routines up to the twenty a phone keeps) and never replaces or removes anything; a pinned cue stays pinned only if none is pinned already.
- Nothing is sent over the network; there is no account, analytics, sessionStorage, IndexedDB or cookie. A CSP meta tag sets `connect-src 'none'` and limits scripts, styles and images to the same origin with no inline style. Cache Storage holds only the app's own built files.
- After the first visit the app opens and records offline. A new version waits until the user taps the prompt.
- While a session is open the Screen Wake Lock keeps the screen on, where the browser allows it.

Out of scope: launch monitors and distances, sync between devices, photos and video, other languages.

## Architecture

TypeScript + Vite, no UI framework. The one runtime dependency is a bundled font (see DEPENDENCIES.md).

- `src/clubs.ts` — the clubs in bag order, ids and names, and each club's drawing in the golf set (a driver's head, an iron, the putter's blade).
- `src/session.ts` — the session model and every change a tap makes, totals, time, a routine's step, the day's goal and where it stands (v9), the round's shots on rows by club (v10), and strict parsing of stored sessions.
- `src/routines.ts` — the preset routines (v5): their steps, balls and what each is for; and the routines made on the phone (v8): their limits, the editor's check and strict reading, looked up with the presets.
- `src/cues.ts` — swing cues: steps from free text, the cue shown for a club, pinning, parsing.
- `src/journal.ts` — dates, times, labels and the journal row.
- `src/stats.ts` — sums by month and by club, and each club's trend over its last sessions (v9).
- `src/round.ts` — the virtual nine holes (v10): the course, its shots, and the holes' order shuffled each lap.
- `src/tempo.ts`, `src/metronome.ts` — the tempo sound (v11): its ratios, paces and beep times, and their playing with the Web Audio API.
- `src/hints.ts` — mishit patterns (v12): the rule, the lines, and when a closed hint comes back.
- `src/storage.ts` — the store: strict reads, the corrupt copy and the locked key, writes that report failure.
- `src/backup.ts` — the backup file: writing, parsing and merging.
- `src/wake.ts` — the wake lock, wanted only while a session is open.
- `src/offline.ts`, `scripts/service-worker.ts` — the offline worker (precache with a content hash, cache-first, an update prompt), as in Fairway Note.
- `src/icon-set.ts`, `src/icons.ts` — the icons: Fairway Note's golf set (its v54) and this app's own in the same family, on a 24-unit grid; the build fills `index.html`'s `<svg data-icon data-size>` placeholders with the same drawings.
- `src/range-paint.ts` — the ground under every screen (turf, texture only) and the targets in the open strip above the ring (greens, flags, boards), on two canvases; loaded on demand, numbers only, one seed.
- `src/main.ts` — the page: state, rendering from nodes (never HTML strings), sheets and handlers, and painting the range for the screen's size.
- `scripts/make-icons.mjs` — renders the app icons from `scripts/app-icon.svg` with Playwright Chromium and checks the maskable safe zone.

## UI (v2: Fairway Note's glass)

The user asked for this app's design to be improved "like Fairway Note" (2026-12-04). v1 was built on Fairway Note's v30 system: paper, a dark bar, lime slabs. Fairway Note itself has since moved to glass (its v39–v54: `tools/fairway-note/docs/DESIGN.md`). v2 moves this app onto the same glass, then takes in an independent critique of the result. `docs/IMPROVEMENTS.md` records what changed, what the critique asked, and what was kept and why.

- **The ground.** A painted driving range lies under every screen, on a fixed canvas the size of the screen (`#ground`). It is seen from above, the far end at the top.
  - It is texture only: turf mown in stripes, mottled and grained, a tree line at the far end, darker at the top and the edges.
  - There is nothing crisp for a panel to slice through. Mats, side nets and loose balls read as a second tab bar, a double border and dust, so they went.
  - The painter loads after the first render and uses one seed, so every visit paints the same range. A screen that only grew shorter keeps its painting, cropped from the top.
- **The view from the bay (v4).** The ground is the view from a 인도어 연습장's bay rather than from above: the sky, deep under the bar and paler toward the horizon, a few soft clouds on its right; a low tree line and the far net on its poles across the horizon; the field below, mown in stripes that widen toward the bay. The horizon crosses the middle of the open strip (`--open`, up to 156px since v4), so a tall phone shows sky above the ring; on a short one the sky sits behind the bar, whose whole height is shaded for its words.
- **The targets.** Greens with their flags and distance boards are drawn on a second canvas (`#marks`). It is shown only where the range lies open: a session's 연습, in the strip between the top bar and the day's ring.
  - Only targets that stand whole in the strip, 4px clear of its edges, are drawn. A tall phone gets the 200, small and high on the right, and the 150, larger and lower on the left. A shorter strip gets the 200 alone, and a short phone gets none.
  - The strip's height is `--open` in the stylesheet; `openHeight` repeats it, and a unit test holds the two to the same numbers.
  - A crisp board or flag peeking between a title and a card, or under a panel's edge, read as a badge of the page's own.
- **The veil.** Off a session's 연습, the range lies under a dark veil (55% to 72%), as Fairway Note's course picker does.
- **The frame.**
  - The top bar is the range itself: 홈 as the clubhouse alone, then the middle, then 마치기 in the map glass. The clubhouse glyph and 마치기 line up with the panels' 16px edges.
  - The middle shows the app's icon and "Range Note" before a session (Fairway Note's picker), and the place and time during one.
  - The three views and 메뉴 sit on a floating island: deep glass, 16px off the sides and 18px off the bottom; 54px high and 10px off the bottom under 700px tall. The chosen view is white, with a lime icon and a 4px lime dot.
  - 메뉴 opens as a card in the middle of the screen, as Fairway Note's does, with the screen dimmed behind it. The other sheets rise from the bottom.
- **연습, before a session.**
  - The question is the screen's title (어떤 클럽부터 칠까요?, 34px), with one line under it.
  - Under that sits the place: a field-chip with a pencil.
  - The clubs stand at the foot, under the thumb, in a deep-glass card with 8px tiles. A pinned cue sits just above them.
- **연습, in a session.**
  - The day sits in Fairway Note's hole switcher, on the map glass: clubs, then the ring with today's balls, then the middle's share. The ring is the one glow on any screen: a 1px lime edge and a 10px lime glow.
  - The cue for the club in hand is a strip over the range: its title and club, then its steps on a line joined by →.
  - The blocks follow, the club in hand first, so its row is in view between shots.
  - While nothing is counted, a hint sits just over the counters, as Fairway Note's coach mark: "+10으로 빠르게 세고, 방향은 궁금한 공만 눌러요".
  - The dock is a deep-glass card above the island. It holds the club in hand (its golf-set drawing, its name), its count, and the three directions. Its foot row (56px) holds 되돌리기 (its arrow alone, its name kept for screen readers), `+1`, and `+10`. `+10` is the largest control, with its figure in lime, so it can be found in the sun without looking.
  - Under the cue, two buttons over the range, `+ 느낀 점` and `+ 고칠 점` (v3), open a sheet titled with the kind, the club in hand and the time under it, and a field; the foot keeps 저장 in view. The notes follow the blocks in a card (연습 메모 n), newest first, each with its kind, club, time and a way to take it away.
  - Once the view scrolls, the targets step aside (`body.scrolled`): the cards pass over the open strip, and a board peeking between them read as the page's own.
  - The dock stands on three columns, every row on the same lines (v4): the club spans two and its count takes the third; the directions; the mishits (뒤땅 · 탑볼 · 생크); 되돌리기 and `+1` sharing the first column and `+10` spanning two. Its controls take the tile radius over its 8px inset, so their corners are concentric with its 16px ones.
  - Only the views scroll, so the counters stay under the thumb on every phone size.
- **지난 연습.** The month's figures are set large with their units small, so "2시간 10분" holds one line. The clubs follow. Past sessions sit in one panel with a hairline between rows. On screen, a club keeps its name and count together ("7번 아이언 30"); the journal row keeps plain spaces.
- **스윙 큐.** 큐 추가 is the screen's main action. A cue's tag names its club or 공통. Pinned is said once, by the pressed 고정 button.
- **Sheets.**
  - The finish, cue and note sheets keep their actions in a foot that stays in view under the fields. What stops an action (the error) sits just above them. The finish sheet shows the notes written while practising above its fields (v3), and a past session's facts list them.
  - Fields are 10% white with no edge, as Fairway Note's search field. Focus draws the lime ring, and text areas do not resize.
  - In the menu, 파일로 저장 is the main action. "마지막 백업" shows in light red until there is one. Where the records live is said once, under 앱 정보.
- **Glass.**
  - The map glass (64%, 10px blur) is for things over the range: the day's pill, the cue strip, the hint, 마치기 and the toast.
  - The deep glass (62% to 74%, 18px blur) is for cards, the dock and the island.
  - The sheets' glass is 82%.
  - Every panel has a 1px white hairline (10%) and the glass drop, and no other outline.
- **Controls.**
  - At rest: a white tint (8%) with white type.
  - The main action (`+10`, 저장하고 마치기, 일지용 복사, 확인, 저장, 큐 추가, 파일로 저장) and what is chosen (a club, a pinned cue): light glass (10%) with a 1px lime edge, and no lime slab.
  - Deleting and discarding: light red (`#ffa69b`), with no ground, as Fairway Note marks deleting in red. Each asks before it removes anything.
  - Disabled: 40%.
- **Shapes and type.** Every value comes from a token, and `tests/ui-rules.test.ts` enforces it.
  - Four radii: round only for square things, 12 for controls, 16 for cards, 8 for tiles.
  - Every line is 1px.
  - Shadows come from the glass tokens alone.
  - Five type sizes in rem and three weights.
  - Each token is defined once.
- **Icons.** Fairway Note's golf set (its v54):
  - the clubhouse, the clock turning back and three lines;
  - the chevron, close, plus, undo, share, copy and the golf pencil;
  - the driver, the iron and the putter.

  This app adds its own in the same family: the ball on a tee (연습), the card of steps (스윙 큐), the arrows and the target (the directions), the pin and the bin, and a treadmill's display lit with its program's bars (루틴, v5). Sizes go by role: pill 16, ctl 20, nav 22, card 24, home 26.
- **Data bars.** One colour, a light grey-green on a white track: the centre's share of a block's checked balls, and the balls per club in the month.
- **More contrast.** When the phone asks for it (`prefers-contrast: more`), every glass turns solid, nothing is blurred and the ring's glow goes out. There is no switch in 메뉴 yet; Fairway Note has one.
- **Fields.** They are 17px, so iOS does not zoom into them. `color-scheme: dark` makes the time fields and the checkbox draw for the dark ground.

## Verification

- **Unit tests (Vitest).**
  - The model, the journal row, cues, the store, backup and the sums.
  - The wake lock, the offline worker and the build plugins.
  - The painter: its seed, which targets stand in the open strip at each size, and the strip's height against the stylesheet's.
  - Each club's drawing.
  - The stylesheet's and the page's rules.
- **End to end (Playwright).**
  - The same suite runs on Chromium (port 4176, in CI) and on WebKit with an iPhone 13 profile (port 4186, run locally).
  - Every test fails on any console error, which includes CSP violations.
  - Behaviour covered:
    - counting, undo, club changes, typed counts, finishing and the journal row, the kept finish notes, discarding;
    - cues by club and pin;
    - backup and import in a second context;
    - the corrupt copy, a save from another tab, a session left open from an earlier day;
    - the month's sums and deleting;
    - no request outside the page, with the app opening offline;
    - notes while practising (v3): both kinds with the club in hand, the empty one refused, newest first, kept over a reload and through 되돌리기, taken away after asking, shown in the finish sheet and the past session, and quoted in the journal copy; the finish sheet's words kept through 되돌리기; sessions read once from the v1 keys, which stay as they were.
    - a preset routine (v5): picked from its sheet and started on its first club; a step counted to its number, its note asked once and kept with that club, then the next club; 되돌리기 bringing a step back, and asking again below its number; a step ended early; the last one opening the finish sheet with the notes; the low point routine (v6), its drill on the strip and its own note examples for both kinds; the direction routine (v13), its step filled by balls tapped by where they went and its note asking how the ball started and bent.
    - a routine made on the phone (v8): made with a name and steps, refused with no name or with balls out of range, the same club twice on rows of their own, kept over a reload, changed and taken away; the backup file at version 3 with the routines.
    - the day's goal (v9): set for the club in hand, followed from 기록 전 through 아직 to 달성 as balls and mishits come, a number out of range refused, closing the sheet keeping it, and where it ended in 마치기, the past session and the journal copy; each club's trend, mishits and the middle, a bar a session.
    - the virtual nine holes (v10), the holes' order fixed by Math.random: a shot played by a tap and the next one up, 되돌리기 taking back the shot and the lap's place, a shot on another club and the next on the course's, rows by club, the lap over after 23 shots and free counting back, another lap, and how it went in 마치기 and the journal copy.
    - the tempo sound (v11), the page's clock under the test's hand and its beeps counted as made: three at the start, three more five seconds on, none once stopped, the choice kept, and 한 번 sounding one swing with no strip.
    - mishit patterns (v12): quiet under 5 balls, shown at 3 of 5, closed, quiet for 2 more, back at the third, another club's row clean, and the line for 탑볼.
  - Three phone sizes (360×640, 375×553, 390×844): no sideways scroll, measured on the page and on #views, the view that scrolls (v7); every dock and tab button whole, on screen and 44px or more; the record keeping 150px; fields 16px or more.
  - Design checks (v2), measured as Fairway Note measures (`styleInventory`), on nineteen screens at 390×844 and 375×553 (v3 added the note sheet, and the session seen with notes; v5 the routine picker, a step under way and a step's end; v8 the routine editor; v9 the goal sheet, the session seen with a goal, and 지난 연습 with a club's trend; v10 a round under way; v11 the tempo sheet and its strip; v12 a mishit pattern):
    - at most six opaque grounds, and every see-through one from the glass;
    - radii from the four, the glass shadows only, five type sizes;
    - no control filled with lime;
    - the ring's glow the only glow;
    - every word at 4.5:1 (large words 3:1) on what is really under it: the range's lightest spot under the word (the targets laid over it where they show), then each glass, veil, backdrop and tint over it, with no help from text shadows.
    - nothing wider than the screen: the page, #views and an open sheet's body (v7; WebKit had stretched the start screen to 430px).
  - The painting: a fixed canvas the size of the screen, turf with grain and stripes, dark enough. The targets are drawn only inside the open strip and never under the veil, and none at all on a short phone. The island and dock float off the edges, with the ring centred. More contrast turns the glass solid and puts the glow out.
- **Alignment (v4)**, measured at 390×844 and 360×640: every panel on the one 16px edge; the words in the panels 16px inside it; the dock's rows on the same three columns; icons on their words' middle line; the bar's title centred on the screen, 홈's drawing and 마치기 on the 16px edge; a sheet's title, field and × on its 16px edges; the start screen's question and place and a list's section label on the panels' edge.
- **On a real phone only.** Safe-area insets, the home-screen app, storage eviction, the wake lock, and backdrop blur and canvas cost on an older iPhone cannot be seen by a test. WEBKIT-QA.md lists them as steps with an empty results table.
