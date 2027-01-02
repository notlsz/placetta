// npm run test:host: what the live host (Cloudflare Pages) is told, read the way the host reads it, and the app's page
// after a push (docs/LESSONS.md, 2026-12-24, three entries). Its settings files are written on the host by
// scripts/cloudflare-pages.mjs from vercel.json, so nothing here had ever read them: for twelve days they were valid, and
// every page outside the app was sent without the site's security headers.
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { gunzipSync } from "node:zlib"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { runInNewContext } from "node:vm";
import { headersOf, LIMIT, redirectsOf, routesOf } from "./cloudflare-pages.mjs";
import { keepLast } from "./last-version.mjs";
let bad = 0; const ok = (c, name, got) => { console.log(`${c ? "ok  " : "FAIL"} ${name}`); if (!c) { bad++; if (got !== undefined) console.log("     ", String(got).slice(0, 900)); } };
const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8"), v = JSON.parse(read("vercel.json"));
const esc = (s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&");

/** What Pages sends at a path: its own reading of _headers, step by step (wrangler's parseHeaders and constructHeaders,
 *  then attachHeaders in @cloudflare/pages-shared). A path said twice keeps only its last block. */
export function sent(text, path) {
  const rules = {}; let at;
  for (const l of text.split("\n").map((x) => x.trim()).filter(Boolean)) {
    if (/^(\/|https?:\/\/)/.test(l)) { rules[l] = at = { set: {}, unset: [] }; continue; }
    if (l.startsWith("! ")) { at.unset.push(l.slice(2).toLowerCase()); continue; }
    const i = l.indexOf(":"), k = l.slice(0, i).trim().toLowerCase(), x = l.slice(i + 1).trim(); at.set[k] = at.set[k] ? `${at.set[k]}, ${x}` : x;
  }
  const out = {}, was = new Set();
  for (const [p, r] of Object.entries(rules)) if (new RegExp("^" + p.split("*").map(esc).join(".*").replace(/:[A-Za-z]\w*/g, "[^/]+") + "$").test(path)) {
    for (const k of r.unset) delete out[k];
    for (const [k, x] of Object.entries(r.set)) { out[k] = was.has(k) && k in out ? `${out[k]}, ${x}` : x; was.add(k); }
  }
  return out;
}
/** What vercel.json says of a path: every rule that covers it, in order, the later value of a header over the earlier. */
const pattern = (s) => new RegExp("^" + s.replace(/:[A-Za-z]\w*(\([^)]*\))/g, "$1").replace(/\/:[A-Za-z]\w*\*/g, "(?:/.*)?").replace(/:[A-Za-z]\w*/g, "[^/]+").replace(/\.(?![*+])/g, "\\.") + "$");
const meant = (path) => { const out = {}; for (const h of v.headers) if (!h.has && pattern(h.source).test(path)) for (const x of h.headers) out[x.key.toLowerCase()] = x.value; return out; };

/* 0. the file is whole: a rule is an address and its headers, a header a name and a value, and nothing else sits among them (a rule once landed inside another's list, 2026-12-27) */
const torn = v.headers.flatMap((h) => (typeof h.source === "string" && Array.isArray(h.headers) && h.headers.length ? h.headers.filter((x) => typeof x.key !== "string" || typeof x.value !== "string" || Object.keys(x).length !== 2).map((x) => `under ${h.source}: ${JSON.stringify(x).slice(0, 160)}`) : [`a rule with no address or no headers: ${JSON.stringify(h).slice(0, 160)}`]));
ok(!torn.length, "vercel.json is whole: every rule has its address, every header its name and value", torn.join("\n      ")); if (torn.length) process.exit(1);

