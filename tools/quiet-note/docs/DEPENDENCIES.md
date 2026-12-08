# Runtime dependencies

The bundle contains code written in this package, two fonts and three Bible texts. The app uses no runtime CDN: every file is served from the app's own folder, and its service worker keeps it (precached, or for BSB and KJV, kept once read).

| Dependency | Version | Licence | Source | In this package |
| --- | --- | --- | --- | --- |
| Pretendard (font) | 1.3.9 | SIL Open Font License 1.1, Reserved Font Name "Pretendard" | https://github.com/orioncactus/pretendard (the same files as `tools/range-note/src/fonts/`) | `src/fonts/`, bundled |
| Noto Serif KR (font) | copyright 2017-2024 Adobe | SIL Open Font License 1.1, no Reserved Font Name | https://github.com/notofonts/noto-cjk (Serif) | `src/fonts/`, one subset, bundled |
| 성경전서 개역한글판 (text) | 1961, as crawled 2026-06-13 | Public domain in Korea since 2011-12-31 (the Korean Bible Society's own copyright table); credited as 성경전서 개역한글판 (대한성서공회), words unchanged | https://github.com/crizin/bible-db `krv_holybible.jsonl` | `src/bible/krv/`, 66 files, precached |
| Berean Standard Bible (text) | 3rd printing, bsb.txt of 2026-07-31 | Public domain, dedicated 2023-04-30 (https://berean.bible/licensing.htm) | https://github.com/crizin/bible-db `bsb.jsonl` (from https://bereanbible.com/bsb.txt) | `src/bible/bsb/`, 66 files, kept once read |
| King James Version (text) | 1769 | Public domain outside the UK (Crown patent there) | https://github.com/crizin/bible-db `kjv.jsonl` | `src/bible/kjv/`, 66 files, kept once read |

## Pretendard 1.3.9

The official KS X 1001 subset files, unmodified: 2,780 Hangul syllables, which hold all 2,350 of KS X 1001. One static face per weight token (400, 600), so no weight is synthesised. The app's own words, and what the reader writes, are set in it.

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `src/fonts/Pretendard-Regular.subset.woff2` (400) | 267,096 | `01dd73155fdfab7ce9b25224523e85a96927e21aef97f21957d41f1bfa7e3878` |
| `src/fonts/Pretendard-SemiBold.subset.woff2` (600) | 268,752 | `4247dc5e260b92640c2cbd0e75091154647b71e1d5884116655e2903468c54cc` |
| `src/fonts/Pretendard-LICENSE.txt` | 4,419 | `b04538c9abec39a3db75108cf0af0fd9c77032fe8aa2cf38345b4d250e98e38e` |

## Noto Serif KR

One subset cut from the official font with fontTools `pyftsubset --no-hinting --desubroutinize` (iPhone does not use hinting; kept, it would make the subset 562 KB). Because Noto Serif KR has no Reserved Font Name, the subset keeps the family name.

- **Regular, 2,780 syllables plus 쁄**: the same syllables as the Pretendard subset, plus U+C044, the one syllable of 개역개정 outside them, with Latin and punctuation (2,985 code points). The passage's verses, and nothing else, are set in it. It holds every character of 개역한글 (맟, 웻, 훕 and 쁄 among the 2,780 and the one added) and of BSB and KJV (curly quotes, both dashes, the ellipsis) but KJV's one `Æ` (요 3:23 "Ænon"), which falls to the system serif; checked by drawing each character in the browser against two different fallbacks.

v1–v2 also shipped a SemiBold subset of the ten digits for the chapter number set large at the verse's head. The white page of 2026-12-08 has no drop cap, so it is gone.

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `src/fonts/NotoSerifKR-Regular.subset.woff2` (400) | 345,784 | `3497ab3a8898ce55bb44eca584b98f8f21e38195407dc6c00e5206c9e4ad0e29` |
| `src/fonts/NotoSerifKR-LICENSE.txt` | 4,647 | `85ef2689310704764566ceff3c8aaa6c23529d2c502e9f47068a09e1f63e1b3c` |

`NotoSerifKR-LICENSE.txt` is the OFL text from `notofonts/noto-cjk` `Serif/LICENSE`, with three lines at its head naming the copyright, the subset and where the text came from.

`src/fonts.css` declares the three faces with no `local()` source. The build gives the fonts hashed names in `assets/` and writes both licences beside them as `assets/Pretendard-LICENSE.txt` and `assets/NotoSerifKR-LICENSE.txt`, so every deployed copy carries them, as the OFL asks; 앱 정보 links to both. `build.assetsInlineLimit` is 0, so no small file is ever inlined as a `data:` URL, which the CSP's `default-src 'self'` blocks.

## Bible texts

Only texts free to put in an app are bundled. 개역개정 and 새번역 need the Korean Bible Society's permission and a yearly fee; NIV needs Biblica's written permission, given only to organisations. Those are read on the society's site (`개역개정으로 읽기`), never copied in.

`scripts/bible-texts.ts` splits each source (one verse a JSON line) into one file a book, `src/bible/<text>/<book>.json`: the book's chapters, each its verses' words in order. The words are not changed. The one change is a name: 개역한글 calls John's letters 요한일서 · 이서 · 삼서, which the script maps to the app's 요한1서 · 2서 · 3서 before matching the book. BSB leaves 16 verses empty, as the translation does (마 17:21, 18:11, 23:14, 막 7:16, 9:44, 9:46, 11:26, 15:28, 눅 17:36, 23:17, 요 5:4, 행 8:37, 15:34, 24:7, 28:29, 롬 16:24); the leaf says so in their place. `tests/bible.test.ts` checks every book's chapter count in all three against `books.ts`.

| Source file (downloaded 2026-12-08) | SHA-256 | Built (`assets/bible/<text>/`, 66 files) |
| --- | --- | --- |
| `krv_holybible.jsonl` | `fd40780326e24efe9e16efb775db39ddf6f5d0980a97344de618533d5a6663c1` | 4,494,863 bytes, 1,306,067 gzipped |
| `bsb.jsonl` | `92254819234829895f122861d9a1b74c7a5f10546e4cb618085fc8b6242e6d97` | 3,950,556 bytes, 1,279,845 gzipped |
| `kjv.jsonl` | `0e26e6ae9b0b8216ead2ba756cf85abe23bff601990668e2ed6df055e14da21c` | 4,212,264 bytes, 1,275,035 gzipped |

The repository `crizin/bible-db` states no licence of its own; what is taken from it is only the texts, which are public domain as above. 앱 정보 names each text as it asks (`TEXTS` in `src/bible.ts`).

## Icons

Every icon, the app icon included, is this package's own drawing (`src/icon-set.ts`, `scripts/app-icon.svg`, `public/favicon.svg`). No icon set is vendored.

## Development-only tools

Pinned in bun.lock: TypeScript 7.0.2 (Apache-2.0), Vite 8.3.3 (MIT), Vitest 5.0.3 (MIT), Playwright 1.64.0 (Apache-2.0).
