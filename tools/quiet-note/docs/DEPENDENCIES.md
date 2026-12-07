# Runtime dependencies

The bundle contains code written in this package and two fonts. The app uses no runtime CDN: every file is served from the app's own folder and precached by its service worker.

| Dependency | Version | Licence | Source | In this package |
| --- | --- | --- | --- | --- |
| Pretendard (font) | 1.3.9 | SIL Open Font License 1.1, Reserved Font Name "Pretendard" | https://github.com/orioncactus/pretendard (the same files as `tools/range-note/src/fonts/`) | `src/fonts/`, bundled |
| Noto Serif KR (font) | copyright 2017-2024 Adobe | SIL Open Font License 1.1, no Reserved Font Name | https://github.com/notofonts/noto-cjk (Serif) | `src/fonts/`, two subsets, bundled |

## Pretendard 1.3.9

The official KS X 1001 subset files, unmodified: 2,780 Hangul syllables, which hold all 2,350 of KS X 1001. One static face per weight token (400, 600), so no weight is synthesised. The app's own words, and what the reader writes, are set in it.

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `src/fonts/Pretendard-Regular.subset.woff2` (400) | 267,096 | `01dd73155fdfab7ce9b25224523e85a96927e21aef97f21957d41f1bfa7e3878` |
| `src/fonts/Pretendard-SemiBold.subset.woff2` (600) | 268,752 | `4247dc5e260b92640c2cbd0e75091154647b71e1d5884116655e2903468c54cc` |
| `src/fonts/Pretendard-LICENSE.txt` | 4,419 | `b04538c9abec39a3db75108cf0af0fd9c77032fe8aa2cf38345b4d250e98e38e` |

## Noto Serif KR

Two subsets cut from the official font with fontTools `pyftsubset --no-hinting --desubroutinize` (iPhone does not use hinting; kept, it would make the Regular subset 562 KB). Because Noto Serif KR has no Reserved Font Name, the subsets keep the family name.

- **Regular, 2,780 syllables plus 쁄**: the same syllables as the Pretendard subset, plus U+C044, the one syllable of 개역개정 outside them, with Latin and punctuation (2,985 code points). What is read is set in it: the verse copied from the Bible and a page's name.
- **SemiBold, digits only**: `0`–`9`, declared as the family 'Quiet Note Figures' with `unicode-range: U+0030-0039`. Only the chapter number set large at the verse's head uses it.

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `src/fonts/NotoSerifKR-Regular.subset.woff2` (400) | 345,784 | `3497ab3a8898ce55bb44eca584b98f8f21e38195407dc6c00e5206c9e4ad0e29` |
| `src/fonts/NotoSerifKR-SemiBold.digits.woff2` (600) | 2,220 | `9d51f460d7643363e34f05a7edde96e8f6c1a8a34a1881b344a0b36507733a83` |
| `src/fonts/NotoSerifKR-LICENSE.txt` | 4,683 | `3c5f6dd6d71fab2d24dfde8832ab5a497a116be3d9d26bfcb2052cea699f91a9` |

`NotoSerifKR-LICENSE.txt` is the OFL text from `notofonts/noto-cjk` `Serif/LICENSE`, with three lines at its head naming the copyright, the subsets and where the text came from.

`src/fonts.css` declares the four faces with no `local()` source. The build gives the fonts hashed names in `assets/` and writes both licences beside them as `assets/Pretendard-LICENSE.txt` and `assets/NotoSerifKR-LICENSE.txt`, so every deployed copy carries them, as the OFL asks; 앱 정보 links to both. `build.assetsInlineLimit` is 0: the 2 KB digits face would otherwise be inlined as a `data:` URL, which the CSP's `default-src 'self'` blocks.

## Icons

Every icon, the app icon included, is this package's own drawing (`src/icon-set.ts`, `scripts/app-icon.svg`, `public/favicon.svg`). No icon set is vendored.

## Development-only tools

Pinned in bun.lock: TypeScript 7.0.2 (Apache-2.0), Vite 8.3.3 (MIT), Vitest 5.0.3 (MIT), Playwright 1.64.0 (Apache-2.0).