/* 1. every header vercel.json asks for is sent, on every kind of page */
const { text, common, appOnly } = headersOf(v), some = v.headers.filter((h) => !h.has).map((h) => h.source.replace("/((?!app/).*)", "/visas").replace(/\(\.\*\)$/, "x/y").replace(/:[A-Za-z]\w*(\([^)]*\))?[*+]?/g, "x"));
const paths = [...new Set(["/", "/visas", "/start", "/fda-renewal", "/guides/houston/restaurant", "/opening-orders/", "/pull-list/", "/pull-list/zh/", "/zh/", "/trip/", "/demo/", "/demo/demo.bin", "/app/", "/app/stores", "/app/assets/index-B66XwCEU.js", "/app/data/places-v2.json", "/app-boot.js", ...some])];
const off = paths.flatMap((p) => { const a = meant(p), b = sent(text, p); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).map((k) => `${p} ${k}: ${b[k] ?? "not sent"}`); });
ok(paths.length > 30 && !off.length, `${paths.length} kinds of address: the host sends each header vercel.json asks for, once, and no other`, off.slice(0, 6).join("\n      "));
const SAFE = ["content-security-policy", "x-frame-options", "permissions-policy", "cross-origin-opener-policy", "strict-transport-security", "x-content-type-options", "referrer-policy"];
const bare = paths.flatMap((p) => { const h = sent(text, p); return SAFE.filter((k) => !h[k]).map((k) => p + " " + k); });
ok(!bare.length && /frame-ancestors 'none'/.test(sent(text, "/")["content-security-policy"]) && sent(text, "/")["x-frame-options"] === "DENY", "no page goes without the seven security headers, and no other site can frame one", bare.slice(0, 6).join(", "));
// what a page's own script asks the browser for, the page's headers let it have, and no other page may: the counter over the door (/run, the
// app's Run) and the shelf scanner (/pull-list/) ask for the camera, Odelia's voice in the app for the microphone (docs/LESSONS.md, 2027-01-01)
const asksFor = (f, what) => new RegExp(`getUserMedia\\(\\{[^)]*${what}`).test(read(f)), may = (p, what) => new RegExp(`\\b${what}=\\(self`).test(sent(text, p)["permissions-policy"]), EYES = ["/run", "/app/", "/app/run", "/pull-list/", "/pull-list/zh/"];
ok(asksFor("src/run/ui/Eye.tsx", "video") && asksFor("src/voice/realtime.ts", "audio") && EYES.every((p) => may(p, "camera")) && ["/app/", "/app/odelia"].every((p) => may(p, "microphone")), "a page whose script asks for the camera or the microphone is sent a header that allows it", EYES.filter((p) => !may(p, "camera")).join(", "));
ok(paths.filter((p) => !/^\/(app\/|pull-list\/|run(\.html)?$)/.test(p)).every((p) => !may(p, "camera")), "and no other page may ask for the camera", paths.filter((p) => !/^\/(app\/|pull-list\/|run(\.html)?$)/.test(p) && may(p, "camera")).join(", "));
const blocks = text.split("\n").filter((l) => l.startsWith("/"));
ok(new Set(blocks).size === blocks.length && blocks[0] === "/*" && blocks.length <= 100 && text.split("\n").every((l) => l.length <= 2000), `one block a path (${blocks.length}, 100 at most), the site's first, no line over the 2,000 letters the host reads`, blocks.filter((b, i) => blocks.indexOf(b) !== i).join(", "));
ok(sent("/*\n  A: 1\n  B: 2\n/*\n  C: 3\n", "/").a === undefined && sent("/*\n  A: 1\n/x/*\n  ! A\n  A: 2\n", "/x/y").a === "2" && sent("/*\n  A: 1\n/x/*\n  A: 2\n", "/x/y").a === "1, 2", "(this reading loses an earlier block of the same path, as the host does)");
// the function's own answers carry the same (a link deeper into the app, the help center)
const fn = Object.fromEntries(Object.entries({ ...common, ...appOnly }).map(([k, x]) => [k.toLowerCase(), x])), st = sent(text, "/app/"); delete st["cache-control"];
ok(JSON.stringify(Object.entries(fn).sort()) === JSON.stringify(Object.entries(st).sort()), "the app's page has the same headers from the host's files as from the function", JSON.stringify([fn, st]).slice(0, 600));

