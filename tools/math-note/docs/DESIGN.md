# Math Note — design

## Contract

- A phone-first offline web app for a Korean middle-school student who studies math in English: 27 chapters in the order of the Korean 2022 curriculum (three years), each written in plain English that digs into why a rule holds, and a note per chapter in the reader's own words.
- The interface is English only. Every sentence of a lesson carries its Korean reading, shown only when the reader holds the sentence down (half a second) or opens it from the keyboard. The readings are bundled; no translation service is called.
- The lessons adapt Illustrative Mathematics (IM 6–8 Math and IM 9–12 Math, first edition, CC BY 4.0), credited per chapter and in About. OpenStax sections are linked only, never copied. No other source.
- Everything the reader writes stays in this browser's localStorage. Nothing is sent anywhere: the CSP has `connect-src 'none'`. A backup file moves notes between devices.
- No grading, no streaks, no accounts, no AI.

## Architecture

| Module | Role |
| --- | --- |
| `outline.ts` | The 27 chapters: id, year, English title with its Korean unit name. |
| `chapters/NN-id.ts` | One chapter each (`types.ts`): big idea, sections of blocks (`p`, `why`, `math`, `example`, `check`, `list`, `figure`), terms, sources. Every sentence is an `[English, Korean]` pair. `docs/CONTENT.md` is the writing guide. |
| `content.ts` | Collects the chapter files in outline order; every sentence of a chapter, for the tests and the words list. |
| `math.ts` | The chapters' markup read into a tree: `$…$` math (italic variables, `\frac`, `\sqrt`, `\overline`, `^`, `_`, `\text`), `**…**` key words; plain text for comparisons. No DOM, so tests and the build share it. |
| `render.ts` | The tree as elements, built from nodes, never from HTML strings. A sentence is a span holding its Korean in `data-ko`; a line that is only math takes no press. A figure's shapes go through DOMParser after `figures.ts`'s rules have been checked by the tests. |
| `figures.ts` | What a figure may hold: a short list of SVG tags, attributes and classes. No colour, width or font in the markup. |
| `words.ts` | The chapter terms a sentence holds, longest match first, plurals included, for the slip. |
| `gloss.ts` | The long press: pointer events with a 500 ms hold and a 10 px slop, the highlighter sweep, the slip and its place, Keep, the keyboard path (roving tabindex, arrows, Enter or Space, Escape). |
| `notes.ts` | `Note` per chapter: status (`none`, `reading`, `understood`), three fields, kept sentences; parsing that never trusts what was stored. |
| `storage.ts`, `backup.ts`, `backup-nudge.ts` | Versioned keys, copying unreadable values aside, the backup file and merging it, when to ask for one (Quiet Note's). |
| `main.ts` | Routes (`#/`, `#/c/<id>`, `#/c/<id>/note`, `#/notes`, `#/words/<year>`), views, the menu and sheets, saving as the reader types. The back button walks the app's own history depth, kept in `history.state`, and goes to the chapters when there is none. |

The build (`vite.config.ts`) generates `sw.js` with every emitted file precached, emits both font licences next to the fonts, draws the icon placeholders from `icon-set.ts`, and keeps every asset a file (`assetsInlineLimit: 0`) so the CSP holds. The 27 chapters are bundled eagerly so every lesson opens offline after the first visit; the script is about 600 KB before compression, most of it the lessons and their Korean.

## UI

- **Graph paper in a navy cover.** The ground is navy book cloth (#1d2b4c), woven by `cloth.svg` (two noise layers stretched along the warp and the weft, low in contrast); one rule gives the top bar, the tab bar and the bare ground the same cloth. The leaf is paper ruled as graph paper on a 26 px square, the same square the lines of writing sit on.
- **One column.** The top bar's title, the leaf's words, the slip and the sheets' words share one left line; the slip and the sheets follow the leaf's edges. An e2e test measures it at 360 and 390 px within 0.6 px.
- **Two typefaces, two roles.** Noto Serif KR for what is read (the lesson, the big idea, captions, sources), Pretendard for the app's words and what the reader writes. Math is set in the serif with italic variables; `sin`, `cos`, `tan` stay upright.
- **Boxes say what a block is.** The big idea sits in a navy-ruled box at the head; why-it-works is a tinted box with a navy rule on its left; an example is ruled; a check is dashed, with its answer behind a button. Key words are semibold where they first appear and listed at the chapter's foot.
- **The long press is a highlighter.** A held sentence fills with yellow marker from its first letter to its last over the 500 ms (`--hold`, the same number as `HOLD_MS`), slicing across lines like a real stroke; when it ends a navy slip opens under the sentence (above it when there is no room), its arrow pointing at the finger. The slip holds the Korean reading, the sentence's key words with their Korean terms, Keep and Close. A kept sentence keeps a dotted underline.
- **Math breaks where a mathematician would break it.** On a narrow phone a line of math breaks after a relation or a comma outside brackets, and after a sign only when the stretch between relations is too long for the column (`mathPieces` in `math.ts`); fractions, roots and anything in brackets stay whole. Worked steps read down the left edge.
- **A square for where you are.** Each chapter's status is one graph square: empty, half (a diagonal) or full.
- **Sheets, not selects.** The menu, home-screen help and About are dialogs that take focus themselves and close on their button, Escape, a tap outside, or a change of route.
- **Tokens only.** Colours, six sizes, two weights, families, radii and icon sizes come from `:root`; `tests/ui-rules.test.ts` fails on anything else and on a shown character outside KS X 1001 (the Pretendard subset). Lesson text has its own allowed set of math signs, checked by `tests/content.test.ts`.
- **Light only for now.** `color-scheme: only light`; `prefers-contrast: more` turns the soft ink to full ink; under `prefers-reduced-motion` the marker shows at once and the slip still opens at the end of the hold.

## Verification

- Unit (Vitest): the markup reader, key-word matching, the note model, storage, backup, the built output, the UI rules, and every chapter's content: each sentence has its Korean, the same math on both sides, key words listed in the terms, only allowed characters, sentence length, figures within the rules, sources in the agreed form.
- End-to-end (Playwright) in Chromium 390×844 on port 4178 and WebKit iPhone 13 on port 4188: every flow in the contract, the long press by mouse, by synthetic and real touch and by keyboard, a moving finger not opening the slip, offline, no outside requests, nothing stored but the notes and preferences, every chapter's figures drawn, 360×640 and 390×844 fit with 44 px targets, every lesson's math within the column, and one column within 0.6 px.
- Real-device checks are listed in `WEBKIT-QA.md`.

## Where the build differs from the plan

- The slip is as wide as the leaf, not as wide as the sentence: a Korean reading of a long sentence needs the width, and the column stays one line.
- Scrolling no longer cancels a press by itself; the browser's `pointercancel` already does when a finger pans, and a scroll caused by the page (the slip moving into view) must not.
