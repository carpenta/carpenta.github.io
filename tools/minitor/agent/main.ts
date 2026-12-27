// `node agent/main.ts` on the Mac to watch. Settings: ~/.config/minitor/config.json (all optional).
import { fileURLToPath } from 'node:url';
import { createCollector } from './collect.ts';
import { configPath, loadConfig } from './config.ts';
import { createAgentServer, listen, loadPage } from './server.ts';

try {
  const config = loadConfig();
  const collector = createCollector(config);
  const server = createAgentServer({
    files: loadPage(fileURLToPath(new URL('../dist', import.meta.url))),
    status: collector.status,
    allowedHosts: config.allowedHosts,
  });
  const port = await listen(server, config.port);
  collector.start();
  console.log(`Minitor: http://localhost:${port} (설정: ${configPath()})`);
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => {
      collector.stop();
      server.close();
      server.closeAllConnections();
    });
  }
} catch (error) {
  const { code, message } = error as NodeJS.ErrnoException;
  console.error(code === 'EADDRINUSE' ? '이 포트를 이미 다른 프로그램이 쓰고 있습니다. 설정의 port를 바꿉니다.' : message);
  process.exitCode = 1;
}