/* 2. the app's page and what it loads come from one place, so they turn to a new version together */
const { lines, proxies } = redirectsOf(v), routes = routesOf(proxies, ["yandex_50164332b2bead09.html", "index.html"]);
const hit = (list, p) => list.some((r) => (r.endsWith("*") ? p.startsWith(r.slice(0, -1)) : r === p)), runs = (p) => hit(routes.include, p) && !hit(routes.exclude, p);
ok(["/app/", "/app/assets/index-B66XwCEU.js", "/app/data/places-v2.json", "/app/data/admin1/MX.json", "/app/forms/irs-fss4-2026-12.pdf", "/app/pdfjs/cmaps/x.bcmap", "/", "/visas", "/app-boot.js"].every((p) => !runs(p)), "the app's page, its code, its data and its forms are files: no code of ours answers for them");
ok(["/app/stores", "/app/sample", "/app/region.json", "/help/x", "/mcp", "/.well-known/x", "/yandex_50164332b2bead09.html"].every(runs) && !routes.include.includes("/index.html"), "the function still answers a link deeper into the app, the visitor's region, help and the pass-throughs");
ok(routes.include.length + routes.exclude.length <= 100 && [...routes.include, ...routes.exclude].every((r) => r.length <= 100) && !lines.some((l) => /^\/app\//.test(l)), "within what the host takes, and no redirect stands in the app's way");
const made = await import("../functions/_generated.js");
ok(JSON.stringify(made.PROXIES) === JSON.stringify(proxies) && JSON.stringify(made.COMMON_HEADERS) === JSON.stringify(common) && JSON.stringify(made.APP_HEADERS) === JSON.stringify(appOnly), "functions/_generated.js is what vercel.json says today (else: node scripts/cloudflare-pages.mjs)");

/* 3. the live version's files stay in the build that replaces it */
const F = { "/app/": ["text/html", '<script defer src="/app-boot.js"></script><script type="module" src="/app/assets/index-AAAAAAAA.js"></script><link rel="modulepreload" href="/app/assets/runtime-SAMEsame.js"><link href="/app/assets/index-BBBB_BBB.css" data-app-css>'],
  "index-AAAAAAAA.js": ["text/javascript", 'import{r}from"./runtime-SAMEsame.js";const m=["assets/After-C-CCCC_C.js","assets/front-m-DDDDDDD-.avif"];import("./After-C-CCCC_C.js")'], "index-BBBB_BBB.css": ["text/css", "@font-face{src:url(./mark-EEEEEEEE.woff2)}"],
  "After-C-CCCC_C.js": ["text/javascript", 'import"./index-AAAAAAAA.js";import("./typos-FFFFFFFF.js");new URL("pdf.worker.min-GGGGGGGG.mjs",import.meta.url);"gone-HHHHHHHH.js";"https://city.example/files/fee-schedule.pdf";"https://city.example/map-schedule.png"'], "front-m-DDDDDDD-.avif": ["image/avif", "picture"], "mark-EEEEEEEE.woff2": ["font/woff2", "font"], "typos-FFFFFFFF.js": ["text/javascript", "0"], "pdf.worker.min-GGGGGGGG.mjs": ["text/javascript", "1"] };
let asked = [], hang = false;
const live = createServer((q, r) => { asked.push(q.url); if (hang) return; const f = F[q.url === "/app/" ? "/app/" : q.url.replace("/app/assets/", "")]; if (f) { r.writeHead(200, { "content-type": f[0] }); r.end(f[1]); } else { r.writeHead(q.url.includes("gone") ? 200 : 404, { "content-type": "text/html" }); r.end("<html>"); } });
await new Promise((r) => live.listen(0, "127.0.0.1", r)); const at = `http://127.0.0.1:${live.address().port}`, all = Object.keys(F).filter((k) => k !== "/app/");
const fresh = () => { const d = mkdtempSync(join(tmpdir(), "host-")); writeFileSync(join(d, "runtime-SAMEsame.js"), "same"); writeFileSync(join(d, "index-ZZZZZZZZ.js"), "new"); return d; };
{ const d = fresh(), r = await keepLast({ dir: d, live: at, room: 100 }), now = readdirSync(d);
  ok(r.kept === 7 && r.missed === 1 && !r.left && !r.why && all.every((n) => readFileSync(join(d, n), "utf8") === F[n][1]) && now.length === 9, "every file the live page leads to is kept, as it was, however deep", JSON.stringify([r, now]));
  ok(!asked.some((u) => u.includes("SAMEsame")) && asked.length === 9 && !now.includes("gone-HHHHHHHH.js"), "a file this build has too isn't asked for, nor another site's, none is asked for twice, and a page sent in a file's place isn't kept", asked.join(" ")); rmSync(d, { recursive: true }); }
{ const d = fresh(), r = await keepLast({ dir: d, live: at, room: 3 }), now = readdirSync(d); ok(r.kept === 3 && r.left >= 2 && ["index-AAAAAAAA.js", "index-BBBB_BBB.css", "After-C-CCCC_C.js"].every((n) => now.includes(n)), "short of room, the page's own code and styles come first, pictures last, and never a file over", JSON.stringify([r, now])); rmSync(d, { recursive: true }); }
{ const d = fresh(), r = await keepLast({ dir: d, live: at, room: 0 }); ok(!r.kept && readdirSync(d).length === 2, "no room: nothing is added", JSON.stringify(r)); rmSync(d, { recursive: true }); }
{ hang = true; const d = fresh(), t = Date.now(), r = await keepLast({ dir: d, live: at, room: 9, ms: 400 }), took = Date.now() - t; hang = false; const down = await keepLast({ dir: d, live: "http://127.0.0.1:9", room: 9 });
  ok(!r.kept && r.why && took < 3000 && !down.kept && down.why && readdirSync(d).length === 2, `a live site that never answers, or isn't there: the build goes on without it (${took} ms)`, JSON.stringify([r, down])); rmSync(d, { recursive: true }); }
live.close(); live.closeAllConnections();
const script = read("scripts/cloudflare-pages.mjs");
ok(/if \(count > LIMIT\)[^\n]*process\.exit\(1\)[\s\S]*keepLast\(\{[^}]*room: LIMIT - 20 - count \}\)/.test(script) && /CF_PAGES_BRANCH === "main"/.test(script), "they are kept after the build is counted, in the room the host's limit leaves, and only for the live site");

/* 4. and when the app's script still doesn't come, something says so (walked in a browser by npm run test:buy) */
const page = read("index.html"), boot = page.indexOf('src="/app-boot.js"'), main = page.search(/<script type="module"/);
ok(boot > 0 && boot < main && /<script defer src="\/app-boot\.js">/.test(page) && existsSync(new URL("../site/app-boot.js", import.meta.url)), "the page listens for its own script failing before that script stands in it");
const say = [...read("site/app-boot.js").matchAll(/(?:^|[\s,{])"?([a-z]{2}(?:-TW)?)"?: "([^"|]+)\|([^"|]+)"/g)];
ok(say.length >= 18 && say.every((m) => m[2].length > 5 && m[3].length > 1) && ["en", "zh", "zh-TW", "es", "ja", "ar"].every((l) => say.some((m) => m[1] === l)), `it says so in ${say.length} languages, with a button`);

/* whose script failed (docs/LESSONS.md, 2026-12-26): the guard itself, run on a page made of plain objects. `drew`: the app is on the screen by then */
const guard = (src, { drew = false, type = "module", drawsAt = 1e9 } = {}) => {
  const heard = {}, timers = [], root = { firstChild: drew ? {} : null }, node = () => ({ style: {}, setAttribute() {}, removeAttribute() {}, append() {} }); let opened = 0;
  const w = { document: { getElementById: (i) => (i === "root" ? root : node()), createElement: node }, addEventListener: (n, f) => { (heard[n] ||= []).push(f); }, setTimeout: (f, ms) => timers.push([ms, f]), navigator: { onLine: true, language: "en" },
    location: { origin: "https://www.placetta.com", reload: () => { opened++; } }, localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
  runInNewContext(read("site/app-boot.js"), w); for (const f of heard.error) f({ target: { tagName: "SCRIPT", type, src } });
  for (const [ms, f] of timers.sort((a, b) => a[0] - b[0])) { if (ms >= drawsAt) root.firstChild = {}; f(); } return opened;
};
const OWN = "https://www.placetta.com/app/assets/index-B66XwCEU.js", OTHERS = ["https://static.cloudflareinsights.com/beacon.min.js/vce701823", "chrome-extension://abcdefgh/inject.js", "", "https://www.placetta.com/locale.js", "https://www.placetta.com.evil.example/app/assets/index-B66XwCEU.js"];
ok(guard(OWN) === 1 && guard(OWN, { drew: true }) === 0 && guard(OWN, { drawsAt: 500 }) === 0, "the app's own script failing opens the page again, and never once the app is on the screen", [guard(OWN), guard(OWN, { drew: true }), guard(OWN, { drawsAt: 500 })].join());
ok(OTHERS.every((s) => guard(s) === 0), "anybody else's script failing (the host's counter, an extension's) opens nothing again", OTHERS.map((s) => `${guard(s)} ${s}`).join("; "));

// and on a device somebody is signed in on, what their workspace opens with is asked for at once (docs/LESSONS.md, 2026-12-27)
const asks = (key, path = "/app/") => {
  const got = [], node = () => ({ style: {}, className: "", setAttribute() {}, removeAttribute() {}, append() {}, insertAdjacentHTML() {} });
  runInNewContext(read("site/app-boot.js"), { document: { getElementById: () => node(), createElement: node, currentScript: { getAttribute: (n) => (n === "data-parts" ? "App-AAAAAAAA.js reg-BBBBBBBB.js" : null) }, querySelector: () => ({ getAttribute: () => "/app/assets/s.css" }), head: { appendChild: (l) => got.push(l) } }, addEventListener() {}, setTimeout() {}, navigator: { onLine: true, language: "en" }, location: { origin: "https://www.placetta.com", pathname: path, reload() {} },
    localStorage: { length: key ? 1 : 0, key: () => key, getItem: () => null }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  return got.map((l) => `${l.rel} ${l.href} ${l.fetchPriority}`).join("; ");
};
ok(asks("sb-esquxzcfsylffuijvzec-auth-token") === "preload /app/assets/s.css low; modulepreload /app/assets/App-AAAAAAAA.js low; modulepreload /app/assets/reg-BBBBBBBB.js low", "a device signed in here asks for the workspace's files with the page", asks("sb-esquxzcfsylffuijvzec-auth-token"));
ok(asks("") === "" && asks("placetta-lang") === "" && asks("sb-esquxzcfsylffuijvzec-auth-token", "/app/trust/abc") === "", "nobody else does: not a visitor, nor whoever opens a shared page", [asks(""), asks("placetta-lang")].join("|"));

/* 5. the host takes a number of files, not only a size (docs/LESSONS.md, 2026-12-25). Over it, nothing goes live; near it,
      the last version's files don't fit and a push breaks the app for whoever has it open. What a build holds is what is in
      site/ once the guides are built, public/, the opening orders, the demo, and what its later steps add: the PDF reader's files, the
      app's code, the pull list and the travel page (311 on 2027-01-02, `npm run build` less the rest), and a Markdown copy of
      each page a search engine may list, counted here so that a new page brings its own (scripts/agent-ready.mjs; a page in Traditional Chinese shares its Simplified twin's). */
// what changes at once is the app's code, 71 of its 135 files: a file that names another is named anew with it, a picture only when it is
// itself another (it was counted as every file it had; and what lasts between versions is in files of its own now, vite.config.ts KEPT)
const SITE = new URL("../site/", import.meta.url), NEEDS = 90;
const COPIES = readdirSync(SITE, { recursive: true }).map(String).filter((p) => p.endsWith(".html") && !/^(guides|visas)\//.test(p)).filter((p) => { const h = readFileSync(new URL(p, SITE), "utf8"); return /<link rel="canonical" href="https:\/\/www\.placetta\.com/.test(h) && !/<meta name="robots" content="[^"]*noindex/i.test(h) && !/<meta name="placetta-copy" content="none">/.test(h) && !(/^zh-hant(\.html$|\/)/.test(p) && existsSync(new URL(p.replace("zh-hant", "zh"), SITE))); }).length;
const LATER = 311 + COPIES;
const files = (d) => (existsSync(new URL("../" + d, import.meta.url)) ? readdirSync(new URL("../" + d, import.meta.url), { recursive: true, withFileTypes: true }).filter((x) => x.isFile()).length : 0);
if (files("site/guides") > 10_000) { const n = files("site") + files("public") + files("opening-orders") + files("demo/site") + LATER, room = LIMIT - 20 - n;
  ok(room >= NEEDS, `a build is about ${n.toLocaleString("en")} files (${COPIES} of them Markdown copies) of the ${LIMIT.toLocaleString("en")} the host takes: ${room} places for the version it replaces, which needs ${NEEDS}`, "put two files in one that is read anyway, before adding one a city, a form or a language (docs/LESSONS.md, 2026-12-25)");
} else console.log("skip how many files a build holds: the guides aren't built here (npm run guides:build)");

/* 6. the demo (demo/README.md) is one page, its code and one pack, read as it arrives: each part of the pack is where the page says it is, nothing is over the host's 25 MB a file, and the
      page runs no script of its own in line, which the site's policy blocks */
{ const D = new URL("../demo/site/", import.meta.url), html = readFileSync(new URL("index.html", D), "utf8"), js = readFileSync(new URL("app.js", D), "utf8"), bin = readFileSync(new URL("demo.bin", D)), at = JSON.parse(/^window\.__PACKS__=(.*);$/m.exec(js)[1]), all = Object.entries(at);
  const end = all.reduce((m, [, x]) => Math.max(m, x[1] + x[2]), 0), wrong = all.filter(([n, [, a, l, z]]) => { const b = bin.subarray(a, a + l); return z ? b[0] !== 0x1f || b[1] !== 0x8b : n.endsWith(".webp") ? b.toString("latin1", 0, 4) !== "RIFF" : n.endsWith(".mp4") ? b.toString("latin1", 4, 8) !== "ftyp" : n.endsWith(".mp3") ? b.toString("latin1", 0, 3) !== "ID3" && b[0] !== 0xff : true; }).map(([n]) => n);
  ok(end === bin.length && !wrong.length, `the demo's pack holds its ${all.length} parts where the page looks for them`, wrong.slice(0, 5).join(", ") || `${end} of ${bin.length}`);
  ok(bin.length < 25 * 1024 * 1024, `the demo's pack is ${(bin.length / 1048576).toFixed(1)} MB, under the 25 MB the host takes in one file`);
  ok(!/<script(?![^>]*\bsrc=)[^>]*>\s*\S/i.test(html) && !/<[a-z][^>]*\son[a-z]+\s*=/i.test(html) && /<base href="\/demo\/">/.test(html), "the demo's page runs no inline script and finds its files from /demo as from /demo/");
  const forms = new Set([...js.matchAll(/\/app\/forms\/([\w.-]+\.pdf)/g)].map((m) => m[1])); for (const [n, [, a, l]] of all) if (n === "data/plans.json") for (const m of String(gunzipSync(bin.subarray(a, a + l))).matchAll(/\/app\/forms\/([\w.-]+\.pdf)/g)) forms.add(m[1]);
  const packs = Object.values(JSON.parse(String(gunzipSync(bin.subarray(at["data/plans.json"][1], at["data/plans.json"][1] + at["data/plans.json"][2])))).packs), ours = packs.filter((x) => x.o).length;
  ok(!ours || (/own forms and questions/.test(js) && !/official forms/.test(js)), `the demo's papers are called forms and questions, since some are an agency's online questions (${ours} of ${packs.length})`);
  const gone = [...forms].filter((f) => !existsSync(new URL("../public/forms/" + f, import.meta.url))); ok(forms.size > 40 && !gone.length, `the ${forms.size} forms the demo can save are on the site`, gone.join(", ")); }
console.log(bad ? `${bad} failed` : "all passed"); process.exit(bad ? 1 : 0);
