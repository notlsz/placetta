import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";

/** Every link on the built site names the page itself (vite.config.ts, on dist/ only, after fast-site; docs/LESSONS.md,
 *  2026-12-23). The pages are written with links to files (/pricing.html), and Cloudflare Pages answers a file's address
 *  with a redirect to the page's (/pricing), so six in ten of the site's links sent a search engine to a redirect, and
 *  Search Console filled with "Page with redirect" while 8,220 real pages waited to be read. This writes:
 *    /pricing.html, /help/x, /guides          → /pricing, /help/x/, /guides/ (whichever of them is the page)
 *    an address vercel.json moved for good    → where it moved
 *    ?script=hans, ?script=hant               → #script=…, so choosing a script never makes a second address of a page
 *                                               (site/hant.js reads both), and 繁體 goes to the page published in it
 *    /visas.html?to=al                        → /visas#to=al, for the same reason (site/visas.js reads both)
 *    on a Traditional page, /zh and /zh/x     → its own Traditional page, where there is one
 *    /faq, /how-it-works, /sample-plan        → the home page's section: each is the home page under another address
 *  Links to other sites, to the app and to files are left alone. */
const ORIGIN = "https://www.placetta.com";
/** Addresses vercel.json answers with the home page, for its menu: a link names the section (its id in site/index.html). */
export const SECTIONS = { "/how-it-works": "how", "/faq": "faq", "/sample-plan": "sample" };
const KEEP = /<(script|style|template|noscript|textarea)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi;

export function linker(files, moved = new Map()) {
  const has = (p) => files.has(p);
  /** the page's own address, or "" when nothing is there */
  const page = (p, hops = 0) => {
    let d = p; try { d = decodeURI(p); } catch { /* as written */ }
    const bare = d.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (d === "/" || (bare.endsWith("/") && has(`${bare}index.html`))) return p.replace(/\/index\.html$/, "/");
    if (has(`${bare}.html`)) return p.replace(/\.html$/, "");
    if (has(`${bare}/index.html`)) return p.replace(/\.html$/, "") + "/";
    const to = moved.get(d) ?? moved.get(bare) ?? moved.get(`${bare}.html`);
    return to && hops < 4 ? page(to, hops + 1) : "";
  };
  return (href, at, hant = false) => {
    const raw = href.replace(/&amp;/g, "&"), own = raw.startsWith(`${ORIGIN}/`);
    if (/^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw) && !own) return href;
    const m = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(own ? raw.slice(ORIGIN.length) : raw);
    const path = !m[1] ? at : m[1].startsWith("/") ? m[1] : posix.join(posix.dirname(at.endsWith("/") ? `${at}x` : at), m[1]);
    if (/^\/(app|api|trip)(\/|$)/.test(path)) return href;
    if (SECTIONS[path] && !m[2] && !m[3]) return `${own ? ORIGIN : ""}/#${SECTIONS[path]}`;
    let to = m[1] ? page(path) : page(at);
    if (!to) return href;
    const q = new URLSearchParams(m[2] ?? ""), script = q.get("script"), dest = q.get("to"); let hash = m[3] ?? "";
    if (script === "hans" || script === "hant") {
      q.delete("script"); hash = `#script=${script}`;
      const twin = page(to.replace(/^\/guides\/zh(?=\/|$)/, "/guides/zh-hant").replace(/^\/zh(?=\/|$)/, "/zh-hant"));
      if (script === "hant" && twin) to = twin;
    } else if (hant && /^\/zh(\/|$)/.test(to)) to = page(to.replace(/^\/zh/, "/zh-hant")) || to;
    if (dest && to === "/visas") { hash = `#${q}`; for (const k of [...q.keys()]) q.delete(k); }
    if (!m[1] && !q.size && to === page(at) && hash) return hash;   // this page, another script
    const out = `${own ? ORIGIN : ""}${to}${q.size ? (m[2] && !script ? m[2] : `?${q}`) : ""}${hash}`;
    return out === raw ? href : out.replace(/&/g, "&amp;");
  };
}

/** The redirects vercel.json names one address at a time (not by host, not by pattern). */
export const movedIn = (config) => new Map((config.redirects ?? []).filter((r) => !r.has && !/[:*(]/.test(r.source) && r.destination.startsWith("/")).map((r) => [r.source, r.destination]));

export function cleanLinks(root, config = JSON.parse(readFileSync("vercel.json", "utf8"))) {
  const files = new Set(), walk = (dir, at) => { for (const d of readdirSync(dir, { withFileTypes: true })) d.isDirectory() ? walk(join(dir, d.name), `${at}${d.name}/`) : files.add(at + d.name); };
  walk(root, "/");
  const link = linker(files, movedIn(config)); let changed = 0, pages = 0;
  for (const f of files) {
    if (/^\/(app|trip|email)\//.test(f)) continue;
    const file = join(root, f);
    if (f.endsWith(".html")) {
      const src = readFileSync(file, "utf8"), kept = [], at = f.replace(/\/index\.html$/, "/").replace(/\.html$/, ""), hant = /<html\b[^>]*\blang="zh-Hant"/.test(src);
      let s = src.replace(KEEP, (m) => `\u0000${kept.push(m) - 1}\u0000`);
      s = s.replace(/(<a\b[^>]*?\shref=")([^"]*)(")/gi, (m, a, href, z) => { const to = link(href, at, hant); if (to !== href) changed++; return a + to + z; });
      s = s.replace(/(\sdata-legal="[^"]*?)\.html(?=")/g, "$1");   // legal.js and landing.js write these into the links
      s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[i]);
      if (s !== src) { writeFileSync(file, s); pages++; }
    } else if (/^\/([\w.-]+|guides\/[\w.-]+|js\/inline\/[\w.-]+)\.js$/.test(f)) {
      // links a script writes into the page: href="/guides/…/x.html" in its strings and templates
      const src = readFileSync(file, "utf8"), s = src.replace(/((?:href|data-legal)=\\?["'])(\/?(?!\/)[^"'\s<>:]*?)\.html(?=\\?["'#?])/g, "$1$2").replace(/(\$\{[^{}]*\})\.html(?=["#?])/g, "$1");
      if (s !== src) writeFileSync(file, s);
    }
  }
  console.log(`links: ${changed} on ${pages} pages now name the page itself`);
  return { changed, pages };
}
