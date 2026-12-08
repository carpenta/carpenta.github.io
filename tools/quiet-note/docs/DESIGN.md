# Quiet Note — design

## Contract

- A phone-first offline web app for a morning devotion (큐티): one leaf a day with the passage, the verse held on to, and three fields — 보인 것 (what was seen of God), 오늘 할 일 (one thing to do today: to whom, what, when) and 기도.
- Notes link to each other with Obsidian's rules: `[[name]]` and `[[name|label]]`; a reference written as `롬 5:8` links to its chapter by itself.
- No Bible text is bundled. A passage is a reference; the verse is what the reader copies in. 공회 성경 (bskorea.or.kr) opens the passage in a new tab.
- Everything is stored in this browser's localStorage. Nothing is sent anywhere: the CSP has `connect-src 'none'`. A backup file moves notes between devices; a zip exports them as an Obsidian vault.
- No AI, no person pages, no streaks.

## Architecture

| Module | Role |
| --- | --- |
| `books.ts` | The 66 books with bskorea's codes (Jonah is `jnh`), names, abbreviations, chapter counts; the four versions. |
| `refs.ts` | Reading references (`롬 5:8-10`, `로마서 5장 8~10절`, `시편 23편`), labels, the bskorea URL. In running text only the colon form links. |
| `links.ts` | Tokenising `[[…]]` and bare references; targets (date, passage, page) and their keys; excerpts; the open `[[` at the caret. |
| `notes.ts` | `Entry` (a day) and `Page` (topic, prayer, passage memo), their parsers, limits and name rules. |
| `graph.ts` | What links to what: linked and mentioning entries, counts (once per note, chapters as one), link candidates, the week. |
| `storage.ts`, `backup.ts`, `backup-nudge.ts` | Versioned keys, copying unreadable values aside, the backup file and merging it, when to ask for one. |
| `zip.ts`, `export.ts` | A stored zip writer and the Obsidian vault (daily, passages, prayers, topics). |
| `editor.ts` | The fields: a reading view with links, swapped for a ruled textarea while writing; the toolbar over the keyboard; `[[` suggestions. |
| `main.ts` | Routes (`#/`, `#/day/…`, `#/week`, `#/prayers`, `#/page/…`, `#/passage/…`), views, the passage sheet, the menu. |

The build (`vite.config.ts`) generates `sw.js` with every emitted file precached, emits both font licences next to the fonts, draws the icon placeholders from `icon-set.ts`, and keeps every asset a file (`assetsInlineLimit: 0`) so the CSP holds.

## UI

- **A leaf of a leather Bible.** The ground is the cover's leather, grained by `leather.svg` (fractal noise lit from the upper left, a seamless 240px tile, kept low in contrast so words on it stay clear); one rule gives the top bar, tab bar, toolbar and bare ground the same grain. The leaf is paper with two ribbons (gold, red) and, at its fore edge, a gilt page block: three gilt sheets drawn as stacked `box-shadow`s, each 3px further out and 1px shorter, light and dark gold in turn. The leaf's head carries the passage over a double rule, as a Bible's running head does.
- **One column.** The top bar's title, the leaf's words and the sheets' words share one left line (the 12px gutter plus 20px inside the leaf); the right side adds the 6px of the page block. Sheets, the link suggestions and the toolbar follow the leaf's two edges. The back arrow stands in the cover's margin with its point on the leaf's edge, so a page's title keeps the column; its target stays 44px.
- **Two typefaces, two roles.** Pretendard for the app's words and what the reader writes; Noto Serif KR for what is read (the copied verse, page names); the chapter number dropped in at the verse's head in Noto Serif KR SemiBold digits.
- **Writing on ruled lines.** Fields are 17px (iOS zooms into anything under 16px) on 26px lines; the copied verse is unruled serif at 27px.
- **Tokens only.** Colours, sizes (six), weights (two), families (three), radii (four) and icon sizes (three) come from `:root`; `tests/ui-rules.test.ts` fails on anything else, on a token defined twice in a block, and on a shown character outside KS X 1001 (the Pretendard subset).
- **Sheets, not selects.** Choosing a book, chapter or version is a sheet of buttons. A sheet takes focus itself as it opens, and closes on ✕, Escape, a tap outside, or a change of route.
- **Light only for now.** `color-scheme: only light`; `prefers-contrast: more` turns the soft ink to full ink.

## Verification

- Unit (Vitest, 84 tests): references, links, models, graph, storage, backup, export and zip, the built output, the UI rules.
- End-to-end (Playwright, 21 tests) in Chromium 390×844 on port 4177 and WebKit iPhone 13 on port 4187: every flow in the contract, offline, no outside requests, no console errors, 360×640 and 390×844 fit with 44px targets and one column within 0.6px.
- Real-device checks are listed in `WEBKIT-QA.md`.

## Where the build differs from the plan

- The verse is edited on the day's leaf, not in the passage sheet: copying a verse is writing, and the sheet stays a picker.
- Unlinked mentions search only the reader's own fields (보인 것, 할 일, 기도), not the copied verse, so a page is not flooded by the Bible's own use of a word.
- Passage counts are per chapter: `롬 5:1` and `롬 5:8` in one week count as 로마서 5장 once per note.
- A topic page is not stored until its memo has words; until then it exists only through the notes that link to it.
- The top bar names the kind of page shown (`주제 페이지`, `기도 페이지`, `본문 페이지`).
