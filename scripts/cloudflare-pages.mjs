// Cloudflare Pages output (2026-12-12): placetta.com moved off Vercel's Hobby plan after the team was paused.
// Reads vercel.json, the one source of truth for routes and headers, and writes into dist/:
//   _redirects    the static redirects and same-site rewrites (served by the CDN, no code runs)
//   _headers      the security and cache headers
//   _routes.json  the only paths that run functions/[[path]].js: the app's fallback, region.json and the Supabase
//                 pass-throughs. Every other page is a static file and costs no CPU.
// It also writes functions/_generated.js (the Supabase pass-throughs and the app's headers, which _headers does not
// reach because functions answer those paths), and removes what Pages can't take on the free plan:
// any guide .md copy (20,000-file cap; scripts/agent-ready.mjs makes none since 2026-12-18) and any file over 25 MiB.
// Run after `npm run build`: node scripts/cloudflare-pages.mjs
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dist = join(root, "dist");
const v = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));

// Vercel's path syntax to Pages': "/(.*)" and "/:path*" become a splat; ":name(regex)" loses its regex.
const toPages = (s) => s.replace(/\/\(\.\*\)$/, "/*").replace(/\/:[A-Za-z]\w*(\([^)]*\))?[*+]$/, "/*").replace(/:([A-Za-z]\w*)\([^)]*\)/g, ":$1");
const dest = (d, src) => d.replace(/\$1/g, ":splat").replace(/:([A-Za-z]\w*)\*/g, ":splat").replace(/:path\*$/, ":splat").replace(src.endsWith("/*") ? /:path$/ : /^$/, ":splat");
const external = (d) => /^https?:\/\//.test(d);
// Pages serves /about from about.html and /x/ from x/index.html by itself, and sends /about.html to /about.
// Rules that only restate that would loop, so they are left out.
const pretty = (src, d) => d === `${src}.html` || src === `${d}.html` || d === `${src.replace(/\/$/, "")}/index.html`;
const stripHtml = (d) => (external(d) ? d : d.replace(/\/index\.html$/, "/").replace(/\.html$/, ""));

const lines = [];
for (const r of v.redirects) {
  if (r.has) continue; // host rules (apex to www, the old vercel.app host) live in Cloudflare's redirect rules
  if (pretty(r.source, r.destination)) continue;
  const src = toPages(r.source);
  lines.push(`${src} ${stripHtml(dest(r.destination, src))} ${r.permanent ? 308 : 307}`);
}
const fnPrefixes = []; // pass-throughs to Supabase, and fallbacks a function handles
const proxies = [];
for (const r of v.rewrites) {
  if (r.has) continue; // /mcp opened in a browser: handled in the function
  if (external(r.destination)) { proxies.push([r.source, r.destination]); continue; }
  if (pretty(r.source, r.destination)) continue;
  if (r.source.startsWith("/app/") || r.source.startsWith("/help/")) continue; // fallbacks: the function
  if (r.source.includes(":")) continue; // /customers/:slug is a folder Pages already serves
  lines.push(`${r.source} ${stripHtml(r.destination)} 200`);
}
writeFileSync(join(dist, "_redirects"), lines.join("\n") + "\n");

// _headers: Vercel's "/((?!app/).*)" (every page but the app) becomes "/*", and "/app/*" detaches with "!" each header it
// sets itself, or Pages would send both (2026-12-24: the site's Cross-Origin-Opener-Policy lets a wallet open its window,
// the app's doesn't).
const blocks = [];
let appCsp = "";
let appOnly = {};   // every header the app's rule sets: the app's own, in place of the site's
let siteCsp = "";
const common = {};
for (const h of v.headers) {
  let src = h.source;
  const rows = h.headers.map((x) => `  ${x.key}: ${x.value}`);
  if (src === "/(.*)") { for (const x of h.headers) common[x.key] = x.value; src = "/*"; }
  else if (src === "/((?!app/).*)") { siteCsp = h.headers.find((x) => x.key === "Content-Security-Policy")?.value ?? ""; src = "/*"; }
  else if (src === "/app/(.*)") { appCsp = h.headers.find((x) => x.key === "Content-Security-Policy")?.value ?? ""; src = "/app/*"; for (const x of h.headers) { appOnly[x.key] = x.value; rows.unshift(`  ! ${x.key}`); } }
  else {
    // A narrower rule that sets one of the site-wide headers again takes it over: Pages would otherwise send both values
    // joined with a comma, and a browser keeps to both (/pull-list/ may ask for the camera, and may read the catalog of the
    // store a visitor types in; no other page may do either).
    for (const x of h.headers) if ((x.key in common && common[x.key] !== x.value) || x.key === "Content-Security-Policy") rows.unshift(`  ! ${x.key}`);
    src = toPages(src);
  }
  blocks.push([src, rows]);
}
// every "/*" rule first, so "/app/*" detaches the site CSP after it is set
blocks.sort((a, b) => (a[0] === "/*" ? 0 : 1) - (b[0] === "/*" ? 0 : 1));
const hdr = blocks.flatMap(([src, rows]) => [src, ...rows]);
writeFileSync(join(dist, "_headers"), hdr.join("\n") + "\n");

const include = ["/app/*", "/help/*", "/mcp", "/mcp/*", "/.well-known/*", ...proxies.map(([s]) => s.replace(/\/:[A-Za-z]\w*[*+]$/, "/*")).filter((s) => !s.startsWith("/mcp") && !s.startsWith("/.well-known"))];
// Yandex and Naver read their verification files at the exact .html address, and Pages answers a .html address with a
// redirect to the address without it, so those files go through the function, which answers 200 there (Dec 2026).
// Keep this: both recheck ownership from time to time.
include.push(...readdirSync(dist).filter((f) => /^(yandex_[0-9a-f]+|naver[0-9a-f]+)\.html$/.test(f)).map((f) => "/" + f));
writeFileSync(join(dist, "_routes.json"), JSON.stringify({ version: 1, include: [...new Set(include)], exclude: ["/app/assets/*", "/app/pdfjs/*", "/app/forms/*"] }, null, 2) + "\n");

writeFileSync(join(root, "functions", "_generated.js"), `// Written by scripts/cloudflare-pages.mjs from vercel.json. Do not edit.
export const PROXIES = ${JSON.stringify(proxies, null, 2)};
export const COMMON_HEADERS = ${JSON.stringify(common, null, 2)};
export const APP_CSP = ${JSON.stringify(appCsp)};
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
let count = 0;
const countAll = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? countAll(p) : count++; } };
countAll(dist);
console.log(`cloudflare: ${lines.length} redirects, ${proxies.length} pass-throughs, ${removed} files left out, ${count} files`);
if (count > 20000) { console.error("over the free plan's 20,000 files"); process.exit(1); }
