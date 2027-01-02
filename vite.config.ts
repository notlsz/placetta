import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { minifySite } from "./scripts/minify-site.mjs";
import { besideApp } from "./scripts/beside-app.mjs";
import { fastSite } from "./scripts/fast-site.mjs";
import { cleanLinks } from "./scripts/clean-links.mjs";
import { known } from "./scripts/known.mjs";
import { pack, packOf, PACKS } from "./src/forms/charMaps.ts";
import { defineConfig, type Plugin } from "vite";
import type { Plugin as PostcssPlugin } from "postcss";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

/** The website (site/: the landing page and legal pages) goes at the root of dist/, next to the app in dist/app/. */
const website = (): Plugin => ({
  name: "placetta-website",
  apply: "build",
  closeBundle() { if (existsSync("site")) { cpSync("site", "dist", { recursive: true }); externalizeScripts("dist"); noGoogleFonts("dist"); minifySite("dist"); fastSite("dist"); cleanLinks("dist"); } },
});

/** The website's CSP allows scripts from the site itself only (no 'unsafe-inline', vercel.json), so every inline
 *  <script> in the built pages becomes a file named by its content's hash (/js/inline/<hash>.js) and the page loads it
 *  from there, in the same place, so it runs in the same order. Authors keep writing inline scripts; JSON-LD and other
 *  data blocks stay inline (they never run). Inline event handlers aren't allowed: the build fails on one.
 *  A script that differs from page to page only in the table it begins with (`(function(){var to={…};`, the addresses a
 *  page's language switch goes to) is one file for all of them, and each page hands it its own table: 17 files were 17
 *  addresses and the same 300 letters (2027-01-01; the host takes 20,000 files, scripts/host-test.mjs). */
const TABLE = /^(\(function\(\)\{var to=)(\{[^{}']*\})(;)/;
export function externalizeScripts(root: string) {
  const out = join(root, "js", "inline"), made = new Set<string>();
  const walk = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? (p === join(root, "app") ? [] : walk(p)) : p.endsWith(".html") ? [p] : []; });
  for (const file of walk(root)) {
    const html = readFileSync(file, "utf8");
    if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(html.replace(/<script\b[\s\S]*?<\/script>/gi, ""))) throw new Error(`${file}: an inline event handler (onclick= and the like) is blocked by the CSP; attach it from a script instead`);
    const next = html.replace(/<script\b(?![^>]*\bsrc\s*=)([^>]*)>([\s\S]*?)<\/script>/gi, (m, attrs: string, body: string) => {
      if (/\btype\s*=\s*["']?(application\/(ld\+)?json|text\/template|importmap|speculationrules)/i.test(attrs) || !body.trim()) return m;
      const t = TABLE.exec(body), table = t && t[2].replace(/([{,]\s*)(\w+):/g, '$1"$2":');
      if (table) { JSON.parse(table); attrs += ` data-to='${table}'`; body = body.replace(TABLE, "$1JSON.parse(document.currentScript.dataset.to)$3"); }
      const name = createHash("sha256").update(body).digest("hex").slice(0, 20) + ".js";
      if (!made.has(name)) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, name), body); made.add(name); }
      return `<script${attrs} src="/js/inline/${name}"></script>`;
    });
    if (next !== html) writeFileSync(file, next);
  }
  return made.size;
}

/** The fonts are served from the site itself (site/fonts, written by npm run fonts from the @fontsource packages), not
 *  Google Fonts: no third party sees each visit, and the CSP allows fonts and styles from the site only. Every page
 *  links /fonts/fonts.css; the build fails if a page, stylesheet or script in dist/ still points at a Google Fonts host. */
export function noGoogleFonts(root: string) {
  const walk = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : /\.(html|css|js)$/.test(p) ? [p] : []; });
  const bad = walk(root).filter(f => /fonts\.(googleapis|gstatic)\.com/.test(readFileSync(f, "utf8")));
  if (bad.length) throw new Error(`These files load fonts from Google, which sees every visitor's address; link /fonts/fonts.css instead (npm run fonts):\n  ${bad.slice(0, 10).join("\n  ")}`);
  if (!existsSync(join(root, "fonts", "fonts.css"))) throw new Error(`${root}/fonts/fonts.css is missing: run npm run fonts`);
}
const BESIDE = besideApp(process.cwd());
/** In dev (npm run dev, the app at /app/), /fonts/ is served from site/fonts, as the site serves it in production. */
const devFonts = (): Plugin => ({
  name: "placetta-dev-fonts",
  apply: "serve",
  configureServer(server) {
    // /hant.js and its dictionary (vendor/), and /locale.js and its catalog (i18n/), as the site serves them in production
    // (src/hant.tsx, src/locale.ts)
    server.middlewares.use((req, res, next) => {
      const path = decodeURIComponent((req.url ?? "/").split("?")[0]);
      // which names: the ones the app's page asks for (scripts/beside-app.mjs; 2026-12-22, /track.js was in neither list)
      if (path.startsWith("/fonts/") || !BESIDE.includes(path.split("/")[1])) return next();
      const file = join("site", path);
      // and the pictures those scripts draw (2026-12-23: snow.js, added by Home at run time, asks for /img/snow/)
      const kind = ({ js: "text/javascript; charset=utf-8", json: "application/json; charset=utf-8", webp: "image/webp", png: "image/png", jpg: "image/jpeg", avif: "image/avif", svg: "image/svg+xml" } as Record<string, string>)[file.split(".").pop() ?? ""];
      if (path.includes("..") || !kind || !existsSync(file) || !statSync(file).isFile()) return next();
      res.setHeader("Content-Type", kind);
      res.end(readFileSync(file));
    });
    server.middlewares.use("/fonts", (req, res, next) => {
      const path = decodeURIComponent((req.url ?? "/").split("?")[0]);
      const file = join("site", "fonts", path);
      if (path.includes("..") || !existsSync(file) || !statSync(file).isFile()) return next();
      res.setHeader("Content-Type", file.endsWith(".css") ? "text/css" : file.endsWith(".woff2") ? "font/woff2" : "text/plain; charset=utf-8");
      res.end(readFileSync(file));
    });
  },
});

