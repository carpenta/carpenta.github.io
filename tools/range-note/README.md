# Range Note — 연습장 노트

인도어 연습장에서 휴대폰 한 손으로 그날 연습을 남기는 오프라인 웹앱입니다. 클럽을 바꿔 가며 공 수를 세고, 방향이 궁금한 공은 왼쪽·가운데·오른쪽으로 하나씩 누릅니다. 마칠 때 몸의 느낌·막힌 것·다음 연습·오늘 찾은 스윙 큐를 적으면, 골프 일지의 연습 표에 붙일 한 줄(Markdown)로 복사할 수 있습니다. 같은 저장소의 Fairway Note(라운드 스코어 노트)에서 쌓은 방식(글꼴 번들, CSP, 오프라인, WebKit 검사, 재서 정리한 디자인 토큰)을 그대로 씁니다.

## 실행

```sh
cd tools/range-note
bun install --frozen-lockfile
bun run dev          # http://127.0.0.1:5173 (dev 서버에서만 CSP를 vite에 맞게 풉니다)
bun run test         # 단위 테스트
bun run build        # tsc + vite build → dist/ (dist/sw.js 포함)
bun run test:e2e --workers=1                                   # Chromium, 포트 4176
bunx playwright test -c playwright.webkit.config.ts --workers=1 # WebKit(iPhone 13), 포트 4186
```

앱 아이콘을 바꾸면 `scripts/app-icon.svg`를 고치고 `node scripts/make-icons.mjs`로 `public/`의 PNG를 다시 만듭니다.

## 기능과 제한

- **연습**: 장소를 적고(지난번 장소가 기본) 첫 클럽을 누르면 시작합니다. 아래 도크에서 `+10`(주 동작)·`+1`·되돌리기, 방향 체크(누를 때마다 공 1개와 그 방향), 공 수 직접 고치기, 클럽 바꾸기를 합니다. 클럽을 바꾸면 친 공은 그대로 두고 새 줄을 시작합니다. 아직 공이 없는 클럽은 줄을 남기지 않고 바꿉니다.
- **마치기**: 시작·끝 시각(첫 클럽을 고른 때와 마지막 공을 센 때가 기본), 장소, 몸의 느낌, 막힌 것, 다음 연습, 오늘 찾은 큐를 적습니다. 적는 동안 바로 저장되므로 시트를 닫아도 남습니다. 큐는 클럽을 정해 스윙 큐에 더할 수 있습니다. 공이 없는 연습은 저장하지 않고, 버리기는 묻고 지웁니다.
- **일지용 복사**: `| 일자 | 장소 · 시간 | 공 · 클럽 | 몸의 느낌 | 막힌 것 | 다음 연습 |` 표의 한 줄과, 큐가 있으면 그 아래 `> 오늘 찾은 큐: …` 한 줄. 칸 안의 `|`는 `\|`로, 빈 칸은 `—`로 씁니다. 공유 시트(Web Share)도 됩니다.
- **지난 연습**: 이번 달 횟수·공·시간, 클럽별 공(막대 한 색), 연습 목록과 상세(복사·공유·지우기).
- **스윙 큐**: 제목·클럽·단계(줄마다, 또는 → 로 나눔). 지금 든 클럽의 큐가 연습 화면 맨 위에 보이고, 없으면 고정한 공통 큐가 보입니다. 처음 만든 공통 큐는 자동으로 고정됩니다.
- **백업과 복원**: 지난 연습과 스윙 큐를 JSON 파일 하나로 저장하거나 공유하고, 불러오면 없는 것만 더합니다(아무것도 바꾸지 않음). 진행 중인 연습은 기기에만 둡니다.
- **오프라인**: 첫 방문 뒤에는 연결 없이 열리고 기록합니다. 새 버전은 "새 버전이 있어요. 다시 열기"를 눌러야 바뀝니다.
- **화면 켜짐**: 연습이 열려 있는 동안 Wake Lock으로 화면이 꺼지지 않게 합니다(지원하는 브라우저만).
- 범위 밖: GPS·런치모니터 연동, 기기 사이 자동 동기화, 사진·영상, 다른 언어.

## 개인정보 경계

- 서버·계정·분석 도구가 없습니다. CSP가 `connect-src 'none'`으로 런타임 요청을 막고, 스크립트·스타일·이미지·글꼴은 같은 출처에서만 받습니다.
- 기록은 이 브라우저의 localStorage(`range-note:session:v1`, `range-note:history:v1`, `range-note:cues:v1`, `range-note:prefs:v1`)에만 있습니다. sessionStorage·IndexedDB·쿠키를 쓰지 않고, Cache Storage에는 앱 자신의 빌드 파일만 둡니다.
- 기록이 기기를 떠나는 것은 사용자가 복사·공유하거나 백업 파일을 저장·공유할 때뿐입니다.
- 읽을 수 없는 저장값은 지우거나 덮어쓰지 않고 `range-note:corrupt:<시각>`으로 옮겨 둡니다(최신 3개). 옮기지 못하면 그 키에는 쓰지 않습니다.

## 검증

| 검사 | 명령 | 결과 (2026-12-04) |
|---|---|---|
| 단위 | `bun run test` | 67개 통과 |
| 타입·빌드 | `bun run build` | 통과 |
| e2e Chromium | `CI=1 bunx playwright test --workers=1` | 18개 통과 |
| e2e WebKit(iPhone 13) | `CI=1 bunx playwright test -c playwright.webkit.config.ts --workers=1` | 18개 통과 |

e2e는 모든 테스트에서 콘솔 오류(CSP 위반 포함)를 실패로 셉니다. 360×640·375×553·390×844에서 가로 스크롤 없음, 도크·탭 버튼이 화면 안에 44px 이상, 입력칸 16px 이상을 잽니다. 실기기에서만 볼 수 있는 항목은 `docs/WEBKIT-QA.md`에 있습니다.

## 배포

`site/src/data/tools.json`에 등록되어 있고, `.github/workflows/pages.yml`의 `range-note` 잡이 테스트·빌드한 `dist/`를 합쳐 `https://carpenta.github.io/tools/range-note/`로 배포합니다. `master` 푸시가 곧 배포이므로 브랜치 → PR → CI 통과 → 병합 순서를 지킵니다.
