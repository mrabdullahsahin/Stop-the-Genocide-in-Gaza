/**
 * Runs after `astro build`. Photographs the pages under dist/<lang>/card/ into dist/share/<lang>/
 * and removes the pages. Uses the Chrome that is already installed (GitHub runners have one).
 * Set CHROME_PATH if yours is somewhere unusual.
 */
import { createServer } from 'node:http';
import { mkdir, readFile, readdir, rm, stat } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const dist = resolve('dist');
const base = (process.env.BASE_PATH ?? '/Stop-the-Genocide-in-Gaza').replace(/\/$/, '');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };

const server = createServer(async (request, response) => {
  try {
    let file = join(dist, decodeURIComponent(new URL(request.url, 'http://localhost').pathname).slice(base.length));
    if (!file.startsWith(dist)) throw new Error('outside dist');
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}${base}`;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
let count = 0;
try {
  const languages = (await readdir(dist, { withFileTypes: true })).filter((d) => d.isDirectory() && /^[a-z]{2}$/.test(d.name)).map((d) => d.name);
  if (!languages.length) throw new Error('No language folders in dist. Run "astro build" first.');
  for (const lang of languages) {
    const cards = await readdir(join(dist, lang, 'card'));
    await mkdir(join(dist, 'share', lang), { recursive: true });
    for (const card of cards) {
      const preview = card === 'home' || card === 'timeline';
      const page = await browser.newPage({ viewport: preview ? { width: 1200, height: 630 } : { width: 1080, height: 1350 } });
      const response = await page.goto(`${origin}/${lang}/card/${card}/`, { waitUntil: 'networkidle' });
      if (!response?.ok()) throw new Error(`Card ${lang}/${card} did not load.`);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(dist, 'share', lang, `${card}.${preview ? 'jpg' : 'png'}`), ...(preview ? { type: 'jpeg', quality: 86 } : {}) });
      await page.close();
      count++;
    }
    await rm(join(dist, lang, 'card'), { recursive: true });
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`${count} share images written to dist/share.`);
