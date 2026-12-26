/* npm run test:where: the first box on the site reads what people type (src/site/where.ts, its words in whereWords.ts, its
   places in site/where.txt).

   1. Every line of scripts/where-lines.txt (369 of them, in English and Chinese, a few in Spanish, French, Japanese and
      Korean, with slips of the finger, ZIP codes and whole sentences) is read as it says there.
   2. A number on the page is the number they get. For every word the box takes for one of the 25 kinds, the plan the app
      draws from the line the box hands on has the same filings as the kind's own: a "liquor store" is never a plain shop.
      This is also how the engine is held to the words: until 2026-12-26 an udon shop, a buffet and a KBBQ got no food permit.
   3. The app reads every line the box completes: the same town, in the same state or country.
   4. Towns by the hundred, from the list itself: with their state they are that town, and alone they are never nothing.
   5. No place in a country we don't open in, and no more to fetch than a photograph.

   Needs the guides and the list (npm run site:check && npm run guides:build). Exits 1 on any failure. */
import { existsSync, readFileSync } from "node:fs";
import { brotliCompressSync } from "node:zlib";
import { licensesFor } from "../src/plan/find";
import { readStart } from "../src/plan/line";
import { load, read } from "../src/site/where";
import { KINDS, NAMED, OUT, WEAK } from "../src/site/whereWords";

for (const f of ["site/where.txt", "site/where.js", "site/guides/plan/index.json"]) if (!existsSync(f)) { console.error(`Run npm run site:check && npm run guides:build first: ${f} is built, not kept.`); process.exit(2); }
const text = readFileSync("site/where.txt", "utf8"), index = JSON.parse(readFileSync("site/guides/plan/index.json", "utf8")), t0 = performance.now(); load(text, index); read("milk tea shop in Los Angeles"); const first = performance.now() - t0;
let n = 0; const bad: string[] = []; const ok = (c: unknown, what: string) => { n++; if (!c) bad.push(what); }, CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;

const lines = readFileSync("scripts/where-lines.txt", "utf8").split("\n").filter(l => l && l[0] !== "#").map(l => l.split(" | ").map(x => x.trim()));
for (const [line, place, kind, name] of lines) { const r = read(line), p = r.place ? (CJK.test(line) ? r.place.zh : r.place.en) + (r.place.slug ? " *" : "") : "-", k = r.kind || (r.named ? "~" + r.named[0] : "-");
  ok(p === place && k === kind && (r.name || "-") === name, `"${line}" is read as ${p} | ${k} | ${r.name || "-"}, not ${place} | ${kind} | ${name}`); }

// the app's own plan for a line
const memo = new Map<string, string>(), cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (line: string) => { let v = memo.get(line); if (v === undefined) { const s = readStart(line); v = s ? (licensesFor(s.what, s.where, undefined, index.d).hits as { id?: string; name?: { en: string } }[]).map(h => h.id ?? h.name?.en ?? "").sort().join(",") : "no plan"; memo.set(line, v); } return v; };
for (const [slug, ws] of Object.entries(KINDS)) { const k = index.kinds.find((x: string[]) => x[0] === slug); ok(k, `the lists have a kind "${slug}"`); if (!k) continue; const own = cap(k[4] ?? k[1]);
  for (const w of ws) for (const [en, zh] of [["Los Angeles", "洛杉矶"], ["New York", "纽约"], ["Houston", "休斯顿"]]) { const typed = CJK.test(w) ? `${zh} ${w}` : `${w} in ${en}`, r = read(typed); if (r.kind !== slug) { ok(false, `"${typed}" is a ${slug}, not ${r.kind || (r.named?.[0] ?? "nothing")}`); break; }
    const a = list(r.line), b = list(read(`${own} in ${en}`).line); ok(b !== "no plan" && a === b, `"${typed}" is counted as a ${k[1]}, and the app draws another plan for "${r.line}": ${[...new Set(b.split(","))].filter(x => !a.split(",").includes(x)).slice(0, 3)} left out, ${[...new Set(a.split(","))].filter(x => !b.split(",").includes(x)).slice(0, 3)} more`); if (a !== b) break; } }
const twice = new Map<string, string>(); for (const [k, ws] of [...Object.entries(KINDS), ...NAMED.map(([en, , ws]) => ["~" + en, ws] as [string, string[]])]) for (const w of ws) { const had = twice.get(w); ok(!had || had === k, `"${w}" is two businesses: ${had} and ${k}`); twice.set(w, k); }

