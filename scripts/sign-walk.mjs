#!/usr/bin/env node
/* npm run test:sign (second half; scripts/sign-test.ts holds the words, the rules and the code): the sign by the register
   in a real browser, as the people who need it meet it.
     1. the page the sign opens (/d): every visit, every step, four languages, the smallest phones: nothing cut, nothing
        wider than the screen, every button big enough and on one line, "Say it for me" in sight without scrolling; it
        asks for its own files only, and the shop's details are in no request;
     2. it works with no signal once it has been opened, with the shop's own papers and numbers;
     3. handed over, it speaks English to the inspector and the reader's language to whoever fetches the paper; what it says aloud is a
        natural voice, recorded, with no signal too, and the phone's own only where there is no recording or it can't be had;
     4. /door in three languages: the sign beside the form is the sign (its code is read back off the drawing), the phone
        turns into the visitor's shop, printing prints the sign alone, what's typed leaves the page in no request and is in
        none of the site's own counts, and the phone on a page dials nothing;
     5. the homepage asks for the phone's files only when a visitor gets near it.
   Served from site/ here; nothing leaves the machine. Needs `npm run site:check`. Exits 1 on any failure. */
import { build } from "esbuild";
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site");
for (const f of ["door.js", "door-maker.js"]) if (!existsSync(join(SITE, f))) { console.error("Run npm run site:check first: site/" + f + " is built, not kept."); process.exit(2); }
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const lib = await import("data:text/javascript;base64," + Buffer.from((await build({ stdin: { contents: 'export { pack, placeOf, doorLink } from "./src/door/link"; export { demoDoor } from "./src/door/demo"; export { qrMatrix } from "./src/qr"; export { PANE } from "./src/door/sign"; export { doorOf } from "./src/door/maker"; export { SAID } from "./src/door/said";', resolveDir: ROOT, loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" })).outputFiles[0].contents).toString("base64"));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg" };
const file = u => { const p = join(SITE, decodeURIComponent(new URL(u, "http://x").pathname)); if (!p.startsWith(SITE)) return ""; for (const f of [p, p + ".html", join(p, "index.html")]) if (existsSync(f) && statSync(f).isFile()) return f; return ""; };
const CSP = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers.find(h => h.source === "/((?!app/).*)").headers.find(h => h.key === "Content-Security-Policy").value;      // the live site's own rules; a page's own small scripts are files there, and still in the page here
const server = createServer((q, r) => { const f = file(q.url); if (!f) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", "cache-control": "no-store", ...(f.endsWith(".html") ? { "content-security-policy": CSP.replace("; upgrade-insecure-requests", "").replace("script-src 'self'", "script-src 'self' 'unsafe-inline'") } : {}) }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch({ args: ["--font-render-hinting=none"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
let pass = 0, fail = 0; const ok = (c, m, more = "") => { c ? pass++ : fail++; if (!c || process.env.LOUD) console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 500))); };
const SPEECH = () => { const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__voice = this; return play.call(this); }; try { Object.defineProperty(window, "speechSynthesis", { value: { cancel() {}, speak(u) { (window.__said ??= []).push(u.text); }, getVoices: () => [] } }); } catch { /* there already */ } if (!window.SpeechSynthesisUtterance) window.SpeechSynthesisUtterance = function (t) { this.text = t; }; };
const SAID = lib.SAID, shop = { ...lib.demoDoor, store: "Panadería Esperanza", boss: [{ name: "Mei", phone: "4085550142" }, { name: "Kevin", phone: "4085550177" }], sells: ["food", "alcohol"] }, CODE = lib.pack(shop);

/* 1. every screen, on the smallest phones there are */
const look = () => {
  const out = [], root = document.querySelector(".dr"), main = root.querySelector(".dr-main"), W = innerWidth;
  if (document.documentElement.scrollWidth > W || main.scrollWidth > main.clientWidth + 1) out.push("wider than the screen");
  for (const e of root.querySelectorAll("button, a, b, span, p, h1, small, mark")) { const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!r.width) continue; if (r.right > W + 1 || r.left < -1) out.push("off the edge: " + e.textContent.slice(0, 30)); if (e.scrollWidth > e.clientWidth + 1 && s.overflow !== "visible" && !e.closest(".dr-top")) out.push("cut: " + e.textContent.slice(0, 40)); }
  for (const e of root.querySelectorAll(".dr-b > span, .dr-speak > span, .dr-hold > span")) if (e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).lineHeight) * 1.6 && !e.closest(".dr-pick")) out.push("two lines: " + e.textContent.slice(0, 40));
  for (const e of root.querySelectorAll("button, a")) { const r = e.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 33.5)) out.push(`small, ${Math.round(r.width)} by ${Math.round(r.height)}: ${e.textContent.slice(0, 20)}`); }
  const say = root.querySelector(".dr-speak"), foot = root.querySelector(".dr-foot"); if (say && say.getBoundingClientRect().bottom > main.getBoundingClientRect().bottom + 1) out.push("Say it for me is under the fold by " + Math.round(say.getBoundingClientRect().bottom - main.getBoundingClientRect().bottom));
  if (foot && foot.getBoundingClientRect().bottom > innerHeight + 1) out.push("the buttons are under the fold");
  if (/undefined|\{\w+\}|\[object/.test(root.innerText)) out.push("a blank not filled: " + root.innerText.match(/undefined|\{\w+\}|\[object/)[0]);
  return [...new Set(out)];
};
let screens = 0;
for (const lang of ["en", "es", "zh", "hant"]) for (const [w, h] of [[320, 568], [360, 640], [390, 664]]) for (const [name, hash] of [["a shop's sign", "#" + CODE], ["no sign", ""]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, reducedMotion: "reduce" }), p = await c.newPage(), asked = [], errs = [];
  await c.addInitScript(l => { try { localStorage.setItem("placetta-door", JSON.stringify({ lang: l })); } catch { /* about:blank */ } }, lang); await c.addInitScript(SPEECH);
  p.on("request", q => asked.push(q.url())); p.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  const wrong = [], see = async at => { screens++; for (const x of await p.evaluate(look)) wrong.push(`${at}: ${x}`); };
  await p.goto(BASE + "/d" + hash); await p.waitForSelector("[data-kind]"); await see("who");
  for (const k of await p.evaluate(() => [...document.querySelectorAll("[data-kind]")].map(e => e.dataset.kind))) {
    await p.goto("about:blank"); await p.goto(BASE + "/d" + hash); await p.click(`[data-kind="${k}"]`);
    for (let i = 0; await p.locator(".dr-at-step").count() && i < 9; i++) {
      await see(`${k} ${i + 1}`);
      if (await p.locator("button.dr-ink.dr-wide").count() && await p.locator(".dr-list").count()) { await p.locator("button.dr-ink.dr-wide").first().click(); if (await p.locator(".dr-at-counter").count()) { await see(`${k} handed over`); await p.locator(".dr-pick").first().click(); await see(`${k} where it is`); await p.locator(".dr-back").click(); } }
      await p.locator(".dr-foot .dr-b").last().click();
    }
    await see(`${k} done`);
  }
  ok(!wrong.length, `${lang}, ${w} by ${h}, ${name}: every screen fits`, wrong.slice(0, 6).join(" | "));
  const other = asked.filter(u => u !== "about:blank" && !/\/(d|door\.js|door\.css|door-sw\.js|favicon\.svg)$|\/say\/phone-[0-9a-f]{8}\.mp3$|\/img\/3d\/who\.webp$|\/fonts\/(files\/|fonts\.css$)/.test(new URL(u).pathname)), told = asked.filter(u => /4085550142|Esperanza/i.test(decodeURIComponent(u)) || (CODE.length > 20 && new URL(u).pathname.includes(CODE.slice(0, 20))) || new URL(u).search);
  ok(!other.length && !told.length && !errs.length, `${lang}, ${w} by ${h}, ${name}: its own files only, nothing about the shop asked for, no script fails`, [...new Set([...other, ...told, ...errs])].join(" "));
  await c.close();
}
ok(screens > 900, "every screen was looked at", screens);

