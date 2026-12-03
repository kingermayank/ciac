// Capture both live sites as tall tiles for the scroll shots.
// usage: node scripts/capture-sites.mjs [guidelines-url] [jon-site-url]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // the globally installed Playwright
import fs from 'node:fs';
import path from 'node:path';
const [GUIDE = 'http://localhost:8770/', JON = 'http://localhost:8772/'] = process.argv.slice(2);
const OUT = path.resolve(import.meta.dirname, '../public/sites');
fs.mkdirSync(OUT, { recursive: true });
const shots = [
  ['jon-d', JON, 1440, 900, 1.5, 2400, 99999],
  ['jon-m', JON, 390, 844, 3, 1800, 99999],
  ['guide-d', GUIDE, 1440, 900, 1.25, 2400, 99999],
];
const manifest = {};
const b = await chromium.launch();
for (const [name, url, w, h, dsf, step, maxH] of shots) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  // walk the page once so every scroll reveal has fired, then return to the top
  const H = Math.min(maxH, await p.evaluate(async () => {
    for (const i of document.images) i.loading = 'eager';
    const total = document.documentElement.scrollHeight;
    for (let y = 0; y < total; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
    scrollTo(0, 0); await new Promise((r) => setTimeout(r, 600));
    await Promise.all([...document.images].map((i) => i.decode().catch(() => 0)));
    return document.documentElement.scrollHeight;
  }));
  // the fixed top bar is drawn separately in the video, so hide it here
  await p.addStyleTag({ content: '.bar{display:none!important}' });
  const tiles = [];
  for (let y = 0, i = 0; y < H; y += step, i++) {
    const hh = Math.min(step, H - y);
    const f = `${name}-${String(i).padStart(2, '0')}.jpg`;
    await p.screenshot({ path: path.join(OUT, f), type: 'jpeg', quality: 88, fullPage: true, clip: { x: 0, y, width: w, height: hh } });
    tiles.push({ file: f, y, h: hh });
  }
  manifest[name] = { width: w, height: H, tiles };
  console.log(name, w, H, tiles.length, 'tiles');
  await p.close();
}
await b.close();
fs.writeFileSync(path.resolve(import.meta.dirname, '../src/sites.json'), JSON.stringify(manifest, null, 1));
