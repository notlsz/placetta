// Cloudflare Pages output (2026-12-12): placetta.com moved off Vercel's Hobby plan after the team was paused.
// Reads vercel.json, the one source of truth for routes and headers, and writes into dist/:
//   _redirects    the static redirects and same-site rewrites (served by the CDN, no code runs)
//   _headers      the security and cache headers, one block a path
//   _routes.json  the only paths that run functions/[[path]].js: the app's fallback, region.json and the Supabase
//                 pass-throughs. Every other page is a static file and costs no CPU, the app's own page included.
// It also writes functions/_generated.js (the Supabase pass-throughs and the app's headers, which _headers does not
// reach where the function answers), and removes what Pages can't take on the free plan:
// any guide .md copy (20,000-file cap; scripts/agent-ready.mjs makes none since 2026-12-18) and any file over 25 MiB.
// Last, on the host, it keeps the app's files from the version that is live now (scripts/last-version.mjs).
// Run after `npm run build`: node scripts/cloudflare-pages.mjs. `npm run test:host` holds what it writes.
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { keepLast } from "./last-version.mjs";

/** What the free plan takes. One file more and the host refuses the whole deploy (docs/LESSONS.md, 2026-12-21). */
export const LIMIT = 20000;

// Vercel's path syntax to Pages': "/(.*)" and "/:path*" become a splat; ":name(regex)" loses its regex.
const toPages = (s) => s.replace(/\/\(\.\*\)$/, "/*").replace(/\/:[A-Za-z]\w*(\([^)]*\))?[*+]$/, "/*").replace(/:([A-Za-z]\w*)\([^)]*\)/g, ":$1");
const dest = (d, src) => d.replace(/\$1/g, ":splat").replace(/:([A-Za-z]\w*)\*/g, ":splat").replace(/:path\*$/, ":splat").replace(src.endsWith("/*") ? /:path$/ : /^$/, ":splat");
const external = (d) => /^https?:\/\//.test(d);
// Pages serves /about from about.html and /x/ from x/index.html by itself, and sends /about.html to /about.
// Rules that only restate that would loop, so they are left out.
const pretty = (src, d) => d === `${src}.html` || src === `${d}.html` || d === `${src.replace(/\/$/, "")}/index.html`;
const stripHtml = (d) => (external(d) ? d : d.replace(/\/index\.html$/, "/").replace(/\.html$/, ""));

/** _redirects, and the pass-throughs to Supabase the function makes. */
export function redirectsOf(v) {
  const lines = [], proxies = [];
  for (const r of v.redirects) {
    if (r.has) continue; // host rules (apex to www, the old vercel.app host) live in Cloudflare's redirect rules
    if (pretty(r.source, r.destination)) continue;
    const src = toPages(r.source);
    lines.push(`${src} ${stripHtml(dest(r.destination, src))} ${r.permanent ? 308 : 307}`);
  }
  for (const r of v.rewrites) {
    if (r.has) continue; // /mcp opened in a browser: handled in the function
    if (external(r.destination)) { proxies.push([r.source, r.destination]); continue; }
    if (pretty(r.source, r.destination)) continue;
    if (r.source.startsWith("/app/") || r.source.startsWith("/help/")) continue; // fallbacks: the function
    if (r.source.includes(":")) continue; // /customers/:slug is a folder Pages already serves
    lines.push(`${r.source} ${stripHtml(r.destination)} 200`);
  }
  return { lines, proxies };
}

/** _headers, and the headers the function sends itself. Vercel's "/((?!app/).*)" (every page but the app) becomes "/*",
 *  and "/app/*" detaches with "!" each header it sets itself, or Pages would send both (2026-12-24: the site's
 *  Cross-Origin-Opener-Policy lets a wallet open its window, the app's doesn't). */
export function headersOf(v) {
  // Pages keeps one block a path and drops an earlier one without a word (wrangler's constructHeaders), so what is said of
  // a path is gathered into one block, a header said twice as it was said last. Three "/*" blocks went out for twelve days
  // and only the third, one header long, was served (docs/LESSONS.md, 2026-12-24).
  const blocks = new Map(), common = {};
  const say = (src, unset, set) => {
    const b = blocks.get(src) ?? { unset: new Set(), set: new Map() };
    for (const k of unset) b.unset.add(k);
    for (const x of set) b.set.set(x.key.toLowerCase(), x);
    blocks.set(src, b);
  };
  let appOnly = {};   // every header the app's rule sets: the app's own, in place of the site's
  let siteCsp = "";
  blocks.set("/*", { unset: new Set(), set: new Map() }); // first, so "/app/*" detaches the site's CSP after it is set
  for (const h of v.headers) {
    if (h.has) continue; // one host's rule: Pages can't tell hosts apart here (the apex only redirects, and carries the site's own HSTS)
    if (h.source === "/(.*)") { for (const x of h.headers) common[x.key] = x.value; say("/*", [], h.headers); }
    else if (h.source === "/((?!app/).*)") { siteCsp = h.headers.find((x) => x.key === "Content-Security-Policy")?.value ?? ""; say("/*", [], h.headers); }
    else if (h.source === "/app/(.*)") { appOnly = Object.fromEntries(h.headers.map((x) => [x.key, x.value])); say("/app/*", h.headers.map((x) => x.key), h.headers); }
    // A narrower rule that sets one of the site-wide headers again takes it over: Pages would otherwise send both values
    // joined with a comma, and a browser keeps to both (/pull-list/ may ask for the camera, and may read the catalog of the
    // store a visitor types in; /run and the app may ask for the camera, to count a door; no other page may do either).
    else say(toPages(h.source), h.headers.filter((x) => (x.key in common && common[x.key] !== x.value) || x.key === "Content-Security-Policy").map((x) => x.key), h.headers);
  }
  const text = [...blocks].flatMap(([src, b]) => [src, ...[...b.unset].map((k) => `  ! ${k}`), ...[...b.set.values()].map((x) => `  ${x.key}: ${x.value}`)]).join("\n") + "\n";
  return { text, common, appOnly, siteCsp };
}

