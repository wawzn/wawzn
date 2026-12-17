// Local preview of dist/ with clean URLs, like Vercel: /about -> about.html, /guides -> guides/index.html
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DIST = fileURLToPath(new URL('./dist/', import.meta.url));
const types = { '.woff2': 'font/woff2', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm' };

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
  const want = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/\/+$/, '') || '/';
  let p = resolve(want);
  if (!p) { files.clear(); await scan(DIST); p = resolve(want); }   // pick up files added since start
  if (!['GET', 'HEAD'].includes(req.method) || !p) { res.writeHead(404); res.end('Not found'); return; }
  const body = await readFile(path.join(DIST, p));
  const head = { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes' };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range) {   // video players ask for parts of the file
    const start = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
    if (start >= body.length || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${body.length}` }); res.end(); return; }
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${body.length}`, 'Content-Length': end - start + 1 });
    res.end(req.method === 'HEAD' ? undefined : body.subarray(start, end + 1));
    return;
  }
  res.writeHead(200, { ...head, 'Content-Length': body.length });
  res.end(req.method === 'HEAD' ? undefined : body);
});
const port = Number(process.env.WAWZN_PORT || 5180);
server.listen(port, '127.0.0.1', () => console.log(`WAWZN preview: http://127.0.0.1:${port}/`));
