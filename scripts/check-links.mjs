/** Checks the finished site: every internal link, image and script in dist must exist. */
import { access, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = (process.env.BASE_PATH ?? '/Stop-the-Genocide-in-Gaza').replace(/\/$/, '');
const files = (await readdir('dist', { recursive: true })).filter((f) => f.endsWith('.html'));
const missing = new Set();
let links = 0;
const cache = new Map();
const ids = async (file) => cache.get(file) ?? cache.set(file, new Set([...(await readFile(file, 'utf8')).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))).get(file);
for (const file of files) {
  const html = await readFile(join('dist', file), 'utf8');
  for (const [, address] of html.matchAll(/\s(?:href|src|data-href)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(address)) continue;
    links++;
    const [route, hash] = address.split('#');
    if (route && route !== base && !route.startsWith(`${base}/`)) { missing.add(`${file}: ${address} is outside ${base}/`); continue; }
    let target = route ? join('dist', decodeURIComponent(route.slice(base.length))) : join('dist', file);
    if (route && (route.endsWith('/') || route === base)) target = join(target, 'index.html');
    try { await access(target); } catch { missing.add(`${file}: ${address}`); continue; }
    if (hash && target.endsWith('.html') && !(await ids(target)).has(hash)) missing.add(`${file}: ${address} (no such id)`);
  }
}
if (missing.size) { console.error(`${missing.size} broken link(s):\n- ${[...missing].join('\n- ')}`); process.exit(1); }
console.log(`${links} internal links in ${files.length} pages are fine.`);
