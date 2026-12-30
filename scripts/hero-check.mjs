#!/usr/bin/env node
/* Hero check: opens the landing page at the screens people really have and fails when the first screen isn't one picture, one
   line and one box (docs/LESSONS.md, 2026-12-26):
     - the sign's wall is whole on the screen and clear of the header, and the letters are inside it;
     - the line, the box and what stands beside it are under the shop, in the window, and none is on another; on a laptop and
       on a phone the box's button is on the first screen;
     - the box is a white field with a dark button a thumb can hit, at every width;
     - the brands are inside the hero, the wall under it begins where it ends, and never shows as a hair at the foot of the screen;
     - the light box by the door is whole.
   And nothing on the page draws a horizontal rule.

   Serve the site first:  (cd site && python3 -m http.server 8765)
   Then:                  node scripts/hero-check.mjs [--url http://localhost:8765] [--pages /index.html,/zh.html]
   Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't find it. CHROME sets the browser binary.

   Why (docs/LESSONS.md, 2026-12-02): a note added above the headline pushed the hero's text up behind the header on
   every laptop up to 1536x864. Screenshots had been taken at 375, 768 and 1280 wide but only on a tall window, where it
   fit. 2026-12-03: the next section's card was pulled up into the hero for laptops and phones; between 768 and 1023 wide
   the hero is laid out differently and the card covered the brand logos. Tablets are in SIZES for that. */
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const base = arg("url", "http://localhost:8765"), pages = arg("pages", "/index.html,/zh.html").split(",");
const SIZES = [[1024, 768], [1280, 640], [1280, 720], [1280, 800], [1366, 650], [1366, 768], [1440, 790], [1440, 900], [1536, 730], [1920, 970], [2560, 1300], [768, 1024], [820, 1180], [900, 700], [430, 740], [390, 664], [390, 844], [375, 667], [360, 640], [320, 640]];
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => {
  console.error("hero-check: playwright not found. Set PLAYWRIGHT to its index.mjs."); process.exit(2);
});
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let bad = 0;
for (const path of pages) for (const [w, h] of SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(base + path); await page.waitForTimeout(1200);
  const off = await page.evaluate(() => {
    const out = [], R = q => { const e = typeof q === "string" ? document.querySelector(q) : q; return e && e.getClientRects().length ? e.getBoundingClientRect() : null; }, say = (c, m) => { if (!c) out.push(m); };
    const words = q => { const e = document.querySelector(q), r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
    const hdr = R("#hdr"), wall = R("#sgN"), name = R("#sgL"), form = R("#sgF"), btn = R("#sgF button"), box = document.querySelector("#sgF"), dark = document.querySelector("#sgF button"), hero = R("#top"), brands = R("#top .sg-b"), card = R("#yes");
    say(wall && wall.left >= -1 && wall.right <= innerWidth + 1, "the sign's wall runs past the screen");
    say(name.top - hdr.bottom >= 4, `the sign is ${Math.round(name.top - hdr.bottom)}px from the header`);
    say(name.left > wall.left && name.right < wall.right && name.top > wall.top && name.bottom <= wall.bottom + 1, "the letters leave the wall");
    // the shop's foot (690 of the film's 900) is over the line, and what follows stands apart, in its order, in the window
    const pic = R(".sg-v"), foot = pic.top + pic.height * 690 / 900, line = words("#sgH"); say(line.top >= foot - pic.height * .03, `the line stands ${Math.round(foot - line.top)}px up the shop`);
    const parts = ["#sgH", "#sgP", ".sg-q", "#sgF", "#drVisa", "#drCall", "#hTrust li:nth-child(1)", "#hTrust li:nth-child(2)", "#hTrust li:nth-child(3)", "#sgB"].map(q => [q, /^#(sgH|sgP|hTrust|sgB)|^\.sg-q/.test(q) ? words(q) : R(q)]);
    for (const [q, r] of parts) say(r.left >= 7 && r.right <= innerWidth - 7, `${q} leaves the window`);
    for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) { const [a, x] = parts[i], [b, y] = parts[j]; if (x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 3 && x.bottom > y.top + 3) out.push(`${a} is on ${b}`); }
    if (innerWidth >= 1160) { const mid = r => r.top + r.height / 2; say([R("#drVisa"), R("#drCall")].every(r => Math.abs(mid(r) - mid(form)) <= 1.5), "a door is off the box's line"); }
    { const a = R("#drVisa"), c = R("#drCall"); say(Math.abs(a.top - c.top) <= 1.5, "the two doors don't stand on one line"); }
    // the light box by the door stands on the street, not off the edge of the screen (the founder, 2026-12-25: nothing is ever cut)
    { const m = R(".sg-m"), at = pic.left + pic.width * 238 / 1600; say(at >= 5 && m.right <= innerWidth, `the light box by the door is ${Math.round(at)}px from the edge`); }
    say(btn.bottom <= innerHeight - 4, `the button ends ${Math.round(btn.bottom - innerHeight)}px under the fold`);
    say(getComputedStyle(box).backgroundColor === "rgb(255, 255, 255)" && getComputedStyle(dark).color === "rgb(255, 255, 255)" && btn.height >= 44, "the box is not a white field with a dark 44px button");
    say(brands.bottom <= hero.bottom && card.top - brands.bottom >= 12, "the wall is on the brands"); say(Math.abs(card.top - hero.bottom) <= 1, `${Math.round(card.top - hero.bottom)}px between the first screen and the wall`);
    say(card.top >= innerHeight - .5 || innerHeight - card.top >= 16, `the wall begins ${Math.round(innerHeight - card.top)}px over the foot of the screen: a line, not a wall`);
    say(document.documentElement.scrollWidth <= innerWidth, "the page is wider than the window");
    return out;
  });
  if (off.length) bad++;
  console.log(`${off.length ? "FAIL" : "ok  "} ${path} ${w}x${h}${off.length ? ": " + off.join("; ") : ""}`);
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
