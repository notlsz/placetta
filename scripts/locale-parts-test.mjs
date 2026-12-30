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
import { readdirSync, readFileSync } from "node:fs";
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

// a label of a word or two ("{0} for {1}") is never a line of two sentences, nor one whose full stop lands in its slot: in
// Japanese the game's "… every day, the same for everybody." came out turned around, half of it before the other (2026-12-26)
if (has("{0} for {1}")) {
  for (const s of ["Nobody checked the lock. Keys were left out for everybody", "A new one every day, the same for everybody."]) { const got = tr(s); ok(got == null, `"${s}" isn't read as "{0} for {1}"`, got); }
  const label = tr("Zoning letter for Fifth Street"); ok(/^\[es\]/.test(label || ""), "a label still is: \"Zoning letter for Fifth Street\"", label);
}
// a line with a value in it, as a page's dictionary writes it (a small function), is on the list (scripts/i18n-catalog.mjs, functionLines)
for (const [s, t] of [["You found all seven in 23 seconds.", "You found all seven in {0} seconds."], ["Austin's own pages, already read.", "{0}'s own pages, already read."], ["What it takes to start in Ohio", "What it takes to start in {0}"], ["A coffee shop needs 12 filings from 7 agencies in Seattle.", "{0} needs {1} filings from {2} agencies in {3}."]]) { const got = tr(s); ok(has(t) && /^\[es\]/.test(got || ""), `"${s}" is read as "${t}"`, got); }

