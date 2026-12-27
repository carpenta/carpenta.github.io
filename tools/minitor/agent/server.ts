// Serves the built page and one JSON answer. The page's files are read once at the start and looked up by name, so no
// request can name a path on disk.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join } from 'node:path';
import type { Status } from '../src/status.ts';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

type Files = Map<string, { body: Buffer; type: string }>;

/** The built page, switched from the public demo to this Mac's own numbers. */
export function loadPage(dist: string): Files {
  const files: Files = new Map();
  let paths: string[] = [];
  try {
    paths = readdirSync(dist, { recursive: true }) as string[];
  } catch {
    // Not built yet: the check below says what to do.
  }
  for (const path of paths) {
    const type = TYPES[extname(path)];
    if (type && statSync(join(dist, path)).isFile()) files.set(`/${path}`, { body: readFileSync(join(dist, path)), type });
  }
  const html = files.get('/index.html')?.body.toString('utf8') ?? '';
  if (!html.includes('data-source="demo"')) throw new Error(`${dist}에 화면이 없습니다. 먼저 bun run build를 돌립니다.`);
  const live = { body: Buffer.from(html.replace('data-source="demo"', 'data-source="live"')), type: TYPES['.html'] };
  return files.set('/index.html', live).set('/', live);
}

/** The name in a Host header, without the port. */
export function hostName(header: string | undefined): string {
  return (header ?? '').toLowerCase().replace(/:\d+$/, '');
}

const LOCAL = ['localhost', '127.0.0.1', '[::1]'];

export function createAgentServer({ files, status, allowedHosts }: { files: Files; status: () => Status; allowedHosts: string[] }): Server {
  const hosts = new Set([...LOCAL, ...allowedHosts]);

  function answer(request: IncomingMessage, response: ServerResponse): void {
    const send = (code: number, type: string, body: Buffer | string, keep = false) => {
      response.writeHead(code, {
        'Content-Type': type,
        'Content-Length': Buffer.byteLength(body),
        // The build puts a hash in the names under assets/, so those never go stale.
        'Cache-Control': keep ? 'private, max-age=31536000, immutable' : 'no-store',
        'Content-Security-Policy': "frame-ancestors 'none'",
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(request.method === 'HEAD' ? undefined : body);
    };
    const refuse = (code: number, reason: string) => send(code, 'text/plain; charset=utf-8', reason);

    // Another site can point its own name at 127.0.0.1 and read the answer as its own page. Its name gives it away.
    if (!hosts.has(hostName(request.headers.host))) return refuse(403, '허용하지 않은 주소입니다. 설정의 allowedHosts에 이 이름을 적습니다.\n');
    if (request.method !== 'GET' && request.method !== 'HEAD') return refuse(405, '읽기만 됩니다.\n');
    const path = (request.url ?? '/').split('?')[0];
    if (path === '/api/status') return send(200, 'application/json; charset=utf-8', JSON.stringify(status()));
    const file = files.get(path);
    return file ? send(200, file.type, file.body, path.startsWith('/assets/')) : refuse(404, '없는 주소입니다.\n');
  }

  return createServer(answer);
}

/** Listens on this Mac alone. Other devices come in through Tailscale, which forwards to it. */
export function listen(server: Server, port: number): Promise<number> {
  return new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () => {
      const address = server.address();
      done(typeof address === 'object' && address ? address.port : port);
    });
  });
}
