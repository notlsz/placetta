/* Rules a stylesheet keeps for things no page has any more (docs/LESSONS.md, 2026-12-26): the first screen was made anew four
   times in a month and each time the last one's rules stayed, 549 of them, sent to every visitor and read before the first
   paint. A selector that asks for a class or an id that no page and no script names can never match.

     node scripts/dead-rules.mjs                                         lists them for site/landing.css
     deadRules(css, text) → [{ sel, name }]                              what scripts/edge-finder.ts asks */
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
const postcss = createRequire(import.meta.url)("postcss");
/** Names a script puts together from two halves (site/landing.js: `mnrisk k-${kind}`), so nothing holds them whole; and the
 *  two that Chrome's own translator puts on a page it has translated. */
export const BUILT = /^(agk|agt|fl|k|s|y)-|^t\d$|^translated-(ltr|rtl)$/;
/** Every selector that needs a name `text` doesn't hold. What stands in :not() is what isn't there, so it is left out; of a
 *  list in :is() or :where() one name is enough. */
export function deadRules(css, text, built = BUILT) {
  const words = new Set(text.match(/[A-Za-z_][\w-]*/g) ?? []), out = [], NOT = /:not\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, ANY = /:(?:is|where)\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/;
  const lost = (s) => { for (const m of s.matchAll(/[.#](-?[A-Za-z_][\w-]*)/g)) if (!words.has(m[1]) && !built.test(m[1])) return m[1]; return ""; };
  const dead = (sel) => { let s = sel.replace(NOT, ""), m; while ((m = ANY.exec(s))) { const each = split(m[1]).map(dead); if (each.every(Boolean)) return each[0]; s = s.slice(0, m.index) + s.slice(m.index + m[0].length); } return lost(s.replace(/"[^"]*"|'[^']*'/g, "")); };
  postcss.parse(css).walkRules((r) => { if (r.parent.type === "atrule" && /keyframes$/i.test(r.parent.name)) return; for (const sel of r.selectors) { const name = dead(sel); if (name) out.push({ sel, name, line: r.source.start.line }); } });
  return out;
}
const split = (s) => { const out = [""]; let d = 0; for (const c of s) { if (c === "(") d++; if (c === ")") d--; if (c === "," && !d) out.push(""); else out[out.length - 1] += c; } return out; };
/** What can name a thing on the site's pages: the pages, their scripts, what builds them, and the data they draw from, which
 *  holds markup too (site/data/more.json names the case studies' logos). The guides carry none of it, and what is built
 *  (site/beam.js) is left out, so a fresh checkout reads the same. */
export const siteText = (root = ".") => ["site", "site/zh", "site/data", "scripts/seo", "scripts", "src/site"].flatMap((d) => { try { return readdirSync(`${root}/${d}`).filter((f) => /\.(html|js|mjs|ts|tsx|mts|json)$/.test(f) && !/test|check|walk|dead-rules/.test(f) && !/^(beam|run|plan|delaware|qr|door|door-maker)\.js$/.test(f)).map((f) => readFileSync(`${root}/${d}/${f}`, "utf8")); } catch { return []; } }).join("\n");
if (import.meta.url === `file://${process.argv[1]}`) {
  const found = deadRules(readFileSync("site/landing.css", "utf8"), siteText()), by = {}; for (const f of found) (by[f.name] ??= []).push(f);
  for (const [n, l] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) console.log(`${n}: ${l.length}  ${l[0].sel.slice(0, 120)} (line ${l[0].line})`);
  console.log(`dead rules: ${found.length} selectors ask for ${Object.keys(by).length} names no page and no script has`);
}
