# WebKit(iPhone) 점검

사용자 대부분은 iPhone Safari나 홈 화면 앱으로 씁니다. Chromium에서만 통과한 화면은 확인하지 않은 것과 같으므로 같은 e2e를 WebKit에서도 돌리고, 테스트로 볼 수 없는 것은 실기기 절차로 남깁니다(Fairway Note의 같은 문서를 따름).

## 자동 점검

```sh
cd tools/range-note
CI=1 bunx playwright test -c playwright.webkit.config.ts --workers=1
```

`playwright.webkit.config.ts`는 기본 설정을 가져와 iPhone 13 프로필(WebKit, 터치, 모바일 뷰포트), 포트 4186, 별도 결과·보고서 폴더만 바꿉니다. 스크린샷은 끄고(Playwright가 넣는 `<style>`을 WebKit이 CSP로 막아 콘솔 오류가 남) 실패하면 trace를 남깁니다.

| 날짜 | 결과 |
|---|---|
| 2026-12-04 | 18개 통과 (Chromium 18개도 통과) |
| 2026-12-04 (v2) | 26개 통과 (Chromium 26개도 통과) — 9개 화면의 디자인 체계·실제 대비, 그림과 열린 띠의 그린, 대비 높게 포함 |

## 찾은 것

- **`<select>` 하나마다 CSP 오류.** `style-src 'self'` 아래에서 Playwright의 WebKit(macOS 빌드)은 페이지의 `<select>`마다 "Refused to apply a stylesheet because its hash, its nonce, or 'unsafe-inline' does not appear in the style-src directive"를 콘솔에 한 번씩 남깁니다. `<input type="time">`·`number`·`date`·`checkbox`·`file`, `<dialog>`는 남기지 않습니다(2026-12-04, 빈 페이지에 하나씩 넣어 확인). 처음에는 시트 두 곳의 클럽 선택이 `<select>`여서 모든 테스트가 열 때마다 오류 2개로 실패했습니다. 클럽 고르기 시트를 다른 시트 위에 여는 버튼으로 바꿨고, `tests/ui-rules.test.ts`가 `<select`를 막습니다. 실제 iPhone에서 같은 오류가 나는지는 아래 실기기 표에서 봅니다.

## 실기기에서만 확인할 수 있는 것

Playwright WebKit은 iOS Safari와 엔진이 같아도 macOS 빌드라서 다음은 재현하지 못합니다. 날짜·OS 버전·방식·결과를 채웁니다. 비어 있는 칸은 "아직 확인하지 않았다"는 뜻입니다.

1. iPhone Safari로 `https://carpenta.github.io/tools/range-note/`를 엽니다.
2. 공유 → 홈 화면에 추가로 설치하고 홈 화면에서 엽니다.
3. 아래 항목을 차례로 봅니다.

| 항목 | 확인 방법 | 날짜 | iOS | 방식(Safari/홈 화면) | 결과 |
|---|---|---|---|---|---|
| 노치·홈 표시줄 여백 | 위 막대와 아래 탭이 노치·홈 표시줄에 가리지 않는지 (`env(safe-area-inset-*)`는 Playwright에서 늘 0) | | | | |
| 화면 켜짐 | 연습을 시작하고 3분 넘게 두었을 때 화면이 꺼지지 않는지 | | | | |
| 방향·+10 연타 | 빠르게 눌러도 두 번 확대(더블탭 줌) 없이 하나씩 세는지 | | | | |
| 시간 입력 | 마치기의 시작·끝 시각이 iOS 휠로 열리고 저장되는지 | | | | |
| 클럽 고르기 시트 겹침 | 마치기 시트 위에서 큐의 클럽을 고르고 닫았을 때 아래 시트가 그대로인지 | | | | |
| 일지용 복사 | 복사한 한 줄이 메모·옵시디언에 그대로 붙는지 | | | | |
| 백업 공유·불러오기 | 파일 공유 시트가 뜨고, 파일 앱에서 불러오면 더해지는지 | | | | |
| 오프라인 | 비행기 모드에서 홈 화면 앱을 열고 기록되는지 | | | | |
| 저장 보존 | 홈 화면 앱으로 쓴 뒤 일주일 이상 지나도 기록이 남는지 (Safari 탭으로만 쓰면 7일 동안 방문이 없을 때 지워질 수 있음) | | | | |
| 콘솔 오류 | Mac Safari 웹 속성으로 iPhone을 연결해 콘솔에 CSP 오류가 없는지 | | | | |
| 유리와 그림의 무게 (v2) | 오래된 iPhone에서 연습 화면을 스크롤하고 +10·방향을 연타할 때 끊기지 않는지 (흐린 유리 여러 겹과 화면 크기 캔버스) | | | | |
| 그림 다시 그리기 (v2) | 마치기에서 키보드를 열고 닫거나 휴대폰을 돌렸을 때 연습장 그림이 늘어나거나 비지 않는지 | | | | |
| 상태 표시줄 (v2) | 홈 화면 앱에서 그림이 상태 표시줄 밑까지 이어지고, 시계·배터리와 홈 아이콘이 겹치지 않는지 (`black-translucent`) | | | | |
| 대비 증가 (v2) | 설정 › 손쉬운 사용 › 디스플레이 및 텍스트 크기 › 대비 증가를 켜면 유리가 불투명해지고 링의 빛이 꺼지는지 | | | | |
| 어두운 시간 휠 (v2) | 마치기의 시간 칸이 어두운 모양으로 열리고 글자가 읽히는지 (`color-scheme: dark`) | | | | |
