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
   the hero is laid out differently and the window covered the brand logos. Tablets are in SIZES for that.
   2026-12-24: the box stands inside a white card with three doors (.desk), so it's the card that starts on the column. */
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
    // 2026-12-03 (land13): the hero is set left, the way Harvey sets its own, so on a phone every line starts on the
    // column's left edge; a centred hero (the page without the hv class) still has to share the screen's middle
    const left = (document.querySelector(".hero .hstack") || document.body).getBoundingClientRect().left, setLeft = document.documentElement.classList.contains("hv");
    const off = innerWidth < 768 ? [".hero .hk10", ".hero h1", ".hero .hsubm", ".hero .hhow", document.querySelector(".hero .desk") ? ".hero .desk" : ".hero .starter", ".hero .stalt a", ".hero .htr"].filter(s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return false; return setLeft ? Math.abs(e.getBoundingClientRect().left - left) > 1.5 || getComputedStyle(e).textAlign === "center" : Math.abs(mid(e) - innerWidth / 2) > 1.5; }) : [];
    const st = document.querySelector(".hero .starter"), bt = st && st.querySelector("button");
    const boxOk = !st || (getComputedStyle(st).backgroundColor === "rgb(255, 255, 255)" && getComputedStyle(bt).color === "rgb(255, 255, 255)" && bt.getBoundingClientRect().height >= 44);
    return { off, boxOk, hdr: box("#hdr"), top: first ? Math.round(first.getBoundingClientRect().top) : null, brands: box(".hero .hbot"), hero: box(".hero"),
      win: box(".sp-win"), low: Math.max(0, ...[".hero .hbot", "#mqt", "#hTrust", ".hero .hst", ".hero .stalt"].map(s => (box(s) || [0, 0])[1])) };
  });
  const gap = r.top - r.hdr[1], inside = !r.brands || r.brands[1] <= r.hero[1];
  const clear = !r.win || r.win[0] - r.low >= 12;
  const ok = gap >= 12 && inside && clear && !r.off.length && r.boxOk;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${path} ${w}x${h}: ${gap}px between the header and the hero's first line${inside ? "" : ", brand row outside the hero"}${r.off.length ? `, off its line: ${r.off.join(" ")}` : ""}${r.boxOk ? "" : ", the box is not a white field with a dark 44px button"}${clear ? "" : `, the sample plan covers the hero's last line by ${r.low - r.win[0]}px`}`);
  await page.close();
}
// 2026-12-03 (land13): "No horizontal line on landing page." Nothing on the page draws a rule: no hairline border
// above or below a block, no thin bar, no 1px ring. Looked for at a laptop's and a phone's width, with the phone's
// menu open and two questions open, since a rule can hide in a state nobody screenshots.
for (const path of pages) for (const [w, h] of [[1280, 800], [390, 844]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(base + path); await page.waitForTimeout(1500);
  if (!(await page.evaluate(() => document.documentElement.classList.contains("hv")))) { await page.close(); continue; }
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } document.querySelectorAll("#faqList .fq button").forEach((b, i) => { if (i < 2) b.click(); }); });
  if (w < 768) await page.click("#mnBtn").catch(() => {});
  await page.waitForTimeout(500);
  const rules = await page.evaluate(() => {
    const vis = x => x && x !== "rgba(0, 0, 0, 0)" && x !== "transparent", out = [];
    for (const e of document.querySelectorAll("body *")) {
      if (!e.getClientRects().length) continue;
      const r = e.getBoundingClientRect(); if (r.width < 120) continue;
      const c = getComputedStyle(e), bt = parseFloat(c.borderTopWidth), bb = parseFloat(c.borderBottomWidth);
      const line = (bt > 0 && bt < 3 && vis(c.borderTopColor) && c.borderTopStyle !== "none") || (bb > 0 && bb < 3 && vis(c.borderBottomColor) && c.borderBottomStyle !== "none");
      const thin = r.height > 0 && r.height <= 3 && (vis(c.backgroundColor) || c.backgroundImage !== "none");
      if (line || thin || e.tagName === "HR") out.push(e.tagName.toLowerCase() + "." + String(e.className.baseVal ?? e.className).split(" ")[0]);
    }
    return [...new Set(out)];
  });
  if (rules.length) bad++;
  console.log(`${rules.length ? "FAIL" : "ok  "} ${path} ${w}x${h}: ${rules.length ? "a horizontal rule on " + rules.slice(0, 8).join(", ") : "no horizontal rule on the page"}`);
  await page.close();
}
await browser.close();
console.log(bad ? `hero-check: ${bad} failed` : `hero-check: ${pages.length * (SIZES.length + 2)} passed`);
process.exit(bad ? 1 : 0);