// what they sell is not what they're called, and whoever supplies a shop is not the shop
const sect = Object.fromEntries(readFileSync("scripts/where-trades.txt", "utf8").replace(/^#.*\n/gm, "").split(/^\[(.+)\]\n/m).slice(1).reduce((a: string[][], x, i) => (i % 2 ? a[a.length - 1].push(x) : a.push([x]), a), [])) as Record<string, string>, each = (k: string) => sect[k].replace(/\n/g, " ").split(";").map(x => x.trim()).filter(Boolean), at_ = (w: string) => (CJK.test(w) ? `${w} 洛杉矶` : `${w} in los angeles`);
for (const w of each("trades")) { const r = read(at_(w)); ok(r.place?.slug === "los-angeles" && !r.name && (r.kind || r.named || r.other), `"${at_(w)}": ${r.name ? `${r.name} is lit on the sign` : "it isn't heard that they said what they open"}`); }
for (const w of each("not that shop")) { const r = read(at_(w)); ok(!r.kind && !r.name && (r.named || r.other), `"${at_(w)}" is counted as a ${r.kind || `shop called ${r.name}`}`); }
for (const w of each("real words")) { const r = read(at_(w)); ok(!r.kind && !(r.named && !NAMED.some(x => x[2].includes(w))), `"${at_(w)}" is taken for a ${r.kind || r.named?.[0]}`); }
// every business we name and don't count is one the app reads, by the name it is handed on with
for (const [en, zh, ws, hand, handZh] of NAMED) { ok(readStart(`${cap(hand ?? en)} in Raleigh, NC`), `the app can't read "${hand ?? en}"`); ok(readStart(`${handZh ?? zh}，洛杉矶`), `the app can't read "${handZh ?? zh}"`); for (const w of ws) if (!CJK.test(w) && !WEAK.has(w)) ok(readStart(`${cap(w)} in Raleigh, NC`), `the app can't read "${w}" alone: it needs its star`); }
for (const ws of Object.values(KINDS)) for (const w of ws) if (!CJK.test(w) && !WEAK.has(w)) ok(readStart(`${cap(w)} in Raleigh, NC`), `the app can't read "${w}" alone: it needs its star`);

const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]+/g, " ").trim();
for (const [line] of lines) { const r = read(line); if (!r.place || r.place.wide || !(r.kind || r.named)) continue; const s = readStart(r.line), en = plain(r.place.en.split(",").pop() === " " + r.place.st || /, [A-Z]{2}$/.test(r.place.en) ? r.place.en.replace(/, [A-Z]{2}$/, "") : r.place.en.split(", ").length > 1 ? r.place.en.split(", ")[0] : r.place.en);
  const said = plain(r.line.split(/ in (?=[^ ].*$)/).pop()!.split(",")[0]); ok(s && (CJK.test(r.line) || plain(s.where).includes(said) || plain(s.where).includes(en)), `the app reads "${r.line}" (from "${line}") as ${s ? s.where : "no plan"}`); }

