// Captures the live AutoTech Insights Substack twice at the same layout:
//   "before" – the page as it is today
//   "after"  – the same page with the new covers and marks swapped in
// Output: public/substack/{home,top}-{before,after}.jpg + src/substack.json
//
//   node scripts/capture-substack.mjs
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const brand = path.resolve(root, "../autotech-insights-guidelines");
const out = path.join(root, "public/substack");
fs.mkdirSync(out, { recursive: true });

const SITE = "https://www.autotechinsights.com";
const W = 1280;
const DSF = 1.5;

// slug -> new cover file, from the covers manifest
const csv = fs.readFileSync(path.join(brand, "covers/covers.csv"), "utf8").trim().split("\n").slice(1);
const covers = {};
for (const line of csv) {
  const m = line.match(/https:\/\/www\.autotechinsights\.com\/p\/([^,]+),(cover\/[^,]+)/);
  if (m) covers[m[1]] = "data:image/jpeg;base64," + fs.readFileSync(path.join(brand, "covers", m[2])).toString("base64");
}
const svg = (name) => "data:image/svg+xml;base64," + fs.readFileSync(path.join(brand, "logos", name)).toString("base64");
const marks = { plate: svg("ati-plate-ink.svg"), wordmark: svg("ati-wordmark-horizontal-ink.svg") };

// The image CDN refuses the signed URLs from this browser; the same image is
// served when the signature segment is dropped, so fetch it that way.
const cache = new Map();
const fetchImage = (url) => {
  const clean = url.replace(/\$s_![^!]*!,?/, "");
  if (!cache.has(clean)) {
    let body = null;
    try {
      body = execFileSync("curl", ["-s", "-L", "--fail", "--max-time", "40", "-H", "Accept: image/webp,image/png,image/jpeg", clean], { maxBuffer: 64 << 20 });
    } catch {
      body = null;
    }
    cache.set(clean, body);
  }
  return cache.get(clean);
};
const mime = (b) => (b[0] === 0x89 ? "image/png" : b[0] === 0xff ? "image/jpeg" : b.slice(8, 12).toString() === "WEBP" ? "image/webp" : b[0] === 0x47 ? "image/gif" : "image/avif");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: 800 }, deviceScaleFactor: DSF });
await page.route(/substackcdn\.com\/image\/fetch\//, async (route) => {
  const body = fetchImage(route.request().url());
  if (body && body.length > 100) await route.fulfill({ status: 200, contentType: mime(body), body });
  else await route.continue();
});

const settle = async () => {
  await page.waitForTimeout(4000);
  const later = page.getByText("Next Time");
  if (await later.count()) {
    await later.first().click();
    await page.waitForTimeout(2000);
  }
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 350));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(3000);
  await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 8000); })))));
};

const shoot = async (name) => {
  const info = await page.evaluate(() => ({
    h: document.documentElement.scrollHeight,
    broken: [...document.images].filter((i) => i.getBoundingClientRect().width > 30 && !i.naturalWidth).length,
    imgs: [...document.images].filter((i) => i.getBoundingClientRect().width > 30).length,
  }));
  await page.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 90, fullPage: true });
  return info;
};

const swap = () =>
  page.evaluate(
    async ({ covers, marks }) => {
      const set = (img, src, fit) => {
        const pic = img.closest("picture");
        if (pic) pic.querySelectorAll("source").forEach((s) => s.remove());
        const r = img.getBoundingClientRect();
        img.removeAttribute("srcset");
        img.removeAttribute("sizes");
        img.style.width = r.width + "px";
        img.style.height = r.height + "px";
        img.style.objectFit = fit;
        img.src = src;
      };
      let n = 0;
      // post covers: every image that sits in the same block as a link to a known post
      for (const img of [...document.images]) {
        const r = img.getBoundingClientRect();
        if (r.width < 50) continue;
        let el = img, slug = null;
        for (let i = 0; i < 7 && el && !slug; i++) {
          el = el.parentElement;
          if (!el) break;
          const links = [...new Set([...(el.matches("a[href*='/p/']") ? [el] : []), ...el.querySelectorAll("a[href*='/p/']")].map((a) => a.getAttribute("href").split("/p/")[1].split(/[?#/]/)[0]))];
          if (links.length === 1) slug = links[0];
          else if (links.length > 1) break;
        }
        if (slug && covers[slug]) {
          set(img, covers[slug], "cover");
          n++;
        }
      }
      // publication marks
      let m = 0;
      for (const img of [...document.images]) {
        const r = img.getBoundingClientRect();
        const alt = img.alt || "";
        if (!/^AutoTech Insights/.test(alt)) continue;
        if (r.width > 200) {
          // header wordmark image
          set(img, marks.wordmark, "contain");
          m++;
        } else if (Math.abs(r.width - r.height) < 2 && r.width >= 24) {
          set(img, marks.plate, "contain");
          img.style.borderRadius = "0";
          img.style.background = "transparent";
          m++;
        }
      }
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); }))));
      return { covers: n, marks: m };
    },
    { covers, marks },
  );

const manifest = {};
for (const [name, url] of [["home", `${SITE}/`], ["top", `${SITE}/archive?sort=top`]]) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await settle();
  const before = await shoot(`${name}-before`);
  const swapped = await swap();
  await page.waitForTimeout(800);
  const after = await shoot(`${name}-after`);
  manifest[name] = { width: W, height: before.h, afterHeight: after.h };
  console.log(name, JSON.stringify({ before, swapped, after }));
}
fs.writeFileSync(path.join(root, "src/substack.json"), JSON.stringify(manifest, null, 2) + "\n");
await browser.close();
