# Minitor — design

## Contract

One glance answers "is the Mac mini all right?". The sentence at the top is the answer; everything below it is the reason.

- The public page is a demo. It holds made-up numbers, makes no request beyond its own files and stores nothing.
- The real page is the same build, served by a program on the Mac it watches. It is reachable from that Mac and, through `tailscale serve`, from the owner's own devices. It is never on the public internet.
- It only reads. There is no control that starts, stops or changes anything.
- A value that could not be read is shown as unread. It never counts as fine.
- Real host, container and program names never enter the repository. Settings live in `~/.config/minitor/config.json`.

## Architecture

```
agent/parse.ts     command output → values, no I/O
agent/collect.ts   runs the commands at three paces, keeps the latest Status in memory
agent/server.ts    the built page + GET /api/status on 127.0.0.1
agent/config.ts    the owner's settings; a misspelt key stops the start
agent/main.ts      puts them together
agent/plist.ts     prints the launchd file (it does not install it)

src/status.ts      the Status both sides share
src/demo.ts        a made-up Status, worked out from the clock
src/health.ts      Status → units (level, reading, note) → one verdict
src/rack.ts        units → DOM, updated in place
src/mini.ts        the drawing of the Mac mini
src/parts.ts       the drawings of the lights, scales, caddy, louvres and drive
src/svg.ts         helpers for drawing
src/main.ts        demo or live, every five seconds, resting while hidden
```

`index.html` carries `data-source="demo"`. The agent replaces that one attribute with `live` when it loads the build, so there is one page to test and no second build.

All judgement is in `health.ts`, which knows nothing about commands or the DOM. The agent sends facts, not opinions, so a changed threshold needs no change on the Mac beyond a new build.

### What it runs

| Every | Commands |
| --- | --- |
| 5 s | `vm_stat`, `sysctl -n` (memory pressure, swap), `netstat -ibn`; processor time and disk through Node |
| 15 s | `docker ps -a`, `docker stats --no-stream`, `plutil -extract` on `~/Library/LaunchAgents`, `launchctl list` |
| 10 min | `tmutil`, `softwareupdate -l --no-scan`, `sw_vers` |

Each round starts only after the last one ended. Every command is fixed in the source, runs through `execFile` without a shell and has a time limit. The full list of allowed commands is asserted in a test.

### Keeping others out

- The server binds `127.0.0.1`. Tailscale forwards to it.
- The `Host` header must be localhost or a name in `allowedHosts`; anything else gets 403. This stops a web page elsewhere from pointing its own name at 127.0.0.1 and reading the answer (DNS rebinding).
- Only GET and HEAD. No CORS header, so no other origin can read the JSON.
- Files are read into a map at the start and looked up by exact name, so a request path never touches the disk.
- The page puts every name in with `textContent`, and its CSP allows only its own scripts and styles.

## UI

The subject is a small rack on a white table: brushed aluminium fronts between black posts, black glass wherever there is something to read, one light each. The two racks are the machine and its services. It is drawn finely enough to be looked at closely; everything is CSS or SVG, so it stays sharp at any size.

- The Mac mini sits in a bay the size of any other unit, drawn to the M4 model's proportions. It is one part of the rack, not the subject of the page.
- Parts are drawn as the real ones are built: a light is a turned ring, a seat, a ribbed lens and the die behind it; a screw has its socket; mesh and louvres have a shaded and a lit edge.
- Every mark on the glass stands for something. Processor and network draw the last hour with one stroke for every 20 seconds, received above the line and sent below it. Memory is a row of 96 marks and the disk a map of 360 blocks, lit to the share in use. The scale at the foot of the glass counts minutes for the first two and hundredths for the others. Where the glass is narrow every second stroke is left out, so they stay apart.
- Services have nothing to plot, so their fronts are only what such equipment has: a caddy with its mesh and lever, louvres, a tape drive.
- Colour is spent on trouble only, on the light, the glass and the reading of that unit. When all is well the green lights are the only colour on the page.
- A light is never the only sign, and a light in trouble never goes dark: its glow swells instead of blinking. Trouble also gets the words 확인 필요, a coloured reading, and a line at the top that leads to the unit.
- A unit opens like a drawer and shows one sentence, the last hour where there is one, and the numbers. It stays open and keeps the focus while the values change. A drawer that would open below the edge of the screen is brought into view.
- Silence is not health. After 30 seconds without a new measurement the lights go out and the page says when it last heard from the Mac. The wait is counted on the reader's clock, so the two clocks need not agree.
- Pretendard, the site's typeface, bundled in two weights. Light and dark by the device's setting: silver fronts on white, or space black, no motion when reduced motion is asked for.

Text is at least 4.5:1 on its background, measured against the darkest and lightest pixel the metal draws behind it, and lights are at least 3:1 on their bezel, in both themes (lowest measured: text 4.62, lights 5.36).

## Verification

- `tests/agent.test.ts`: each parser against recorded output with made-up names, settings that must be refused, the collector on a stub Mac (counters, history, Docker off or absent, unread backups, the command list), and the real server over HTTP (Host, method and path refusals).
- `tests/health.test.ts`: every threshold and state, the verdict's wording, and two weeks of demo values staying in range.
- `tests/e2e.spec.ts`: the demo, its faults, the keyboard, 360/768/1280 px without sideways scrolling, no outside request and no storage; then the same build behind the real server, including a hostile container name and the silence state.
- By hand, on a Mac: the readings against `df`, `sysctl`, `launchctl list` and `docker ps`. CI has no Mac, so a macOS release that changes a command's output shows up as 확인 못 함 on the page, not as a failed build.
