// Tell Bing / Copilot (and other IndexNow engines) that pages changed. Run after each deploy:  node scripts/indexnow.mjs
import { readFileSync } from 'node:fs';
const key = '00486632a24b05440b7f45fec2ac1939';
const sitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>(https:\/\/wawzn\.com[^<]*)<\/loc>/g)].map(m => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'wawzn.com', key, keyLocation: `https://wawzn.com/${key}.txt`, urlList }),
});
console.log('IndexNow:', res.status, res.statusText, '-', urlList.length, 'URLs');
