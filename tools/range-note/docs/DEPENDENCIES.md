# Runtime dependencies

The bundle contains code written in this package and one font. The app uses no runtime CDN: every file is served from the app's own folder and precached by its service worker.

| Dependency | Version | Licence | Source | In this package |
| --- | --- | --- | --- | --- |
| Pretendard (font) | 1.3.9 | SIL Open Font License 1.1, Reserved Font Name "Pretendard" | https://github.com/orioncactus/pretendard (the same files as `tools/fairway-note/src/fonts/`) | `src/fonts/`, bundled |

## Pretendard 1.3.9

The official KS X 1001 subset files, unmodified: one static face per weight token (400, 600, 800), so no weight is synthesised.

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `src/fonts/Pretendard-Regular.subset.woff2` (400) | 267,096 | `01dd73155fdfab7ce9b25224523e85a96927e21aef97f21957d41f1bfa7e3878` |
| `src/fonts/Pretendard-SemiBold.subset.woff2` (600) | 268,752 | `4247dc5e260b92640c2cbd0e75091154647b71e1d5884116655e2903468c54cc` |
| `src/fonts/Pretendard-ExtraBold.subset.woff2` (800) | 271,796 | `abb0933bd492a56403d2b288394923fdc4c210aaa827c9e44714fcac8ff70c7c` |
| `src/fonts/LICENSE.txt` | 4,419 | `b04538c9abec39a3db75108cf0af0fd9c77032fe8aa2cf38345b4d250e98e38e` |

`src/fonts.css` declares the three faces with no `local()` source. The build gives the fonts hashed names in `assets/` and writes the licence beside them as `assets/Pretendard-LICENSE.txt`, so every deployed copy carries it, as the OFL asks; 앱 정보 links to it.

## Icons

Every icon, the app icon included, is this package's own drawing (`src/icon-set.ts`, `scripts/app-icon.svg`, `public/favicon.svg`). No icon set is vendored.

## Development-only tools

Pinned in bun.lock: TypeScript 7.0.2 (Apache-2.0), Vite 8.3.3 (MIT), Vitest 5.0.3 (MIT), Playwright 1.64.0 (Apache-2.0).
