# Runtime dependencies

No code. The bundle holds this package's own code and one font; the app uses no runtime CDN.

| Name | Version | License | Source | Where |
| --- | --- | --- | --- | --- |
| Pretendard (font) | 1.3.9 | SIL Open Font License 1.1, Reserved Font Name "Pretendard" | https://github.com/orioncactus/pretendard | `src/fonts/`, bundled |

The two files are the official KS X 1001 subsets, unmodified and the same as Fairway Note's: `Pretendard-Regular.subset.woff2` (400, 267,096 bytes, SHA-256 `01dd73155fdfab7ce9b25224523e85a96927e21aef97f21957d41f1bfa7e3878`) and `Pretendard-ExtraBold.subset.woff2` (800, 271,796 bytes, SHA-256 `abb0933bd492a56403d2b288394923fdc4c210aaa827c9e44714fcac8ff70c7c`). The build writes the licence beside them as `assets/Pretendard-LICENSE.txt`, so every deployed copy carries it.

Development-only tools, pinned in package-lock.json: TypeScript 7.0.2 (Apache-2.0), Vite 8.3.3 (MIT), Vitest 5.0.3 (MIT), Playwright 1.64.0 (Apache-2.0), @types/node 26.6.4 (MIT).