/* 2 and 3. a kitchen with no signal; the phone handed over */
{
  const c = await b.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, locale: "zh-CN" }), p = await c.newPage(); await c.addInitScript(SPEECH);
  await p.goto(BASE + "/d#" + CODE); await p.evaluate(() => navigator.serviceWorker.ready); for (let i = 0; i < 40 && !(await p.evaluate(async () => { for (const k of await caches.keys()) if (k.startsWith("placetta-door-") && (await (await caches.open(k)).keys()).some(r => /\/say\/phone-/.test(r.url))) return true; return false; })); i++) await p.waitForTimeout(250);
  await c.setOffline(true); server.closeAllConnections?.(); await p.goto("about:blank"); await p.goto(BASE + "/d#" + CODE);
  ok(await p.locator('[data-kind="health"]').innerText().then(t => /卫生检查员/.test(t)), "with no signal, it opens in the phone's own language");
  await p.click('[data-kind="health"]'); await p.click(".dr-speak"); const [from, to] = SAID["Hi, welcome in! Can I see your ID, please? I'm calling my manager right now."];
  const heard = await p.waitForFunction(([a, z]) => { const v = window.__voice; return v && !v.paused && /^blob:/.test(v.src) && v.currentTime > a + .3 && v.currentTime < z ? [v.currentTime, v.volume, v.muted] : false; }, [from, to], { timeout: 8000 }).then(h => h.jsonValue(), () => null);
  ok(heard && !(await p.evaluate(() => window.__said)), "with no signal it says the English aloud in the recorded voice, not the phone's own", JSON.stringify([heard, await p.evaluate(() => [window.__said, window.__voice?.src, window.__voice?.currentTime])])); ok(await p.locator(".dr-speak.on").count() === 1, "and the button says so while it does");
  await p.waitForFunction(() => !document.querySelector(".dr-speak.on"), null, { timeout: 12000 }).then(() => ok(true, ""), () => ok(false, "it stops at the end of the line")); ok(await p.evaluate(z => window.__voice.paused && window.__voice.currentTime < z + .45, to), "it stops at the end of the line, before the next one", String(await p.evaluate(() => window.__voice.currentTime)));
  await p.click(".dr-speak"); await p.waitForFunction(a => window.__voice.currentTime > a && !window.__voice.paused, from + .2, { timeout: 8000 }); await p.click(".dr-speak"); await p.waitForTimeout(80); ok(await p.evaluate(() => window.__voice.paused && !document.querySelector(".dr-speak.on")), "a second press stops it");
  await p.locator(".dr-foot .dr-b").last().click();
  const call = await p.evaluate(() => ({ tel: [...document.querySelectorAll('a[href^="tel:"]')].map(a => a.getAttribute("href")), said: document.querySelector(".dr-main").innerText }));
  ok(call.tel.join() === "tel:4085550177,tel:4085550142" && /\(408\) 555-0142/.test(call.said) && /没人接？Kevin/.test(call.said), "it calls who the sign names, and has the second one ready", JSON.stringify(call));
  await p.locator(".dr-foot .dr-b").last().click(); await p.locator(".dr-foot .dr-ink").click();
  const inspector = await p.evaluate(() => ({ t: document.querySelector(".dr").innerText, lang: document.querySelector(".dr").lang })); ok(!/[㐀-鿿]/.test(inspector.t) && inspector.lang === "en" && /What do you need to see\?/.test(inspector.t) && /88 N First St/.test(inspector.t), "handed over, it's English, with the shop's address", inspector.t);
  await p.getByText("Food manager certificate").click(); ok(/食品安全经理证书[\s\S]*收银台旁边的墙上/.test(await p.innerText(".dr-main")), "and back in the reader's language for whoever fetches it", await p.innerText(".dr-main"));
  await p.goBack(); ok(await p.locator(".dr-at-counter").count() === 1, "the phone's own Back goes back one screen");
  await p.goto("about:blank"); await p.goto(BASE + "/d#" + CODE); await p.click('[data-kind="emergency"]');
  const em = await p.evaluate(() => ({ tel: document.querySelector(".dr-red").getAttribute("href"), en: document.querySelector(".dr-en").textContent })); ok(em.tel === "tel:911" && em.en === "I need an ambulance at 88 N First St, San Jose, CA 95113. I speak Mandarin.", "911, with the address and the language to say", JSON.stringify(em));
  await p.click(".dr-speak"); ok(await p.waitForFunction(([a, z]) => window.__voice && !window.__voice.paused && window.__voice.currentTime > a && window.__voice.currentTime < z, SAID["I need an ambulance at 88 N First St, San Jose, CA 95113."], { timeout: 8000 }).then(() => true, () => false), "a line of two recordings starts with the first"); ok(await p.waitForFunction(([a, z]) => !window.__voice.paused && window.__voice.currentTime > a && window.__voice.currentTime < z, SAID["I speak Mandarin."], { timeout: 15000 }).then(() => true, () => false), "and goes on with the second");
  await c.close();
}