const towns = text.slice(text.lastIndexOf("\n\n") + 2).split("\n"); let st = "", cc = "", i = 0, us = 0;
for (const row of towns) { if (row[0] === "=") { [cc, st = ""] = row.slice(1).split("|"); ok(!OUT.has(cc), `the list holds places in ${cc}`); continue; } if (!row || ++i % 37) continue; const name = row.split("|")[0]; if (/\d|\(/.test(name)) continue;
  if (cc === "US") { us++; const r = read(`Bakery in ${name}, ${st}`); ok(r.place && !r.place.wide && r.place.st === st && r.kind === "bakery", `"Bakery in ${name}, ${st}" is read as ${r.place?.en ?? "no place"} (${r.place?.st})`); }
  const r = read(`Bakery in ${name}`); ok(r.place && r.kind === "bakery", `"Bakery in ${name}" (${cc}) names no place`); }
ok(us > 200, `towns enough were tried (${us})`);

// the ways a town, its state and a business are typed, each with a town and a word taken in turn: the state in small letters ("pasadena tx nail
// salon"), before or after, with a ZIP, in a question. None of these was written for the reader (2026-12-26: a third of them were read wrong)
const STATE: Record<string, string> = {}; for (const r of text.split("\n\n")[2].split("\n")) { const [c, s, name] = r.split("|"); if (c === "US") STATE[s] = name; }
const all: [string, string, number][] = []; st = cc = ""; for (const row of towns) { if (row[0] === "=") { [cc, st = ""] = row.slice(1).split("|"); continue; } if (row && cc === "US" && !/[^A-Za-z .'-]| .* .* /.test(row.split("|")[0])) all.push([row.split("|")[0], st, Number(row.split("|")[1])]); }
const some = [...all.filter(x => x[2] >= 60), ...all.filter(x => x[2] < 60).filter((_, k) => k % 23 === 0)], words = Object.entries(KINDS).map(([k, ws]) => [k, ws.filter(w => /^[a-z ]+$/.test(w))] as const).filter(x => x[1].length);
const TYPED: ((n: string, s: string, w: string) => string)[] = [(n, s, w) => `${n} ${s} ${w}`.toLowerCase(), (n, s, w) => `${n}, ${s} ${w}`.toLowerCase(), (n, s, w) => `${n} ${s} ${w}`, (n, s, w) => `${w} ${n} ${s}`.toLowerCase(), (n, s, w) => `${w}, ${n}, ${s}`, (n, s, w) => `${w} in ${n} ${s}`.toLowerCase(), (n, s, w) => `${w} in ${n}, ${STATE[s]}`, (n, s, w) => `${n} ${STATE[s]} ${w}`.toLowerCase(), (n, s, w) => `${w} ${n} ${STATE[s]}`.toLowerCase(),
  (n, s, w) => `i want to open a ${w} in ${n} ${s}`.toLowerCase(), (n, s, w) => `Open a ${w} in ${n}, ${s}`, (n, s, w) => `what licenses do i need for a ${w} in ${n} ${s}?`.toLowerCase(), (n, s, w) => `${w} license ${n} ${s}`.toLowerCase(), (n, s, w) => `${w} permits ${n}, ${s}`, (n, s, w) => `my ${w} in ${n} ${s} next year`.toLowerCase(), (n, s, w) => `${w} ${n} ${s}`.toUpperCase(), (n, s, w) => `${n}, ${s} - ${w}`, (n, s, w) => `${w} (${n}, ${s})`, (n, s, w) => `${w} @ ${n}, ${s}`, (n, s, w) => `${w} ${n} ${s}`.toLowerCase() + " 12345"];
some.forEach(([name, s], k) => { for (let z = 0; z < 5; z++) { const [slug, ws] = words[(k * 7 + z * 11) % words.length], w = ws[(k + z) % ws.length], typed = TYPED[(k + z * 4) % TYPED.length](name, s, w), r = read(typed);
  ok(r.place?.cc === "US" && r.place.st === s && r.kind === slug && !r.name, `"${typed}" is read as ${r.kind || (r.named?.[0] ?? "nothing")} in ${r.place?.en ?? "no place"}${r.name ? `, called ${r.name}` : ""}`); } });
// and a shop's name, wherever it stands in the line
const CALLED = ["Luna Bakery", "Moonleaf Tea", "Golden Wok", "Fern & Kettle", "Uncle Wong's Noodles", "Bao Bei", "Sakura Sushi", "Jade Garden Restaurant", "Crystal Nails", "Happy Dough Donuts", "Tiger Boba", "Mei's Dumplings", "Blue Door Cafe"];
const SAID: ((n: string, s: string, w: string) => string)[] = [(n, s, w) => `${w} in ${n}, ${s}`, (n, s, w) => `${w} ${n} ${s}`, (n, s, w) => `${w}, ${n}, ${s}`, (n, s, w) => `Opening ${w} in ${n}, ${s}`, (n, s, w) => `I want to open ${w} in ${n}, ${s}`, (n, s, w) => `${w} (${n}, ${s})`, (n, s, w) => `${w} - ${n}, ${s}`];
some.forEach(([name, s], k) => { const w = CALLED[k % CALLED.length], typed = SAID[(k >> 2) % SAID.length](name, s, w), r = read(typed); ok(r.place?.st === s && r.name === w, `"${typed}" is called ${r.name || "nothing"}, in ${r.place?.en ?? "no place"}`); });
// the list is searched as the text it is: read into objects it took a slow phone 835 ms before its first answer (docs/LESSONS.md, 2026-12-26)
ok(first < 160, `the list is ready in the time a key takes: ${Math.round(first)} ms`);
const kb = (f: string) => Math.round(brotliCompressSync(readFileSync(f)).length / 1024); ok(kb("site/where.txt") <= 112 && kb("site/where.js") <= 38, `the list and its reader weigh ${kb("site/where.txt")} and ${kb("site/where.js")} KB`);

console.log(bad.length ? bad.slice(0, 60).join("\n") : `first answer in ${Math.round(first)} ms`); console.log(`where: ${n - bad.length} of ${n} right`); process.exit(bad.length ? 1 : 0);
