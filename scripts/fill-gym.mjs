/* Placetta Fill's gym (src/fillPage.ts): one press on portals nobody has seen, graded against what the portal was asked.
     business  worker/filer's own worlds (test/worlds.ts): six filings on ten kinds of platform, each question in the
               agency's words, not the words the business approved it in
     visas     e-visa applications in twelve languages, laid out six ways (scripts/fill-visas.mjs)
   A box typed wrong is worse than one left empty: any wrong answer fails the run, and docs/eval-fill.json holds the share
   placed. npm run test:fill-gym        N=400 npm run test:fill-gym -- --write        SHOW=1 prints each miss */
import { build } from "esbuild"; import { createServer } from "node:http"; import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { dirname, join } from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), dir = mkdtempSync(join(tmpdir(), "fillgym-")), N = Number(process.env.N) || 36, OUT = join(ROOT, "docs/eval-fill.json"), WRITE = process.argv.includes("--write");
const bundle = (entry, out, o = {}) => build({ entryPoints: [join(ROOT, entry)], bundle: true, outfile: join(dir, out), logLevel: "error", target: "es2022", ...o });
await bundle("src/fillPage.ts", "page.js", { format: "iife", minify: true, target: "es2020" }); await bundle("src/fillKit.ts", "kit.mjs", { format: "esm", platform: "neutral" });
// the worlds are drawn by the filer's own test code; its browser and its database aren't needed to draw a page
const noPackages = { name: "no-packages", setup(b) { b.onResolve({ filter: /^[^./]/ }, a => a.path.startsWith("node:") || a.kind === "entry-point" ? undefined : { path: a.path, namespace: "none" }); b.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: "module.exports = new Proxy(function () {}, { get: (t, k) => k === '__esModule' ? false : t });" })); } };
await bundle("worker/filer/test/worlds.ts", "worlds.mjs", { format: "esm", platform: "node", plugins: [noPackages] });
const code = readFileSync(join(dir, "page.js"), "utf8"), { filingKit, visaKit, fillBookmark } = await import(pathToFileURL(join(dir, "kit.mjs")).href), { visaPortals } = await import("./fill-visas.mjs");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const shown = new Map(); const server = createServer((q, r) => { if (q.url.startsWith("/redraw/")) return void setTimeout(() => r.end("ok"), Math.min(200, Number(q.url.split("/")[2]) || 0)); r.setHeader("content-type", "text/html; charset=utf-8"); r.end(shown.get(q.url) ?? ""); }); await new Promise(r => server.listen(0, "127.0.0.1", r)); const at = `http://127.0.0.1:${server.address().port}`, JOBS = Number(process.env.JOBS) || 4;
/** Each thing shown on a page of its own, a few pages at once. */
const each = async (list, look) => { let i = 0; await Promise.all(Array.from({ length: JOBS }, async (_, j) => { const page = await browser.newPage(); page.on("dialog", d => d.dismiss()); while (i < list.length) await look(list[i++], page, async html => { shown.set(`/${j}`, html); await page.goto(`${at}/${j}`); }); await page.close(); })); };
/** The press, and how long until the page says it is done; then a second for what a site redraws after an answer. */
const press = async (page, kit) => { const t0 = Date.now(); await page.evaluate(b => { location.href = b; }, fillBookmark(code, kit)).catch(() => null); await page.waitForFunction(() => !!document.getElementById("placetta-fill"), null, { timeout: 15000 }).catch(() => null); const ms = Date.now() - t0; await page.waitForTimeout(1100); return ms; };
const tally = () => ({ pages: 0, asked: 0, right: 0, wrong: 0, left: 0, by: {}, ms: 0 }), show = process.env.SHOW;
/** What the page would send now, by control name. */
const held = page => page.evaluate(() => { const o = {}; for (const d of [document, ...[...document.querySelectorAll("iframe")].map(f => f.contentDocument).filter(Boolean)]) for (const e of d.querySelectorAll("input,select,textarea")) { if (!e.name) continue; if (e.type === "radio" || e.type === "checkbox") { if (e.checked) o[e.name] = e.value; } else o[e.name] = e.value; } return o; });
const same = (a, b) => (a ?? "").replace(/\s+/g, " ").trim().toLowerCase() === (b ?? "").replace(/\s+/g, " ").trim().toLowerCase() || (/^[\d\s()+.-]{7,}$/.test(b ?? "") && (a ?? "").replace(/\D/g, "") === b.replace(/\D/g, ""));
const grade = (t, got, want, kind, note) => { t.pages++; const k = (t.by[kind] ??= { asked: 0, right: 0, wrong: 0 }); for (const [name, v] of Object.entries(want)) { const g = got[name] ?? ""; if (!v) { if (g && g !== "Select" ) { t.wrong++; k.wrong++; if (show) console.log(`WRONG ${kind}\t${note(name)}\tnobody approved an answer\tgot ${g}`); } continue; } t.asked++; k.asked++; if (same(g, v)) { t.right++; k.right++; } else if (!g) { t.left++; if (show) console.log(`left  ${kind}\t${note(name)}\twant ${v}`); } else { t.wrong++; k.wrong++; if (show) console.log(`WRONG ${kind}\t${note(name)}\twant ${v}\tgot ${g}`); } } };
const words = page => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("input,select,textarea")].filter(e => e.name).map(e => [e.name, (e.labels?.[0]?.textContent || e.getAttribute("aria-label") || e.closest("fieldset")?.querySelector("legend")?.textContent || e.closest("tr,div")?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 70)])));
const report = {};
const VP = { "Given names": "vp_given", Surname: "vp_surname", Nationality: "vp_nationality", "Date of birth (mm/dd/yyyy)": "vp_dob", "Purpose of visit": "vp_purpose", "Entry date (mm/dd/yyyy)": "vp_arrive", "Arrival airport": "vp_entry", "Address in the country": "vp_stay", "Business email": "vp_email" };
const names = new Intl.DisplayNames(["en"], { type: "region" }), CODE = Object.fromEntries("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").flatMap((a, _, z) => z.map(b => a + b)).map(c => { try { return [names.of(c), c]; } catch { return ["", c]; } }));

