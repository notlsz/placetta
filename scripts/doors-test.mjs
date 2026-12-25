#!/usr/bin/env node
/* npm run test:doors: what the first screen sells, the wall of forms, and /why, in a real browser.

   Why (the founder, 2026-12-24: "customers will pay to use us for licenses, permits, visas today", and that whoever might
   back the company should find its advantage instantly): the first screen named no product and no price a visitor could
   act on. Now it has three doors over one box, the wall below it shows every form the library holds, and /why says the
   case in a minute. This holds:
     1. the doors: each says what its own page sells, opens by press and by arrow keys, and nothing on the card's top edge
        moves from one to the next; a trip chosen on the first screen reaches the visa page; the FDA's door counts the
        days, and leads to the registration once a renewal can no longer be filed in time;
     2. the wall: a store and a city keep exactly the forms the guides list for that store, and its button carries the
        store to the pay page; a word finds forms, a nonsense word says so; a color keeps its own number of forms;
     3. it stops moving by itself once a person has taken over, and never moves with less motion asked for;
     4. /why in three languages: the wall works there too, the Traditional page is Traditional from header to footer;
     5. the sheet beside the box: an agency's own form, holding the answers the product writes and no others; whole, uncut,
        and clear of everything beside it at every width; turned to a visitor's own city with their words on it; one for
        every city in the United States the plans cover; the other two doors carry their government's own sentence;
     6. no page is wider than its window and no script fails.
   Served from site/ here; nothing leaves the machine. Exits 1 on any failure. Needs the guides (npm run guides:build).
   Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core. */
import { createServer } from "node:http";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { cutDecl } from "./seo/extract.mjs";
import { FDA } from "./seo/fda.mjs";
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site");
if (!existsSync(join(SITE, "guides/plan/wall.json"))) { console.error("Run npm run guides:build first: the wall reads the guides' plans."); process.exit(2); }
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" };
const file = u => { const p = join(SITE, decodeURIComponent(new URL(u, "http://x").pathname)); if (!p.startsWith(SITE)) return ""; for (const f of [p, p + ".html", join(p, "index.html")]) if (existsSync(f) && statSync(f).isFile()) return f; return ""; };
const server = createServer((q, r) => { const f = file(q.url); if (!f) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", "cache-control": "no-store" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
// letters laid out as a visitor's browser lays them out: CI's older headless build snaps each one to a whole pixel, which
// none does (docs/LESSONS.md, 2026-12-10, "snapped widths"); the trial there read the deadline as cut (2026-12-24)
const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch({ args: ["--font-render-hinting=none"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
let pass = 0, fail = 0; const ok = (c, m, more = "") => { c ? pass++ : fail++; console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 400))); };
const DAY = "2026-12-24T18:00:00Z", plan = f => JSON.parse(readFileSync(join(SITE, "guides/plan", f), "utf8"));
/** A page at a moment: the clock is the reader's own, so the doors read it as they would on that day. */
async function open(path, w, h, { now = DAY, calm = false } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, reducedMotion: calm ? "reduce" : "no-preference", locale: path.includes("zh") ? "zh-CN" : "en-US" });
  await c.addInitScript(t => { const D = Date, d = t - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + d); } static now() { return D.now() + d; } }; }, Date.parse(now));
  const p = await c.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(String(e).slice(0, 200)));
  await p.route(/\.(mp4|webm)(\?|$)|supabase\.co|googletag/, r => r.abort());
  // the landing's script runs late on purpose (site/late.js: after the first paint, 2.5 s at most) and says when it has:
  // read after that, not after a guess. On CI's machine 900 ms was once too few and the FDA's door had no days (2026-12-25)
  await p.goto(BASE + path + (path.includes("why") ? "" : "?xmas=0")); await p.waitForFunction(() => window.placettaLate !== "loading", null, { timeout: 15000 }); await p.waitForTimeout(900);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
  return p;
}
const done = async (p, name) => { ok(!p.errs.length, `${name}: no script fails`, p.errs.join(" | ")); await p.context().close(); };
const over = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const doors = p => p.evaluate(() => ({ open: [...document.querySelectorAll("#desk .door")].filter(d => d.getClientRects().length).map(d => d.dataset.door), on: document.querySelector('#desk .door[aria-selected="true"]').dataset.door,
  panel: [...document.querySelectorAll('#desk [role="tabpanel"],#desk > form,#desk > div:not(.doors)')].filter(x => x.getClientRects().length).map(x => x.id).join(), top: Math.round(document.querySelector("#desk").getBoundingClientRect().top), h1: document.querySelector("#top h1").innerText.replace(/\s+/g, " "), left: document.querySelector("#drLeft")?.innerText }));

