#!/usr/bin/env node
/* Hero check: opens the landing page at the screens people really have and fails when the first screen isn't a wall of paper with
   one card on it (2026-12-30), or when the shop's sign at the end of the page isn't one picture and one line (docs/LESSONS.md, 2026-12-26):
     - the card is whole in the window as the page opens, clear of the header, with everything on it in its order and nothing on
       another; its button is on the first screen on every laptop and phone, and a thumb can hit it;
     - the wall fills the window behind it: no blank strip at any size, and a third of the window, at the least, is wall;
     - the brands are under the wall and nothing covers them;
     - the sign's wall is whole in the window, the letters are inside it, and the line is under the shop.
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
    const words = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
    const hdr = R("#hdr"), card = R(".ys-card"), wall = R(".ys-w"), btn = R("#sgF button"), dark = document.querySelector("#sgF button"), brands = R(".ys-b .sg-b");
    say(card.top - hdr.bottom >= 8 && card.left >= 7 && card.right <= innerWidth - 7, `the card is ${Math.round(card.top - hdr.bottom)}px from the header`);
    say(card.bottom <= innerHeight + 1, `the card ends ${Math.round(card.bottom - innerHeight)}px under the fold`);
    say(btn.bottom <= innerHeight - 4 && btn.height >= 44 && getComputedStyle(dark).color === "rgb(255, 255, 255)", `the button ends ${Math.round(btn.bottom - innerHeight)}px from the fold, ${Math.round(btn.height)}px high`);
    const parts = [["the headline", words(document.getElementById("ysH"))], ["the line", words(document.getElementById("sgP"))], ["the box", R("#sgF")], ["visas", R("#drVisa")], ["a call", R(".ys-card [data-book]")], ["the FDA renewal", R("#drFda")], ...[...document.querySelectorAll("#hTrust li")].filter(e => e.getClientRects().length).map((e, i) => [`proof ${i + 1}`, words(e)])].filter(p => p[1]);
    for (const [n, r] of parts) say(r.left >= card.left + 6 && r.right <= card.right - 6 && r.top > card.top && r.bottom < card.bottom, `${n} leaves the card`);
    for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) { const [a, x] = parts[i], [b, y] = parts[j]; if (x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 3 && x.bottom > y.top + 3) out.push(`${a} is on ${b}`); }
    const mid = r => r.top + r.height / 2, doors = parts.filter(p => /visas|call|FDA/.test(p[0])).map(p => mid(p[1])); say(Math.max(...doors) - Math.min(...doors) <= 1.5, "the doors don't stand on one line");
    say(wall.left <= 0 && wall.right >= innerWidth - 1 && wall.top <= hdr.bottom + 1 && wall.bottom >= innerHeight, "the wall leaves a part of the window blank");
    const seen = 1 - card.width * Math.max(0, Math.min(innerHeight, card.bottom) - card.top) / (innerWidth * (innerHeight - hdr.bottom)); say(seen >= .24, `only ${Math.round(seen * 100)}% of the window is wall`);
    say([...document.querySelectorAll(".ys-t")].filter(e => { const r = R(e); return r && r.top < innerHeight && r.bottom > hdr.bottom; }).every(e => { const i = e.querySelector(".ys-f img"); return i.complete && i.naturalWidth > 1 && !i.currentSrc.startsWith("data:"); }), "a sheet on the first screen has no picture");
    say(brands.top >= wall.bottom - 1 && brands.height > 20, "the brands aren't under the wall");
    say(document.documentElement.scrollWidth <= innerWidth, "the page is wider than the window");
    return out;
  });
  // the shop's sign, at the end of the page
  await page.evaluate(() => { const e = document.getElementById("night"); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 64, behavior: "instant" }); }); await page.waitForTimeout(700);
  off.push(...await page.evaluate(() => {
    const out = [], R = q => document.querySelector(q).getBoundingClientRect(), say = (c, m) => { if (!c) out.push(m); }, words = q => { const r = document.createRange(); r.selectNodeContents(document.querySelector(q)); return r.getBoundingClientRect(); };
    const wall = R("#sgN"), name = R("#sgL"), pic = R(".sg-v"), hdr = R("#hdr"), foot = pic.top + pic.height * 690 / 900, line = words("#sgH"), sub = words("#night .sg-p"), sec = R("#night"), next = R("#close");
    say(wall.left >= -1 && wall.right <= innerWidth + 1, "the sign's wall runs past the screen"); say(name.top - hdr.bottom >= 4, `the sign is ${Math.round(name.top - hdr.bottom)}px from the header`);
    say(name.left > wall.left && name.right < wall.right && name.top > wall.top && name.bottom <= wall.bottom + 1, "the letters leave the wall");
    say(line.top >= foot - pic.height * .03, `the line stands ${Math.round(foot - line.top)}px up the shop`); say(sub.top >= line.bottom - 3 && line.left >= 7 && line.right <= innerWidth - 7 && sub.left >= 7 && sub.right <= innerWidth - 7 && sub.bottom <= sec.bottom, "the line or what stands under it leaves its place");
    say(Math.abs(next.top - sec.bottom) <= 1, `${Math.round(next.top - sec.bottom)}px between the night and the last call`);
    return out; }));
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
