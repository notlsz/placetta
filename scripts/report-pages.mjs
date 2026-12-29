#!/usr/bin/env node
/* The report in "A report you can hand over" on the landing page: the app's own, for the sample shop, on Nov 12, 2026. Never drawn by hand.

   Three readers, three versions, each one the app makes today (src/LicenseReport.tsx): one store for its landlord, every store for a lender, every
   field as a spreadsheet for headquarters (in Chinese on the Chinese page, where headquarters reads Chinese and the landlord doesn't).
     site/samples/*                  the files themselves: a visitor can open the one on the table
     site/img/report/*.webp          their pages as pictures, which site/does.js lays on the table and turns
     node scripts/report-pages.mjs            makes them again (needs pdftoppm and a Playwright, as scripts/feat-shots.mjs does)
     node scripts/report-pages.mjs --check    fails when the app's report has changed since they were made (npm run test:seo runs it) */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const ROOT = resolve(new URL("..", import.meta.url).pathname), OUT = join(ROOT, "site/img/report"), GIVE = join(ROOT, "site/samples"), LOG = join(ROOT, "scripts/report-pages.json"), DAY = "2026-11-12";
export const DOCS = { store: { file: "moonleaf-tea-flushing-licenses.pdf", store: "flushing", lang: "en" }, all: { file: "moonleaf-tea-licenses.pdf", lang: "en" }, sheet: { file: "moonleaf-tea-licenses.xlsx", lang: "en" }, "sheet-zh": { file: "moonleaf-tea-licenses-zh.xlsx", lang: "zh" } };
const check = process.argv.includes("--check"), tmp = mkdtempSync(join(tmpdir(), "report-")), entry = join(tmp, "make.ts"), out = join(ROOT, `.report-pages-${process.pid}.mjs`), at = f => JSON.stringify(join(ROOT, f));
/* what the app writes: each report's sheets (every word and number in it), and, when making, the files */
writeFileSync(entry, `import { readFileSync, writeFileSync } from "node:fs"; import { SAMPLE_WS } from ${at("src/sample")}; import { buildReport, reportSheets } from ${at("src/report")}; ${check ? "" : `import { reportPdf } from ${at("src/reportPdf")}; import { xlsx } from ${at("src/xlsx")};`}
const DOCS = ${JSON.stringify(DOCS)}, said: any = {};
for (const [k, d] of Object.entries(DOCS) as any) { const r = buildReport(JSON.parse(JSON.stringify(SAMPLE_WS)), ${JSON.stringify(DAY)}, { store: d.store }); said[k] = reportSheets(r, d.lang);
${check ? "" : `const files = async (n: string) => new Uint8Array(readFileSync(${JSON.stringify(join(ROOT, "site/fonts/pdf") + "/")} + n)); writeFileSync(${JSON.stringify(tmp + "/")} + d.file, d.file.endsWith(".pdf") ? await reportPdf(r, d.lang, files) : xlsx(said[k], { title: r.business.en + ": license and permit report" }));`} }
writeFileSync(${JSON.stringify(join(tmp, "said.json"))}, JSON.stringify(said));`);
execFileSync(join(ROOT, "node_modules/.bin/esbuild"), [entry, "--bundle", "--platform=node", "--format=esm", `--outfile=${out}`, "--external:*.pdf?inline", "--external:thinking-orbs", "--external:pdfjs-dist", "--log-level=error"], { cwd: ROOT, stdio: "inherit" });
// the sample shop's own dates count from today (src/sample.ts), so its clock stands at noon on the day the report was made: read by the real one, the
// check failed on every day but that one (docs/LESSONS.md, 2026-12-29)
const MADE = "2026-12-27T12:00:00Z", CLOCK = `data:text/javascript,${encodeURIComponent(`const D = Date; globalThis.Date = class extends D { constructor(...a) { a.length ? super(...a) : super("${MADE}"); } static now() { return D.parse("${MADE}"); } };`)}`;
try { execFileSync("node", ["--import", CLOCK, out], { cwd: ROOT, stdio: "inherit" }); } finally { rmSync(out, { force: true }); }
const said = readFileSync(join(tmp, "said.json"), "utf8"), from = createHash("sha256").update(said + readFileSync(join(ROOT, "src/reportPdf.ts"), "utf8") + readFileSync(join(ROOT, "src/pdfDoc.ts"), "utf8")).digest("hex").slice(0, 16);
if (check) {
  const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : { pages: {} }; rmSync(tmp, { recursive: true, force: true });
  const gone = Object.entries(log.pages).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => join(OUT, `${k}-${i + 1}.webp`))).concat(Object.values(DOCS).map(d => join(GIVE, d.file))).filter(f => !existsSync(f));
  if (log.from !== from || gone.length) { console.error("report-pages: the report on the landing page is older than the app's. Make it again: node scripts/report-pages.mjs"); process.exit(1); }
  console.log("report-pages: the report on the landing page is the app's own"); process.exit(0);
}
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright"), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1122, height: 1452 } })).newPage(), pages = {}; let sum = 0;
mkdirSync(OUT, { recursive: true }); mkdirSync(GIVE, { recursive: true });
const webp = async (png, name, q) => { const u = await p.evaluate(async ([s, q]) => { const i = new Image(); i.src = s; await i.decode(); const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext("2d").drawImage(i, 0, 0); return c.toDataURL("image/webp", q); }, ["data:image/png;base64," + png.toString("base64"), q]), d = Buffer.from(u.split(",")[1], "base64"); writeFileSync(join(OUT, name), d); sum += d.length; };
for (const [k, d] of Object.entries(DOCS)) {
  const f = join(tmp, d.file); writeFileSync(join(GIVE, d.file), readFileSync(f));
  if (d.file.endsWith(".pdf")) { execFileSync("pdftoppm", ["-r", "132", "-png", f, join(tmp, k)]); for (let n = 1; existsSync(join(tmp, `${k}-${n}.png`)); n++) { await webp(readFileSync(join(tmp, `${k}-${n}.png`)), `${k}-${n}.webp`, .86); pages[k] = n; } continue; }
  // the workbook's second sheet, as a spreadsheet program shows it: every column the app writes, in its order
  const [, s] = JSON.parse(said)[k], say = c => c == null ? "" : typeof c === "object" ? (c.kind === "money" ? "$" + c.v : String(c.v)) : String(c), esc = x => x.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])), col = i => String.fromCharCode(65 + i), W = s.cols.map((c, i) => [210, 92, 300, 330, 210, 190, 104, 210, 250, 250, 250, 130, 180, 120, 120, 120, 150, 330, 250, 330, 120, 150][i] || c.width * 8);
  let wide = 46, n = 0; for (const w of W) { if (wide + w > 3560) break; wide += w; n++; }
  const inter = readFileSync(join(ROOT, "site/fonts/files/inter-latin-wght-normal.woff2")).toString("base64"), TALL = 646;
  await p.setViewportSize({ width: wide, height: TALL });
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Inter;src:url(data:font/woff2;base64,${inter});font-weight:100 900}*{margin:0;box-sizing:border-box}body{width:${wide}px;height:${TALL}px;background:#fff;font:400 17px/22px Inter,"Noto Sans SC",sans-serif;color:#1F1F1F;overflow:hidden}table{border-collapse:collapse;table-layout:fixed;width:${wide}px}
th,td{border:1px solid #E1E1DE;padding:0 11px;height:51px;text-align:left;font-weight:400;overflow:hidden;white-space:nowrap}thead th{height:34px;background:#F3F3F1;color:#74746F;text-align:center;font-size:14px;border-top:0}th.n{background:#F3F3F1;color:#74746F;text-align:center;font-size:14px;padding:0;border-left:0}tr.h td{background:#141413;color:#fff;font-weight:600;border-color:#141413}td.b{font-weight:600}td.m{text-align:right;font-variant-numeric:tabular-nums}</style>
<table><colgroup><col style="width:46px">${W.slice(0, n).map(w => `<col style="width:${w}px">`).join("")}</colgroup><thead><tr><th class="n"></th>${W.slice(0, n).map((_, i) => `<th>${col(i)}</th>`).join("")}</tr></thead><tbody><tr class="h"><th class="n">1</th>${s.cols.slice(0, n).map(c => `<td>${esc(c.title)}</td>`).join("")}</tr>${Array.from({ length: 16 }, (_, r) => `<tr><th class="n">${r + 2}</th>${Array.from({ length: n }, (_, i) => { const c = s.rows[r]?.[i]; return `<td class="${c?.kind === "bold" ? "b" : c?.kind === "money" ? "m" : ""}">${esc(say(c))}</td>`; }).join("")}</tr>`).join("")}</tbody></table>`);
  await p.evaluate(() => document.fonts.ready); await webp(await p.screenshot(), `${k}-1.webp`, .8); pages[k] = 1;
}
await b.close(); rmSync(tmp, { recursive: true, force: true }); writeFileSync(LOG, JSON.stringify({ from, day: DAY, pages }) + "\n"); console.log(`report-pages: ${JSON.stringify(pages)}, ${Math.round(sum / 1024)} KB`);
