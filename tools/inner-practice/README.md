# 내면 근력

아침에는 집중할 일과 마음이 흔들릴 때 할 행동을 정하고, 저녁에는 질문에 하나씩 답하며 하루를 돌아보는 8주 연습장입니다. 휴대폰 브라우저에서 쓰고 홈 화면에 추가할 수 있습니다. 지금은 1주차의 글과 연습 일곱 개가 들어 있습니다.

앱 이름은 아직 정하는 중입니다. 이름은 `src/name.ts`, `index.html`, `public/manifest.webmanifest`, `site/src/data/tools.json`에 있고, 앞의 셋이 같은지는 `tests/build.test.ts`가 봅니다. 폴더 이름(주소)과 저장 키 `inner-practice:records:v1`은 이름이 바뀌어도 그대로 둡니다. 바꾸면 이미 쓴 기록과 홈 화면 앱이 끊깁니다.

## 실행

```sh
cd tools/inner-practice
bun install --frozen-lockfile
bun run dev
bun run test                    # 단위 테스트
bun run build                   # dist/ (dist/sw.js 포함)
bun run test:e2e --workers=1    # Chromium, 포트 4182
bun run test:e2e:webkit         # WebKit(iPhone 13), 포트 4192
```

아이콘은 `scripts/app-icon.svg`를 고친 뒤 `bun run icons`로 다시 만들고, 같은 그림을 `public/favicon.svg`에 복사합니다.

## 화면

- **오늘**: 지금 할 일 하나를 먼저 보여 줍니다. 오후 3시 전에는 아침 질문 3개, 그 뒤에는 저녁 질문 5개입니다. 하루는 새벽 4시에 바뀝니다. 저녁에 남긴 문장은 3일, 7일, 21일 뒤에 다시 나와 지금도 그렇게 생각하는지 묻습니다.
- **이번 주**: 짧은 글, 한 주 동안 매일 할 일, 연습 일곱 개. 답을 쓰거나 골라야 해설이 열립니다.
- **기록**: 남긴 문장을 날짜별이나 걱정별로 봅니다. 문장을 누르면 그날 쓴 내용이 모두 나옵니다. 점수와 연속 기록은 세지 않습니다.
- **설정**: 홈 화면에 추가하는 법, 백업 파일 저장과 불러오기, 모든 기록 지우기, 사이트로 돌아가기.

질문은 한 화면에 하나씩 나오고, 휴대폰의 뒤로 가기는 앞 질문으로 갑니다. 글은 쓰는 대로 저장됩니다.

## 개인정보

- 기록은 이 브라우저의 localStorage에만 있습니다. CSP가 `connect-src 'none'`이라 페이지는 아무 데도 보낼 수 없습니다.
- 읽을 수 없는 저장값은 지우지 않고 `inner-practice:unreadable:` 뒤에 시각을 붙여 옮겨 둡니다.
- 백업을 불러오면 이 기기에 없는 날만 더하고, 있는 날은 바꾸지 않습니다.
- 아이폰은 사파리와 홈 화면 앱의 저장 공간이 다릅니다. 앱이 처음 화면과 설정에서 이를 알립니다.

## 배포

`master`에 병합하면 `.github/workflows/pages.yml`의 `inner-practice` 잡이 테스트하고 빌드한 `dist/`를 `/tools/inner-practice/`에 놓습니다.