/* 1. the doors */
for (const [path, w, h, name] of [["/index.html", 1440, 900, "a laptop"], ["/index.html", 1280, 720, "a small laptop"], ["/index.html", 390, 844, "a phone"], ["/zh.html", 1440, 900, "a laptop, in Chinese"], ["/zh.html", 375, 667, "a small phone, in Chinese"]]) {
  const p = await open(path, w, h), zh = path.includes("zh"), a = await doors(p);
  ok(a.open.join() === "store,visa,fda" && a.on === "store" && a.panel === "drpStore", `${name}: three doors, a store's licenses first`, JSON.stringify(a));
  ok(a.left === (zh ? "剩 7 天" : "7 days"), `${name}: the FDA's door counts the days left`, a.left);
  await p.click("#drVisa"); await p.waitForTimeout(500); const v = await doors(p);
  await p.click("#drFda"); await p.waitForTimeout(500); const f = await doors(p), said = await p.innerText("#desk");
  ok(v.on === "visa" && v.panel === "drpVisa" && f.on === "fda" && f.panel === "drpFda" && new Set([a.h1, v.h1, f.h1]).size === 3, `${name}: a press opens the door, its panel and its own headline`, JSON.stringify([v, f]));
  if (w >= 1024) ok(a.top === v.top && v.top === f.top, `${name}: the card's top stays where it is from door to door`, [a.top, v.top, f.top].join());
  ok(said.includes(zh ? `${FDA.usd} 美元` : `$${FDA.usd}`), `${name}: the FDA's door says the price its page charges`, said);
  ok((await over(p)) <= 0, `${name}: nothing is wider than the window`, await over(p));
  await done(p, name);
}
{ // by the keyboard, and a trip carried to the visa page
  const p = await open("/index.html", 1280, 800);
  await p.focus("#drStore"); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(500); const a = await doors(p), here = await p.evaluate(() => document.activeElement.id);
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(500); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(500); const c = await doors(p);
  ok(a.on === "visa" && here === "drVisa" && c.on === "store", "the arrow keys walk the doors and come round", JSON.stringify([a.on, here, c.on]));
  await p.click("#drVisa"); await p.waitForFunction(() => document.querySelectorAll("#drTo option").length > 50); await p.selectOption("#drFrom", "CN"); await p.selectOption("#drTo", "JP");
  await Promise.all([p.waitForURL(/\/visas\?/), p.click("#drpVisa button")]); const u = new URL(p.url()); ok(u.searchParams.get("to") === "JP" && u.searchParams.get("from") === "CN", "a passport and a place chosen on the first screen reach the visa page", p.url());
  await done(p, "the keyboard and a trip");
}
// in letters set wider than this machine's, down to the smallest phones: nothing leaves the card, no label takes a second
// line, and the box shows its whole question (2026-12-24: the days left stuck out of their door at 320 and at 1024, the
// deadline was cut at 344, and the question lost its last letter on every laptop)
for (const path of ["/index.html", "/zh.html"]) for (const w of [320, 344, 375, 768, 1024, 1280]) for (const wide of [0, .45]) {
  const p = await open(path, w, 800, { calm: true }), off = []; if (wide) await p.addStyleTag({ content: `#desk *{letter-spacing:${wide}px!important}` });
  for (const d of ["Visa", "Fda", "Store"]) { await p.click("#dr" + d); await p.waitForTimeout(120); off.push(...await p.evaluate((d) => { const k = document.getElementById("desk"), K = k.getBoundingClientRect(), o = [];
    for (const e of k.querySelectorAll("*")) { if (!e.getClientRects().length || e.closest("svg") || e.tagName === "OPTION" || e.classList.contains("sr")) continue; const r = e.getBoundingClientRect(); if (r.right > K.right + .5 || r.left < K.left - .5 || r.bottom > K.bottom + .5) o.push(`${d}: ${e.id || e.className || e.tagName} is outside the card`); if (/^(BUTTON|A|B|SPAN)$/.test(e.tagName) && getComputedStyle(e).display !== "inline" && e.scrollWidth > e.clientWidth + 1) o.push(`${d}: ${e.id || e.className || e.tagName} is cut`); }
    for (const e of k.querySelectorAll(".door > span")) if (e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).lineHeight) * 1.5) o.push(`${d}: a door's label is on two lines`);
    const i = k.querySelector(".starter input"); if (d === "Store" && i.getClientRects().length) { const s = document.createElement("span"), c = getComputedStyle(i); s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${c.font};letter-spacing:${c.letterSpacing}`; s.textContent = i.placeholder; document.body.append(s); const room = i.offsetWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); if (s.offsetWidth > room + (parseFloat(c.letterSpacing) > .3 ? 12 : 1)) o.push(`the box's question is ${s.offsetWidth} wide in ${Math.round(room)}`); s.remove(); }
    return o; }, d)); }
  ok(!off.length, `${path} at ${w}${wide ? ", wider letters" : ""}: every door fits its card`, [...new Set(off)].join(" | ")); await p.context().close();
}
{ // the last order, then after it
  const late = new Date(Date.parse(FDA.ordersUntil) + 60000).toISOString(), last = new Date(Date.parse(FDA.ordersUntil) - 3600000).toISOString();
  const p = await open("/index.html", 1280, 800, { now: last }), a = await doors(p); ok(a.open.includes("fda"), `the FDA's door is open an hour before the last order (${a.left})`); await done(p, "the last hour");
  // the renewal is over, and whoever missed it has somewhere to go: the same door, to the registration
  const q = await open("/index.html", 1280, 800, { now: late }), c = await doors(q), says = await q.innerText("#drFda"); ok(c.open.join() === "store,visa,fda" && c.on === "store" && /FDA registration/.test(says) && !/day|Today/.test(says), "after the last order its door says registration, with no days left on it", JSON.stringify([c, says]));
  await Promise.all([q.waitForURL(/\/fda-registration$/, { timeout: 8000 }), q.click("#drFda")]); ok(/get registered with the FDA/i.test(await q.innerText("h1")), "and it leads there"); await done(q, "after the last order");
  const z = await open("/zh.html", 1280, 800, { now: late }); ok(/FDA 注册/.test(await z.innerText("#drFda")) && await z.getAttribute("#drFda", "href") === "/zh/fda-registration", "in Chinese too", await z.innerText("#drFda")); await done(z, "after the last order, in Chinese");
}

