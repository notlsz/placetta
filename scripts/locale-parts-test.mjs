#!/usr/bin/env node
/* npm run test:locale-parts: how site/locale.js puts a line together from the catalog's own pieces, in Node (no browser).

   Why (docs/LESSONS.md, 2026-12-10, "a paragraph cut at every period lost 'U.S.' from an agency's name, and 'Grade A'
   lost its A"): 7e662bc61 cut a paragraph into sentences at every period a capital follows, before "Name: detail", and
   never fell back, so "Agency: U.S. Food and Drug Administration" came out with "U.S." cut from the name and "Who files:
   U.S. Customs and Border Protection" stayed in English; and it left out a slot that held "a", "an" or "the" wherever
   it stood, so a store's "Grade A on Dec 3, 2026." lost its grade and "if signing for a company" its article.

   What it does: builds the catalog (scripts/i18n-catalog.mjs), runs the catalog and translation part of site/locale.js
   with a stand-in dictionary ("[es] " and the English), and checks those lines, that the file holds no regex
   lookbehind (Safari before 16.4 can't read one, and the whole file fails there), and that 6,000 lines put together
   from two or three catalog pieces translate wherever the way 7e662bc61 put them together did. Exits 1 on any failure. */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildCatalog } from "./i18n-catalog.mjs";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
const SRC = readFileSync(join(ROOT, "site/locale.js"), "utf8");
const C = buildCatalog();
let failed = 0;
const ok = (c, what, got) => { if (c) console.log("ok  " + what); else { failed++; console.log("FAIL " + what + (got === undefined ? "" : " -> " + JSON.stringify(got))); } };

function load(src) {
  const a = src.indexOf("/* ------------------------------ the catalog"), b = src.indexOf("/* ------------------------------ right to left");
  if (a < 0 || b < 0) throw new Error("site/locale.js: the catalog or right-to-left marker moved");
  const body = src.slice(a, b) + `\n;index(C); lang = "es-419"; for (var i = 0; i < C.s.length; i++) dict[C.s[i][0]] = "[es] " + C.s[i][1]; return function (s) { return translate(s); };`;
  const stub = function () { return { observe() {}, disconnect() {} }; };
  return new Function("C", "MutationObserver", "get", "put", "document", "root", "API", "CATALOG", "fetch", body)(C, stub, () => null, () => {}, {}, {}, "", "", () => Promise.reject(new Error("offline")));
}
const tr = load(SRC);

ok(!/\(\?<[=!]/.test(SRC), "site/locale.js holds no regex lookbehind (Safari before 16.4)");
const has = t => C.s.some(([, x]) => x === t);
if (has("Grade {0} on {1}.")) {
  const g = tr("Grade A on Dec 3, 2026.");
  ok(/Grade A on/.test(g || ""), "a store's letter grade A is kept (\"Grade {0} on {1}.\")", g);
}
const open = tr("Licenses and permits to open an auto repair shop in Irvine");
ok(/^\[es\]/.test(open || "") && !/\ban\b/.test(open) && /auto repair shop/.test(open), "an article that is a slot of its own before another slot is left out", open);
for (const [label, name] of [["Agency", "U.S. Food and Drug Administration"], ["Who files", "U.S. Customs and Border Protection (19 CFR part 113)"], ["Issued by", "Directorate of Defense Trade Controls, U.S. Department of State"]]) {
  if (!has(label) || !has(name)) continue;
  const got = tr(`${label}: ${name}`);
  ok(got === `[es] ${label}: [es] ${name}`, `"${label}: ${name}" is a name and its detail, "U.S." kept in the name`, got);
}

// a line put together from two pieces, neither yet in the language's dictionary: one look asks for both, so the line is
// whole after the first answer (the 0740 change looked only as far as the first missing piece, so the second was asked
// for one answer later and main's test:locale read "Does not expire. Often issued the same day." as null)
{
  const pieces = ["Does not expire.", "Often issued the same day."];
  if (pieces.every(has)) {
    const keys = pieces.map(t => C.s.find(([, x]) => x === t)[0]);
    const a = SRC.indexOf("/* ------------------------------ the catalog"), b = SRC.indexOf("/* ------------------------------ right to left");
    const body = SRC.slice(a, b) + `\n;index(C); lang = ""; for (var i = 0; i < C.s.length; i++) if (SKIP.indexOf(C.s[i][0]) < 0) dict[C.s[i][0]] = "[es] " + C.s[i][1]; return { tr: function (s) { return translate(s); }, missing: missing };`;
    const stub = function () { return { observe() {}, disconnect() {} }; };
    const page = new Function("C", "SKIP", "MutationObserver", "get", "put", "document", "root", "API", "CATALOG", "fetch", body)(C, keys, stub, () => null, () => {}, {}, {}, "", "", () => Promise.reject(new Error("offline")));
    const got = page.tr(pieces.join(" "));
    ok(got == null && keys.every(k => page.missing.has(k)), "a line of two pieces not yet translated asks for both pieces at once", [got, keys.filter(k => !page.missing.has(k)).length]);
  }
}

// every line the way 7e662bc61 put together still translates (it may now translate more, never less)
const before = load(SRC.replace(/function byParts\(n\) \{[\s\S]*?\n  \}\n(  \/\/[^\n]*\n)*  var ABBR[^\n]*\n  function sentences\(n, smart\) \{[\s\S]*?\n  \}\n/, `function byParts(n) {
    var parts = null, glue = " ";
    var ss = n.split(new RegExp("(?<=[.!?])\\\\s+(?=[A-Z\\u201c\\"])")), c = n.indexOf(": ");
    if (ss.length > 1 && ss.length <= 16) parts = ss;
    else if (c > 2 && c < n.length - 3) { parts = [n.slice(0, c), n.slice(c + 2)]; glue = ": "; }
    if (!parts) return null;
    var outs = [], all = true;
    for (var i = 0; i < parts.length; i++) { var o = /[A-Za-z]{2}/.test(parts[i]) ? translate(parts[i]) : parts[i]; if (o == null) all = false; outs.push(o); }
    if (!all) return null;
    if (glue === " " && /^(ja|th)/.test(lang || "")) glue = "";
    return outs.join(glue);
  }
`));
const plain = C.s.map(x => x[1]).filter(t => !/\{\d/.test(t) && t.length < 150);
const sent = plain.filter(t => /^[A-Z].*[.!?]$/.test(t)), lab = plain.filter(t => /^[A-Z][a-z]+( [a-z]+)?$/.test(t));
let seed = 7; const r = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
let lost = 0, first = null;
for (let i = 0; i < 6000; i++) {
  const k = i % 3, s = k === 0 ? `${sent[r(sent.length)]} ${sent[r(sent.length)]}` : k === 1 ? `${lab[r(lab.length)]}: ${plain[r(plain.length)]}` : `${sent[r(sent.length)]} ${lab[r(lab.length)]}: ${plain[r(plain.length)]}`;
  if (before(s) != null && tr(s) == null) { lost++; first = first || s; }
}
ok(lost === 0, "6,000 lines put together from catalog pieces: none that translated before is left in English", first);

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log("\nlocale parts: all passed");
