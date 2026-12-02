#!/usr/bin/env node
/* Hero check: opens the landing page at the screens people really have and fails when anything in the hero sits
   under the floating header, or when the brand row falls outside the hero.

   Serve the site first:  (cd site && python3 -m http.server 8765)
   Then:                  node scripts/hero-check.mjs [--url http://localhost:8765] [--pages /index.html,/zh.html]
   Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't find it. CHROME sets the browser binary.

   Why (docs/LESSONS.md, 2026-12-02): a note added above the headline pushed the hero's text up behind the header on
   every laptop up to 1536x864. The text was pinned to the hero's bottom edge, so anything added made it grow upward.
   Screenshots had been taken at 375, 768 and 1280 wide but only on a tall window, where it fit. */
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const base = arg("url", "http://localhost:8765"), pages = arg("pages", "/index.html,/zh.html").split(",");
const SIZES = [[1024, 768], [1280, 720], [1280, 800], [1366, 768], [1440, 900], [1536, 864], [1920, 1080], [768, 1024], [390, 844], [375, 667]];
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => {
  console.error("hero-check: playwright not found. Set PLAYWRIGHT to its index.mjs."); process.exit(2);
});
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let bad = 0;
for (const path of pages) for (const [w, h] of SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(base + path); await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    const box = s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
    // the first thing in the hero's stack that is on screen: the note when there is one, else the headline
    const first = [...document.querySelectorAll(".hero .hstack > *")].find(e => e.getClientRects().length);
    return { hdr: box("#hdr"), top: first ? Math.round(first.getBoundingClientRect().top) : null, brands: box(".hero .hbot"), hero: box(".hero") };
  });
  const gap = r.top - r.hdr[1], inside = !r.brands || r.brands[1] <= r.hero[1];
  const ok = gap >= 12 && inside;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${path} ${w}x${h}: ${gap}px between the header and the hero's first line${inside ? "" : ", brand row outside the hero"}`);
  await page.close();
}
await browser.close();
console.log(bad ? `hero-check: ${bad} failed` : `hero-check: ${pages.length * SIZES.length} passed`);
process.exit(bad ? 1 : 0);
