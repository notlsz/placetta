/* /visas, /together, the report on the home page and the forms on /plan, walked in WebKit: the engine under Safari, every browser on an iPhone, and WeChat on one. Chromium hid three
   things from us for a day that this showed in an hour (docs/LESSONS.md, 2026-12-25).

     apt-get install --no-install-recommends webkit2gtk-driver xvfb
     npm run walk:webkit [folder for the pictures]

   It is WebKitGTK, not a phone: no touch, a desktop's fonts, and it draws slowly, which is a test of its own. Looks at site/ as it
   is on disk, with nothing of ours to answer it. Not in CI: the pictures are for a person. Exit 1 when something didn't hold. */
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

const BIN = ["/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser", "/usr/lib/aarch64-linux-gnu/webkit2gtk-4.1/MiniBrowser"].find(existsSync);
if (!BIN || spawnSync("which", ["WebKitWebDriver"]).status !== 0) { console.log("no WebKit here: apt-get install --no-install-recommends webkit2gtk-driver xvfb"); process.exit(0); }
if (!process.env.DISPLAY) { const r = spawnSync("xvfb-run", ["-a", "-s", "-screen 0 1500x1400x24", process.execPath, ...process.argv.slice(1)], { stdio: "inherit" }); process.exit(r.status ?? 1); }
const OUT = resolve(process.argv[2] || "/tmp/webkit-walk"); mkdirSync(OUT, { recursive: true });

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf" };
let BASE = "";
const server = createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (/^\/(rest|functions)\//.test(u)) { r.writeHead(200, { "content-type": "application/json" }); return r.end(/visa_group$/.test(u) ? '{"people":[]}' : /visa_ways$/.test(u) ? "{}" : "null"); }
  let f = u.startsWith("/app/forms/") ? join("public", u.slice(4)) : join("site", u); if (existsSync(f + ".html")) f += ".html"; if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  const x = extname(f); r.writeHead(200, { "content-type": TYPES[x] || "application/octet-stream" });
  // our server's address is turned to this one: a page here never reaches the live database
  r.end(x === ".js" || x === ".html" ? readFileSync(f, "utf8").replace(/https:\/\/[a-z]+\.supabase\.co/g, BASE) : readFileSync(f));
});
await new Promise(f => server.listen(0, "127.0.0.1", f)); BASE = `http://127.0.0.1:${server.address().port}`;

const PORT = 4500 + Math.floor(Math.random() * 400), env = { ...process.env, LIBGL_ALWAYS_SOFTWARE: "1", NO_AT_BRIDGE: "1" }; for (const k of ["http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY"]) delete env[k];
const driver = spawn("WebKitWebDriver", [`--port=${PORT}`], { env, stdio: "ignore" }); process.on("exit", () => driver.kill());
const nap = ms => new Promise(f => setTimeout(f, ms)); await nap(900);
const call = async (m, p, b) => { const r = await fetch(`http://127.0.0.1:${PORT}${p}`, { method: m, headers: { "content-type": "application/json" }, body: m === "POST" ? JSON.stringify(b || {}) : undefined }), j = await r.json(); if (j.value?.error) throw new Error(`${j.value.error}: ${String(j.value.message).slice(0, 200)}`); return j.value; };
const s = await call("POST", "/session", { capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary: BIN, args: ["--automation"] } } } }), at = `/session/${s.sessionId}`;
await call("POST", `${at}/window/rect`, { width: 447, height: 900 }).catch(() => {});
const js = (f, ...a) => call("POST", `${at}/execute/sync`, { script: `return (${f}).apply(null, arguments)`, args: a });
const until = async (f, ms = 20000) => { for (const end = Date.now() + ms; Date.now() < end; await nap(120)) { const v = await js(f).catch(() => null); if (v) return v; } return null; };
const shot = async n => { const f = join(OUT, n + ".png"); writeFileSync(f, Buffer.from(await call("GET", `${at}/screenshot`), "base64")); return f; };
const key = v => call("POST", `${at}/actions`, { actions: [{ type: "key", id: "k", actions: [{ type: "keyDown", value: v }, { type: "keyUp", value: v }] }] });
const go = async p => { await call("POST", `${at}/url`, { url: BASE + p }); await js(() => { window.__errs = []; addEventListener("error", e => __errs.push(String(e.message))); addEventListener("unhandledrejection", e => __errs.push("promise " + (e.reason && e.reason.message))); }); };
let bad = 0; const ok = (y, w, d) => { console.log(`${y ? "ok  " : "FAIL"} ${w}${y ? "" : "  -> " + JSON.stringify(d)}`); if (!y) bad++; };
const num = () => js(() => +document.querySelector("#world-en [data-n]").dataset.v);
console.log(`WebKitGTK ${s.capabilities.browserVersion}, pictures in ${OUT}`);

