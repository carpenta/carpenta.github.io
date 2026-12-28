# Runtime dependencies

The bundle contains code written in this package, the lessons (adapted text, below) and two fonts. The app uses no runtime CDN: every file is served from the app's own folder and precached by its service worker.

| Dependency | Version | Licence | Source | In this package |
| --- | --- | --- | --- | --- |
| Pretendard (font) | 1.3.9 | SIL Open Font License 1.1, Reserved Font Name "Pretendard" | https://github.com/orioncactus/pretendard (the same files as `tools/quiet-note/src/fonts/`) | `src/fonts/`, bundled |
| Noto Serif KR (font) | copyright 2017-2024 Adobe | SIL Open Font License 1.1, no Reserved Font Name | https://github.com/notofonts/noto-cjk (Serif) | `src/fonts/`, one subset, bundled |
| Illustrative Mathematics IM 6–8 Math and IM 9–12 Math (lesson text, adapted) | first edition | CC BY 4.0 | https://illustrativemathematics.org/ (read at https://im.kendallhunt.com/) | rewritten in `src/chapters/`, credited |

## Pretendard 1.3.9

The official KS X 1001 subset files, unmodified: 2,780 Hangul syllables, which hold all 2,350 of KS X 1001. One static face per weight token (400, 600), so no weight is synthesised. The app's own words, what the reader writes and the Korean slip are set in it.

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `src/fonts/Pretendard-Regular.subset.woff2` (400) | 267,096 | `01dd73155fdfab7ce9b25224523e85a96927e21aef97f21957d41f1bfa7e3878` |
| `src/fonts/Pretendard-SemiBold.subset.woff2` (600) | 268,752 | `4247dc5e260b92640c2cbd0e75091154647b71e1d5884116655e2903468c54cc` |
| `src/fonts/Pretendard-LICENSE.txt` | 4,419 | `b04538c9abec39a3db75108cf0af0fd9c77032fe8aa2cf38345b4d250e98e38e` |

## Noto Serif KR

The Regular subset Quiet Note cut from the official font with fontTools `pyftsubset --no-hinting --desubroutinize`: the same 2,780 syllables as the Pretendard subset plus U+C044, with Latin and punctuation (2,985 code points). Because Noto Serif KR has no Reserved Font Name, the subset keeps the family name. What is read is set in it: the lessons' English and their math. The subset has few math signs: ×, ÷, −, ±, ≤, ≥, ≠, ≈, π, °, √, ∞, ′, ″ and → come from Georgia, next in the serif stack (on Apple devices; the system serif elsewhere), and ∠, △, ≡, ∽ and ⋯ from the system's symbol font. Cutting a subset that holds them is a candidate for the next version (`IMPROVEMENTS.md`).

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `src/fonts/NotoSerifKR-Regular.subset.woff2` (400) | 345,784 | `3497ab3a8898ce55bb44eca584b98f8f21e38195407dc6c00e5206c9e4ad0e29` |
| `src/fonts/NotoSerifKR-LICENSE.txt` | 4,671 | `713efdf6dab0e2a3531e91a7b2753c860d2e7ca73f9fb4215566894f566c9d37` |

`NotoSerifKR-LICENSE.txt` is the OFL text from `notofonts/noto-cjk` `Serif/LICENSE`, with three lines at its head naming the copyright, the subset and where the text came from.

`src/fonts.css` declares the three faces with no `local()` source. The build gives the fonts hashed names in `assets/` and writes both licences beside them as `assets/Pretendard-LICENSE.txt` and `assets/NotoSerifKR-LICENSE.txt`, so every deployed copy carries them, as the OFL asks; About links to both.

## The lessons

- **Illustrative Mathematics, IM 6–8 Math and IM 9–12 Math (first edition).** IM K–12 Math is © Illustrative Mathematics, licensed under CC BY 4.0; the 6–8 and 9–12 first editions were published by Open Up Resources. Math Note does not copy their text: each chapter is written anew for a Korean middle-school reader, adapting the units' explanations, examples and representations (tape and hanger diagrams, number lines, area models). Each chapter lists the units it adapted under Sources (`use: 'adapted'`), and About carries the attribution, the licence link and a note that the lessons were rewritten. IM v.360 (the 2024 edition, CC BY-NC) is not used.
- **OpenStax, Prealgebra 2e and Elementary Algebra 2e** (CC BY-NC-SA 4.0). Linked only, by section, as further reading (`use: 'link'`). No text, example or figure is taken from them, and their pages were never fed to a model. Math Note is not affiliated with OpenStax.
- **The Korean readings** and the Korean terms are this package's own, following the terms of Korean textbooks; they are not taken from any textbook.
- **The order of chapters** follows the Korean 2022 revised curriculum's units (a public national standard), not any one publisher's book.

## Icons

Every icon, the app icon included, is this package's own drawing (`src/icon-set.ts`, `scripts/app-icon.svg`, `public/favicon.svg`). No icon set is vendored.

## Development-only tools

Pinned in bun.lock: TypeScript 7.0.2 (Apache-2.0), Vite 8.3.3 (MIT), Vitest 5.0.3 (MIT), Playwright 1.64.0 (Apache-2.0).
