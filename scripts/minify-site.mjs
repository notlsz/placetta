import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Script } from "node:vm";
import { transformSync } from "esbuild";

/** The website's own stylesheets and scripts ship without their comments and spacing (vite.config.ts runs this on dist/
 *  after copying site/ into it; `npm run test:minify` holds what it must keep). site/ is written to be read:
 *  landing.css is 433 KB with 49 KB of notes, landing.js 490 KB, and Vercel compresses on the fly at a low setting, so
 *  a phone waited for 97 KB of stylesheet before it drew anything (measured 2026-12-10: unused bytes were the
 *  largest item Lighthouse listed on the landing). Only dist/ changes; site/ stays as written, and every check that
 *  reads site/ reads the same files as before.
 *  Names are never shortened: these are classic scripts, whose top-level functions are globals that pages and other
 *  scripts call, and esbuild renamed 124 of landing.js's 125 when asked to shorten names (tried 2026-12-10; keeping
 *  them costs 4 KB). Syntax is kept at ES2020, what the scripts are written in. A file esbuild can't read, or whose
 *  result doesn't parse, ships as written (a warning, never a failed deploy). */
export function minifySite(root) {
  const skip = new Set([join(root, "app"), join(root, "vendor"), join(root, "fonts", "files"), join(root, "media"), join(root, "logos")]);
  const walk = (dir) => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? (skip.has(p) ? [] : walk(p)) : /\.(css|js|html)$/.test(p) && !/\.min\.(css|js)$/.test(p) ? [p] : []; });
  let before = 0, after = 0, kept = 0;
  // a stylesheet loses its comments and spacing and nothing else: asked to shorten syntax too, esbuild joined 28 pairs of
  // neighbouring rules in landing.css into one rule with two selectors, and a browser that can't read one selector of
  // a list drops the whole rule
  const css = (code) => transformSync(code, { loader: "css", minifyWhitespace: true, legalComments: "none", charset: "utf8", logLevel: "silent" }).code;
  for (const file of walk(root)) {
    const src = readFileSync(file, "utf8");
    let out = src;
    try {
      if (file.endsWith(".html")) {
        // a page's own <style> blocks (the Customers page carries 40 KB of them)
        if (src.includes("<style")) out = src.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, body, z) => { try { const c = css(body).trim(); return c.length < body.length ? a + c + z : m; } catch { return m; } });
      } else if (file.endsWith(".css")) out = css(src);
      else if (statSync(file).size < 1_500_000) {
        out = transformSync(src, { loader: "js", minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, target: "es2020", legalComments: "none", charset: "utf8", logLevel: "silent" }).code;
        new Script(out);   // it still parses, or the catch below keeps the file as written
      }
    } catch (e) { kept++; out = src; console.warn(`minify: ${file} ships as written (${String(e.message).split("\n")[0].slice(0, 120)})`); }
    if (out.length < src.length) { writeFileSync(file, out); before += src.length; after += out.length; }
  }
  console.log(`minify: the website's styles and scripts ${(before / 1024).toFixed(0)} KB to ${(after / 1024).toFixed(0)} KB${kept ? `, ${kept} left as written` : ""}`);
  return { before, after, kept };
}