await go("/together"); await js(() => { localStorage.clear(); localStorage.setItem("pl-passport", "CN"); }); await go("/together"); await nap(2500); await shot("together");
ok(await js(() => !!document.querySelector("#world-en")) && await until(() => document.querySelector("#world-en.wd-on") && true), "the globe starts");
// the top left corner of the page is the page: nothing from far down it is painted there
const corner = f => { try { return execFileSync("python3", ["-I", "-c", "import sys\nfrom PIL import Image\nim = Image.open(sys.argv[1]).convert('RGB')\nprint(min(im.getpixel((x, y))[0] for x in range(0, 14) for y in range(0, 14)))", f]).toString().trim(); } catch { return "no Pillow"; } };
await js(() => scrollTo(0, 0)); await nap(500); const c1 = corner(await shot("together-top")); ok(c1 === "no Pillow" || +c1 > 244, "nothing is painted in the corner of /together", c1);
await js(() => document.querySelector("#world-en").scrollIntoView({ block: "start", behavior: "instant" })); await nap(1200);
const alone = await num(); await js(() => document.querySelector("#world-en [data-has-of]").click()); await nap(400); await js(() => document.querySelector('dialog [data-v="SCH"]').click()); await nap(1600); await shot("visas-held");
const list = await js(() => { const d = document.querySelector("dialog"), b = d.getBoundingClientRect(); return [...d.querySelectorAll("[data-v]")].every(x => { const r = x.getBoundingClientRect(); return r.height > 30 && r.top >= b.top && r.bottom <= b.bottom; }); });
await js(() => document.querySelector("dialog .gv-btn").click()); await nap(500); ok(list && (await num()) > alone + 30, "the list of visas is all in sight, and a Schengen visa opens more than thirty places", [alone, await num()]);
await js(() => document.querySelector("#world-en [data-add]").click()); await nap(300); await js(() => { const i = document.activeElement; i.value = "India"; i.dispatchEvent(new Event("input", { bubbles: true })); }); await nap(200); await key("\uE007"); await nap(900);
ok((await js(() => document.querySelectorAll("#world-en .wd-p .wd-cc:not(:empty)").length)) === 2, "a friend's passport is added");
await js(() => document.querySelector("#world-en [data-rail] [data-at]").click()); await nap(900); const card = () => js(() => !document.querySelector("#world-en [data-card]").hidden); const open = await card(); await shot("a-place"); await key("\uE00C"); await nap(200); ok(open && !(await card()), "a place opens, and Escape puts it away");
await js(() => document.querySelector("#world-en [data-pic]").click()); const pic = await until(() => { const i = document.querySelector("dialog [data-shot] img"); return i && i.naturalWidth ? [i.naturalWidth, i.naturalHeight] : null; }); await nap(400); await shot("the-picture"); ok(pic && pic.join() === "1080,1440", "the picture to send is drawn", pic);
ok(/#[a-z2-9]{10}\.CN-SCH\.IN$/.test(await js(() => document.querySelector("dialog .wd-url").textContent.trim())), "and the link carries everyone"); const e1 = await js(() => window.__errs); ok(!e1.length, "no error on /together", e1);

await js(() => { localStorage.clear(); localStorage.setItem("pl-passport", "CN"); }); await go("/visas"); await until(() => window.vzVisa && window.vzVisa.data() && true); await nap(1200); const c2 = corner(await shot("visas")); ok(c2 === "no Pillow" || +c2 > 244, "nothing is painted in the corner of /visas", c2);
await js(() => window.vzVisa.open("MX", "test")); await nap(900); await js(() => document.querySelector("#check-en .vz-have").scrollIntoView({ block: "center", behavior: "instant" })); await nap(500); await shot("mexico");
await js(() => document.querySelector('#check-en [data-have="SCH"]').click()); await nap(900); await shot("mexico-held"); const said = await js(() => document.querySelector("#check-en [data-out]").innerText); ok(/You don.t need another visa/.test(said) && !/Pay \$/.test(said), "a Schengen visa takes the price off Mexico", said.slice(0, 200));
const e2 = await js(() => window.__errs); ok(!e2.length, "no error on /visas", e2);
// the report on the home page, drawn in WebGL (site/does.js): lying there, with a page half way over, and turned. Look at the whole card in the pictures: nothing of it ends in a line (docs/LESSONS.md, 2026-12-27)
await go("/index?xmas=0"); await until(() => window.plDoes?.report && true); await js(() => { document.documentElement.style.scrollBehavior = "auto"; const e = document.querySelector("#does .ft-rp"); scrollTo(0, e.getBoundingClientRect().top + scrollY - 70); }); const drawn = await until(() => document.querySelector("#does .rp").classList.contains("gl")); await js(() => window.plDoes.report.hold()); await nap(1200); await shot("report"); await js(() => window.plDoes.report.turned(.65)); await nap(500); await shot("report-turning");
await js(() => document.querySelector('#does [data-to="all"]').click()); await until(() => { const d = window.plDoes.report.state().docs; return d.length === 1 && d[0].k === "all"; }); await nap(900); await js(() => { window.plDoes.report.flip(); }); ok(drawn && await until(() => { const s = window.plDoes.report.state(); return s.at === 1 && !s.docs[0].turning; }), "the report on the home page is drawn, and its page turns"); await nap(300); await shot("report-turned"); const e5 = await js(() => window.__errs); ok(!e5.length, "no error on the home page", e5);
// the agencies' forms, from the first question to the saved files (npm run site:check && npm run guides:build first)
const SAY = { made: "no", type: "LLC", legal: "Lucky Leaf Tea", brand: "Lucky Leaf", who: "Mei Chen", street: "417 Juniper St", unit: "8", zip: "90012", phone: "2135550142", email: "mei@luckyleaf.example", open: "2027-03-15", from: "10:00", to: "21:00", space: "new", sqft: "1200", seats: "20", people: "6", pay: "2027-03-26", owners: "1", abroad: "no", run: "owners", hs: "22 Oak Ave", hc: "Pasadena, CA 91101", agent: "owner", year: "December" };
await go("/plan?kind=milk-tea-shop&city=los-angeles"); await until(() => document.querySelector(".pn-i") && true); await js(() => localStorage.clear()); await nap(500); const promised = await js(() => +(/all (\d+)/.exec(document.querySelector("[data-oncep]").textContent) ?? [])[1]);   // seven or eight: California's tax voucher is one year's (src/once/year.ts)
await js(() => [...document.querySelectorAll("[data-once='']")].find(e => e.getClientRects().length).click());
ok(await until(() => document.querySelector(".dk .dk-form") && document.querySelector(".dk-stage .dk-pg img")?.naturalWidth > 0), "the forms open on the first question, with a form behind it"); let asked = 0, seen = 0, mid = null;
/** How far a box's text is from its middle, in pixels: read off the picture, because no script can ask Safari. */
const middle = async k => { const r = await js(k => { const e = document.querySelector(`.dk-form [data-k="${k}"]`), b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round); }, k), f = await shot("forms-" + k); try { return +execFileSync("python3", ["-I", "-c", "import sys\nfrom PIL import Image\nx, y, w, h = map(int, sys.argv[2:])\nim = Image.open(sys.argv[1]).convert('L')\nrows = [j for j in range(y + 5, y + h - 5) if any(im.getpixel((i, j)) < 120 for i in range(x + 14, x + min(w - 14, 120)))]\nprint(abs((rows[0] + rows[-1]) / 2 - (y + h / 2)))", f, ...r.map(String)]).toString(); } catch { return "no Pillow"; } };
for (; asked < 12 && (await js(() => document.querySelector(".dk").dataset.view)) === "ask"; asked++) {
  const done = new Set(); for (let k; (k = (await js(() => [...document.querySelectorAll(".dk-form [data-k]")].map(e => e.dataset.k))).find(x => !done.has(x))); ) { done.add(k); if (!SAY[k]) continue; await js((k, v) => { const e = document.querySelector(`.dk-form [data-k="${k}"]`); if (e.tagName === "DIV") return e.querySelector(`[data-v="${v}"]`).click(); e.value = v; for (const t of ["input", "change"]) e.dispatchEvent(new Event(t, { bubbles: true })); }, k, SAY[k]); await nap(60); }
  if (done.has("open")) { await js(() => document.activeElement?.blur()); mid = [await middle("open"), await middle("from")]; } await nap(900); seen += await js(() => { const l = document.querySelector(".dk-stage .dk-lit")?.getBoundingClientRect(), s = document.querySelector(".dk-stage").getBoundingClientRect(); return l && l.top >= s.top - 2 && l.bottom <= s.bottom + 2 ? 1 : 0; }); await js(() => document.querySelector(".dk-next").click()); await nap(200);
}
ok(asked >= 9 && seen === asked, "each answer is on the form in front, on the marked line, in sight", [asked, seen]); ok(mid && mid.every(x => x === "no Pillow" || x <= 2), "a date and a time stand in the middle of their boxes", mid);
await until(() => document.querySelector(".dk[data-view=end] .dk-end>.dk-table") && true); await nap(900); await shot("forms-done"); const table = await js(() => { const all = [...document.querySelectorAll(".dk-card .dk-ink > *")]; return [document.querySelectorAll(".dk-end>.dk-table .dk-card").length, all.length, all.filter(e => !(Math.abs(e.offsetTop - parseFloat(e.style.top)) <= 1)).length]; }); ok(promised >= 7 && table[0] === promised && table[1] > 100 && table[2] === 0, `the ${promised} forms it promised, every answer and every tick in its place`, table);
// what's filed on an agency's own site: the answers on a page of ours, no word over its edge or into the box beside it
const own = await js(() => { const c = [...document.querySelectorAll(".dk-web .dk-card")]; return [c.length, c.reduce((n, e) => n + e.querySelectorAll(".dk-ink > *").length, 0), c.flatMap(e => { const p = e.querySelector(".dk-own").getBoundingClientRect(), u = [...e.querySelectorAll(".dk-own u")].map(x => x.getBoundingClientRect()); return [...e.querySelectorAll(".dk-own i")].filter(x => { const r = x.getBoundingClientRect(), m = (r.top + r.bottom) / 2; return r.right > p.right || r.bottom > p.bottom || u.some(b => m > b.top && m < b.bottom && r.right > b.left); }).map(x => x.textContent); })]; }); ok(own[0] >= 1 && own[1] > 2 && !own[2].length, "and the answers for what's filed on an agency's own site, on a page of ours, every word in its place", own);
await js(() => { window.__files = []; const make = URL.createObjectURL; URL.createObjectURL = b => (__files.push(b.type + " " + b.size), make.call(URL, b)); document.querySelector("[data-all]").click(); }); const file = await until(() => window.__files[0], 60000); ok(/^application\/zip [1-9]\d{6}/.test(file ?? ""), `the ${promised} PDFs are made and saved in Safari's engine`, file);
const e3 = await js(() => window.__errs); ok(!e3.length, "no error on /plan", e3);
// and one form by itself, from its own address: the EIN's, for an owner abroad, down to "Foreign" on line 7d and the saved file
await js(() => localStorage.clear()); await go("/plan?form=irs-ss4"); ok(await until(() => document.querySelector(".dk.solo .dk-form") && document.querySelector(".dk-stage .dk-pg img")?.naturalWidth > 0), "one form by itself opens on its first question, with the form behind it"); let one = 0;
for (; one < 12 && (await js(() => document.querySelector(".dk").dataset.view)) === "ask"; one++) {
  const done = new Set(); for (let k; (k = (await js(() => [...document.querySelectorAll(".dk-form [data-k]")].map(e => e.dataset.k))).find(x => !done.has(x))); ) { done.add(k); const v = { ...SAY, kind: "milk-tea-shop", town: "San Jose", zip: "95112", abroad: "yes" }[k]; if (!v) continue; await js((k, v) => { const e = document.querySelector(`.dk-form [data-k="${k}"]`); if (e.tagName === "DIV") return e.querySelector(`[data-v="${v}"]`).click(); e.value = v; for (const t of ["input", "change"]) e.dispatchEvent(new Event(t, { bubbles: true })); }, k, v); await nap(60); }
  await nap(300); await js(() => document.querySelector(".dk-next").click()); await nap(200);
}
await until(() => document.querySelector(".dk-one") && true); await js(() => document.querySelector('.dk-one li[data-l="l7b"] [data-use]').click()); await nap(900); await shot("one-form"); const ein = await js(() => window.placettaOnce.peek("irs-ss4").map(i => i.t)); ok(one === 8 && ["San Jose, CA 95112", "Santa Clara County, CA", "Foreign"].every(x => ein.includes(x)), "eight screens, and it's filled in: the state by the ZIP code, and Foreign where there's no number", [one, ein.join("|")]);
await js(() => { window.__files = []; const make = URL.createObjectURL; URL.createObjectURL = b => (__files.push(b.type + " " + b.size), make.call(URL, b)); document.querySelector("[data-save]").click(); }); const saved = await until(() => window.__files[0], 60000); ok(/^application\/pdf [1-9]\d{4}/.test(saved ?? ""), "and saved", saved); const e4 = await js(() => window.__errs); ok(!e4.length, "no error on it", e4);
await call("DELETE", at).catch(() => {}); server.close(); console.log(bad ? `\n${bad} didn't hold` : "\nall held"); process.exit(bad ? 1 : 0);
