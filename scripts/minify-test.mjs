/* npm run test:minify: what the build's minify step (scripts/minify-site.mjs, run on dist/ by vite.config.ts) must keep.
   The website's stylesheets and scripts ship without comments and spacing; nothing else about them may change.
   docs/LESSONS.md, 2026-12-10, "a quarter of the stylesheet was notes". Runs on copies in a temp folder; needs no build. */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Script } from "node:vm";
import { minifySite } from "./minify-site.mjs";

let fails = 0;
const check = (name, ok, detail = "") => { if (ok) console.log(`ok   ${name}`); else { fails++; console.log(`FAIL ${name}${detail ? ": " + String(detail).slice(0, 300) : ""}`); } };
const dir = mkdtempSync(join(tmpdir(), "minify-test-"));
const SCRIPTS = ["landing.js", "landing.hant.js", "crew.js", "count-on.js", "hant.js", "locale.js", "nav.js", "legal.js", "stats.js", "ref.js", "late.js"];
const SHEETS = ["landing.css", "nav.css", "legal.css", "fonts/fonts.css", "fonts/fonts-zh.css", "fonts/fonts-zh-web.css"];
const PAGES = ["customers.html", "index.html", "zh-hant.html", "help/index.html"];
for (const f of [...SCRIPTS, ...SHEETS, ...PAGES]) { mkdirSync(join(dir, f, ".."), { recursive: true }); cpSync(join("site", f), join(dir, f)); }
// folders the step must leave alone, a script that doesn't parse, and one already minified
for (const d of ["app", "vendor"]) { mkdirSync(join(dir, d)); writeFileSync(join(dir, d, "kept.js"), "/* kept */\nfunction   kept ( ) { return 1 }\n"); }
writeFileSync(join(dir, "broken.js"), "/* a note */\nfunction ( { nope\n");
writeFileSync(join(dir, "lib.min.js"), "/* kept */ var  a = 1;\n");
const log = console.log, warn = console.warn; let warned = ""; console.log = () => {}; console.warn = m => { warned += m; };
const r = minifySite(dir);
console.log = log; console.warn = warn;
const src = f => readFileSync(join("site", f), "utf8"), out = f => readFileSync(join(dir, f), "utf8");