/** _routes.json. The app's page and everything it loads are static files, so one place answers for all of them and turns to
 *  a new version at once: the function turned up to three minutes after the files did, and the page it handed out meanwhile
 *  named files that were gone (docs/LESSONS.md, 2026-12-24). It still answers a link deeper into the app (/app/stores),
 *  with the last version's files kept for it (scripts/last-version.mjs). */
export function routesOf(proxies, files = []) {
  const include = ["/app/*", "/help/*", "/mcp", "/mcp/*", "/.well-known/*", ...proxies.map(([s]) => s.replace(/\/:[A-Za-z]\w*[*+]$/, "/*")).filter((s) => !s.startsWith("/mcp") && !s.startsWith("/.well-known"))];
  // Yandex and Naver read their verification files at the exact .html address, and Pages answers a .html address with a
  // redirect to the address without it, so those files go through the function, which answers 200 there (Dec 2026).
  // Keep this: both recheck ownership from time to time.
  include.push(...files.filter((f) => /^(yandex_[0-9a-f]+|naver[0-9a-f]+)\.html$/.test(f)).map((f) => "/" + f));
  return { version: 1, include: [...new Set(include)], exclude: ["/app/", "/app/assets/*", "/app/data/*", "/app/pdfjs/*", "/app/forms/*"] };
}

const filesIn = (d) => readdirSync(d, { recursive: true, withFileTypes: true }).filter((x) => x.isFile()).length;

async function main() {
  const root = new URL("..", import.meta.url).pathname, dist = join(root, "dist");
  const v = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  const { lines, proxies } = redirectsOf(v), { text, common, appOnly, siteCsp } = headersOf(v);
  writeFileSync(join(dist, "_redirects"), lines.join("\n") + "\n");
  writeFileSync(join(dist, "_headers"), text);
  writeFileSync(join(dist, "_routes.json"), JSON.stringify(routesOf(proxies, readdirSync(dist)), null, 2) + "\n");
  writeFileSync(join(root, "functions", "_generated.js"), `// Written by scripts/cloudflare-pages.mjs from vercel.json. Do not edit.
export const PROXIES = ${JSON.stringify(proxies, null, 2)};
export const COMMON_HEADERS = ${JSON.stringify(common, null, 2)};
export const APP_CSP = ${JSON.stringify(appOnly["Content-Security-Policy"] ?? "")};
export const APP_HEADERS = ${JSON.stringify(appOnly, null, 2)};
export const SITE_CSP = ${JSON.stringify(siteCsp)};
`);

  // What the free plan won't take
  let removed = 0;
  const walk = (d) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      const s = statSync(p);
      if (s.isDirectory()) walk(p);
      else if ((p.startsWith(join(dist, "guides")) && n.endsWith(".md")) || s.size > 25 * 1024 * 1024) { rmSync(p); removed++; if (s.size > 25 * 1024 * 1024) console.warn(`over 25 MiB, left out: ${p.slice(dist.length)}`); }
    }
  };
  walk(dist);
  const count = filesIn(dist);
  console.log(`cloudflare: ${lines.length} redirects, ${proxies.length} pass-throughs, ${removed} files left out, ${count} files`);
  if (count > LIMIT) { console.error("over the free plan's 20,000 files"); process.exit(1); }

  // The files of the version this one replaces, in the room that is left short of the last twenty places, so they are never
  // what a deploy is refused for: only on the host's own build of the live branch, or from an address named by hand
  // (PLACETTA_LIVE, for trying it here).
  const live = process.env.PLACETTA_LIVE || (process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH === "main" ? "https://placetta.pages.dev" : "");
  if (live) {
    const r = await keepLast({ dir: join(dist, "app", "assets"), live, room: LIMIT - 20 - count });
    console.log(`cloudflare: ${r.kept} files kept from the live version${r.left ? `, ${r.left} left out for room` : ""}${r.missed ? `, ${r.missed} not found` : ""}${r.why ? ` (${r.why})` : ""}, ${filesIn(dist)} files`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
