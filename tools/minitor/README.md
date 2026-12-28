# Minitor — 맥 미니 상태판

집에서 늘 켜 두는 맥 미니 한 대가 잘 돌고 있는지 장비 랙 앞면처럼 보여 줍니다. 맨 위 한 문장이 "모두 잘 돌고 있습니다"이면 더 볼 것이 없고, 아니면 봐야 할 것이 그 아래에 나옵니다.

이럴 때 편합니다.

- 맥 미니에 모니터가 없어서, 상태를 보려면 매번 원격으로 접속해야 할 때
- 밖에서 집 서비스가 열리지 않는데, 맥 미니가 문제인지 그 컨테이너만 멈춘 것인지 가려야 할 때
- 디스크가 차거나 백업이 밀린 것을 한참 뒤에야 알게 될 때

같은 화면이 두 곳에서 돕니다.

- **체험판**: https://carpenta.github.io/tools/minitor/ . 값이 모두 지어낸 것이고, 고장을 내 볼 수 있습니다.
- **실물**: 맥에서 도는 작은 프로그램(`agent/`)이 화면과 실제 값을 함께 내보냅니다. 그 맥과, 같은 Tailscale에 연결된 내 기기에서만 열립니다.

## 실행

Node 22.18 이상과 bun이 필요합니다.

```sh
cd tools/minitor
bun install --frozen-lockfile
bun run dev          # 체험판, http://127.0.0.1:5173
bun run test         # 단위 테스트
bun run build        # tsc + vite build → dist/
bun run test:e2e --workers=1   # 스스로 빌드하고 4179 포트에서 미리보기
bun run agent        # 이 맥의 실제 값, http://localhost:4190 (먼저 build)
```

## 맥 미니에 설치

맥 미니에서 저장소를 받아 `tools/minitor`에서 실행합니다.

1. 빌드하고 한 번 띄워 봅니다. http://localhost:4190 이 열리면 `Ctrl+C`로 끕니다.

   ```sh
   bun install --frozen-lockfile && bun run build && node agent/main.ts
   ```

2. 로그인하면 저절로 켜지게 등록합니다.

   ```sh
   node agent/plist.ts > ~/Library/LaunchAgents/io.github.carpenta.minitor.plist
   launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/io.github.carpenta.minitor.plist
   ```

3. 내 다른 기기에서 열려면 먼저 이미 쓰는 주소가 있는지 봅니다.

   ```sh
   tailscale serve status
   ```

   비어 있으면 `tailscale serve --bg 4190`, 이미 다른 것을 내보내고 있으면 겹치지 않게 `tailscale serve --bg --https=8443 4190`을 씁니다. **`tailscale funnel`은 쓰지 않습니다.** 인터넷 전체에 공개하는 명령입니다.

4. `~/.config/minitor/config.json`의 `allowedHosts`에 Tailscale이 알려 준 이름을 적고 다시 켭니다. 적지 않은 이름으로 열면 403이 나옵니다.

   ```sh
   launchctl kickstart -k gui/$(id -u)/io.github.carpenta.minitor
   ```

새 버전은 저장소를 받고 `bun run build`를 한 뒤 4번의 명령으로 다시 켭니다. Node를 다른 경로에 새로 설치했다면 2번의 등록 파일도 다시 만듭니다. 기록은 `~/Library/Logs/minitor.log`에 남습니다.

그만 쓸 때는 `launchctl bootout gui/$(id -u)/io.github.carpenta.minitor`로 끄고 등록 파일을 지웁니다.

### 설정

`~/.config/minitor/config.json`. 모두 생략할 수 있고, 이름을 잘못 적으면 켜지지 않고 이유를 알려 줍니다.

```json
{
  "name": "맥 미니",
  "port": 4190,
  "allowedHosts": ["mini.example.ts.net"],
  "programs": null,
  "ignorePrograms": ["com.example.updater"],
  "ignoreContainers": []
}
```

