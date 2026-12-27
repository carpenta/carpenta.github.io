# Runtime dependencies

The page contains code written in this package and one font, and loads nothing from a CDN. The agent uses Node's standard library (22.18 or later, which runs TypeScript files directly) and commands that come with macOS, plus `docker` when it is installed.

The drawings, including the Mac mini and `public/favicon.svg`, are this package's own.

## Pretendard 1.3.9

SIL Open Font License 1.1, Reserved Font Name "Pretendard", from https://github.com/orioncactus/pretendard. The official KS X 1001 subset files, unmodified (the same files as `tools/range-note/src/fonts/`): `src/fonts/Pretendard-Regular.subset.woff2` (400), `src/fonts/Pretendard-SemiBold.subset.woff2` (600) and `src/fonts/LICENSE.txt`. The build writes the licence beside the fonts as `assets/Pretendard-LICENSE.txt`, so every deployed copy carries it, as the OFL asks.

## Development-only tools

Pinned in bun.lock: TypeScript 7.0.2 (Apache-2.0), Vite 8.3.3 (MIT), Vitest 5.0.3 (MIT), Playwright 1.64.0 (Apache-2.0), @types/node 26.6.4 (MIT).