/* 2. the wall, on the landing page and on /why */
const wall = p => p.evaluate(() => { const r = document.querySelector("[data-wall]"), $ = s => r.querySelector(s); return { title: $("[data-f=title]").innerText, quote: $("[data-f=quote]").innerText, read: $("[data-f=read]").href, found: $("[data-found]").innerText, store: $("[data-store]").hidden ? "" : $("[data-store]").innerText.replace(/\s+/g, " "), go: $("[data-store] a").getAttribute("href"), n: +r.dataset.n }; });
const reach = async p => { for (let i = 0; i < 2; i++) { await p.evaluate(() => { const r = document.querySelector("[data-wall]").getBoundingClientRect(); scrollTo(0, scrollY + r.top - 20); }); await p.waitForTimeout(700); } };
const counts = plan("wall.json"), seattle = plan("seattle.json").g["coffee-shop"];
for (const [path, w, h, ask, name] of [["/index.html", 1440, 900, "coffee shop in Seattle", "the landing, a laptop"], ["/index.html", 390, 844, "coffee shop in Seattle", "the landing, a phone"], ["/zh.html", 390, 844, "西雅图咖啡店", "the landing, a phone, in Chinese"], ["/why.html", 1280, 800, "coffee shop in Seattle", "/why, a laptop"], ["/why.html", 1024, 768, "coffee shop in Seattle", "/why, a tablet on its side"], ["/zh/why.html", 1280, 800, "西雅图咖啡店", "/why, in Chinese"], ["/zh-hant/why.html", 390, 844, "西雅圖咖啡店", "/why, a phone, in Traditional Chinese"]]) {
  const p = await open(path, w, h); await reach(p);
  const a = await wall(p); ok(a.n === counts.n && a.quote.length > 10 && /^https:\/\//.test(a.read), `${name}: the first sheet is there, with the agency's sentence and its page`, JSON.stringify(a));
  await p.fill("[data-find]", ask); await p.waitForTimeout(1300); const s = await wall(p);
  ok(s.store.includes(String(seattle.f.length)) && s.go === "/start?for=" + encodeURIComponent("coffee shop in Seattle"), `${name}: a store and a city keep that store's ${seattle.f.length} forms, and the button carries it to the pay page`, JSON.stringify(s));
  const long = plan(path.includes("zh") ? "wall-zh.json" : "wall-en.json").rows.map(r => r[5]).sort((x, y) => y.length - x.length).slice(0, 3), cut = await p.evaluate(long => { const b = document.querySelector("[data-f=fee]"), was = b.textContent, bad = long.filter(t => { b.textContent = t; const r = document.createRange(); r.selectNodeContents(b); return b.scrollWidth > b.clientWidth + 1 || r.getBoundingClientRect().right > document.querySelector("[data-f=how]").getBoundingClientRect().left && r.bottom > document.querySelector("[data-f=how]").getBoundingClientRect().top; }); b.textContent = was; return bad; }, long); ok(!cut.length, `${name}: the longest fee is never cut (${long[0]})`, cut.join(", "));
  await p.fill("[data-find]", "zzqx"); await p.waitForTimeout(700); const none = await wall(p); ok(!none.store && none.found.length > 6 && !/\d/.test(none.found), `${name}: a word no form holds is answered in words`, none.found);
  await p.fill("[data-find]", ""); await p.waitForTimeout(500); await p.click('[data-band-b="0"]'); await p.waitForTimeout(700);
  const fed = await p.evaluate(() => [document.querySelector('[data-band-b="0"]').getAttribute("aria-pressed"), document.querySelector("[data-sheet]").dataset.band]); ok(fed.join() === "true,0", `${name}: a color keeps its own forms and shows one of them`, fed.join());
  ok((await over(p)) <= 0, `${name}: nothing is wider than the window`, await over(p));
  if (path.includes("hant")) { const t = await p.evaluate(() => [document.documentElement.lang, document.querySelector("header").innerText + document.querySelector("footer").innerText + document.querySelector("[data-sheet]").innerText]); ok(t[0] === "zh-Hant" && !/[运户価价页隐条申务签证见问题录获计划办张规费]/.test(t[1].replace(/简|申/g, "")), `${name}: Traditional from header to footer`, t[1].replace(/\s+/g, " ").slice(0, 300)); }
  await done(p, name);
}
{ // a store's forms are found on the wall by their ids: by their words, a maker in Los Angeles was shown Orange County's air permit
  const rows = plan("wall-en.json").rows, id = new Set(rows.map(r => r[0])), words = new Set(rows.map(r => r[1] + "|" + r[2])), off = []; let n = 0;
  for (const c of plan("index.json").cities) for (const f of plan(c[0] + ".json").f) { n++; if (words.has(f[0] + "|" + f[2]) !== id.has(f[6].i)) off.push(`${c[0]}: ${f[6].i}`); }
  ok(n > 2000 && !off.length, `every form of every city's plan that the wall holds is found there by its id (${n.toLocaleString("en")} looked up)`, off.slice(0, 5).join(", "));
}
{ // a word finds forms by what's written on them
  const p = await open("/why.html", 1280, 800); await reach(p); await p.fill("[data-find]", "liquor"); await p.waitForTimeout(700); const s = await wall(p); ok(+s.found.replace(/\D/g, "") >= 5, `"liquor" finds forms (${s.found})`, s.found); await done(p, "a word");
}

/* 3. whose turn it is */
{
  const p = await open("/why.html", 1280, 800); await reach(p); await p.waitForTimeout(4200); const first = await wall(p); await p.waitForTimeout(5200); const later = await wall(p);
  ok(first.title !== later.title, "untouched, it turns to the next form by itself", first.title);
  const box = await p.locator("[data-wall-box] canvas").boundingBox(); await p.mouse.move(box.x + 200, box.y + 200); await p.mouse.move(box.x + 210, box.y + 210); await p.waitForTimeout(400); const mine = await wall(p); await p.mouse.move(5, 300); await p.waitForTimeout(9000); const still = await wall(p);
  ok(mine.title === still.title, "once a person has looked, the sheet stays on what they chose", `${mine.title} then ${still.title}`); await done(p, "a person's look");
  const q = await open("/why.html", 1280, 800, { calm: true }); await reach(q); const x = await wall(q); await q.waitForTimeout(7000); const y = await wall(q); ok(x.title === y.title, "with less motion asked for, it never turns by itself", `${x.title} then ${y.title}`); await done(q, "less motion");
}
/* 5. the sheet: an agency's own form, filled in (site/landing.js PAPER_DRAW, scripts/seo/papers.mts) */
{ const r = spawnSync(process.execPath, ["scripts/seo/papers.mjs", "--check"], { cwd: ROOT, encoding: "utf8" }), said = (r.stdout || "").split("\n").filter(l => /FAIL|sheets draw/.test(l)).join(" | "); ok(r.status === 0, `the website's sheets hold the product's own answers (${said})`, said + (r.stderr || "").slice(-300)); }
const drawn = id => JSON.parse(readFileSync(join(SITE, "img/paper", id + ".json"), "utf8")), sheetOf = (p, sel = "#pap") => p.evaluate(sel => { const f = document.querySelector(sel), im = f.querySelector("img"), s = f.querySelector(".pap-s").getBoundingClientRect(), R = e => e && e.getClientRects().length ? e.getBoundingClientRect() : null, F = f.querySelector(".pap-w").getBoundingClientRect();
  const hits = ["#desk", "#top .htr", "#hx", "#top .hbot .mq", "#top h1", "#top .hsubm", ".snow-b"].filter(q => { const r = R(document.querySelector(q)); return r && r.left < F.right - 1 && r.right > F.left + 1 && r.top < F.bottom - 1 && r.bottom > F.top + 1; }), card = R(document.getElementById("spCard")), sign = R(f.querySelector("em"));
  return { id: f.dataset.id, shown: !!F.width, pic: im.complete && im.naturalWidth > 0, alt: im.alt, says: f.querySelector("figcaption span").innerText, n: f.querySelectorAll(".pap-i>:is(i,b)").length, mine: [...f.querySelectorAll(".pap-i>.me")].map(e => e.textContent), ex: f.querySelectorAll(".ex").length, hits,
    cut: [...f.querySelectorAll(".pap-i>i")].filter(e => { const c = getComputedStyle(e).clipPath, m = /inset\(([^)]*)\)/.exec(c); if (!m) return false; const v = m[1].split(/\s+/).map(parseFloat); return (v[1] ?? v[0]) > .01; }).map(e => e.textContent), out: [...f.querySelectorAll(".pap-i>i")].filter(e => e.getBoundingClientRect().right > s.right + 1).map(e => e.textContent),
    faint: [...f.querySelectorAll(".pap-i>*")].filter(e => +getComputedStyle(e).opacity < .35).length, sign: sign && card ? Math.round(card.top - sign.bottom) : null }; }, sel);