check("it makes the files smaller", r.after < r.before * 0.9 && r.kept === 1, JSON.stringify(r));
for (const f of SHEETS) check(`${f}: no comments left, and smaller`, !/\/\*/.test(out(f)) && out(f).length < src(f).length, `${src(f).length} to ${out(f).length}`);
// every rule is still there: the same number of declaration blocks and of font faces
const blocks = s => (s.replace(/\/\*[\s\S]*?\*\//g, "").match(/\{/g) || []).length;
check("landing.css keeps every rule", blocks(out("landing.css")) === blocks(src("landing.css")), `${blocks(src("landing.css"))} blocks to ${blocks(out("landing.css"))}`);
check("fonts-zh.css and fonts-zh-web.css keep every font face, and the rule that holds Traditional pages to one form", ["fonts/fonts-zh.css", "fonts/fonts-zh-web.css"].every(f => (out(f).match(/@font-face/g) || []).length === (src(f).match(/@font-face/g) || []).length) && (out("fonts/fonts-zh-web.css").match(/@font-face/g) || []).length > 400 && /:lang\(zh-Hant\)\{font-feature-settings:"locl" 0\s?!important;?\}/.test(out("fonts/fonts-zh.css")) && /local\("?PingFangSC-Regular"?\)/.test(out("fonts/fonts-zh.css")));
for (const f of SCRIPTS) {
  const a = src(f), b = out(f);
  let parses = true; try { new Script(b); } catch { parses = false; }
  // a classic script's top-level functions and its top-level const and let are what pages and other scripts call
  const tops = [...a.matchAll(/^(?:async )?function (\w+)\s*\(/gm)].map(m => m[1]);
  const lost = tops.filter(n => !new RegExp(`function ${n}\\(`).test(b));
  check(`${f}: parses, is smaller, and keeps its ${tops.length} top-level function names`, parses && b.length < a.length && !lost.length, lost.slice(0, 8).join(", ") || `${a.length} to ${b.length}`);
  // the words a page shows are untouched: every Chinese string of 6 characters or more is still there, unescaped
  const han = [...new Set(a.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "").match(/[一-鿿]{6,}/g) || [])].filter(h => new RegExp(`["'\`>][^"'\`\\n]*${h}`).test(a));
  const gone = han.filter(h => !b.includes(h));
  check(`${f}: its ${han.length} runs of Chinese text are unchanged`, !gone.length && !/\\u[4-9][0-9a-f]{3}/i.test(b.replace(a.match(/\\u[4-9][0-9a-fA-F]{3}/g)?.join("|") ? new RegExp(a.match(/\\u[4-9][0-9a-fA-F]{3}/g).map(x => x.replace(/\\/g, "\\\\")).join("|"), "g") : /$^/, "")), gone.slice(0, 3).join(" | "));
}
for (const f of PAGES) {
  const a = src(f), b = out(f), strip = s => s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "<style></style>");
  check(`${f}: only its <style> blocks changed`, strip(a) === strip(b) && b.length <= a.length && (a.includes("<style") ? !/<style\b[^>]*>[^<]*\/\*/.test(b) : true));
}
check("a script that doesn't parse ships as written, with a warning", out("broken.js") === "/* a note */\nfunction ( { nope\n" && /broken\.js ships as written/.test(warned), warned);
check("app/, vendor/ and files already minified are left alone", readFileSync(join(dir, "app/kept.js"), "utf8").includes("/* kept */") && readFileSync(join(dir, "vendor/kept.js"), "utf8").includes("/* kept */") && out("lib.min.js").includes("/* kept */"));
check("vite.config.ts runs it on dist/ after the site is copied in", /cpSync\("site", "dist", \{ recursive: true \}\); externalizeScripts\("dist"\); noGoogleFonts\("dist"\); minifySite\("dist"\);/.test(readFileSync("vite.config.ts", "utf8")));
check("names are never shortened (the scripts' top-level functions are globals), and a stylesheet's rules are never joined", /minifyIdentifiers: false/.test(readFileSync("scripts/minify-site.mjs", "utf8")) && !/minify: true/.test(readFileSync("scripts/minify-site.mjs", "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));
/* a script that differs from page to page only in its table of addresses is one file, and each page still goes to its own (2027-01-01) */
{
  const { externalizeScripts } = await import("../vite.config.ts"), root = join(dir, "one"), go = (t, end) => `(function(){var to=${t};document.querySelectorAll(".lt [data-lang]").forEach(function(b){b.addEventListener("click",function(e){var k=b.dataset.lang==="en"?"en":"zh";if(location.pathname!==to[k]){e.preventDefault();location.href=to[k]${end}}},true)})})()`;
  mkdirSync(root, { recursive: true }); const pages = { ask: ['{"en":"/ask","zh":"/zh/ask"}', ""], why: ['{"en":"/why","zh":"/zh/why"}', ""], services: ['{en:"/services",zh:"/zh/services"}', ""], price: ['{"en":"/pricing","zh":"/zh/pricing"}', "+location.search"] };
  for (const [n, a] of Object.entries(pages)) writeFileSync(join(root, n + ".html"), `<!doctype html><title>${n}</title><p>It's</p><script>${go(...a)}</script><script>var ${n}=1</script>`);
  externalizeScripts(root); const files = readdirSync(join(root, "js/inline")), to = {};
  for (const n of Object.keys(pages)) { const h = readFileSync(join(root, n + ".html"), "utf8"), m = /<script data-to='([^']+)' src="(\/js\/inline\/[0-9a-f]+\.js)"><\/script>/.exec(h); let click, at = ""; const b = { dataset: { lang: "zh" }, addEventListener: (_, f) => { click = f; } }; if (m) { new Function("document", "location", readFileSync(join(root, m[2]), "utf8"))({ currentScript: { dataset: { to: m[1] } }, querySelectorAll: () => [b] }, { pathname: "/x", search: "?a=1", set href(v) { at = v; } }); click({ preventDefault() {} }); } to[n] = at; }
  check("pages that differ only in where their language switch goes share its script, and each goes to its own", files.length === 4 + 2 && to.ask === "/zh/ask" && to.why === "/zh/why" && to.services === "/zh/services" && to.price === "/zh/pricing?a=1", JSON.stringify({ n: files.length, to }));
}
rmSync(dir, { recursive: true, force: true });
void readdirSync;
if (fails) { console.log(`\ntest:minify: ${fails} failed`); process.exit(1); }
console.log("\ntest:minify: all passed");
