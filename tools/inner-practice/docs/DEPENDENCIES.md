# Runtime dependencies

The bundle contains code written in this package and two fonts. Every file is served from the app's own folder and precached by its service worker.

| Dependency | Version | Licence | Source | In this package |
| --- | --- | --- | --- | --- |
| Pretendard (font) | 1.3.9 | SIL Open Font License 1.1, Reserved Font Name "Pretendard" | https://github.com/orioncactus/pretendard | `src/fonts/`, 400 and 600, the official subset unmodified |
| Noto Serif KR (font) | copyright 2017-2024 Adobe | SIL Open Font License 1.1, no Reserved Font Name | https://github.com/notofonts/noto-cjk (Serif) | `src/fonts/`, Regular, one subset |

The font files are byte for byte those of `tools/quiet-note/src/fonts/`; its `docs/DEPENDENCIES.md` records how they were made and their hashes. The build puts both licences beside them in `assets/`, and 설정 links to them.

The painted landscape (`scripts/paint`), the icons and the app icon are this package's own.

## Service

| Service | Used for | Terms | Asked when |
| --- | --- | --- | --- |
| Open-Meteo forecast API, https://open-meteo.com/ | the weather code now, for the town picked | data CC BY 4.0, credited in 설정; the free service is for non-commercial use, under 10,000 calls a day | only once a town is picked, at most every half hour while the app is open |

## Development-only tools

Pinned in bun.lock: TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), Playwright (Apache-2.0).
