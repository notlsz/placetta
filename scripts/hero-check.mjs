#!/usr/bin/env node
/* Hero check: opens the landing page at the screens people really have and fails when anything in the hero sits
   under the floating header, when the brand row falls outside the hero, or when the sample plan's window, which rises
   out of the hero's lower edge, covers the hero's form, notes or brand row.

   Serve the site first:  (cd site && python3 -m http.server 8765)
   Then:                  node scripts/hero-check.mjs [--url http://localhost:8765] [--pages /index.html,/zh.html]
   Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't find it. CHROME sets the browser binary.

   Why (docs/LESSONS.md, 2026-12-02): a note added above the headline pushed the hero's text up behind the header on
   every laptop up to 1536x864. The text was pinned to the hero's bottom edge, so anything added made it grow upward.
   Screenshots had been taken at 375, 768 and 1280 wide but only on a tall window, where it fit.
   2026-12-03: the sample plan's window was pulled up into the hero for laptops and phones; between 768 and 1023 wide
   the hero is laid out differently and the window covered the brand logos. Tablets are in SIZES for that. */
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const base = arg("url", "http://localhost:8765"), pages = arg("pages", "/index.html,/zh.html").split(",");
const SIZES = [[1024, 768], [1280, 720], [1280, 800], [1366, 768], [1440, 900], [1536, 864], [1920, 1080], [768, 1024], [820, 1180], [900, 700], [390, 844], [375, 667]];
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
    // 2026-12-03 (land12): on a phone the hero is one centred column, so every line shares the screen's middle; and the
    // box, the page's one action, is a white field with a dark button a thumb can hit, at every width
    const mid = e => { const b = e.getBoundingClientRect(); return b.left + b.width / 2; };
    const off = innerWidth < 768 ? [".hero .hk10", ".hero h1", ".hero .hsubm", ".hero .starter", ".hero .stalt a", ".hero .htr"].filter(s => { const e = document.querySelector(s); return e && e.getClientRects().length && Math.abs(mid(e) - innerWidth / 2) > 1.5; }) : [];
    const st = document.querySelector(".hero .starter"), bt = st && st.querySelector("button");
    const boxOk = !st || (getComputedStyle(st).backgroundColor === "rgb(255, 255, 255)" && getComputedStyle(bt).color === "rgb(255, 255, 255)" && bt.getBoundingClientRect().height >= 44);
    return { off, boxOk, hdr: box("#hdr"), top: first ? Math.round(first.getBoundingClientRect().top) : null, brands: box(".hero .hbot"), hero: box(".hero"),
      win: box(".sp-win"), low: Math.max(0, ...[".hero .hbot", "#mqt", "#hTrust", ".hero .hst", ".hero .stalt"].map(s => (box(s) || [0, 0])[1])) };
  });
  const gap = r.top - r.hdr[1], inside = !r.brands || r.brands[1] <= r.hero[1];
  const clear = !r.win || r.win[0] - r.low >= 12;
  const ok = gap >= 12 && inside && clear && !r.off.length && r.boxOk;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${path} ${w}x${h}: ${gap}px between the header and the hero's first line${inside ? "" : ", brand row outside the hero"}${r.off.length ? `, off centre: ${r.off.join(" ")}` : ""}${r.boxOk ? "" : ", the box is not a white field with a dark 44px button"}${clear ? "" : `, the sample plan covers the hero's last line by ${r.low - r.win[0]}px`}`);
  await page.close();
}
await browser.close();
console.log(bad ? `hero-check: ${bad} failed` : `hero-check: ${pages.length * SIZES.length} passed`);
process.exit(bad ? 1 : 0);
