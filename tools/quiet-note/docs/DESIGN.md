# Quiet Note — design

## Contract

- A phone-first offline web app for a morning devotion (큐티): one leaf a day with the passage's verses at its head, then two fields — 묵상 (what was seen, a thing to do, anything) and 기도.
- Notes link to each other with Obsidian's rules: `[[name]]` and `[[name|label]]`; a reference written as `롬 5:8` links to its chapter by itself.
- Only open Bible texts are bundled, word for word: 개역한글 (copyright ended 2011-12-31), the Berean Standard Bible (public domain since 2023-04-30) and the King James Version. A passage is a reference and the text chosen; its verses are shown from the bundled book. 개역개정 and 새번역 are the Korean Bible Society's and are not bundled: 공회 성경 (bskorea.or.kr) opens the passage in 개역개정 in a new tab.
- Everything is stored in this browser's localStorage. Nothing is sent anywhere: the CSP has `connect-src 'none'`. A backup file moves notes between devices; a zip exports them as an Obsidian vault.
- No AI, no person pages, no streaks.

## Architecture

| Module | Role |
| --- | --- |
| `books.ts` | The 66 books with bskorea's codes (Jonah is `jnh`), names, abbreviations, chapter counts. |
| `bible.ts`, `bible/<text>/<book>.json` | The three texts (code, name, language, credit), the verses a reference names, and each book loaded as its own module when a passage first needs it. `scripts/bible-texts.ts` writes the book files from the sources in `DEPENDENCIES.md`. |
| `refs.ts` | Reading references (`롬 5:8-10`, `로마서 5장 8~10절`, `시편 23편`), labels, the bskorea URL. In running text only the colon form links. |
| `links.ts` | Tokenising `[[…]]` and bare references; targets (date, passage, page) and their keys; excerpts; the open `[[` at the caret. |
| `notes.ts` | `Entry` (a day) and `Page` (topic, prayer, passage memo), their parsers, limits and name rules. |
| `graph.ts` | What links to what: linked and mentioning entries, counts (once per note, chapters as one), link candidates, the week. |
| `storage.ts`, `backup.ts`, `backup-nudge.ts` | Versioned keys, copying unreadable values aside, the backup file and merging it, when to ask for one. |
| `zip.ts`, `export.ts` | A stored zip writer and the Obsidian vault (daily, passages, prayers, topics). |
| `editor.ts` | The fields: a reading view with links, swapped for a textarea on the same 28px lines while writing; the toolbar over the keyboard; `[[` suggestions. |
| `main.ts` | Routes (`#/`, `#/day/…`, `#/week`, `#/prayers`, `#/page/…`, `#/passage/…`), views, the passage sheet, the menu. |

The build (`vite.config.ts`) puts each book under `assets/bible/<text>/` and generates `sw.js`: every emitted file precached but the BSB and KJV books, which it fetches the first time one is read and keeps in a cache of its own (`quiet-note-texts`) across versions; a new version copies the 개역한글 books it already holds instead of downloading them again. It also emits both font licences next to the fonts, draws the icon placeholders from `icon-set.ts`, and keeps every asset a file (`assetsInlineLimit: 0`) so the CSP holds.

## UI

- **A plain white page (흰 종이 · 쪽빛).** White (#ffffff) and ink (#1b1c1f), hairlines (#e6e7ea) where one thing ends, and one colour, 쪽빛 (#2b4a9e), for a verse's number, a link, the key that matters, the tab you are on and a written day. Nothing is drawn that is not information: no cover, no texture, no gilt, no ribbons, no ruled lines. Shade only under what lies over the page (a sheet, the link suggestions). Chosen on 2026-12-08 from three mockups (white page, dawn indigo, green band) after the reader found the leather Bible's decoration and colours dated; it replaces v1–v2's leather cover, gilt page block and ribbons.
- **The verses lead.** The passage's name is the page's title at 28px; each verse is its own paragraph in the serif, 17px on 30px lines, its number in 쪽빛 hanging 27px into the margin so the words keep the column (three digits fit: 시편 119편). The box holds a line while the book loads.
- **One column.** The top bar's title, the page's words and the sheets' words share one left line, 28px in from the screen's edge, and the column is never wider than 560px (centred beyond it, the bars and sheets with it). The back arrow stands in the margin just before a page's title; its target stays 44px.
- **Two typefaces, two roles.** Pretendard for the app's words, titles and what the reader writes; Noto Serif KR for the verses alone. The serif subset has every character of the three texts but KJV's one `Æ` (요 3:23 "Ænon"), which falls to the system serif.
- **Writing on plain lines.** Fields are 17px (iOS zooms into anything under 16px) on 28px lines over one hairline, which turns 쪽빛 while the field is written in. 묵상 opens four lines tall, 기도 two.
- **Tokens only.** Colours, sizes (five), weights (two), families (two), radii (three: a control, a sheet, the dot under a written day) and icon sizes (three) come from `:root`; `tests/ui-rules.test.ts` fails on anything else, on a token defined twice in a block, and on a shown character outside KS X 1001 (the Pretendard subset).
- **The icon** is the page itself: a bold line for the passage's name, three verse lines, a 쪽빛 dot before each (`scripts/app-icon.svg`, rendered by `scripts/make-icons.mjs`).
- **Sheets, not selects.** Choosing a book, chapter or text is a sheet of buttons. A sheet takes focus itself as it opens, and closes on ✕, Escape, a tap outside, or a change of route.
- **Light only for now.** `color-scheme: only light`; `prefers-contrast: more` turns the soft ink to full ink.

## Verification

- Unit (Vitest, 93 tests): references, the texts (every book's chapters in all three, 요 3:16 word for word), links, models and reading v1's notes, graph, storage, backup, export and zip, the built output and the worker, the UI rules.
- End-to-end (Playwright, 21 tests) in Chromium 390×844 on port 4177 and WebKit iPhone 13 on port 4187: every flow in the contract, carrying v1's notes over, offline (개역한글 and the books read; a book never read says so), no outside requests, no console errors, 360×640 and 390×844 fit with 44px targets and one column within 0.6px, each verse's words on it and its number in the margin, on the screen.
- Real-device checks are listed in `WEBKIT-QA.md`.

## Where the build differs from the plan

- v3 shows the passage's verses instead of asking the reader to copy one, and folds 보인 것 and 오늘 할 일 into one 묵상 (the reader asked to write freely, without the split); the to-do's close-out and the week's to-do line went with them. v1's notes are read into 묵상 (copied verse, then what was seen, then the to-do, blank-line apart) from the old keys, which v3 never writes, so a tab still on v2 finds its own as it left them.
- Unlinked mentions search only the reader's own fields (묵상, 기도); the passage's verses are the Bible's words and never searched, so a page is not flooded by the Bible's own use of a word.
- A BSB verse the translation leaves out (16 of them, 마 17:21 and the like) shows its number and `(이 번역에는 없는 절)` rather than nothing.
- The Obsidian export names the text in the daily note's properties but does not copy the verses into it.
- Passage counts are per chapter: `롬 5:1` and `롬 5:8` in one week count as 로마서 5장 once per note.
- A topic page is not stored until its memo has words; until then it exists only through the notes that link to it.
- The top bar names the kind of page shown (`주제 페이지`, `기도 페이지`, `본문 페이지`).
