/* The catalog of English words Placetta's screens show, for the 32 languages beyond English and Chinese
   (src/langs.ts, site/locale.js). Every string a person can see, written once in the code (the English of each B(en, zh)
   pair, the English branch of each `zh ? "…" : "…"`, a JSX text, a label a screen reader says, the website's English
   dictionary and pages), as a template: `${x}` becomes a numbered slot, {0} {1}, and a plural made by a short ternary
   (`answer${n === 1 ? "" : "s"}`) becomes one template for each form.

   Each template is keyed by a hash of its words, so the website, the app and the server read the same key for the same
   words even when they're deployed at different times. The server (supabase/functions/i18n) only translates a key that
   is in its catalog: nothing a customer typed is ever sent to a model, and the endpoint can't be used as a free
   translator. Translations are made once per template and language, and kept (ui_translations).

   Written on every build (npm run build, npm run build:agent), never committed:
     site/i18n/catalog.json                 what the browser reads
     supabase/functions/i18n/catalog.json   what the server checks keys against
     node scripts/i18n-catalog.mjs [--print]  */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The key of a template: its words' hash, 12 hex characters (48 bits: a collision among 50,000 is about 1 in 200,000). */
export const keyOf = (t) => createHash("sha1").update(t).digest("hex").slice(0, 12);
/** Whitespace as one space, ends trimmed: how the browser compares a text it sees. */
export const norm = (s) => String(s).replace(/\s+/g, " ").trim();

