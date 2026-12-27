/* What production serves beside the app, from site/: the names at the site's root the app's own page needs.

   One list, read from the page (2026-12-22): index.html began loading /track.js on Dec 21, the sample walk's own
   server and the dev server each kept a list by hand that did not hold it, and the nightly walk counted its 404 on
   every flow, 66 findings over one real one. The same had happened with /locale.js on Dec 9. So the list is what the
   page asks for: every root path in index.html's src= and href= that site/ holds, and what those scripts fetch in
   turn (the fonts' folder, hant.js's dictionary in vendor/, locale.js's catalog in i18n/). The sample walk
   (scripts/qa-walk.mjs --serve-sample) and the dev server (vite.config.ts) both serve exactly this.

   And from the app's own code (2026-12-23): Home began adding /snow.js at run time on Dec 23 (src/Snow.tsx), a tag no
   page holds, and the walk counted its 404 on every flow that opens Home, two days after /track.js. So the list also
   holds every root path the app's sources give a script (`.src = "/name"`), and every folder of the site those
   scripts name in turn (snow.js draws /img/snow/, locale.js reads /i18n/ and /vendor/). */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/** Kept by name for what no scan can read: hant.js builds its dictionary's path from two strings (base + "vendor/..."). The rest are found in the code too. */
const FETCHED = ["hant.js", "vendor", "locale.js", "i18n"];

const sources = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? sources(p) : /\.tsx?$/.test(f) ? [p] : []; });

/** The root paths the app's own code gives a script at run time: `s.src = "/snow.js"`, or siteFile("/snow.js") (src/siteFile.ts). */
export function addedByApp(root) {
  return [...new Set(sources(join(root, "src")).flatMap(f => [...readFileSync(f, "utf8").matchAll(/\.src\s*=\s*(?:siteFile\(\s*)?["'`]\/([^"'`/?#]+)/g)].map(m => m[1])))];
}

/** The top-level names under site/ to serve beside the app: files and folders. */
export function besideApp(root) {
  const page = readFileSync(join(root, "index.html"), "utf8");
  const held = n => existsSync(join(root, "site", n));
  const asked = [...page.matchAll(/\b(?:src|href)="\/([^"/?#]+)/g)].map(m => m[1]);
  const first = [...new Set([...asked, ...addedByApp(root), ...FETCHED])].filter(held);
  // what those scripts name in turn: "/img/snow/run-<mark>.webp" asks for img
  const inTurn = first.filter(n => n.endsWith(".js") && statSync(join(root, "site", n)).isFile())
    .flatMap(n => [...readFileSync(join(root, "site", n), "utf8").matchAll(/["'`]\/([A-Za-z0-9._-]+)\//g)].map(m => m[1]));
  return [...new Set([...first, ...inTurn])].filter(held);
}
