# Runtime dependencies

The bundle contains code written in this package and two fonts. Every file is served from the app's own folder and precached by its service worker.

| Dependency | Version | Licence | Source | In this package |
| --- | --- | --- | --- | --- |
| Pretendard (font) | 1.3.9 | SIL Open Font License 1.1, Reserved Font Name "Pretendard" | https://github.com/orioncactus/pretendard | `src/fonts/`, 400 and 600, the official subset unmodified |
| Noto Serif KR (font) | copyright 2017-2024 Adobe | SIL Open Font License 1.1, no Reserved Font Name | https://github.com/notofonts/noto-cjk (Serif) | `src/fonts/`, Regular, one subset |

The font files are byte for byte those of `tools/quiet-note/src/fonts/`; its `docs/DEPENDENCIES.md` records how they were made and their hashes. The build puts both licences beside them in `assets/`, and 설정 links to them.

The drawing of the desert, the icons and the app icon are this package's own.

## Development-only tools

Pinned in bun.lock: TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), Playwright (Apache-2.0).
