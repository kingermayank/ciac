// Copy brand assets from the guidelines folder into public/brand (not committed: the guidelines folder is the source).
// usage: node scripts/sync-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
const G = path.resolve(import.meta.dirname, '../../autotech-insights-guidelines');
const P = path.resolve(import.meta.dirname, '../public/brand');
const cpDir = (from, to, filter = () => true) => {
  fs.mkdirSync(path.join(P, to), { recursive: true });
  for (const f of fs.readdirSync(path.join(G, from))) {
    const s = path.join(G, from, f);
    if (fs.statSync(s).isFile() && filter(f)) fs.copyFileSync(s, path.join(P, to, f));
  }
};
cpDir('fonts', 'fonts');
cpDir('logos', 'logos', (f) => f.endsWith('.svg'));
cpDir('img/pieces', 'pieces');
cpDir('img/jon', 'jon');
cpDir('img/artifacts', 'artifacts');
cpDir('covers/cover', 'covers');
fs.copyFileSync(path.join(G, 'img/marks.json'), path.resolve(import.meta.dirname, '../src/brand/marks.json'));
console.log('assets synced to', P);