/** pdf.js's image decoders, standard fonts and character maps, next to the app (pdfjs/), for drawing the filled forms' pages
 *  (src/forms/render.ts). Without them a form still draws, minus the odd scanned image. Not in the one-file build. */
/** The character maps a PDF may name: the format's own list (ISO 32000-2, table 116), the 2004 pair Japanese software writes, and pdf.js's four that turn a
 *  character's number into Unicode. 65 of its 168: the host takes 20,000 files, and nobody's PDF can ask for the rest (docs/LESSONS.md, 2026-12-27). Packed by set of characters
 *  into four files (src/forms/charMaps.ts). */
const NAMED = new Set("GB-EUC-H GB-EUC-V GBpc-EUC-H GBpc-EUC-V GBK-EUC-H GBK-EUC-V GBKp-EUC-H GBKp-EUC-V GBK2K-H GBK2K-V UniGB-UCS2-H UniGB-UCS2-V UniGB-UTF16-H UniGB-UTF16-V B5pc-H B5pc-V HKscs-B5-H HKscs-B5-V ETen-B5-H ETen-B5-V ETenms-B5-H ETenms-B5-V CNS-EUC-H CNS-EUC-V UniCNS-UCS2-H UniCNS-UCS2-V UniCNS-UTF16-H UniCNS-UTF16-V 83pv-RKSJ-H 90ms-RKSJ-H 90ms-RKSJ-V 90msp-RKSJ-H 90msp-RKSJ-V 90pv-RKSJ-H Add-RKSJ-H Add-RKSJ-V EUC-H EUC-V Ext-RKSJ-H Ext-RKSJ-V H V UniJIS-UCS2-H UniJIS-UCS2-V UniJIS-UCS2-HW-H UniJIS-UCS2-HW-V UniJIS-UTF16-H UniJIS-UTF16-V UniJIS2004-UTF16-H UniJIS2004-UTF16-V KSC-EUC-H KSC-EUC-V KSCms-UHC-H KSCms-UHC-V KSCms-UHC-HW-H KSCms-UHC-HW-V KSCpc-EUC-H UniKS-UCS2-H UniKS-UCS2-V UniKS-UTF16-H UniKS-UTF16-V Adobe-GB1-UCS2 Adobe-CNS1-UCS2 Adobe-Japan1-UCS2 Adobe-Korea1-UCS2".split(" "));
const pdfjsAssets = (): Plugin => ({
  name: "placetta-pdfjs-assets",
  apply: "build",
  generateBundle() {
    const root = "node_modules/pdfjs-dist/", terms: string[] = [];   // (the licenses these come under, all in one file: nine files of the host's 20,000 said them one by one)
    for (const dir of ["wasm", "standard_fonts", "cmaps"]) {   // cmaps: Chinese, Japanese and Korean PDFs that name a standard character map (src/forms/render.ts)
      if (!existsSync(root + dir)) continue;
      for (const f of readdirSync(root + dir)) {
        if (/^quickjs/.test(f) || f.endsWith(".bcmap")) continue;   // (quickjs: the PDF scripting engine, never used here; a map goes into its set's file below)
        if (f.startsWith("LICENSE")) { terms.push(`${dir}/${f}\n${"=".repeat(60)}\n\n${readFileSync(root + dir + "/" + f, "utf8").trim()}\n`); continue; }
        this.emitFile({ type: "asset", fileName: `pdfjs/${dir}/${f}`, source: readFileSync(root + dir + "/" + f) });
      }
    }
    for (const set of PACKS) this.emitFile({ type: "asset", fileName: `pdfjs/cmaps/${set}.maps`, source: pack([...NAMED].filter(n => packOf(n) === set).map(n => [n, new Uint8Array(readFileSync(`${root}cmaps/${n}.bcmap`))])) });
    if (terms.length) this.emitFile({ type: "asset", fileName: "pdfjs/LICENSES.txt", source: terms.join("\n\n") });
  },
});

