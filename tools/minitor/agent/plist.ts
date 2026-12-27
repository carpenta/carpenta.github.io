// Prints the launchd file that keeps the agent running. It only prints: the owner saves and loads it (see README.md).
import { existsSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LABEL = 'io.github.carpenta.minitor';

const escape = (text: string) => text.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char] ?? char);

export function launchAgent({ node, script, log }: { node: string; script: string; log: string }): string {
  const text = (value: string) => `<string>${escape(value)}</string>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>${text(LABEL)}
  <key>ProgramArguments</key><array>${text(node)}${text(script)}</array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>30</integer>
  <key>StandardOutPath</key>${text(log)}
  <key>StandardErrorPath</key>${text(log)}
</dict>
</plist>
`;
}

/** Homebrew's own link to this Node, when there is one: the versioned path underneath it goes away with an upgrade. */
export function stableNode(running = process.execPath): string {
  const real = realpathSync(running);
  return ['/opt/homebrew/bin/node', '/usr/local/bin/node'].find((path) => existsSync(path) && realpathSync(path) === real) ?? running;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.stdout.write(launchAgent({
    node: stableNode(),
    script: fileURLToPath(new URL('./main.ts', import.meta.url)),
    log: join(homedir(), 'Library/Logs/minitor.log'),
  }));
}
