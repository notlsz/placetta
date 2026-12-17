#!/usr/bin/env node
/* npm run test:visas: the travellers' visas page (site/visas.html) does what it says, in a real browser.

   Why: the page is one tool. A traveller picks a passport and a place, reads the visa with the government's own
   sentence, and leaves an email. Each part is drawn by site/visas.js from site/data/visas.json, so a page that builds
   and passes test:seo can still answer nothing. This walks it the way a person does:
     1. the page as published (the example, every passport, every checked country), a popular place, a picture further
        down, the list of every country, then sending: nothing without an email, one row with one, and no passport number;
        a country that restricts paid advice (the government's page and nothing prepared); a passport with no route;
     2. a link that carries the trip, and a link that carries nonsense;
     3. Chinese, Simplified and Traditional: nothing left in English, and a government's sentence left as written;
     4. eight widths with nothing past the screen, and the phone's bar at the thumb;
     5. every row on one line, cards side by side the same size;
     6. the keyboard's order and rings, and no motion when less is asked for.
   The page is served from site/ under vercel.json's Content-Security-Policy, as production serves it. Nothing leaves the
   machine: the one request the page would send (a row to plan_requests) is answered here. Exits 1 on any failure.

   Before it: npm run site:visas && npm run seo (and, on a fresh checkout, npm run beam && npm run site:check).
   Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core (what CI installs). */
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json" };
const CSP = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers.find((h) => h.source === "/((?!app/).*)").headers.find((h) => h.key === "Content-Security-Policy").value;
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname), f = join(SITE, u.endsWith("/") ? u + "index.html" : u);
  if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", ...(f.endsWith(".html") ? { "content-security-policy": CSP } : {}) }); res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const b = await chromium.launch();
let pass = 0, fail = 0; const ok = (c, m, more = "") => { if (c) pass++; else { fail++; } console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + more)); };

{ // 0. the data behind the page
  const run = (f) => { try { return execFileSync(process.execPath, [join(ROOT, "scripts", f), "--check"], { cwd: ROOT, encoding: "utf8" }).trim(); } catch (e) { return "FAILED " + String(e.stdout || e.message).trim(); } };
  const a = run("visa-site.mjs"), c = run("visa-flags.mjs");
  ok(!/^FAILED/.test(a), "every route the page names is still vouched for by the visa library", a);
  ok(!/^FAILED/.test(c), "every passport and place has its flag", c);
  const d = JSON.parse(readFileSync(join(SITE, "data/visas.json"), "utf8")), html = readFileSync(join(SITE, "visas.html"), "utf8");
  ok(html.includes(`<li><b>${d.countries}</b>`) && html.includes(`All ${d.countries} countries`), "the count of countries on the page is the data's, not a typed one", String(d.countries));
}
const open = async (w, h, lang = "en", opt = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: opt.locale || "en-US", reducedMotion: opt.calm ? "reduce" : "no-preference", hasTouch: !!opt.touch });
  if (lang !== "en") await ctx.addInitScript(() => { try { localStorage.setItem("placetta-lang", "zh"); } catch {} });
  if (opt.hant) await ctx.addInitScript(() => { try { localStorage.setItem("placetta-zh-script", "hant"); } catch {} });
  const p = await ctx.newPage(); p.errs = []; p.posts = []; p.missing = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && /Content Security Policy|Refused to/.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
  p.on("response", (r) => { if (r.status() >= 400) p.missing.push(new URL(r.url()).pathname); });
  await p.route("**/rest/v1/plan_requests", (r) => { p.posts.push(JSON.parse(r.request().postData())); r.fulfill({ status: 201, body: "" }); });
  await p.goto(BASE + "/visas.html" + (opt.q || ""), { waitUntil: "networkidle" });
  if (lang !== "en" && !(await p.evaluate(() => document.documentElement.lang.startsWith("zh")))) { await p.evaluate(() => document.querySelector('button[data-lang="zh"]:not([data-script])').click()); await p.waitForTimeout(400); }
  p.art = `article[data-block="${lang === "en" ? "en" : "zh"}"]`;
  return p;
};
const txt = (p, sel) => p.evaluate(([a, s]) => { const e = document.querySelector(a + " " + s); return e ? e.innerText.trim() : null; }, [p.art, sel]);