/** Modules that hold Odelia's instructions, her tool definitions, the filing playbooks or the server's own run loop.
 *  They are bundled into the server (scripts/build-agent.mjs: agent-run, the monitor, the MCP server) and never into
 *  what a browser loads. Listed in docs/SECURITY.md; a new server-only module goes here too. */
export const SERVER_ONLY = [
  /\/src\/live\.ts$/, /\/src\/harness\.ts$/, /\/src\/serverRun\.ts$/, /\/src\/held\.ts$/, /\/src\/localAgent\.ts$/, /\/src\/nextPath\.ts$/,
  /\/src\/filingPlaybooks\//, /\/src\/sellerTemplates\.ts$/, /\/src\/openingScript\.ts$/, /\/src\/server\//, /\/src\/prompt\//, /\/supabase\/functions\//,
];
/** Fails the build when the app's module graph reaches a server-only module (unless this is a local agent build). A
 *  type-only import is fine: TypeScript erases it, so it never reaches the graph. */
const serverOnly = (local: boolean): Plugin => ({
  name: "placetta-server-only",
  apply: "build",
  buildEnd(err) {
    if (err || local) return;
    const hits = [...this.getModuleIds()].map(id => id.split("?")[0].replace(/\\/g, "/")).filter(id => !id.includes("/node_modules/") && SERVER_ONLY.some(r => r.test(id)));
    // shared on purpose, with no secret, prompt or model choice in them: the stream parser, the injection scorer, the
    // address check, the public price list, the connected-apps catalog, the credential patterns and cache pricing
    // shares, dictation's put-back of the business's words with its sound keys (wordsnap, phonetic), what a guest's card
    // earns and when (cards), and the link that opens a page at its sentence (web/link)
    const bad = hits.filter(id => !/\/supabase\/functions\/_shared\/(stream|injection|mail_secrets|reach|stripe_catalog|mcp_catalog|secrets|cache_rates|wordsnap|phonetic|cards|web\/link)\.ts$/.test(id));
    if (bad.length) {
      const who = bad.map(id => { const by = this.getModuleInfo(id)?.importers ?? []; return `  ${id.replace(process.cwd(), "")}  (imported by ${by.map(b => b.replace(process.cwd(), "")).join(", ") || "?"})`; });
      this.error(`Server-only code in the browser build. These hold Odelia's instructions, tools or playbooks and must never ship (docs/SECURITY.md):\n${who.join("\n")}\nImport only types from them (import type), or move what the app needs into a browser-safe module such as src/agentCore.ts.`);
    }
  },
});

/** One stylesheet, in the order src/main.tsx and src/appStyles.ts name (docs/LESSONS.md, 2026-12-23). The app's code comes in
 *  parts, and a component's own `import "./x.css"` would carry the sheet off into its part, ahead of or after sheets it
 *  has to follow: in the build that line is dropped wherever the list already has the sheet. */
const oneSheet = (): Plugin => ({
  name: "placetta-one-sheet",
  apply: "build",
  enforce: "pre",
  transform(code, id) {
    const file = id.split("?")[0].replace(/\\/g, "/"), at = file.lastIndexOf("/src/");
    if (at < 0 || !/\.tsx?$/.test(file) || /\/src\/(main|appStyles)\.tsx?$/.test(file) || !code.includes(".css\"")) return null;
    const listed = new Set([...readFileSync("src/main.tsx", "utf8").matchAll(/^import "\.\/([^"]+\.css)"/gm), ...readFileSync("src/appStyles.ts", "utf8").matchAll(/^import "\.\/([^"]+\.css)"/gm)].map(m => m[1]));
    const dir = file.slice(at + 5).split("/").slice(0, -1);
    const out = code.replace(/^import "(\.[^"]+\.css)";?/gm, (m, p: string) => {
      const parts = [...dir]; for (const x of p.split("/")) if (x === "..") parts.pop(); else if (x !== ".") parts.push(x);
      return listed.has(parts.join("/")) ? "" : m;
    });
    return out === code ? null : { code: out, map: null };
  },
});

