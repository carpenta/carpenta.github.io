# Math Note — 영어로 읽는 중학 수학

우리나라 중학교 수학(2022 개정 교육과정, 중1–중3)을 영어로 읽으며 원리부터 공부하고, 챕터마다 이해한 것을 자기 말로 적는 오프라인 웹앱입니다. 본문은 미국의 공개 교재 Illustrative Mathematics(IM 6–8, IM 9–12 초판, CC BY 4.0)의 설명과 그림을 중학생 수준에 맞게 새로 쓴 것입니다. 모르는 문장을 길게 누르면 그 문장의 한국어 해석이 남색 쪽지로 뜹니다. 화면의 말은 모두 영어이고, 한국어는 길게 누를 때만 보입니다. 같은 저장소의 Quiet Note에서 쌓은 방식(글꼴 번들, CSP, 오프라인, WebKit 검사, 디자인 토큰)을 그대로 씁니다.

## 실행

```sh
cd tools/math-note
bun install --frozen-lockfile
bun run dev          # http://127.0.0.1:5173 (dev 서버에서만 CSP를 vite에 맞게 풉니다)
bun run test         # 단위 테스트 (챕터 내용 검사 포함)
bun run build        # tsc + vite build → dist/ (dist/sw.js 포함)
bun run test:e2e --workers=1                                          # Chromium, 포트 4178
CI=1 bunx playwright test -c playwright.webkit.config.ts --workers=1  # WebKit(iPhone 13), 포트 4188
```

앱 아이콘을 바꾸면 `scripts/app-icon.svg`를 고치고 `node scripts/make-icons.mjs`로 `public/`의 PNG를 다시 만듭니다. 챕터를 쓰거나 고칠 때의 규칙은 `docs/CONTENT.md`에 있습니다.

## 기능과 제한

- **Chapters**: 27챕터를 학년별(Year 1–3)로 나눈 목차. 챕터마다 상태가 모눈 한 칸으로 보입니다(빈 칸 Not yet, 반 칸 Reading, 찬 칸 Got it). 마지막으로 읽던 챕터로 `Continue`가 이어 줍니다.
- **챕터 본문**: 그 챕터가 답하는 질문(Big idea), 절마다 원리가 나오는 이유(Why it works), 풀이 예(Example), 스스로 확인(Check, 답은 누를 때만), 그림(SVG), 핵심 단어(Key words), 출처. 수식은 `$…$` 표기로 쓰고 화면에서 이탤릭 변수, 분수, 근호, 선분 표기로 그립니다. 한국 교과서 기호(합동 `≡`, 닮음 `∽`, `△ABC`, `∠ABC`)를 씁니다.
- **길게 누르기**: 문장을 0.5초 누르고 있으면 형광펜이 문장을 따라 칠해지고, 남색 쪽지에 한국어 해석과 그 문장에 든 핵심 단어(영어–한국어 교과서 용어)가 뜹니다. 손가락이 10px 넘게 움직이면(스크롤) 열리지 않습니다. 쪽지의 `Keep`은 그 문장을 노트의 `Sentences I kept`에 담습니다. 키보드로는 화살표로 문장을 옮겨 다니고 Enter·Space로 열고 Escape로 닫습니다.
- **My note**: 챕터마다 하나. 상태(Not yet · Reading · Got it)와 세 칸(What I understood · Why it works, in my own words · Still wondering), 담아 둔 문장. 쓰는 동안 저절로 저장되고 위 막대에 `Saved hh:mm`이 보입니다. `My notes`에 글이 있는 노트가 모입니다.
- **Key words**: 학년별 핵심 단어 목록. 단어도 길게 누르면 한국어 용어가 뜹니다.
- **메뉴**: 백업 파일 저장 · 공유 · 불러오기(있는 노트는 바꾸지 않고 없는 것만 더함), 홈 화면에 추가하는 법, 앱 정보와 출처 · 라이선스, 사이트로 돌아가기.
- **제한**: 문제 풀이 채점, 검색, 밤 화면, 글자 크기 단계는 없습니다. 한국어 해석은 앱에 함께 들어 있고 번역 서비스를 부르지 않습니다. 기기 사이 동기화는 없고 백업 파일로 옮깁니다. 교과서의 단원 구성을 따르지만 특정 출판사 교과서를 옮긴 것은 아닙니다.

## 개인정보 경계

- 노트는 이 브라우저의 localStorage에만 있습니다(`math-note:notes:v1` · `math-note:prefs:v1`). 서버로 보내는 것은 없습니다. CSP가 `connect-src 'none'`이라 페이지는 요청을 할 수 없습니다.
- 앱 밖으로 나가는 것은 사용자가 누른 출처 링크(IM, OpenStax, 라이선스)뿐입니다. 새 탭으로 열고 `noreferrer`라 이 페이지 주소를 넘기지 않습니다.
- 읽을 수 없는 저장값은 지우지 않고 `math-note:corrupt:`로 옮겨 둡니다(최근 3개).
- 글이 있는 노트가 3개 쌓이면 백업 파일을 권하고, 그 뒤로는 30일마다 다시 권합니다.

## 출처와 라이선스

- 본문은 Illustrative Mathematics의 IM 6–8 Math와 IM 9–12 Math(초판, CC BY 4.0, Open Up Resources 판)를 각색했습니다. 각 챕터의 `Sources`에 각색한 단원을 적고 앱 정보에 저작자 표시를 둡니다. IM v.360(CC BY-NC)은 쓰지 않습니다.
- OpenStax Prealgebra 2e · Elementary Algebra 2e는 더 읽을거리로 절 주소만 링크합니다(CC BY-NC-SA 4.0, 내용을 가져오지 않음). Math Note는 OpenStax나 IM과 관계가 없습니다.
- 글꼴(Pretendard, Noto Serif KR)은 SIL OFL 1.1이고 라이선스 파일을 함께 배포합니다. 자세한 것은 `docs/DEPENDENCIES.md`.

## 검증

- 단위 테스트(`bun run test`): 수식 표기 읽기와 좁은 화면의 줄바꿈 위치 · 핵심 단어 찾기 · 노트 모델 · 저장 · 백업 · 빌드 산출물 · 디자인 규칙(`tests/ui-rules.test.ts`) · 챕터 내용(`tests/content.test.ts`: 27챕터 모두, 문장마다 한국어, 용어 표시, 허용한 문자와 기호, 그림 규칙, 출처 형식).
- e2e를 Chromium(390×844)과 WebKit(iPhone 13)에서 돌립니다(`tests/e2e.spec.ts`): 처음 열면 아무것도 저장하지 않음, 길게 누르기(마우스 · 손가락 · 실제 터치 · 키보드)와 짧게 누르기 · 스크롤과의 구분, Keep, 노트 쓰기와 새로고침, 이어 읽기, 핵심 단어, 백업 왕복, 깨진 값 옮기기, 바깥 요청 없음과 오프라인, 모든 챕터의 그림과 한국어, 360×640 · 390×844에서 가로 스크롤 없음과 44px 키, 위 막대 · 종이 글 · 쪽지 · 시트가 한 세로줄에 섬.
- 실기기 점검표는 `docs/WEBKIT-QA.md`에 있습니다.

## 배포

`master`에 병합하면 `.github/workflows/pages.yml`의 `math-note` 잡이 테스트 · 빌드 · Chromium e2e를 거쳐 `dist/`를 올리고, `assemble` 잡이 사이트의 `/tools/math-note/`에 놓습니다. `/tools/` 목록은 `site/src/data/tools.json`에서 옵니다.
