/* What production serves beside the app, from site/: the names at the site's root the app's own page needs.

   One list, read from the page (2026-12-22): index.html began loading /track.js on Dec 21, the sample walk's own
   server and the dev server each kept a list by hand that did not hold it, and the nightly walk counted its 404 on
   every flow, 66 findings over one real one. The same had happened with /locale.js on Dec 9. So the list is what the
   page asks for: every root path in index.html's src= and href= that site/ holds, and what those scripts fetch in
   turn (the fonts' folder, hant.js's dictionary in vendor/, locale.js's catalog in i18n/). The sample walk
   (scripts/qa-walk.mjs --serve-sample) and the dev server (vite.config.ts) both serve exactly this. */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Loaded by the scripts below at run time, so no tag in the page names them. */
const FETCHED = ["hant.js", "vendor", "locale.js", "i18n"];

/** The top-level names under site/ to serve beside the app: files and folders. */
export function besideApp(root) {
  const page = readFileSync(join(root, "index.html"), "utf8");
  const asked = [...page.matchAll(/\b(?:src|href)="\/([^"/?#]+)/g)].map(m => m[1]);
  return [...new Set([...asked, ...FETCHED])].filter(n => existsSync(join(root, "site", n)));
}
