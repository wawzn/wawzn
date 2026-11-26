// Local preview of dist/ with clean URLs, like Vercel: /about -> about.html, /guides -> guides/index.html
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DIST = fileURLToPath(new URL('./dist/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };

// Only files that exist in dist/ are served.
const files = new Set();
async function scan(dir, base = '') {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const rel = base + '/' + e.name;
    if (e.isDirectory()) await scan(path.join(dir, e.name), rel); else files.add(rel);
  }
}
await scan(DIST);

function resolve(pathname) {
  if (pathname === '/') return '/index.html';
  if (files.has(pathname)) return pathname;
  if (files.has(pathname + '.html')) return pathname + '.html';
  if (files.has(pathname + '/index.html')) return pathname + '/index.html';
  return null;
}

const server = http.createServer(async (req, res) => {
  const p = resolve(decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/\/+$/, '') || '/');
  if (!['GET', 'HEAD'].includes(req.method) || !p) { res.writeHead(404); res.end('Not found'); return; }
  const body = await readFile(path.join(DIST, p));
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Content-Length': body.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(req.method === 'HEAD' ? undefined : body);
});
const port = Number(process.env.WAWZN_PORT || 5180);
server.listen(port, '127.0.0.1', () => console.log(`WAWZN preview: http://127.0.0.1:${port}/`));