// a number is the same in every language, by the browser's copy of the rule (the server's: supabase/functions/_shared/ui_i18n_test.ts)
const HEAD = SRC.slice(SRC.indexOf("/* ------------------------------ the catalog"), SRC.indexOf("/* ------------------------------ right to left"));
const part = (end, lang = "") => new Function("C", "MutationObserver", "get", "put", "document", "root", "API", "CATALOG", "fetch", `${HEAD}\n;index(C); lang = ${JSON.stringify(lang)}; ${end}`)(C, function () { return { observe() {}, disconnect() {} }; }, () => null, () => {}, {}, {}, "", "", () => Promise.reject(new Error("offline")));
{
  const same = part("return sameNumbers;"), off = JSON.parse(readFileSync(join(ROOT, "scripts/i18n-numbers.json"), "utf8")).filter(([s, t, want]) => same(s, t) !== want);
  ok(!off.length, "a translation that lost a number of the English is told from one that wrote it its own way", off);
  const strangers = JSON.parse(readFileSync(join(ROOT, "scripts/i18n-strangers.json"), "utf8")).filter(([l, s, t, want]) => part("return function (s, t) { return sameNames(s, t) && sameSize(s, t); };", l)(s, t) !== want);
  ok(!strangers.length, "a line that got another line's words is told from a right one, in ten languages", strangers);
  const page = part(`return { tr: function (s) { return translate(s); }, dict: dict, own: own };`, "ja-JP"), key = t => C.s.find(([, x]) => x === t)[0];
  page.dict[key("Call 911 now.")] = "今すぐ119番に通報してください。"; page.dict[key("You found all seven in {0} seconds.")] = "{0}秒で七つすべて見つけました。";
  ok(page.tr("Call 911 now.") == null && page.tr("You found all seven in 23 seconds.") === "23秒で七つすべて見つけました。", "a line that turned 911 into 119 stays in English, and the others are shown", page.tr("Call 911 now."));
}
// the lines a person wrote (scripts/i18n-own): all of them in each of the languages, each with its placeholders and numbers, in its own
// script, and no price a month where the English names none. site/locale.js knows which languages have them, and puts them over the server's
{
  const dir = join(ROOT, "scripts/i18n-own"), read = f => JSON.parse(readFileSync(join(dir, f), "utf8")), lines = read("lines.json"), codes = readdirSync(dir).filter(f => f !== "lines.json" && f !== "more.json").map(f => f.slice(0, -5)).sort(), off = [];
  const same = part("return sameNumbers;"), slots = s => (s.match(/\{\d+\}/g) || []).sort().join(), SCRIPT = { ar: /[\u0600-\u06ff]/, bn: /[\u0980-\u09ff]/, "hi-IN": /[\u0900-\u097f]/, "ja-JP": /[\u3040-\u30ff\u4e00-\u9fff]/, "ko-KR": /[\uac00-\ud7af]/, th: /[\u0e00-\u0e7f]/ };
  for (const t of lines) if (!has(t)) off.push(`no page says it any more: ${t}`);
  // a language may have more of them: the lines the translator got wrong there (scripts/i18n-whose.mjs)
  for (const l of codes) { const own = read(`${l}.json`); for (const t of new Set([...lines, ...Object.keys(own)])) { const v = own[t], bad = !v ? "missing" : slots(v) !== slots(t) ? "placeholders" : !same(t, v) && !t.startsWith("Cold food is kept at 41°F") ? "a number" : /[—–•·"]/.test(v) ? "a mark" : SCRIPT[l] && !SCRIPT[l].test(v) ? "another script" : v.length > t.length * 2.4 + 24 ? "too long" : /911/.test(t) && !/911/.test(v) ? "911" : ""; if (bad) off.push(`${l}: ${bad}: ${t.slice(0, 40)} => ${String(v).slice(0, 40)}`); } for (const t in own) if (!has(t)) off.push(`${l}: no page says it any more: ${t.slice(0, 50)}`); }
  ok(codes.length >= 21 && !off.length, `${lines.length} lines a person wrote, in ${codes.length} languages`, off.slice(0, 6));
  ok((SRC.match(/var OWN = "([^"]+)"/) || [])[1] === codes.join(" "), "site/locale.js knows which languages have them", codes.join(" "));
  // who the first screen speaks to (the founder, 2026-12-27): English names no country's brands, and each other language is written by hand for its own
  // country's, so no language is told the page is for somebody else
  {
    const FOR = "Built for brands opening in the USA. Copy. Paste. Open.", more = read("more.json"), all = [...readFileSync(join(ROOT, "supabase/functions/_shared/ui_i18n.ts"), "utf8").split("export const UI_LANGS")[1].split("};")[0].matchAll(/"?([a-z]{2,3}(?:-[A-Z\d]+)?)"?: "/g)].map(m => m[1]), said = l => (codes.includes(l) ? read(`${l}.json`) : more[l] || {})[FOR], none = all.filter(l => !said(l)), same = all.filter((l, i) => said(l) && all.some((m, j) => j < i && said(m) === said(l)));
    ok(has(FOR) && all.length === 33 && !none.length && !same.length && !/[—–•·]/.test(all.map(said).join("")), "the first screen says who it is for in each of the 33 languages, by hand", { none, same });
    const home = readFileSync(join(ROOT, "site/index.html"), "utf8"), zh = readFileSync(join(ROOT, "site/zh.html"), "utf8"), hant = readFileSync(join(ROOT, "site/zh-hant.html"), "utf8"), hantJs = readFileSync(join(ROOT, "site/landing.hant.js"), "utf8");
    ok(!/chinese brand/i.test(home) && zh.includes("专为中国品牌出海美国而建") && hant.includes("專為港澳品牌出海美國而建") && !/中國品牌/.test(hant + hantJs), "English speaks to any brand, Simplified to China's, Traditional to Hong Kong's and Macau's");
  }
  // and they are what a page shows as soon as the list is there, over anything the server has kept, before the server answers
  const { siteCatalog } = await import("./i18n-catalog.mjs"), S = siteCatalog(), K = t => C.s.find(([, x]) => x === t)[0], shown = new Function("C", "S", "MutationObserver", "get", "put", "document", "root", "API", "CATALOG", "fetch", "localStorage", "paint", "told", `${HEAD}\n;index(S); lang = "ja-JP"; loadDict("ja-JP"); merge({ "${K("Call 911 now.")}": "今すぐ119番に通報してください。", "${K("Save")}": "保存" }); return function (s) { return translate(s); };`)(C, S, function () { return { observe() {}, disconnect() {} }; }, () => null, () => {}, { dispatchEvent() {} }, {}, "", "", () => new Promise(() => {}), { length: 0 }, () => {}, () => {});
  ok(shown("Call 911 now.") === read("ja-JP.json")["Call 911 now."] && shown("Save") === "保存", "a line written by hand stands over the server's", shown("Call 911 now."));
}

// what a page's script writes after a choice or a press is placed on its page, so it is asked for before anyone visits (scripts/i18n-warm.mjs):
// "Your restaurant, open in Los Angeles." on the page where people pay was in English for the first visitor in each language
{
  const { buildCatalog, contexts, scriptLines, keyOf, norm } = await import("./i18n-catalog.mjs"), at = contexts(undefined, buildCatalog()), on = t => (at[keyOf(norm(t))] || [])[0];
  const want = { "Your {0}, open in {1}.": "/start", "Nothing was charged. Your choices are still here.": "/start", "Nothing renews on its own.": "/government", "Orders for this open within the hour. Nothing was charged.": undefined }, off = Object.entries(want).filter(([t, p]) => p ? on(t) !== p : !on(t)).map(([t]) => `${t} on ${on(t)}`);
  ok(!off.length && scriptLines("start.js").length > 20 && !scriptLines("inspect.js").some(t => /Noto|Hiragino|^left$/.test(t)), "what a page's script writes after a choice is asked for before anyone visits, and a typeface's name isn't", off);
}

// a run of translations one place off, each a good translation of the line beside it: 32 links of the French home page on Dec 27, 2026.
// Here in a language made of English (every word turned into another, in the other order), so what is right is known
{
  const { strays } = await import("./i18n-whose.mjs"), { buildCatalog, contexts } = await import("./i18n-catalog.mjs"), c = buildCatalog(), cat = { s: c.s, at: contexts(undefined, c) }, S = new Map(c.s), keys = Object.keys(cat.at);
  const word = w => /^\d+$/.test(w) ? w : [...w.toLowerCase()].map(x => String.fromCharCode(97 + (x.charCodeAt(0) * 7 + 11) % 26)).reverse().join(""), good = Object.fromEntries(c.s.map(([k, t]) => [k, t.replace(/[A-Za-z]+|\d+/g, word).split(" ").reverse().join(" ")]));
  const quiet = strays(good, cat, "xx"), off = { ...good }, from = keys.findIndex(k => S.get(k) === "Permits and your opening date"), swap = keys.indexOf(keys.find(k => S.get(k) === "Tick the box to agree, and you go straight to payment."));
  for (let i = from; i < from + 32; i++) off[keys[i]] = good[keys[i - 1]]; off[keys[swap]] = good[keys[swap - 1]]; off[keys[swap - 1]] = good[keys[swap]];
  const found = new Set(strays(off, cat, "xx").map(f => f.key)), run = keys.slice(from, from + 32).filter(k => found.has(k)).length;
  ok(from > 0 && swap > 0 && quiet.length < keys.length * .02 && run >= 30 && found.has(keys[swap]) && found.has(keys[swap - 1]), "a run of translations one place off is found, and two that changed places, and almost nothing where all is right", `${run} of 32, ${quiet.length} of ${keys.length} where all is right, the pair ${found.has(keys[swap])} ${found.has(keys[swap - 1])}`);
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

// nothing translated yet, as on a language's first visit: every line of several sentences is looked at once, asked for, and
// left in English until it comes. (2026-12-26: a line the catalog holds whole was cut, put back together and looked up
// again, without end; the page stopped translating altogether, and only the browser half of test:locale saw it)
{
  const a = SRC.indexOf("/* ------------------------------ the catalog"), b = SRC.indexOf("/* ------------------------------ right to left");
  const stub = function () { return { observe() {}, disconnect() {} }; };
  const page = new Function("C", "MutationObserver", "get", "put", "document", "root", "API", "CATALOG", "fetch", SRC.slice(a, b) + `\n;index(C); lang = ""; return { tr: function (s) { return translate(s); }, missing: missing };`)(C, stub, () => null, () => {}, {}, {}, "", "", () => Promise.reject(new Error("offline")));
  const whole = C.s.filter(([, t]) => !/\{\d/.test(t) && /[.!?] [A-Z]/.test(t) && t.length < 400).slice(0, 1500); let bad = null;
  for (const [k, t] of whole) { try { if (page.tr(t) != null || !page.missing.has(k)) bad = bad || t; } catch (e) { bad = `${e.message}: ${t}`; break; } }
  ok(whole.length > 500 && !bad, `${whole.length} lines of several sentences, none translated yet: each is asked for once and stays in English meanwhile`, bad);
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
`).replace("if (!m || t.few && (sentences(n, true).length > 1 || t.open && /[.!?]$/.test(n) && !ABBR.test(n))) continue;", "if (!m) continue;"));
const plain = C.s.map(x => x[1]).filter(t => !/\{\d/.test(t) && t.length < 150);
const sent = plain.filter(t => /^[A-Z].*[.!?]$/.test(t)), lab = plain.filter(t => /^[A-Z][a-z]+( [a-z]+)?$/.test(t));
let seed = 7; const r = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
let lost = 0, first = null, kept = 0;
for (let i = 0; i < 6000; i++) {
  const k = i % 3, pieces = k === 0 ? [sent[r(sent.length)], sent[r(sent.length)]] : k === 1 ? [lab[r(lab.length)], plain[r(plain.length)]] : [sent[r(sent.length)], lab[r(lab.length)], plain[r(plain.length)]];
  const s = k === 0 ? pieces.join(" ") : k === 1 ? pieces.join(": ") : `${pieces[0]} ${pieces[1]}: ${pieces[2]}`;
  // translated before means each of its pieces was, whole or sentence by sentence. Until 2026-12-26 a label like
  // "{0} for the {1}" could take a paragraph, and one word of it came out translated inside the English: no line to keep
  const was = before(s), whole = p => was.includes("[es] " + p) || p.split(/(?<=[.!?])\s+(?=[A-Z“"])/).every(x => was.includes("[es] " + x));
  if (was == null || !pieces.every(whole)) continue;
  kept++; if (tr(s) == null) { lost++; first = first || s; }
}
ok(lost === 0 && kept > 1500, `6,000 lines put together from catalog pieces: none of the ${kept} that translated before is left in English`, first);

// Japanese headings in a browser that can't find phrases by itself: where each may break
if (typeof Intl.Segmenter === "function") {
  const a = SRC.indexOf("  function phrases(t)"), b = SRC.indexOf("  function paintText(node)"), cut = new Function("Intl", `var SEG = null;${SRC.slice(a, b)};return phrases`)(Intl), wrong = [];
  for (const [text, want] of [["役所の書類8枚が、", "役所の|書類8枚が、"], ["検査員は、あなたです。", "検査員は、|あなたです。"], ["夢に見たどの街にも、開店。", "夢に|見たどの|街にも、|開店。"], ["お申し込みは5分で終わります", "お申し込みは|5分で|終わります"], ["オーダーメイドのソリューションをご利用ください", "オーダーメイドの|ソリューションを|ご利用ください"], ["よくあるご質問", "よくあるご質問"], ["全部で$1,788、割引なし", "全部で|$1,788、|割引なし"]]) { const got = cut(text).split("\u200b").join("|"); if (got !== want) wrong.push(`${want} came out ${got}`); }
  ok(a > 0 && b > a && !wrong.length, "a Japanese heading may break between its phrases, never inside a word or before a mark", wrong);
}

/* a sentence cut in two only to be styled (a span that keeps "501(c)(3)" on one line, an <i> round "90-day") is translated as two half
   sentences: in Japanese one half asked for the status and the other had no verb. U+2060 keeps a name on one line and leaves the sentence
   whole, and is no part of its words (docs/LESSONS.md, 2026-12-27) */
{
  const PAGES = ["index", "government", "universities", "nonprofits", "pricing", "visas", "together", "partners", "inspect", "door", "start", "plan", "why", "compare", "customers", "services", "about", "trust"], cut = [];
  for (const p of PAGES) {
    const h = readFileSync(join(ROOT, `site/${p}.html`), "utf8").replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/g, "");
    for (const m of h.matchAll(/[A-Za-z]{2,} <(span|i|b|em|strong|s|u)((?: [^>]*)?)>([^<>]{1,40})<\/\1>(?=[ ,.]? ?[A-Za-z])/g)) if (!/ data-(?!i18n)/.test(m[2])) cut.push(`${p}: ${m[0]}`);
  }
  ok(!cut.length, `no English sentence on ${PAGES.length} pages is in pieces only to be styled`, cut.slice(0, 5));
  const page = load(SRC); ok(page("Does Odelia apply for our 501(c)\u2060(3) status?") === "[es] Does Odelia apply for our 501(c)(3) status?", "a word joiner isn't part of a line's words", page("Does Odelia apply for our 501(c)\u2060(3) status?"));
}

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log("\nlocale parts: all passed");