{ // business filings
  const { worldOf } = await import(pathToFileURL(join(dir, "worlds.mjs")).href), t = tally();
  await each(Array.from({ length: N }, (_, i) => (i + 1) * 7919), async (seed, page, open) => {
    const w = worldOf(seed), kit = w.filing === "e-visa" ? visaKit(Object.entries(w.vals).map(([l, v]) => ({ id: VP[l] ?? "", value: /^\d\d\/\d\d\/\d{4}$/.test(v) ? `${v.slice(6)}-${v.slice(0, 2)}-${v.slice(3, 5)}` : v })).filter(x => x.id), CODE[w.vals.Nationality] ?? "", "en") : filingKit(Object.entries(w.vals).map(([l, v]) => ({ label: { en: l, zh: "" }, value: v })), "en");
    for (const p of w.pages) { if (/<iframe|<frame/i.test(p)) continue; await open(p); await page.waitForTimeout(p.includes("<template") ? 700 : 60); const w0 = await words(page); t.ms += await press(page, kit); const got = await held(page), names = Object.keys(got); grade(t, got, Object.fromEntries(Object.entries(w.want).filter(([k]) => names.includes(k) || (k in w0))), w.platform, n => `${seed} ${w0[n] ?? n}`); }
  });
  report.business = t;
}
{ // visas
  const t = tally(); await each(visaPortals(N), async (v, page, open) => { await open(v.html); t.ms += await press(page, visaKit(v.lines, v.country, "en")); grade(t, await held(page), v.want, v.kind, n => `${v.seed} ${v.said[n] ?? n}`); });
  report.visas = t;
}
await browser.close(); server.close();
let bad = 0; const pct = (a, b) => Math.round(a / Math.max(1, b) * 1000) / 10, now = {};
for (const [k, t] of Object.entries(report)) { now[k] = { pages: t.pages, asked: t.asked, placed_right_pct: pct(t.right, t.asked), wrong: t.wrong, left_to_copy_pct: pct(t.left, t.asked), seconds_a_page: Math.round(t.ms / t.pages / 100) / 10 }; console.log(`${k}: ${t.pages} pages, ${t.asked} answers asked for: ${now[k].placed_right_pct}% placed right, ${t.wrong} wrong, ${now[k].left_to_copy_pct}% left to copy, ${now[k].seconds_a_page} s a page`); for (const [n, b] of Object.entries(t.by)) console.log(`   ${n.padEnd(44)} ${pct(b.right, b.asked)}% of ${b.asked}${b.wrong ? `, ${b.wrong} WRONG` : ""}`); if (t.wrong) bad++; }
if (WRITE) writeFileSync(OUT, JSON.stringify({ built: new Date().toISOString().slice(0, 10), what: "One press of the fill button on portals nobody has seen (scripts/fill-gym.mjs). A wrong answer fails the check; what isn't placed is listed on the page to copy.", ...now }, null, 1) + "\n");
else { const had = JSON.parse(readFileSync(OUT, "utf8")); for (const k of Object.keys(now)) if (now[k].placed_right_pct < had[k].placed_right_pct - 3) { bad++; console.log(`FAIL ${k}: ${now[k].placed_right_pct}% placed, was ${had[k].placed_right_pct}%`); } }
process.exit(bad ? 1 : 0);
