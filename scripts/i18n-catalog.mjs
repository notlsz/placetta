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
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The key of a template: its words' hash, 12 hex characters (48 bits: a collision among 50,000 is about 1 in 200,000). */
export const keyOf = (t) => createHash("sha1").update(t).digest("hex").slice(0, 12);
/** Whitespace as one space, ends trimmed: how the browser compares a text it sees (site/locale.js). U+2060, which only keeps a name on one line, is no part of the words. */
export const norm = (s) => String(s).replace(/\u2060/g, "").replace(/\s+/g, " ").trim();

/** Words a person reads: letters (of English, at least two), not code, a path, a class name or an address. */
export function shown(s) {
  const t = norm(s.replace(/\{\d+\}/g, " "));
  if (!/[A-Za-z].*[A-Za-z]/.test(t)) return false;
  // Chinese: its own dictionary. An English sentence that only names something in Chinese ("Its Chinese name is 快哉")
  // is English
  if (/[一-鿿]/.test(s) && (s.match(/[一-鿿]/g).length * 4 > (s.match(/[A-Za-z]/g) || []).length)) return false;
  // (a sentence that follows a link starts with its full stop: ". We're a private company and aren't connected with the FDA.")
  if (/^(https?:|mailto:|\/|#|\.(?! )|data:)/i.test(t) || /^[\w.-]+@[\w.-]+$/.test(t)) return false;
  if (/^[A-Z][a-z]+(-[A-Za-z][a-z]+)+$|^\d+-[a-z]+$|^e-[A-Z][a-z]+$/.test(t)) return true;   // Co-sell, Guinea-Bissau, 90-day, e-Visa: a word with a hyphen
  if (/^[a-z0-9]+([-_.:/][a-z0-9]+)+$/i.test(t)) return false;          // a-class, some.key, a/path
  if (/^[a-z][a-zA-Z0-9]*[A-Z][a-zA-Z0-9]*$/.test(t)) return false;     // camelCase
  if (/^(true|false|null|undefined|none|auto|inherit|px|em|rem|vh|vw)$/.test(t)) return false;   // CSS and JS words, written lower case ("Auto" is a label)
  // code (a ";" inside a sentence is punctuation, and so is one that ends a piece of a sentence a link cuts:
  // "… in English and Chinese. Every filing links to the agency's own page; ")
  if (/[{}<>=]|=>|\(\)|^\s*[;:]/.test(t.replace(/\{\d+\}/g, "")) || (/;\s*$/.test(t) && !/[A-Za-z]+ [A-Za-z]+ [A-Za-z]+/.test(t))) return false;
  if (t.length > 1500) return false;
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

/** The top-level choices of an expression whose every branch is written text: `a ? "x" : b ? "y" : "z"`, or
 *  `biz ? `, ${biz}` : ""` (a branch may be a template itself). null when any branch is code. */
function choices(expr) {
  let e = expr.trim();
  while (e.startsWith("(") && e.endsWith(")") && closes(e)) e = e.slice(1, -1).trim();
  const lit = strAt(e, 0);
  if (lit && lit.end === e.length) return [lit];
  // the first ? at the top level, and the : that answers it
  let depth = 0, q = -1, c = -1, open = 0;
  for (let i = 0; i < e.length; i++) {
    const s = strAt(e, i);
    if (s) { i = s.end - 1; continue; }
    const ch = e[i];
    if ("([{".includes(ch)) depth++; else if (")]}".includes(ch)) depth--;
    else if (depth === 0 && ch === "?" && e[i + 1] !== "." && e[i + 1] !== "?") { if (q < 0) q = i; else open++; }
    else if (depth === 0 && ch === ":" && q >= 0) { if (open) open--; else { c = i; break; } }
  }
  if (q < 0 || c < 0) return null;
  const yes = choices(e.slice(q + 1, c)), no = choices(e.slice(c + 1));
  return yes && no ? [...yes, ...no] : null;
}
function closes(e) { let d = 0; for (let i = 0; i < e.length; i++) { const s = strAt(e, i); if (s) { i = s.end - 1; continue; } if (e[i] === "(") d++; else if (e[i] === ")") { d--; if (d === 0 && i < e.length - 1) return false; } } return true; }

const SLOT = "\u0001";
/** A template's body as every text it can show, each ${x} that is code a slot (SLOT), each choice between written texts
 *  expanded into its branches. At most 16 forms. */
function forms(body) {
  const parts = [];
  let i = 0, text = "";
  while (i < body.length) {
    if (body[i] === "\\") { text += body.slice(i, i + 2); i += 2; continue; }
    if (body[i] === "$" && body[i + 1] === "{") {
      let j = i + 2, depth = 1;
      while (j < body.length && depth) {
        const st = strAt(body, j);
        if (st) { j = st.end; continue; }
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
  let out = [""];
  for (const p of parts) {
    if (p.text !== undefined) { out = out.map(o => o + unescape(p.text)); continue; }
    const opts = choices(p.expr);
    if (opts && out.length * opts.length <= 16) {
      const texts = opts.flatMap(o => (o.q === "`" ? forms(o.body) : [unescape(o.body)]));
      out = out.flatMap(o => texts.map(x => o + x));
      continue;
    }
    out = out.map(o => o + SLOT);
  }
  return out;
}

/** A template literal's body as templates: each ${x} a numbered slot, {0} {1}, in order; each choice between written
 *  texts (a plural, "Good morning" or "Good evening", ", {name}" or nothing) one template per form. */
export function templatesOf(body, quote) {
  if (quote !== "`") return [unescape(body)];
  return [...new Set(forms(body).map(v => { let n = 0; return v.replace(/\u0001/g, () => `{${n++}}`); }))];
}

/** Every English string a source file shows. */
export function stringsIn(src, tsx) {
  const found = [];
  const take = (i) => { const s = strAt(src, i); if (s) for (const t of templatesOf(s.body, s.q)) found.push(t); return s; };
  // B("en", "zh") and B(`en ${x}`, …): the first argument
  for (const m of src.matchAll(/\bB\(\s*/g)) take(m.index + m[0].length);
  // zh ? "中文" : "English", lang === "zh" ? … : …: the English branch
  for (const m of src.matchAll(/(?:\b(?:zh|isZh|ZH)|\b[\w.]+\s*===\s*["']zh["'])\s*\?\s*/g)) {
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

/** The lines a page's dictionary writes with a value in them, each a small function: "all": t => `You found all seven in
 *  ${t} seconds.`, h: x => `${x}'s own pages, already read.`. Every written text the function can answer with, a choice
 *  (one file, several files) one template per branch. Until 2026-12-26 only the plain strings beside them were read, so
 *  33 lines on /inspect, /government, /universities and /nonprofits stayed in English in every other language
 *  (docs/LESSONS.md). A line that names nothing but its slots ("{0} / {1}") is no line. */
export function functionLines(js) {
  const lines = new Map(), twin = new Set(), word = t => t.replace(/\{\d+\}/g, " ");
  for (const m of js.matchAll(/(?:"([\w.-]+)"|([A-Za-z_$][\w$]*))\s*:\s*(?:\([^()]*\)|[A-Za-z_$][\w$]*)\s*=>\s*/g)) {
    const key = m[1] || m[2], end = Math.min(js.length, m.index + m[0].length + 4000); let depth = 0;
    for (let i = m.index + m[0].length; i < end; i++) {
      const s = strAt(js, i);
      if (s) {
        // a page's dictionary holds each line twice, English and Chinese, under one key: that is what tells its lines
        // from a form's option or a style another function writes
        if (/[一-鿿]/.test(s.body)) twin.add(key);
        else for (const t of templatesOf(s.body, s.q)) if ((word(t).match(/[A-Za-z]/g) || []).length >= 4 && (/\s/.test(norm(t)) || /^[A-Z]/.test(t))) lines.set(t, (lines.get(t) || new Set()).add(key));
        i = s.end - 1; continue;
      }
      const c = js[i];
      if ("([{".includes(c)) depth++;
      else if (")]}".includes(c)) { if (!depth) break; depth--; }
      else if (!depth && (c === "," || c === ";")) break;
    }
  }
  return [...lines].filter(([, keys]) => [...keys].some(k => twin.has(k))).map(([t]) => t);
}

/** The sign by the register (src/door/data.ts) writes each line in three languages, t("en", "es", "zh"): the English. One
 *  laid out with blanks to fill in ("My shop is {store},|at_{address}.") is on the page in pieces, and read in pieces. A
 *  line is shown with a capital first letter (src/door/view.ts, line). An address is written as it is, everywhere. */
export function doorLines(src) {
  const out = [];
  for (const m of src.matchAll(/\bt\("((?:\\.|[^"\\\n])*)"\s*,\s*"/g)) {
    const t = unescape(m[1]).replace(/^[a-z]/, c => c.toUpperCase()); let n = 0; const named = {};
    if (/\b[A-Z]{2} \d{5}$/.test(t)) continue;
    if (/[|_]/.test(t)) out.push(...t.replace(/_/g, " ").split(/\||\{\w+\}[.,]?/)); else out.push(t.replace(/\{(\w+)\}/g, (_, x) => `{${named[x] ??= n++}}`));
  }
  return out;
}

/** The words a page hands its script in an attribute (/plan's data-w, /start's data-cfg, JSON): every string in it, its named
 *  slots numbered. Until 2026-12-26 none was read, and "Where will it be?", the plan's second headline, stayed in English. */
export function attributeWords(html) {
  const out = [];
  for (const m of html.matchAll(/\bdata-[\w-]+='([{[][^']*[}\]])'/g)) {
    let v; try { v = JSON.parse(m[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch { continue; }
    const visit = x => { if (Array.isArray(x)) x.forEach(visit); else if (x && typeof x === "object") Object.values(x).forEach(visit); else if (typeof x === "string" && !/[一-鿿]/.test(x) && !/^[a-z][\w-]*$/.test(x)) { let k = 0; const named = {}; out.push(x.replace(/\{(\w+)\}/g, (_, n) => `{${named[n] ??= k++}}`)); } };
    visit(v);
  }
  return out;
}

/** The website's English: its dictionary's values (split at tags, named slots numbered) and its pages' words. */
export function siteStrings(js, html) {
  const found = [];
  // a page's own scripts carry its words too (the Customers page's dictionary, its stats, its stories): read like a .js
  js = js + "\n" + [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  for (const m of js.matchAll(/"([\w.-]+)"\s*:\s*"((?:\\.|[^"\\])*)"/g)) {
    const v = unescape(m[2]);
    if (/[一-鿿]/.test(v)) continue;
    // a value with markup is read as the text between its tags; {n} {d} {r} become {0} {1} {2}, in order
    for (const seg of v.split(/<[^>]+>/)) { let k = 0; const named = {}; found.push(seg.replace(/\{([a-z]\w*)\}/g, (_, n) => `{${named[n] ??= k++}}`)); }
  }
  // { en: "…", zh: "…" } and en: ["…", "…"]: the English, as the app's code is read (stringsIn). The landing's re-read
  // note and the holiday crew's name for screen readers (site/crew.js) are written so, and until 2026-12-10 neither was
  // in the catalog, so every language but English and Chinese read them in English
  for (const m of js.matchAll(/\ben\s*:\s*("(?:\\.|[^"\\\n])*"|\[(?:\s*"(?:\\.|[^"\\\n])*"\s*,?)+\s*\])/g))
    // (not a street address, legal.js's "9 W 57th St, …": an address is never translated)
    for (const q of m[1].matchAll(/"((?:\\.|[^"\\\n])*)"/g)) if (!/^\d/.test(q[1])) found.push(unescape(q[1]));
  // L() ? "中文" : "English" (the landing's own test for Chinese): the English branch, as stringsIn reads zh ? … : …
  for (const m of js.matchAll(/\bL\(\)\s*\?\s*/g)) {
    const a = strAt(js, m.index + m[0].length);
    const rest = a && /^\s*:\s*/.exec(js.slice(a.end));
    const b = rest && strAt(js, a.end + rest[0].length);
    // (a line that is mostly slots, "{0} for {1} {2}", is left out: in the browser it would match "Apply for a permit")
    if (b) for (const t of templatesOf(b.body, b.q)) if (t.replace(/\{\d+\}/g, "").replace(/[^A-Za-z]/g, "").length >= 6) found.push(t);
  }
  found.push(...functionLines(js));
  // a row of words in English and then in Chinese (["New Jersey","NJEDA Angel Match","State convertible note matched 1:1
  // to outside investment","$100,000 to $1 million",…,"新泽西州",…], the Customers page's funding table): its English
  for (const m of js.matchAll(/(?:"(?:\\.|[^"\\\n])*"\s*,\s*){3,}"(?:\\.|[^"\\\n])*"/g)) {
    const row = [...m[0].matchAll(/"((?:\\.|[^"\\\n])*)"/g)].map(x => unescape(x[1])), zh = row.filter(x => /[一-鿿]/.test(x)).length;
    if (zh * 3 >= row.length) for (const x of row) if (/[A-Za-z]{3}.*\s|\s.*[A-Za-z]{3}/.test(x) && !/[一-鿿]/.test(x)) found.push(x);
  }
  // ["English", "中文"] pairs (a sample plan's rows), and the site's lists of words people read ("Milk tea shops"):
  // any string that starts with a capital and reads as words
  for (const m of js.matchAll(/"((?:\\.|[^"\\])*)"\s*,\s*"(?:\\.|[^"\\])*[一-鿿]/g)) found.push(unescape(m[1]));
  for (const m of js.matchAll(/"([A-Z][A-Za-z’'&,.\- ]{2,80})"/g)) if (/^[A-Z][a-z]/.test(m[1]) && !/^[A-Z][a-z]+[A-Z]/.test(m[1])) found.push(m[1]);
  // a phrase written as its words, one row each (the Customers hero: l:[["3,000,000+","couples","depend","on"], …],
  // tl:["depends","on"]): the phrase whole, as the page asks for it
  for (const m of js.matchAll(/\b(?:l:\[|tl:)\[((?:"[^"]*"\s*,?\s*)+)\]/g)) {
    const words = [...m[1].matchAll(/"([^"]*)"/g)].map(x => x[1]);
    if (words.length > 1 && !words.some(w => /[一-鿿]/.test(w))) found.push(words.join(" "));
  }
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->/g, " ");
  for (const m of body.matchAll(/>([^<>]+)</g)) found.push(m[1].replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;|&rsquo;/g, "’").replace(/&quot;/g, '"'));
  for (const m of body.matchAll(/\b(?:aria-label|placeholder|title|alt)="([^"]+)"/g)) found.push(m[1]);
  found.push(...attributeWords(html));
  return found;
}

const walk = (d) => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

/** Modules that never ship to the browser (docs/SECURITY.md; the same list as scripts/leak-test.mjs SERVER_ONLY_PATH and
 *  vite.config.ts SERVER_ONLY): Odelia's instructions, her tools, the run loop and the filing playbooks. The catalog is
 *  a public file (placetta.com/i18n/catalog.json), so their strings are never read into it. Until 2026-12-09 every
 *  file under src/ was, and 407 lines of them were published for six hours (docs/LESSONS.md). */
export const SERVER_ONLY_PATH = /^src\/(live|harness|serverRun|held|localAgent|nextPath)\.ts$|^src\/(filingPlaybooks|server|prompt)\//;

/** The English a data file shows: every "en" value (a record written { en, zh }). */
function jsonEnglish(text) {
  const out = [];
  const visit = (v) => { if (Array.isArray(v)) v.forEach(visit); else if (v && typeof v === "object") { if (typeof v.en === "string" && typeof v.zh === "string") out.push(...templatesOf(v.en, '"')); for (const k in v) visit(v[k]); } };
  try { visit(JSON.parse(text)); } catch { /* not data */ }
  return out;
}

/** The English sentences a page builder writes as plain template strings (a guide's questions and answers: "How much
 *  do the permits cost to open ${an(biz)} ${biz} in ${city}?" is "How much do the permits cost to open {0} {1} in
 *  {2}?"): every string that starts with a capital and reads as at least three words. */
export function sentencesIn(src) {
  const out = [];
  for (let i = src.indexOf("`"); i >= 0; ) {
    const s = strAt(src, i);
    if (!s) { i = src.indexOf("`", i + 1); continue; }
    for (const t of templatesOf(s.body, "`")) {
      // a sentence, or the piece of one an answer is put together from ("the fixed government fees add up to about {0}")
      if ((/^[A-Z][a-z’']*( [A-Za-z{][^ ]*){2,}/.test(t.trim()) || /^[a-z][a-z’']+( [a-z{][^ ]*){3,}/.test(t.trim())) && !/[一-鿿]/.test(t)) out.push(t);
      // an HTML template's own words, between its tags: <a href="/editorial.html">How we source and check these guides</a>
      if (/<\w/.test(t)) for (const m of t.matchAll(/>([^<>]*[A-Za-z]{2}[^<>]*)</g)) if (/[A-Za-z]+ [A-Za-z]+/.test(m[1])) out.push(m[1]);
    }
    i = src.indexOf("`", s.end ?? i + 1);
  }
  return out;
}

export function buildCatalog(root = ROOT, { serverToo = false } = {}) {
  const all = [];
  for (const f of walk(join(root, "src"))) {
    const rel = f.slice(root.length + 1).replace(/\\/g, "/");
    if (!serverToo && SERVER_ONLY_PATH.test(rel)) continue;
    if (rel.startsWith("src/rfp/")) continue;   // the proposal room is for Placetta's own team, in English: its words stay out of a public file
    // the filings' own words (names, agencies, renewals, how long they take): what every guide page and the app's plan
    // show. B(en, zh) and L(en, zh) in the code, and the "en" of each record in its data files
    if (rel.startsWith("src/forms/") && f.endsWith(".json")) { all.push(...jsonEnglish(readFileSync(f, "utf8"))); continue; }
    if (!/\.tsx?$/.test(f) || /\.(test|spec)\.tsx?$|\.generated\.ts$|\/site\/|\.d\.ts$/.test(f)) continue;
    const src = readFileSync(f, "utf8");
    all.push(...stringsIn(rel.startsWith("src/forms/") ? src.replace(/\bL\(\s*(?=["'`])/g, "B(") : src, f.endsWith(".tsx")));
    // the forms' data writes most of its words as an English and Chinese pair: ["Bought from an insurer …", "在首位…"],
    // WC_AGENCY("California Department of …", "加州…")
    if (rel.startsWith("src/forms/")) for (const m of src.matchAll(/"((?:\\.|[^"\\\n])*[A-Za-z](?:\\.|[^"\\\n])*)"\s*,\s*"(?:\\.|[^"\\\n])*[一-鿿]/g)) all.push(unescape(m[1]));
  }
  all.push(...doorLines(readFileSync(join(root, "src/door/data.ts"), "utf8")));
  // every page of the website (the guides' own pages are written from their builders, read below)
  for (const f of walk(join(root, "site"))) {
    if (!f.endsWith(".html") || /\/site\/(guides|app|vendor|i18n|email)\//.test(f)) continue;
    all.push(...siteStrings("", readFileSync(f, "utf8")));
  }
  for (const f of readdirSync(join(root, "site"))) {
    if (!/\.js$/.test(f) || /^(locale|hant|beam|stores-check|email-check|qr|whale)\.js$/.test(f)) continue;
    try { all.push(...siteStrings(readFileSync(join(root, "site", f), "utf8"), "")); } catch { /* not readable */ }
  }
  // the guides: their builders' words (a guide's sentences are templates there: "{0} needs a health permit")
  for (const f of ["scripts/build-guides.mts", "scripts/guides-answers.mts", "scripts/guides-day.mts", "scripts/guides.js"]) {
    let src = ""; try { src = readFileSync(join(root, f), "utf8"); } catch { continue; }
    all.push(...stringsIn(src, false), ...siteStrings(src, ""), ...sentencesIn(src));
  }
  const seen = new Map();
  for (const raw of all) {
    const t = norm(raw);
    if (!shown(t) || seen.has(t)) continue;
    seen.set(t, keyOf(t));
  }
  const s = [...seen].map(([t, k]) => [k, t]).sort((a, b) => a[0].localeCompare(b[0]));
  return { v: keyOf(s.map(x => x[0]).join("")), n: s.length, s };
}

/** What one of the website's own scripts writes on its page, in every way ours hold their words: a line a function writes, "h": "Your {k}, open
 *  in {c}.", en: "…". Until 2026-12-27 only the first was looked for, so 330 lines that show after a choice or a press, the heading of the
 *  page where people pay among them, were asked for when the first visitor in each language had them in English. A style, a typeface's name and a
 *  lone small word are no lines, and a script a build makes (.gitignore) has its words in src/. */
const read = new Map();
export function scriptLines(name, root = ROOT) {
  const at = join(root, "site", name); if (read.has(at)) return read.get(at);
  const built = new RegExp(`^/?site/${name.replace(/[.]/g, "\\.")}$`, "m").test(readFileSync(join(root, ".gitignore"), "utf8")), js = existsSync(at) ? readFileSync(at, "utf8") : "";
  const out = [...new Set([...functionLines(js), ...(built ? [] : siteStrings(js, "").map(norm).filter(t => (/\s/.test(t) || /^[A-Z]/.test(t)) && !/^(Noto|Songti|PingFang|Hiragino|Yu (Mincho|Gothic)|Iowan|Source|Microsoft Ya|SourceGraphic)/.test(t)))])];
  read.set(at, out); return out;
}

/** Where each line of the website stands, for the translator (supabase/functions/i18n): the first page that shows it, the
 *  line right before it there and the one right after. A line on its own is guessed at: "You're not.", the second half of
 *  the headline "The inspector is here. You're not.", came back in Japanese as "No, that's wrong." (docs/LESSONS.md,
 *  2026-12-26). The pages people land on come first, so a line they share is read as it stands there. */
export function contexts(root = ROOT, cat = buildCatalog(root)) {
  const known = new Set(cat.s.map(x => x[0])), site = join(root, "site"), out = {};
  const first = ["index", "inspect", "door", "plan", "start", "pricing", "visas", "government", "universities", "nonprofits", "together", "partners", "why", "compare", "customers", "services", "about"];
  const pages = [...first.map(f => `${f}.html`), ...readdirSync(site).filter(f => f.endsWith(".html") && !first.includes(f.slice(0, -5))), ...["help", "customers", "news"].filter(d => existsSync(join(site, d))).flatMap(d => walk(join(site, d)).filter(f => f.endsWith(".html")).map(f => f.slice(site.length + 1)))];
  for (const f of pages) {
    // long legal text reads the same on its own, and is a courtesy beside the English that binds: translated, not placed
    if (/^(privacy|terms|dpa|authorization)\.html$/.test(f)) continue;
    let html = ""; try { html = readFileSync(join(site, f), "utf8"); } catch { continue; }
    if (/<html[^>]*\blang="zh/.test(html)) continue;
    const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->/g, " "), seq = [];
    for (const m of body.matchAll(/>([^<>]+)</g)) { const k = keyOf(norm(m[1].replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;|&rsquo;/g, "’").replace(/&quot;/g, '"'))); if (known.has(k)) seq.push(k); }
    const page = "/" + f.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "");
    seq.forEach((k, i) => { out[k] ??= [page, seq[i - 1] || "", seq[i + 1] || ""]; });
    // what its scripts write, and the words handed to them in an attribute: the page, and no neighbours
    const js = [...html.matchAll(/<script[^>]*\bsrc="\/([\w.-]+\.js)/g)].map(m => m[1]).filter(j => !/^(locale|hant)\.js$|\.hant\.js$/.test(j) && existsSync(join(site, j)));
    for (const t of [...js.flatMap(j => scriptLines(j, root)), ...attributeWords(html), ...(page === "/door" ? doorLines(readFileSync(join(root, "src/door/data.ts"), "utf8")) : [])]) { const k = keyOf(norm(t)); if (known.has(k)) out[k] ??= [page, "", ""]; }
  }
  return out;
}

/** The lines a person wrote for a language (scripts/i18n-own/<code>.json, the English to that language), by key: what the
 *  game says in each country it is played in, the home page's first screen, and the lines where one wrong word costs
 *  money or safety. The browser puts them over the translator's (site/locale.js), and the translator is never asked for
 *  them (scripts/i18n-warm.mjs). Checked by scripts/locale-parts-test.mjs. */
export function ownLines(root = ROOT) {
  const dir = join(root, "scripts/i18n-own"), out = {};
  for (const f of readdirSync(dir)) if (/^[a-z]{2,3}(-[A-Z\d]+)?\.json$/.test(f)) out[f.slice(0, -5)] = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(dir, f), "utf8"))).map(([en, t]) => [keyOf(norm(en)), t]));
  // the twelve other languages have a line or two (more.json): who the page speaks to, which is each country's own brands
  for (const [l, lines] of Object.entries(JSON.parse(readFileSync(join(dir, "more.json"), "utf8")))) out[l] = Object.fromEntries(Object.entries(lines).map(([en, t]) => [keyOf(norm(en)), t]));
  return out;
}

/** The list as the website publishes it (site/i18n/catalog.json): the templates, and with them the lines written by hand, the
 *  keys once (own.k) and each language's lines in that order. In the one file a translated page reads before anything can be
 *  shown, not in one more of the 20,000 the host takes (docs/LESSONS.md, 2026-12-25). */
export function siteCatalog(root = ROOT, c = buildCatalog(root)) {
  const own = ownLines(root), k = [...new Set(Object.values(own).flatMap(Object.keys))];
  return { ...c, own: { k, ...Object.fromEntries(Object.entries(own).map(([l, t]) => [l, k.map(x => t[x] ?? 0)])) } };
}

/** Writes what the browser and the translator read: the website's list, and the function's copy, which has no line of ours
 *  but says where each line of the website stands and what a line that reads two ways means (scripts/i18n-notes.json). The
 *  one place that writes them: the website's build and the functions' (scripts/build-agent.mjs) both call it. */
export function writeCatalog(root = ROOT) {
  const c = buildCatalog(root), site = siteCatalog(root, c), text = JSON.stringify(site), known = new Set(c.s.map(x => x[0]));
  const notes = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(root, "scripts/i18n-notes.json"), "utf8"))).map(([t, n]) => [keyOf(norm(t)), n]).filter(([k]) => known.has(k)));
  const put = (f, body) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), body); };
  put("site/i18n/catalog.json", text);
  put("supabase/functions/i18n/catalog.json", JSON.stringify({ ...c, at: contexts(root, c), notes }));
  return { ...c, size: text.length, own: Object.keys(site.own).length - 1 };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes("--print")) { for (const [k, t] of buildCatalog().s) console.log(k, t); process.exit(0); }
  const c = writeCatalog();
  console.log(`i18n catalog: ${c.n} templates, ${(c.size / 1024).toFixed(0)} KB (${c.v}); ${c.own} languages with lines of their own`);
}