/** Safari on a phone: a height in vh is the screen with its toolbar hidden, so 100vh reaches under the toolbar that is
 *  showing, and a menu set to 60vh runs off the bottom (scripts/phone-check.mjs, Dec 4). Every height, min-height and
 *  max-height written in vh gets a twin in dvh right after it: what shows now. A browser without dvh keeps the first. */
export const dvhTwin = (): PostcssPlugin => ({
  postcssPlugin: "placetta-dvh",
  Declaration(d) {
    if (!/^(min-|max-)?height$/.test(d.prop) || !/\d(\.\d+)?vh\b/.test(d.value)) return;
    const next = d.next();
    if (next?.type === "decl" && next.prop === d.prop && /\ddvh\b/.test(next.value)) return;
    d.cloneAfter({ value: d.value.replace(/(\d(?:\.\d+)?)vh\b/g, "$1dvh") });
  },
});

// `npm run build`: the whole site for production. The website at /, the app at /app/ (one origin, so the
//   website's "Get my plan" answers carry straight into the app).
// `npm run build:single`: the app inlined into one HTML file (the shareable preview and the sample demo).
//
// __LOCAL_AGENT__ (src/env.d.ts, src/localAgent.ts): the whole agent in the browser, for local development. On under
// `vite` (npm run dev) and when PLACETTA_LOCAL_AGENT=1 is set; off in every other build, so the production bundle and
// the one-file build carry none of Odelia's instructions, tools or playbooks (npm run test:leak).
// serverOnly(): the build fails if anything the browser loads imports a server-only module (docs/SECURITY.md).
// KEPT: what lasts from one version to the next, in files of its own. A file is named by its content, and the names of the files
// it imports are part of that: the four small modules the forms library needs lived in the app's first file, which every version
// changes, so every version sent everyone the whole library again (790 KB, a third of the app; docs/LESSONS.md, 2026-12-27).
const KEPT = [
  { name: "react", test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
  { name: "base", test: /[\\/]src[\\/](bi|zhFold|legalVersion|geo[\\/](gazetteer|subdivisionCodes))\.ts$/ },
  { name: "supabase", test: /[\\/]node_modules[\\/](@supabase|tslib)[\\/]/ },
  // the small modules everything reads, in one file and not in nine (the host counts files: npm run test:host)
  { name: "kit", test: /[\\/]src[\\/](time|count|personName|spend|letters|counties|core|model|siteFile|hant|consent|Picker|uiBase)\.tsx?$|preload-helper/ },
  // what is made when somebody asks for a paper (a PDF, a sheet), in one file and not in five, for the same reason. Only modules that
  // bring next to nothing with them: a group takes in all that its modules import, and with the weekly report in it this one was 3.6 MB
  { name: "papers", test: /[\\/]src[\\/](answerSheet|pdfDoc|signingPdf|xlsx|forms[\\/]render)\.ts$/ },
  { name: "drawn", test: /[\\/]node_modules[\\/](bot-avatars|border-beam)[\\/]/ },
  { name: "glow", test: /[\\/]node_modules[\\/](voice-glow|thinking-orbs)[\\/]/ },
  { name: "terms", test: /[\\/]src[\\/]legal\.ts$/ },
  { name: "rounds", test: /[\\/]src[\\/]inspections[\\/]data[\\/]/ },
];
// known(): what the app would work out again at every start from the same lists, worked out here and written in (scripts/known.mjs).
export default defineConfig(async ({ mode, command }) => {
  const local = command === "serve" || process.env.PLACETTA_LOCAL_AGENT === "1";
  const define = { __LOCAL_AGENT__: JSON.stringify(local), __PLACETTA_PUBLIC_BUNDLE__: JSON.stringify(!local), ...(command === "build" ? await known() : {}) };
  const guard = serverOnly(define.__LOCAL_AGENT__ === "true");
  const css = { postcss: { plugins: [dvhTwin()] } };
  return mode === "single"
    ? { define, css, plugins: [oneSheet(), react(), viteSingleFile(), guard], build: { outDir: "dist-single" } }
    : { define, css, base: "/app/", plugins: [oneSheet(), react(), website(), pdfjsAssets(), devFonts(), guard], build: { outDir: "dist/app", emptyOutDir: true, sourcemap: false, rolldownOptions: { output: { codeSplitting: { groups: KEPT } } } } };
});