{ // the recording can't be had: the phone's own voice, and an address that nobody recorded is said whole by it
  const c = await b.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, locale: "en-US", serviceWorkers: "block" }), p = await c.newPage(); await c.addInitScript(SPEECH); await p.route(/\/say\//, r => r.abort());
  await p.goto(BASE + "/d#" + CODE); await p.click('[data-kind="health"]'); await p.click(".dr-speak"); await p.waitForFunction(() => window.__said, null, { timeout: 6000 }).catch(() => {}); ok((await p.evaluate(() => window.__said))?.[0]?.startsWith("Hi, welcome in! Can I see your ID"), "without the recording, the phone's own voice says it", JSON.stringify(await p.evaluate(() => window.__said)));
  await p.unroute(/\/say\//); await p.goto("about:blank"); await p.goto(BASE + "/d#" + lib.pack({ ...shop, address: "5 St. Marks Pl, New York, NY 10003" })); await p.click('[data-kind="emergency"]'); await p.click(".dr-speak"); await p.waitForTimeout(300); ok((await p.evaluate(() => window.__said))?.[0] === "I need an ambulance at 5 St. Marks Pl, New York, NY 10003.", "an address is said whole, in one voice", JSON.stringify(await p.evaluate(() => window.__said))); await c.close();
}

/* 4. making the sign */
for (const [path, lang, html] of [["/door", "en", "en"], ["/zh/door", "zh", "zh-CN"], ["/zh-hant/door", "hant", "zh-Hant"]]) {
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" }), p = await c.newPage(), sent = [], errs = []; await c.addInitScript(SPEECH);
  await c.addInitScript(() => { window.print = () => { const on = [...document.body.children].filter(e => getComputedStyle(e).display !== "none"); window.__printed = { imgs: document.querySelectorAll(".dm-sheet img").length, wide: document.querySelector(".dm-sheet img")?.naturalWidth, marked: document.documentElement.classList.contains("dm-printing"), on: on.length }; }; });
  p.on("request", q => sent.push(q.url() + " " + (q.postData() ?? ""))); p.on("pageerror", e => errs.push(String(e).slice(0, 200)));
  await p.goto(BASE + path); await p.waitForSelector(".dm-sign"); await p.waitForTimeout(500);
  // the site's own counter, run as if it were the live site, with everything it would send kept here
  await p.evaluate(src => { window.__sent = []; navigator.sendBeacon = (u, d) => { d.text().then(t => window.__sent.push(t)); return true; }; const f = window.fetch; window.fetch = (u, o) => (/functions\/v1\/events/.test(String(u)) ? (window.__sent.push(String(o?.body)), Promise.resolve(new Response(""))) : f(u, o)); delete window.__plTrack; (0, eval)(src); }, readFileSync(join(SITE, "track.js"), "utf8").replace("if (!/(^|\\.)placetta\\.com$/.test(location.hostname)) return;", ""));
  ok(await p.evaluate(() => document.documentElement.lang) === html && await p.locator("h1").count() === 1, `${path}: one heading, in its language`);
  if (lang === "hant") ok(!/[检员应该说银边谁]/.test(await p.innerText("article")), `${path}: Traditional from top to bottom`, (await p.innerText("article")).match(/.{0,8}[检员应该说银边谁].{0,8}/)?.[0]);
  ok(!await p.locator('[data-door] a[href^="tel:"]').count(), `${path}: the phone on the page dials nothing`);
  await p.fill('[name="shop"]', "Zebra Noodle"); await p.fill('[name="address"]', "77 Quokka Rd, San Jose, CA 95113"); await p.fill('[name="who-0"]', "Wilhelmina"); await p.fill('[name="tel-0"]', "4085550199"); await p.click(".dm-more"); await p.fill('[name="who-1"]', "Bartholomew"); await p.fill('[name="tel-1"]', "4085550188");
  await p.locator(".dm-5 label").nth(1).click(); await p.click(".dm-each > summary"); await p.selectOption('[data-p="permit"]', "none"); await p.selectOption('[data-p="pest"]', "own"); await p.fill('[data-own="pest"]', "Periwinkle box"); await p.locator('[data-own="pest"]').blur(); await p.waitForTimeout(250);
  const kept = await p.evaluate(() => JSON.parse(localStorage.getItem("placetta-sign"))), door = lib.doorOf(kept), link = lib.doorLink(door);
  ok(kept.boss.map(x => x.name).join() === "Wilhelmina,Bartholomew" && kept.boss[0].phone === "(408) 555-0199", `${path}: both people kept as typed`, JSON.stringify(kept.boss));
  const drawn = await p.evaluate(({ n, pane }) => { const c = document.querySelector(".dm-sign"), x = c.getContext("2d"), k = c.width / 816, gw = pane.w, raw = ((gw - pane.pad) * k) / n, cell = (raw >= 4 ? Math.floor(raw) : raw) / k, side = cell * n, qx = 408 - side / 2, qy = pane.y + (gw - side) / 2, out = []; for (let j = 0; j < n; j++) { let r = ""; for (let i = 0; i < n; i++) r += x.getImageData(Math.floor((qx + (i + .5) * cell) * k), Math.floor((qy + (j + .5) * cell) * k), 1, 1).data[0] < 128 ? "1" : "0"; out.push(r); } return out; }, { n: lib.qrMatrix(link).length, pane: lib.PANE });
  ok(drawn.join() === lib.qrMatrix(link).map(r => r.map(v => (v ? "1" : "0")).join("")).join(), `${path}: the code drawn on the sign is this shop's own link`);
  await p.locator("[data-door] .dr-store").waitFor(); ok(await p.innerText("[data-door] .dr-store") === "Zebra Noodle", `${path}: the phone turns into their shop`, await p.innerText("[data-door] .dr-store"));
  ok((await p.textContent(".sc-shop .sc-sign b")) === "Zebra Noodle", `${path}: their name goes up over the counter in the picture`, await p.textContent(".sc-shop .sc-sign b"));
  // the pictures of who walked in: each one works the phone, each is a link to its own steps for a browser with no scripts, and a press on the phone answers in the pictures
  { const who = await p.$$eval("[data-who]", a => a.map(x => [x.dataset.who, x.getAttribute("href"), !!document.querySelector("details" + x.getAttribute("href")), x.querySelector("img").naturalWidth])), off = []; for (const [k] of who) { await p.click(`[data-who="${k}"]`); await p.waitForTimeout(40); const at = await p.evaluate(k => [document.querySelector(`[data-who="${k}"]`).getAttribute("aria-current"), document.querySelectorAll('[data-who][aria-current="true"]').length, document.querySelector("[data-door] .dr-kind")?.innerText.trim(), document.querySelector(`[data-who="${k}"] b`).textContent.trim()], k); if (at[0] !== "true" || at[1] !== 1 || at[2] !== at[3]) off.push([k, ...at]); }
    ok(who.length === 11 && who.every(([k, h, d]) => h === "#" + k && d) && !off.length, `${path}: eleven pictures, each opens its steps on the phone and has them in writing below`, JSON.stringify(off));
    while (await p.locator("[data-door] .dr-back").count()) await p.click("[data-door] .dr-back"); await p.click('[data-door] [data-kind="police"]'); ok(await p.getAttribute('[data-who="police"]', "aria-current") === "true", `${path}: pressed on the phone, the picture answers`); while (await p.locator("[data-door] .dr-back").count()) await p.click("[data-door] .dr-back"); }
  // a blank holds what's in it, however long, and the sentence stays on its page
  { const o = await p.evaluate(() => { const r = document.querySelector(".bk-p1").getBoundingClientRect(); return [...document.querySelectorAll(".bk-b input")].filter(i => i.scrollWidth > i.clientWidth + 1 || i.getBoundingClientRect().right > r.right + 1).map(i => i.name + ": " + i.value); }); ok(!o.length, `${path}: nothing typed is cut in its blank`, o.join(", ")); }
  ok((await p.getAttribute(".dm-now a", "href")) === `/start?for=${encodeURIComponent(lang === "en" ? "Restaurant San Jose, CA" : "餐厅 San Jose, CA")}`, `${path}: what's missing leads to the pay page, with the city and nothing else`, await p.getAttribute(".dm-now a", "href"));
  await p.locator('[data-door] [data-kind="health"]').click(); await p.locator("[data-door] .dr-short").click(); await p.locator("[data-door] .dr-foot .dr-b").last().click();
  await p.locator(".dm-do .dm-ink").click(); await p.waitForFunction(() => window.__printed, null, { timeout: 15000 }); const pr = await p.evaluate(() => window.__printed); ok(pr.imgs === 1 && pr.wide === 2448 && pr.marked, `${path}: printing prints the sign, at the size of the paper`, JSON.stringify(pr));
  await p.emulateMedia({ media: "print" }); ok(await p.evaluate(() => [...document.body.children].filter(e => getComputedStyle(e).display !== "none").map(e => e.className).join()) === "dm-sheet", `${path}: and nothing else on the page`); await p.emulateMedia({ media: "screen" });
  await p.evaluate(() => dispatchEvent(new Event("pagehide"))); await p.waitForTimeout(250);   // the page closes with more than forty events waiting, and all of them are sent
  const counts = (await p.evaluate(() => window.__sent)).join("\n"), typed = /Zebra|Quokka|Wilhelmina|Bartholomew|Periwinkle|555-?01(99|88)|40855501/i;
  ok(counts.includes("door_print") && !typed.test(counts), `${path}: counted that a sign was printed, and nothing that was typed`, counts.match(new RegExp(".{0,60}" + typed.source + ".{0,40}", "i"))?.[0] ?? counts.slice(0, 200));
  ok(!sent.some(u => typed.test(decodeURIComponent(u))) && !errs.length, `${path}: what's typed is in no request, and no script fails`, [...errs, ...sent.filter(u => typed.test(decodeURIComponent(u)))].join(" | "));
  await p.reload(); await p.waitForSelector(".dm-sign"); ok(await p.inputValue('[name="shop"]') === "Zebra Noodle", `${path}: still there on the way back`);
  for (const w of [320, 375, 768, 1024, 1280, 1600]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(120); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(o <= 0, `${path} fits ${w} px`, o + " px over");
    // every heading starts, and the phone ends, on the two edges the header and the footer keep
    const e = await p.evaluate(() => { const x = (s, k = "left") => [...document.querySelectorAll(s)].filter(n => n.offsetParent).map(n => Math.round(n.getBoundingClientRect()[k])); return { logo: x(".snav .logo")[0], foot: x("footer a")[0], heads: [...new Set([...x("h1"), ...x("article h2:not(.dg-last h2)")])], wide: x("article .gv-w", "right").map((r, i) => r - parseFloat(getComputedStyle(document.querySelectorAll("article .gv-w")[i]).paddingRight)) }; });
    ok(e.heads.every(l => Math.abs(l - e.foot) <= 1) && Math.abs(e.logo - e.foot) <= 1 && new Set(e.wide.map(Math.round)).size === 1, `${path}: at ${w} px every section starts on the header's edge`, JSON.stringify(e)); }
  await c.close();
}

/* 4b. on a phone, a long name and a long address stand whole in their blanks; and again with letters drawn wider than they
   measure, as a screen that puts each on whole pixels draws them (docs/LESSONS.md, 2026-12-26) */
for (const path of ["/door", "/zh/door"]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" }), p = await c.newPage(), off = []; await p.goto(BASE + path); await p.waitForSelector(".dm-sign"); await p.waitForTimeout(400);
  for (const wide of [false, true]) { if (wide) await p.addStyleTag({ content: ".bk .bk-b input{letter-spacing:.34px!important}" });
    for (const [k, v] of [["shop", "The Golden Pavilion Dumpling House"], ["address", "1234 Martin Luther King Blvd, Los Angeles, CA 90012"], ["who-0", "Wilhelmina Alexandrina"], ["tel-0", "4085550199"]]) { await p.fill(`[name="${k}"]`, v); await p.locator(`[name="${k}"]`).blur(); } await p.waitForTimeout(150);
    off.push(...await p.evaluate(wide => [...document.querySelectorAll(".bk-b input")].filter(i => i.scrollWidth > i.clientWidth || parseFloat(getComputedStyle(i).fontSize) < 8.9).map(i => [wide ? "wider letters" : "", i.name, getComputedStyle(i).fontSize, i.scrollWidth, i.clientWidth]), wide)); }
  ok(!off.length, `${path}: on a phone a long name and a long address stand whole in their blanks`, JSON.stringify(off)); await c.close();
}

/* 5. on the homepage */
for (const [path, w, h, lang] of [["/", 1280, 800, "en"], ["/zh", 390, 844, "zh-Hans"], ["/zh-hant", 390, 844, "zh-Hant"]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, reducedMotion: "reduce" }), p = await c.newPage(), asked = [], errs = []; p.on("request", q => asked.push(new URL(q.url()).pathname)); p.on("pageerror", e => errs.push(String(e).slice(0, 200)));
  await p.route(/\.(mp4|webm)(\?|$)|supabase\.co|googletag/, r => r.abort()); await p.goto(BASE + path + "?xmas=0"); await p.waitForFunction(() => window.placettaLate !== "loading", null, { timeout: 15000 }); await p.waitForTimeout(600);
  ok(!asked.some(x => /^\/(door|say)/.test(x)), `${path}: the phone's files aren't asked for on the first screen`, asked.filter(x => /door|say/.test(x)).join());
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector("#door").scrollIntoView(); }); await p.waitForSelector("#door .dr", { timeout: 10000 });
  ok(await p.getAttribute("#door .dr", "lang") === lang, `${path}: the phone speaks the page's language`, await p.getAttribute("#door .dr", "lang"));
  await p.click('#door [data-kind="police"]'); ok(await p.locator("#door .dr-say").count() === 1 && !await p.locator('#door a[href^="tel:"]').count() && !errs.length, `${path}: it works, and dials nothing`, errs.join(" | "));
  await c.close();
}
console.log(`\ntest:sign (browser): ${pass} passed, ${fail} failed, ${screens} screens`); await b.close(); server.close(); process.exit(fail ? 1 : 0);