for (const [path, w, h, name] of [["/index.html", 1440, 900, "a laptop"], ["/index.html", 1280, 720, "a small laptop"], ["/index.html", 1024, 768, "a tablet on its side"], ["/index.html", 768, 1024, "a tablet"], ["/index.html", 390, 844, "a phone"], ["/index.html", 320, 640, "a small phone"], ["/zh.html", 1280, 800, "a laptop, in Chinese"], ["/zh-hant.html", 375, 812, "a phone, in Traditional Chinese"]]) {
  const p = await open(path, w, h), first = drawn("lac-health-permit"); await p.waitForTimeout(4600); const s = await sheetOf(p);
  ok(s.shown && s.pic && s.id === "lac-health-permit" && s.n === first.on.length && s.alt.length > 10 && s.ex === 0, `${name}: the first screen arrives with an agency's form, all ${first.on.length} answers on it`, JSON.stringify(s));
  ok(!s.cut.length && !s.out.length && !s.faint, `${name}: once written, every answer is whole`, JSON.stringify([s.cut, s.out, s.faint]));
  ok(!s.hits.length, `${name}: the sheet stands clear of the words, the box and the brands`, s.hits.join(", "));
  if (w >= 1280) ok(s.sign >= 0, `${name}: the line the owner signs is above the next card (${s.sign} px)`, s.sign);
  ok((await over(p)) <= 0, `${name}: nothing is wider than the window with it`, await over(p)); await done(p, `${name}, the sheet`);
}
{ // the visitor's own words
  const p = await open("/index.html", 1280, 800), idx = plan("index.json");
  for (const [typed, id, mine, city, kind] of [["Luna Coffee in Seattle", "sea-business-license", ["Luna Coffee", "Seattle", "WA"], "seattle", "coffee-shop"], ["Happy Lamb Hot Pot, Irvine", "oc-health-permit", ["Happy Lamb Hot Pot", "Irvine", "CA"], "irvine", "hot-pot-restaurant"], ["hot pot in Houston", "hou-food-dealer", ["Your store's name", "Houston, TX"], "houston", "hot-pot-restaurant"],
    ["Chinese restaurant in Queens", "ny-dol-100", ["Your store's name"], "new-york-city", "restaurant"], ["nail salon in Los Angeles", "irs-ss4", ["Your store's name", "Los Angeles, CA"], "los-angeles", "nail-salon"], ["Bright Dental in Denver", "irs-ss4", ["Bright Dental", "Denver, CO"], "", ""]]) {
    await p.fill("#st-hero", typed); await p.waitForTimeout(2300); const s = await sheetOf(p), n = city ? plan(city + ".json").g[kind].f.length : 0;
    ok(s.id === id && s.mine.length && s.mine.every(x => mine.includes(x)) && mine.every(x => s.mine.includes(x)) && s.ex > 0 && s.n === drawn(id).on.length, `"${typed}" turns it to ${id}, with their words in ink and the example's lighter`, JSON.stringify(s));
    ok(n ? s.says.includes(String(n)) : !/\d/.test(s.says), n ? `  and says it is one of ${n} filings, as the plan does` : "  and claims no count it hasn't made", s.says); ok(!s.cut.length && !s.out.length && !s.hits.length, "  with nothing cut", JSON.stringify([s.cut, s.out, s.hits]));
  }
  await p.fill("#st-hero", "<img src=x onerror=alert(1)> in Seattle"); await p.waitForTimeout(1200); ok(await p.evaluate(() => !document.querySelector("#pap .pap-i img")), "what a visitor types is written as words, never as markup");
  await p.fill("#st-hero", "Boba shop in Tokyo"); await p.waitForTimeout(900); const abroad = await sheetOf(p); await p.fill("#st-hero", ""); await p.waitForTimeout(1600); const back = await sheetOf(p);
  ok(back.id === "lac-health-permit" && back.ex === 0 && !back.mine.length, "an empty box brings the example back", JSON.stringify([abroad.id, back]));
  const js = readFileSync(join(SITE, "landing.js"), "utf8"), of = new Function("mnIdx", `const PAPER_CITY = ${cutDecl(js, "PAPER_CITY").code}, PAPER_STATE = ${cutDecl(js, "PAPER_STATE").code}, PAPER_ANY = ${cutDecl(js, "PAPER_ANY").code}; ${/^const paperOf = .*$/m.exec(js)[0]} return paperOf;`)(idx), names = new Function(`return ${cutDecl(js, "PAPERS").code}`)();
  const us = idx.cities.filter(c => c[5] === "United States"), kinds = ["", ...idx.kinds.map(k => k[0])], none = us.flatMap(c => kinds.filter(k => { const id = of(c, k); return !(names[id] && names[id][0] && names[id][1] && existsSync(join(SITE, "img/paper", id + ".webp"))); }).map(k => `${c[0]} ${k}`));
  ok(us.length > 40 && !none.length && idx.cities.filter(c => c[5] !== "United States").every(c => !of(c, "restaurant")), `each of the ${us.length} cities in the United States has a form of its own agencies to turn to, and no city abroad borrows one`, none.slice(0, 5).join(", "));
  const food = us.filter(c => kinds.filter(k => k && idx.kinds.find(x => x[0] === k)[3] !== "food").some(k => /health|food|dbpr|fulton|snhd|sf-dph/.test(of(c, k)))); ok(!food.length, "and no business that serves no food is shown a food permit", food.map(c => c[0]).join(", "));
  await p.mouse.move(5, 5); await p.hover('#hxR a[data-rc="new-york-city"]'); await p.waitForTimeout(1900); const chip = await sheetOf(p); ok(chip.id === "ny-dol-100" && chip.ex === 0, "a ready plan under the pointer shows its city's form", JSON.stringify(chip));
  await p.fill("#st-hero", "Luna Coffee in Seattle"); await p.keyboard.press("Enter"); await p.waitForURL(/\/plan\?/, { timeout: 8000 }); await p.locator(".pn-i").first().waitFor({ timeout: 8000 }); const kept = await p.evaluate(() => [location.search, document.querySelector("[data-name]").value, document.querySelectorAll(".pn-i").length]);
  ok(kept[0] === "?kind=coffee-shop&city=seattle" && kept[1] === "Luna Coffee" && kept[2] === plan("seattle.json").g["coffee-shop"].f.length, "the plan opens on their own store, the whole of it, its name on the sign", JSON.stringify(kept)); ok(idx.kinds.length > 10, "the plans' own list of businesses was read"); await done(p, "the visitor's own words");
}
{ // less motion, and the other two doors
  const p = await open("/index.html", 1280, 800, { calm: true }), s = await sheetOf(p); ok(!s.cut.length && !s.faint && s.n > 30, "with less motion asked for, the form is there already filled in", JSON.stringify(s));
  await p.click("#drFda"); await p.waitForTimeout(400); const f = await p.evaluate(() => { const v = q => !!document.querySelector(q).getClientRects().length; return [v("#pap"), v("#papFda"), v("#papVisa"), document.querySelector("#papFda mark").innerText, new URL(document.querySelector("#papFda .pf-a a").href).host]; });
  ok(!f[0] && f[1] && !f[2] && /considered expired and will be removed from your account/.test(f[3]) && f[4] === "www.fda.gov", "the FDA's door carries the FDA's own sentence and its page", JSON.stringify(f));
  await p.click("#drVisa"); await p.waitForFunction(() => document.querySelector("#papVisa mark").textContent.length > 10); const trips = JSON.parse(readFileSync(join(SITE, "data/places.json"), "utf8")).say, visa = () => p.evaluate(() => [document.querySelector("#papVisa mark").textContent.replace(/[“”]/g, ""), document.querySelector("#papVisa .pf-a a").href, document.getElementById("pvP").textContent, !document.getElementById("pvQ").hidden]);
  await p.selectOption("#drTo", "EG"); await p.waitForTimeout(200); const eg = await visa(); ok(eg[0] === trips.EG[2].replace(/\.$/, "") && eg[1] === trips.EG[4] && eg[2] === `From $${trips.EG[6]}`, "the visa's door carries that government's own sentence, its page and our price for that trip", JSON.stringify(eg));
  await p.selectOption("#drTo", "JP"); await p.waitForTimeout(200); const jp = await visa(); ok(!jp[3], "a trip without a short sentence on file quotes nobody", JSON.stringify(jp)); await done(p, "less motion, and the other doors");
}
{ // the investors' page: the same form, and the two numbers its own test wrote
  const said = JSON.parse(readFileSync(join(ROOT, "scripts/seo/forms-count.json"), "utf8")), pdfs = readdirSync(join(ROOT, "public/forms")).filter(f => f.endsWith(".pdf")).length;
  for (const path of ["/why.html", "/zh/why.html", "/zh-hant/why.html"]) { const p = await open(path, 1280, 800), t = await p.innerText(".wy-done"); ok(t.includes(String(said.forms)) && t.includes(said.answers.toLocaleString("en-US")) && said.forms <= pdfs, `${path}: says ${said.forms} forms and ${said.answers} answers, the last full run's own`, t);
    await p.evaluate(() => document.getElementById("whyPap").scrollIntoView({ block: "center" })); await p.waitForTimeout(5200); const s = await sheetOf(p, "#whyPap"); ok(s.pic && !s.cut.length && !s.faint, `${path}: the form is written as it's reached`, JSON.stringify(s)); await done(p, `${path}, the form`); }
}
/* 6. widths */
for (const path of ["/why.html", "/zh/why.html"]) for (const w of [320, 375, 768, 1024, 1280, 1600]) { const p = await open(path, w, 800, { calm: true }); const o = await over(p); ok(o <= 0, `${path} fits ${w} px`, o + " px over"); await p.context().close(); }
console.log(`\ntest:doors: ${pass} passed, ${fail} failed`); await b.close(); server.close(); process.exit(fail ? 1 : 0);
