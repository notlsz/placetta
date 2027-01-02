#!/usr/bin/env node
/* npm run test:logos: every logo is whole, everywhere.

   Why (the founder's phone, 2026-12-25: "make the placetta logo not cut off on left side, ensure these never happens
   again anywhere, create a rule"): 6,700 guide pages drew the logo without its first bar, and a sponsor's name without
   its last letter, and no check measured a logo. The rule is in CLAUDE.md ("Logos are never cut"); this holds it:
     1. the files: each logo file on the site is drawn with its window opened wider, and nothing may turn up outside the
        window it has. A file of many (site/logos/companies.svg) is looked at one <symbol> at a time. No logo file sets its name in live type: each phone has its own font, and a wider one runs out of
        the frame (that was the sponsor's last letter);
     2. the wordmark: one drawing, and every window onto it (the pages, the guides' shared file, the app's Logo, the tab's
        icon) shows all of it. A window onto a <symbol> starts at 0 0, where a symbol is always laid;
     3. the pages: every page of the site and one of each kind of guide, in every language they come in, at a small
        phone's, a phone's, a phone zoomed out to 85%, a tablet's and a laptop's width: scripts/logo-measure.mjs.
   Served from site/ here; nothing leaves the machine. Needs the guides (npm run guides:build). Exits 1 on any failure.
     --only /visas,/guides/   these pages alone     --files   the files alone
   Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core. */
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { logoFaults } from "./logo-measure.mjs";
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site"); process.chdir(ROOT);
if (!existsSync("site/guides/wordmark.svg")) { console.error("Run npm run guides:build first: most of the pages are guides."); process.exit(2); }
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
let pass = 0, fail = 0; const ok = (c, m, more = "") => { c ? pass++ : fail++; if (!c || !/^\(/.test(m)) console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 900))); return c; };
const under = (d, keep, o = []) => { if (existsSync(d)) for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? under(p, keep, o) : keep(p) && o.push(p); } return o; };

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon", ".mp4": "video/mp4", ".webm": "video/webm", ".avif": "image/avif" };
const file = u => { const p = join(SITE, decodeURIComponent(new URL(u, "http://x").pathname)); if (!p.startsWith(SITE)) return ""; for (const f of [p, p + ".html", join(p, "index.html")]) if (existsSync(f) && statSync(f).isFile()) return f; return ""; };
const server = createServer((q, r) => { const f = file(q.url); if (!f) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const b = await chromium.launch({ args: ["--font-render-hinting=none"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });

/* 1. the files ------------------------------------------------------- */
/* A file whose own artwork goes on past its window on purpose, and why. The window's edge must still fall in a gap: no ink
   on it. Looked at one by one; a new one needs a look. */
const BLEEDS = {
  "site/logos/brands/accf.svg": "the name alone, out of the site's header banner; its seal stands to the right",
  "site/logos/brands/ralph-lauren.svg": "RALPH LAUREN, out of the corporate site's RALPH LAUREN CORPORATION",
};
/* Letter tiles, not logos: one to three letters, centered in a 64-unit square with room on every side */
const TILES = /^site\/logos\/fav\//;
if (!arg("--only")) {
  const p = await b.newPage(); await p.goto(BASE + "/404.html").catch(() => {});
  const files = [...under("site/logos", f => /\.svg$/.test(f)), ...under("scripts/sponsors", f => /\.svg$/.test(f)), ...["site/favicon.svg", "public/favicon.svg"].filter(existsSync)];
  const out = [], typed = []; let drawn = 0;
  const each = files.flatMap(f => { const svg = readFileSync(f, "utf8"), many = [...svg.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)]; return many.length ? many.map(m => [`${f}#${m[1]}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m[2]}">${m[3]}</svg>`]) : [[f, svg]]; });
  for (const [f, svg] of each) {
    drawn++; if (/<text[\s>]/.test(svg.replace(/<!--[\s\S]*?-->/g, "")) && !TILES.test(f)) typed.push(f);
    const past = await p.evaluate(async svg => {
      const doc = new DOMParser().parseFromString(svg, "image/svg+xml"), root = doc.documentElement; if (root.querySelector("parsererror")) return "not a drawing";
      const n = a => parseFloat(root.getAttribute(a)) || 0, vb = (root.getAttribute("viewBox") || `0 0 ${n("width")} ${n("height")}`).trim().split(/[\s,]+/).map(Number); if (!(vb[2] > 0 && vb[3] > 0)) return "no size";
      const m = Math.max(vb[2], vb[3]) * 0.12, W = 520, k = W / (vb[2] + 2 * m), H = Math.round((vb[3] + 2 * m) * k);
      root.setAttribute("viewBox", `${vb[0] - m} ${vb[1] - m} ${vb[2] + 2 * m} ${vb[3] + 2 * m}`); root.setAttribute("width", W); root.setAttribute("height", H); root.setAttribute("preserveAspectRatio", "none"); root.removeAttribute("style");
      const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(root)); await i.decode().catch(() => {}); if (!i.naturalWidth) return "didn't draw";
      const c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data, e = m * k, far = { left: 0, right: 0, top: 0, bottom: 0 }; let ink = 0, edge = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (d[(y * W + x) * 4 + 3] < 90) continue; ink++; if ((Math.abs(x + 0.5 - e) < 1 || Math.abs(x + 0.5 - (W - e)) < 1) && y > e && y < H - e) edge++; far.left = Math.max(far.left, e - x); far.right = Math.max(far.right, x + 1 - (W - e)); far.top = Math.max(far.top, e - y); far.bottom = Math.max(far.bottom, y + 1 - (H - e)); }
      if (!ink) return "empty"; const [side, by] = Object.entries(far).sort((a, b) => b[1] - a[1])[0];
      return by > 2 ? `${edge ? "" : "clear of its edges; "}${(by / k / Math.min(vb[2], vb[3]) * 100).toFixed(1)}% of its height runs past its window on the ${side}` : "";
    }, svg);
    if (past && !(f in BLEEDS && past.startsWith("clear of its edges"))) out.push(`${f}: ${past}`); if (!past && f in BLEEDS) out.push(`${f}: whole now, take it off BLEEDS`);
  }
  ok(files.length > 60 && drawn > files.length && !out.length, `${drawn} logos in ${files.length} files: the whole drawing is inside each one's window`, out.join("\n        "));
  ok(!typed.length, "no logo file sets its name in live type", typed.join(", "));

  /* 2. the wordmark ---------------------------------------------------- */
  const bar = "M43 51L252 51", mark = readFileSync("src/lockup.ts", "utf8"), part = n => (mark.match(new RegExp(`const ${n} = "([^"]+)"`)) || [])[1] || "";
  const full = { en: part("MARK_EN") + part("WORD_EN"), zh: part("MARK_EN") + part("WORD_ZH") };
  const ink = await p.evaluate(full => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); document.body.append(s); const o = {}; for (const [k, d] of Object.entries(full)) { const e = document.createElementNS(s.namespaceURI, "path"); e.setAttribute("d", d); s.append(e); const g = e.getBBox(); o[k] = [g.x, g.y, g.x + g.width, g.y + g.height]; } s.remove(); return o; }, full);
  ok(ink.en[2] - ink.en[0] > 2400 && ink.zh[2] - ink.zh[0] > 1500, "the wordmark is measured from the app's own Logo", JSON.stringify(ink));
  const pages = under("site", f => /\.html$/.test(f)), windows = new Map(), bad = [];
  for (const f of pages) {
    const h = readFileSync(f, "utf8");
    for (const m of h.matchAll(/<svg class="(wm-[a-z]+)" viewBox="([^"]+)"[^>]*>(?:<use href="([^"]+)")?/g)) { const k = `${m[1]}|${m[2]}|${m[3] || ""}`; (windows.get(k) ?? windows.set(k, []).get(k)).push(f); }
  }
  const sprite = Object.fromEntries([...readFileSync("site/guides/wordmark.svg", "utf8").matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)"/g)].map(m => [m[1], m[2].split(" ").map(Number)]));
  // two units of 572: a fifteenth of a pixel at the size the header draws it
  const holds = ([x, y, w, h], [l, t, r, d]) => x <= l + 2 && y <= t + 2 && x + w >= r - 2 && y + h >= d - 2;
  for (const [k, on] of windows) {
    const [cls, vb, use] = k.split("|"), v = vb.split(" ").map(Number), lang = cls.slice(3), say = why => bad.push(`${relative(SITE, join(ROOT, on[0]))} and ${on.length - 1} more: ${why}`);
    if (!use) { if (!holds(v, ink[lang])) say(`viewBox="${vb}" leaves some of the ${lang} wordmark out (it is ${ink[lang].map(Math.round)})`); continue; }
    const s = sprite[use.split("#")[1]];
    if (!s) say(`${use} isn't there`); else if (!holds(s, ink[lang])) say(`the symbol's window leaves some of it out`); else if (v[0] !== 0 || v[1] !== 0 || v[2] !== s[2] || v[3] !== s[3]) say(`viewBox="${vb}" on a symbol of ${s[2]} x ${s[3]}: it must be "0 0 ${s[2]} ${s[3]}"`);
  }
  ok(windows.size >= 4 && !bad.length, `the wordmark is whole in every window onto it (${[...windows.values()].reduce((n, x) => n + x.length, 0).toLocaleString("en-US")} on ${pages.length.toLocaleString("en-US")} pages)`, bad.join("\n        "));
  // the app draws it past its window on purpose (the brush strokes of 快哉), so it must be allowed to show there
  const logo = readFileSync("src/Logo.tsx", "utf8"); ok(/viewBox=\{`43 51 \$\{w\} 406`\}[^>]*overflow: "visible"/s.test(logo) && logo.includes("d={zh ? MARK_ZH + WORD_ZH : MARK_EN + WORD_EN}") && mark.includes(bar), "the app's Logo shows what reaches past its window");
  await p.close();
}