`programs`가 `null`이면 `~/Library/LaunchAgents`에 있는 것을 모두 지켜봅니다. 목록을 적으면 그 이름만 봅니다.

## 기능과 제한

| 칸 | 주황 | 빨강 |
|---|---|---|
| CPU | 5분 넘게 90% 이상 | |
| 메모리 | macOS가 빠듯하다고 할 때 | macOS가 모자란다고 할 때 |
| 디스크 | 85% 이상 | 95% 이상 |
| Docker 컨테이너 | 상태 검사 실패, 되풀이해 다시 켜짐, Docker가 꺼짐 | 오류로 멈춤 |
| 상시 실행 프로그램 | 늘 켜져 있어야 하는데 멈춤 | 마지막 실행이 오류로 끝남 |
| 백업 | 3일 넘게 못 함 | |

- 켜진 지, 네트워크 속도, 기다리는 업데이트는 알려 주기만 하고 경고하지 않습니다.
- 일부러 꺼 둔 것과 정해진 때에만 도는 것은 표시등을 끄고 "쉬는 중"처럼 적어 두고 경고하지 않습니다.
- 읽지 못한 값은 괜찮은 것으로 치지 않습니다. 점선을 두른 꺼진 표시등과 "확인 못 함"으로 보여 주고 위에도 적습니다.
- 30초 동안 새 값이 오지 않으면 표시등을 모두 끄고 마지막으로 들은 시각을 보여 줍니다.
- 알림은 보내지 않습니다. 열어 봐야 보입니다. 기록은 메모리에 한 시간만 두므로 다시 켜면 그래프가 처음부터 쌓입니다.
- 상시 실행 프로그램은 로그인한 사용자의 launchd만 봅니다. `/Library/LaunchDaemons`의 시스템 프로그램은 보지 않습니다.
- 업데이트는 macOS가 마지막으로 확인해 둔 답을 읽습니다. Apple에 새로 묻지 않습니다.
- **마지막 백업 시각은 전체 디스크 접근 권한이 있어야 읽힙니다.** 시스템 설정 → 개인정보 보호 및 보안 → 전체 디스크 접근 권한에서 `node`를 켜면 되지만, 그러면 이 맥에서 도는 다른 Node 프로그램도 같은 권한을 얻습니다. 켜지 않으면 백업 칸만 "확인 못 함"이고 나머지는 그대로 돕니다.

## 개인정보 경계

- 체험판은 어디로도 값을 보내지 않고 아무것도 저장하지 않습니다.
- 실물은 `127.0.0.1`에서만 듣고, 다른 기기의 요청은 Tailscale이 넘겨줄 때만 받습니다. 같은 와이파이에 있는 것만으로는 열리지 않습니다. 같은 Tailscale을 쓰는 사람은 볼 수 있습니다.
- 읽기만 합니다. 컨테이너나 프로그램을 끄고 켜는 기능이 없고, 화면에서 보낸 글이 명령에 들어가는 길이 없습니다.
- 내보내는 것은 이름, 상태, 숫자뿐입니다. 컨테이너의 환경 변수·실행 명령·라벨과 프로그램의 실행 경로는 내보내지 않습니다.
- 실제 이름과 주소가 든 설정 파일은 저장소 밖에 있습니다.

## 검증

단위 테스트는 기록해 둔 명령 출력(지어낸 이름)으로 수집 프로그램을 검사하므로 맥이 아니어도 돕니다. 실제 맥에서의 확인은 `bun run agent`로 띄우고 활동 모니터, `df`, `docker ps`, `launchctl list`와 견줍니다. 구조와 검증 범위는 [docs/DESIGN.md](docs/DESIGN.md)에 있습니다.

## 배포

`master`에 병합되면 `.github/workflows/pages.yml`이 `dist/`를 `/tools/minitor/`로 배포합니다. `agent/`는 배포되지 않습니다.