/** Words a person reads: letters (of English, at least two), not code, a path, a class name or an address. */
export function shown(s) {
  const t = norm(s.replace(/\{\d+\}/g, " "));
  if (!/[A-Za-z].*[A-Za-z]/.test(t)) return false;
  if (/[一-鿿]/.test(s)) return false;                                 // Chinese: its own dictionary
  if (/^(https?:|mailto:|\/|#|\.|data:)/i.test(t) || /^[\w.-]+@[\w.-]+$/.test(t)) return false;
  if (/^[a-z0-9]+([-_.:/][a-z0-9]+)+$/i.test(t)) return false;          // a-class, some.key, a/path
  if (/^[a-z][a-zA-Z0-9]*[A-Z][a-zA-Z0-9]*$/.test(t)) return false;     // camelCase
  if (/^(true|false|null|undefined|none|auto|inherit|px|em|rem|vh|vw)$/.test(t)) return false;   // CSS and JS words, written lower case ("Auto" is a label)
  if (/[{}<>=]|=>|\(\)|;\s*$|^\s*[;:]/.test(t.replace(/\{\d+\}/g, ""))) return false; // code (a ";" inside a sentence is punctuation)
  if (t.length > 600) return false;
  return true;
}

/* ------------------------------ reading code ------------------------------ */

/** A JavaScript string at `i` (", ' or `): its body and the index after it, or null. */
function strAt(src, i) {
  const q = src[i];
  if (q !== '"' && q !== "'" && q !== "`") return null;
  let j = i + 1, depth = 0;
  while (j < src.length) {
    const c = src[j];
    if (c === "\\") { j += 2; continue; }
    if (q === "`" && c === "$" && src[j + 1] === "{") { depth++; j += 2; continue; }
    if (q === "`" && depth && c === "}") { depth--; j++; continue; }
    if (q === "`" && depth && (c === '"' || c === "'" || c === "`")) { const inner = strAt(src, j); if (!inner) return null; j = inner.end; continue; }
    if (!depth && c === q) return { q, body: src.slice(i + 1, j), end: j + 1 };
    if (q !== "`" && c === "\n") return null;
    j++;
  }
  return null;
}

const unescape = (s) => s.replace(/\\n/g, " ").replace(/\\t/g, " ").replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, "$1");

/** A template literal's body as templates: each ${x} a slot, a short plural ternary as each of its forms. */
export function templatesOf(body, quote) {
  if (quote !== "`") return [unescape(body)];
  // the parts: text, and each ${…} with its expression
  const parts = [];
  let i = 0, text = "";
  while (i < body.length) {
    if (body[i] === "\\") { text += body.slice(i, i + 2); i += 2; continue; }
    if (body[i] === "$" && body[i + 1] === "{") {
      let j = i + 2, depth = 1;
      while (j < body.length && depth) {
        const s = strAt(body, j);
        if (s) { j = s.end; continue; }
        if (body[j] === "{") depth++; else if (body[j] === "}") depth--;
        j++;
      }
      parts.push({ text }); text = "";
      parts.push({ expr: body.slice(i + 2, j - 1).trim() });
      i = j; continue;
    }
    text += body[i++];
  }
  parts.push({ text });
  // a plural: n === 1 ? "" : "s", or a short choice between two words that stay in the sentence
  let out = [""];
  let slot = 0;
  for (const p of parts) {
    if (p.text !== undefined) { out = out.map(o => o + unescape(p.text)); continue; }
    const m = /^[^?]*\?\s*(["'])([^"'`]{0,6})\1\s*:\s*(["'])([^"'`]{0,6})\3$/.exec(p.expr);
    if (m) { out = out.flatMap(o => [o + m[2], o + m[4]]); continue; }
    out = out.map(o => o + `{${slot}}`);
    slot++;
  }
  return [...new Set(out)];
}

/** Every English string a source file shows. */
export function stringsIn(src, tsx) {
  const found = [];
  const take = (i) => { const s = strAt(src, i); if (s) for (const t of templatesOf(s.body, s.q)) found.push(t); return s; };
  // B("en", "zh") and B(`en ${x}`, …): the first argument
  for (const m of src.matchAll(/\bB\(\s*/g)) take(m.index + m[0].length);
  // zh ? "中文" : "English", lang === "zh" ? … : …: the English branch
  for (const m of src.matchAll(/\b(?:zh|isZh|lang === "zh"|lang==="zh"|appLang === "zh")\s*\?\s*/g)) {
    const a = strAt(src, m.index + m[0].length);
    if (!a) continue;
    const rest = /^\s*:\s*/.exec(src.slice(a.end));
    if (rest) take(a.end + rest[0].length);
  }
  // { en: "…", zh: "…" }: the English
  for (const m of src.matchAll(/\ben:\s*/g)) take(m.index + m[0].length);
  if (tsx) {
    // JSX text between tags, and the labels people and screen readers read
    for (const m of src.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)) if (!/[=;]|\bconst\b|=>/.test(m[1])) found.push(m[1]);
    for (const m of src.matchAll(/\b(?:aria-label|placeholder|title|alt)=(["'])([^"'{}]+)\1/g)) found.push(m[2]);
  }
  return found;
}

/** The website's English: its dictionary's values (split at tags, named slots numbered) and its pages' words. */
export function siteStrings(js, html) {
  const found = [];
  for (const m of js.matchAll(/"([\w.-]+)"\s*:\s*"((?:\\.|[^"\\])*)"/g)) {
    const v = unescape(m[2]);
    if (/[一-鿿]/.test(v)) continue;
    // a value with markup is read as the text between its tags; {n} {d} {r} become {0} {1} {2}, in order
    for (const seg of v.split(/<[^>]+>/)) { let k = 0; const named = {}; found.push(seg.replace(/\{([a-z]\w*)\}/g, (_, n) => `{${named[n] ??= k++}}`)); }
  }
  // ["English", "中文"] pairs (a sample plan's rows), and the site's lists of words people read ("Milk tea shops"):
  // any string that starts with a capital and reads as words
  for (const m of js.matchAll(/"((?:\\.|[^"\\])*)"\s*,\s*"(?:\\.|[^"\\])*[一-鿿]/g)) found.push(unescape(m[1]));
  for (const m of js.matchAll(/"([A-Z][A-Za-z’'&,.\- ]{2,80})"/g)) if (/^[A-Z][a-z]/.test(m[1]) && !/^[A-Z][a-z]+[A-Z]/.test(m[1])) found.push(m[1]);
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->/g, " ");
  for (const m of body.matchAll(/>([^<>]+)</g)) found.push(m[1].replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;|&rsquo;/g, "’").replace(/&quot;/g, '"'));
  for (const m of body.matchAll(/\b(?:aria-label|placeholder|title|alt)="([^"]+)"/g)) found.push(m[1]);
  return found;
}

const walk = (d) => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

/** Modules that never ship to the browser (docs/SECURITY.md; the same list as scripts/leak-test.mjs SERVER_ONLY_PATH and
 *  vite.config.ts SERVER_ONLY): Odelia's instructions, her tools, the run loop and the filing playbooks. The catalog is
 *  a public file (placetta.com/i18n/catalog.json), so their strings are never read into it. Until 2026-12-09 every
 *  file under src/ was, and 407 lines of them were published for six hours (docs/LESSONS.md). */
export const SERVER_ONLY_PATH = /^src\/(live|harness|serverRun|held|localAgent|nextPath)\.ts$|^src\/(filingPlaybooks|server|prompt)\//;

export function buildCatalog(root = ROOT, { serverToo = false } = {}) {
  const all = [];
  for (const f of walk(join(root, "src"))) {
    if (!/\.tsx?$/.test(f) || /\.(test|spec)\.tsx?$|\.generated\.ts$|\/forms\/|\/site\/|\.d\.ts$/.test(f)) continue;
    if (!serverToo && SERVER_ONLY_PATH.test(f.slice(root.length + 1).replace(/\\/g, "/"))) continue;
    all.push(...stringsIn(readFileSync(f, "utf8"), f.endsWith(".tsx")));
  }
  for (const page of ["index.html", "more.html", "about.html", "customers.html", "ai.html", "partners.html"]) {
    let html = ""; try { html = readFileSync(join(root, "site", page), "utf8"); } catch { continue; }
    all.push(...siteStrings("", html));
  }
  for (const js of ["landing.js", "legal.js", "crew.js"]) { try { all.push(...siteStrings(readFileSync(join(root, "site", js), "utf8"), "")); } catch { /* not every page */ } }
  const seen = new Map();
  for (const raw of all) {
    const t = norm(raw);
    if (!shown(t) || seen.has(t)) continue;
    seen.set(t, keyOf(t));
  }
  const s = [...seen].map(([t, k]) => [k, t]).sort((a, b) => a[0].localeCompare(b[0]));
  return { v: keyOf(s.map(x => x[0]).join("")), n: s.length, s };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const c = buildCatalog();
  if (process.argv.includes("--print")) { for (const [k, t] of c.s) console.log(k, t); process.exit(0); }
  const text = JSON.stringify(c);
  for (const out of [join(ROOT, "site/i18n/catalog.json"), join(ROOT, "supabase/functions/i18n/catalog.json")]) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, text);
  }
  console.log(`i18n catalog: ${c.n} templates, ${(text.length / 1024).toFixed(0)} KB (${c.v})`);
}