/* 3. the pages ------------------------------------------------------- */
if (!process.argv.includes("--files")) {
  const all = under("site", f => /\.html$/.test(f)).map(f => "/" + relative("site", f).replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, ""));
  // one guide of each kind: the same folder depth, language and kind of page (its body's class) come from one template
  const kinds = new Map(), own = [];
  for (const u of all.sort()) {
    if (!/^\/guides\//.test(u) && !/^\/visas\//.test(u)) { own.push(u); continue; }
    const f = file(BASE + u), h = readFileSync(f, "utf8"), k = [u.split("/")[1], (h.match(/<html lang="([^"]+)"/) || [])[1], (h.match(/<body class="([^"]*)"/) || [])[1], u.split("/").length].join("|");
    if (!kinds.has(k)) kinds.set(k, u);
  }
  const list = arg("--only") ? arg("--only").split(",") : [...own, ...kinds.values()], WIDTHS = [[320, 568], [390, 844], [506, 994], [768, 1024], [1280, 800]];
  const found = [], uneven = []; let logos = 0, menus = 0, none = [];
  const walk = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); await p.route(/^https?:\/\/(?!127\.0\.0\.1)|\.(mp4|webm)(\?|$)/, r => r.abort());
    for (let u; (u = list.shift());) {
      let seen = 0;
      try { await p.goto(BASE + u, { waitUntil: "load", timeout: 30000 }); } catch (e) { found.push(`${u}: ${String(e.message).split("\n")[0]}`); continue; }
      await p.evaluate(() => { for (const i of document.images) i.loading = "eager"; }); await p.waitForTimeout(120);
      for (const [w, h] of WIDTHS) {
        await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        const r = await p.evaluate(logoFaults).catch(e => ({ logos: 0, faults: [{ fault: "error", who: "", how: e.message, at: [] }] }));
        seen += r.logos; for (const x of r.faults) found.push(`${u} at ${w}: ${x.who} ${x.fault}, ${x.how}`);
        // the header's other end: the menu's lines stop as far from the screen's edge as the logo starts from the other
        const ends = w > 1023 ? null : await p.evaluate(() => { const on = q => [...document.querySelectorAll(q)].find(e => e.getClientRects().length), m = on(".mnb"), l = on(":is(header,.hdr,.snav) a svg"); return m && l && [l.getBoundingClientRect().left, innerWidth - 1 - Math.max(...[...m.querySelectorAll("path")].map(e => e.getBoundingClientRect().right))]; }).catch(() => null);
        if (ends) { menus++; if (Math.abs(ends[0] - ends[1]) > 1.6) uneven.push(`${u} at ${w}: ${ends.map(x => x.toFixed(1)).join(" and ")}`); }
      }
      logos += seen; if (!seen) none.push(u);
    }
    await c.close();
  };
  const n = list.length; await Promise.all([walk(), walk()]);
  const short = [...new Set(found)];
  ok(n > (arg("--only") ? 0 : 100) && !short.length, `${n} pages, each at ${WIDTHS.map(w => w[0]).join(", ")}: ${logos.toLocaleString("en-US")} logos, every one whole`, `${short.length} faults\n        ` + short.slice(0, 40).join("\n        "));
  ok((arg("--only") || menus > 100) && !uneven.length, `${menus} headers on a phone or a tablet: the logo and the menu stand as far from the screen's two edges`, uneven.slice(0, 20).join("\n        "));
  if (none.length) console.log(`     no logo on: ${none.slice(0, 20).join(" ")}${none.length > 20 ? ` and ${none.length - 20} more` : ""}`);
}
await b.close(); server.close();
console.log(`\ntest:logos: ${pass} held, ${fail} failed`); process.exit(fail ? 1 : 0);