{ // 1. the page as published, and the first answer
  const p = await open(1280, 800);
  const m = await p.evaluate((a) => ({ from: document.querySelector(a + " [data-from]").options.length, to: document.querySelector(a + " [data-to]").options.length, name: document.querySelector(a + " .vz-name").innerText, fromV: document.querySelector(a + " [data-from]").value,
    h1: document.querySelectorAll("article:not([hidden]) h1").length, stamp: document.querySelector(a + " .vz-stamp").innerText.replace(/\s+/g, " "), nav: getComputedStyle(document.querySelector(".snav nav")).display }), p.art);
  ok(m.from === 218 && m.to === 125, "the search lists every passport and every checked country", JSON.stringify(m));
  ok(m.name === "Vietnam e-Visa" && /SEEN AT SOURCE \d+ [A-Z]{3} 20\d\d/i.test(m.stamp), "the page opens on an example with its stamp", m.name + " | " + m.stamp);
  ok(m.fromV === "US", "an English (United States) browser opens on that passport", m.fromV);
  ok(m.h1 === 1 && m.nav === "none", "one heading, and the business links are out of the header");
  ok(!(await p.locator(p.art + " [data-out] input[name=email]").count()), "the example asks for a trip, not an email");
  await p.click(p.art + ' .vz-try [data-pick="JP"]'); await p.waitForTimeout(500);
  ok((await txt(p, ".vz-name")) === "Temporary Visitor status" && (await p.getAttribute(p.art + ' .vz-try [data-pick="JP"]', "aria-pressed")) === "true" && (await p.inputValue(p.art + " [data-to]")) === "JP", "a popular place prints its visa and sets the search");
  ok(await p.locator(p.art + " [data-out] input[name=email]").isVisible(), "the answer asks for one thing: an email");
  const q = await p.evaluate((a) => { const e = document.querySelector(a + " .vz-q"); return { t: e.innerText.slice(0, 12), tr: e.getAttribute("translate"), nh: e.hasAttribute("data-no-hant"), cite: e.getAttribute("cite") }; }, p.art);
  ok(q.tr === "no" && q.nh && /^https:\/\/www\.moj\.go\.jp/.test(q.cite), "the government's sentence is kept word for word (never translated or converted)", JSON.stringify(q));
  // the pictures further down
  await p.click(p.art + ' .vz-places [data-pick="EG"]'); await p.waitForTimeout(900);
  const r = await p.evaluate((a) => { const o = document.querySelector(a + " [data-out]").getBoundingClientRect(); return { top: o.top, bottom: o.bottom, h: innerHeight, name: document.querySelector(a + " .vz-name").innerText }; }, p.art);
  ok(r.name === "Egypt e-Visa" && r.top >= 60 && r.bottom <= r.h + 1, "a picture further down prints its visa and brings it into view", JSON.stringify(r));
  await p.evaluate((a) => { document.querySelector(a + " .vz-all").open = true; }, p.art);
  await p.click(p.art + ' .vz-all [data-pick="KE"]'); await p.waitForTimeout(900);
  ok((await txt(p, ".vz-name")) === "Electronic Travel Authorisation (eTA)", "any of the 124 countries in the list does the same");
  // sending
  await p.click(p.art + " [data-out] button[type=submit]"); await p.waitForTimeout(200);
  ok(p.posts.length === 0 && (await txt(p, ".gv-status")) === "Please enter your email.", "no email, nothing is sent, and the page says what is missing");
  await p.fill(p.art + " [data-out] input[name=email]", "not-an-email"); await p.click(p.art + " [data-out] button[type=submit]"); await p.waitForTimeout(200);
  ok(p.posts.length === 0, "a mistyped email is not sent");
  await p.fill(p.art + " [data-out] input[name=email]", "traveller@example.com"); await p.keyboard.press("Enter"); await p.waitForTimeout(600);
  const row = p.posts[0] || {};
  ok(p.posts.length === 1 && row.source === "visas" && row.email === "traveller@example.com" && row.answers.going_to_code === "KE" && row.answers.passport_code === "US" && row.answers.route === "ke-eta" && !JSON.stringify(row).match(/passport_number|passportNo/i), "Enter sends one row: the email, the trip and the route, and no passport number", JSON.stringify(row).slice(0, 200));
  ok(/Odelia is on it/.test(await txt(p, ".vz-ask")) && !(await p.locator(p.art + " [data-out] input[name=email]").count()), "the page says it is received, and offers another country");
  const dl = await p.evaluate(() => (window.dataLayer || []).filter((x) => /^visa_/.test(x.event)).map((x) => x.event + ":" + (x.to || "") + ":" + (x.how || "")));
  ok(dl.includes("visa_pick:JP:popular") && dl.includes("visa_pick:EG:list") && dl.some((x) => x.startsWith("visa_request:KE")), "each choice and the request are counted for the funnel", dl.join(" "));
  // countries that restrict paid advice; a passport with no checked route
  await p.selectOption(p.art + " [data-to]", "GB"); await p.waitForTimeout(300);
  const gb = await p.evaluate((a) => { const k = document.querySelector(a + " .vz-ask"); const l = k.querySelector("a"); return { form: !!k.querySelector("input"), href: l && l.href, target: l && l.target, text: k.innerText.replace(/\s+/g, " "), dep: !!document.querySelector(a + " .vz-dep") }; }, p.art);
  ok(!gb.form && /gov\.uk/.test(gb.href) && gb.target === "_blank" && /stop there/.test(gb.text) && !gb.dep, "the United Kingdom: the rule, the government's page, and nothing prepared", JSON.stringify(gb).slice(0, 220));
  await p.selectOption(p.art + " [data-to]", "TH"); await p.waitForTimeout(300);
  ok((await txt(p, ".vz-name")) === "Not checked for your passport yet" && (await txt(p, ".vz-ask button")) === "Check it for me", "a passport with no checked route is told so, and can ask");
  await p.selectOption(p.art + " [data-from]", "CN"); await p.waitForTimeout(300);
  ok(/China–Thailand/.test(await txt(p, ".vz-name")), "the same place with a Chinese passport: the route written for it", await txt(p, ".vz-name"));
  await p.selectOption(p.art + " [data-from]", "MO").catch(() => {}); 
  ok(p.errs.length === 0, "no script error, and nothing the Content-Security-Policy refuses", p.errs.join(" | "));
  const mine = p.missing.filter((u) => !/^\/(_vercel|i18n|i18n-api|app\/region\.json|locale)/.test(u));
  ok(mine.length === 0, "every file the page asks for is there (but the host's own)", [...new Set(p.missing)].join(" "));
  await p.context().close();
}
{ // 2. a link that carries the trip; a link with nonsense
  const p = await open(1280, 800, "en", { q: "?to=vn&from=cn" });
  ok((await txt(p, ".vz-name")) === "Vietnam e-Visa" && (await p.inputValue(p.art + " [data-from]")) === "CN" && await p.locator(p.art + " [data-out] input[name=email]").isVisible(), "a link can carry the trip (/visas?to=vn&from=cn)");
  await p.context().close();
  const p2 = await open(1280, 800, "en", { q: "?to=%3Cscript%3E&from=zz" });
  ok((await txt(p2, ".vz-name")) === "Vietnam e-Visa" && p2.errs.length === 0, "a link with nonsense opens the page as usual");
  await p2.context().close();
}
{ // 3. Chinese, Simplified and Traditional
  const p = await open(1280, 800, "zh", { locale: "zh-CN" });
  const m = await p.evaluate((a) => ({ from: document.querySelector(a + " [data-from]").value, first: document.querySelector(a + " [data-from]").options[1].textContent, name: document.querySelector(a + " .vz-name").innerText, cta: document.querySelector(".snav .cta").textContent, stamp: document.querySelector(a + " .vz-stamp").innerText.replace(/\s+/g, " ") }), p.art);
  ok(m.from === "CN" && m.first === "中国" && m.name === "中泰互免签证协定免签入境" && m.cta === "查签证" && /官方原文已核对 20\d\d年\d+月\d+日/.test(m.stamp), "in Chinese: a Chinese passport first, the example in Chinese, the stamp's date in Chinese", JSON.stringify(m));
  await p.selectOption(p.art + " [data-to]", "JP"); await p.waitForTimeout(300);
  ok(/在留资格/.test(await txt(p, ".vz-name")) && (await txt(p, ".vz-ask button")) === "替我准备", "a Chinese answer and its one button");
  const latin = await p.evaluate((a) => [...document.querySelectorAll(a + " :is(h1,h2,h3,p,li,button,summary,label>span,dt,a)")].filter((e) => e.offsetParent && !e.closest("[translate=no]") && !e.querySelector("[translate=no]") && /^[A-Za-z][A-Za-z ,.'’]{14,}$/.test(e.innerText.trim())).map((e) => e.innerText.trim().slice(0, 50)), p.art);
  ok(latin.length === 0, "nothing on the Chinese page is left in English", latin.slice(0, 4).join(" | "));
  await p.context().close();
  const t = await open(1280, 800, "zh", { locale: "zh-TW", hant: true }); await t.waitForTimeout(1500);
  await t.selectOption(t.art + " [data-to]", "JP"); await t.waitForTimeout(1200);
  const h = await t.evaluate((a) => ({ h1: document.querySelector(a + " h1").innerText, name: document.querySelector(a + " .vz-name").innerText, q: document.querySelector(a + " .vz-q").innerText, btn: document.querySelector(a + " .vz-ask button").innerText }), t.art);
  ok(/簽證/.test(h.h1) && /資格/.test(h.name) && /観光/.test(h.q) && !/觀光/.test(h.q) && /準備/.test(h.btn), "in Traditional: the page and the answer convert, and Japan's own sentence is left as written", JSON.stringify(h).slice(0, 200));
  await t.context().close();
}
{ // 4. a phone: nothing wider than the screen, the bar at the thumb
  for (const w of [320, 375, 414, 768, 1024, 1280, 1440, 1920]) {
    const p = await open(w, 800); await p.selectOption(p.art + " [data-to]", "ID"); await p.waitForTimeout(250);
    const m = await p.evaluate((a) => { const de = document.documentElement; const wide = [...document.querySelectorAll(a + " *")].filter((e) => { if (!e.offsetParent) return false; if (e.closest(".vz-hosts, .vz-try")) return false; const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 0.5 || r.left < -0.5); }).slice(0, 3).map((e) => e.className || e.tagName); return { sx: de.scrollWidth - innerWidth, wide }; }, p.art);
    ok(m.sx === 0 && m.wide.length === 0, `${w} wide: nothing reaches past the screen`, JSON.stringify(m));
    await p.context().close();
  }
  const p = await open(375, 740, "en", { touch: true });
  const bar = () => p.evaluate((a) => { const e = document.querySelector(a + " .vz-bar"); const r = e.getBoundingClientRect(); return { on: e.classList.contains("on"), vis: getComputedStyle(e).visibility, top: Math.round(r.top), h: innerHeight }; }, p.art);
  ok(!(await bar()).on, "on a phone the bar stays away while the search is on screen");
  await p.evaluate((a) => document.querySelector(a + " #places-en").scrollIntoView(), p.art); await p.waitForTimeout(700);
  const b1 = await bar(); ok(b1.on && b1.vis === "visible" && b1.top < b1.h, "scrolled past the search, the bar comes up at the thumb", JSON.stringify(b1));
  await p.click(p.art + " .vz-bar a"); await p.waitForTimeout(1300);
  const back = await p.evaluate((a) => ({ y: Math.round(document.querySelector(a + " .vz-sky").getBoundingClientRect().top), focus: document.activeElement && document.activeElement.getAttribute("name") }), p.art);
  ok(back.y >= 0 && back.y < 200 && back.focus === "to", "its button brings the search back and puts the cursor on the destination", JSON.stringify(back));
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(700);
  ok(!(await bar()).on, "and it steps aside at the last call to action and the footer");
  const small = await p.evaluate((a) => [...document.querySelectorAll(a + " :is(a.gv-btn,button,select,input,summary)")].filter((e) => e.offsetParent).map((e) => ({ e, r: e.getBoundingClientRect() })).filter((x) => x.r.height < 36 && !x.e.closest(".vz-seg")).map((x) => (x.e.className || x.e.tagName) + ":" + Math.round(x.r.height)), p.art);
  ok(small.length === 0, "every button on a phone is at least 36 px tall", small.join(" "));
  await p.context().close();
}
{ // 5. rows line up, cards match
  const p = await open(1280, 900); await p.selectOption(p.art + " [data-to]", "FR"); await p.waitForTimeout(300);
  const m = await p.evaluate((a) => {
    const q = (s) => [...document.querySelectorAll(a + " " + s)], mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }, spread = (xs) => Math.round((Math.max(...xs) - Math.min(...xs)) * 10) / 10;
    const rect = (e) => e.getBoundingClientRect();
    return {
      pill: spread([...q(".vz-seg"), ...q(".vz-find")].map(mid)), chips: spread(q(".vz-try button").map(mid)), chipIn: Math.max(...q(".vz-try button").map((b) => spread([...b.children].map(mid)))),
      place: Math.max(...q(".vz-place").map((b) => spread([...b.children].map(mid)))), ask: spread([q(".vz-ask-t")[0], q(".vz-ask-f input")[0], q(".vz-ask-f button")[0]].map(mid)),
      tiles: [spread(q(".vz-tile").map((e) => rect(e).width)), spread(q(".vz-tile").map((e) => rect(e).height))], tileRow: spread(q(".vz-places li").slice(0, 4).map((e) => rect(e).top)), pl: Math.max(...q(".vz-pl").map((b) => spread([...b.children].map(mid)))),
      cmp: [spread(q(".vz-cmp>div").map((e) => rect(e).width)), spread(q(".vz-cmp>div").map((e) => rect(e).height))], steps: spread(q(".vz-steps li").map((e) => rect(e).top)), stepIcons: spread(q(".vz-steps img").map((e) => rect(e).top)),
      nums: spread(q(".vz-nums b").map((e) => rect(e).bottom)), strip: spread(q(".vz-hosts li").slice(0, 4).map((e) => rect(e).top)), hosts: Math.max(...q(".vz-hosts li").slice(0, 6).map((b) => spread([...b.children].map(mid)))), head: spread([document.querySelector(".snav .logo"), document.querySelector(".snav .login"), document.querySelector(".snav .cta")].map(mid)),
    };
  }, p.art);
  ok(m.pill <= 1 && m.chips <= 1 && m.chipIn <= 1 && m.place <= 1 && m.ask <= 1 && m.pl <= 1 && m.hosts <= 1.5 && m.head <= 1, "in every row (the search, the shortcuts, a flag and its name, the email and its button) things sit on one line", JSON.stringify(m));
  ok(m.tiles[0] <= 0.5 && m.tiles[1] <= 0.5 && m.tileRow <= 0.5 && m.cmp[0] <= 0.5 && m.cmp[1] <= 0.5 && m.steps <= 0.5 && m.stepIcons <= 0.5 && m.nums <= 0.5 && m.strip <= 0.5, "cards side by side are the same size and start on the same line, and the strip of official sites runs as a row", JSON.stringify(m));
  await p.context().close();
}
{ // 6. the keyboard, and a reader who asked for less motion
  const p = await open(1280, 800);
  const seen = [];
  for (let i = 0; i < 14; i++) { await p.keyboard.press("Tab"); seen.push(await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return "body"; const s = getComputedStyle(e), host = e.closest(".vz-seg") || e; const hs = getComputedStyle(host); const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || /rgb/.test(hs.boxShadow) && hs.boxShadow !== "none" || s.boxShadow !== "none"; return (e.getAttribute("name") || e.getAttribute("data-pick") || e.className || e.tagName).toString().slice(0, 18) + (ring ? "" : "!NORING"); })); }
  const order = seen.join(" > ");
  ok(/from > to > vz-find > JP > VN/.test(order) && !/NORING/.test(order), "the keyboard walks passport, destination, button, then the shortcuts, each with a visible ring", order);
  await p.context().close();
  const c = await open(1280, 800, "en", { calm: true });
  const still = await c.evaluate((a) => ({ strip: getComputedStyle(document.querySelector(a + " .vz-hosts-in")).animationName, plane: getComputedStyle(document.querySelector(a + " .vz-plane")).animationName, copy: getComputedStyle(document.querySelector(a + " .vz-hosts ul[aria-hidden]")).display }), c.art);
  ok(still.strip === "none" && still.plane === "none" && still.copy === "none", "with less motion asked for, nothing moves by itself", JSON.stringify(still));
  await c.context().close();
}
console.log(`\ntest:visas: ${pass} passed, ${fail} failed`); await b.close(); server.close(); process.exit(fail ? 1 : 0);
