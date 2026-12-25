/* Which passport needs a visa where (src/visas/need.json): the answer /visas gives before it offers to prepare anything.

   Until 2026-12-24 the page showed a place's visa to every passport and said "whether your passport needs this visa is
   on the source page". Checked against a public record of entry rules that day, 8,850 of the 37,000 trips it offered to
   prepare for a fee were trips that need no visa: an American going to France was shown a Schengen visa and a $99 button.
   The library knows a place's own list only where a government publishes one it could read (src/visas/routes.ts, `only`);
   this table answers the rest.

   It is made from two public records of the same thing, almost two years apart, and keeps only what both say:
     base   the Passport Index dataset, 12 January 2025, MIT licence (github.com/ilyankou/passport-index-dataset)
     now    the same index as read again since (github.com/imorte/passport-index-data): used to strike out, never copied.
   Where they differ only in how the visa is applied for (an embassy then, online now), a visa is needed either way and
   the stricter of the two is written. Where a visa on arrival became an authorization asked for before the trip, "?". Where today's says an online authorization or an e-visa and the government's own
   page in the library offers exactly that, the page settles it. Where one says a visa is needed and the other says none
   is, it is written "?": the rule moved, and nothing is offered for a fee until Odelia has read it.
   A government's own list always wins over it, and the page says which of the two an answer rests on.

   node scripts/visa-need.mjs            writes src/visas/need.json
   node scripts/visa-need.mjs --check    nightly (quality.yml): the same table made from today's record, against the file.
                                         Exits 1 when a trip the page calls visa-free, or offers to prepare for a fee,
                                         isn't that any more. */
import { build } from "esbuild";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const BASE = "https://raw.githubusercontent.com/ilyankou/passport-index-dataset/master/passport-index-tidy-iso2.csv", NOW = "https://raw.githubusercontent.com/imorte/passport-index-data/main/passport-index-tidy-iso2.csv", NOTE = "https://raw.githubusercontent.com/imorte/passport-index-data/main/README.md";
const FILE = new URL("../src/visas/need.json", import.meta.url), arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const read = async (url, at) => { if (at && existsSync(at)) return readFileSync(at, "utf8"); const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); };
const mo = (c) => (c === "MO" ? "MAC" : c);   // the library writes Macau as MAC
const table = (csv) => new Map(csv.trim().split(/\r?\n/).slice(1).map((l) => { const [f, t, ...r] = l.split(","); return [mo(f) + ">" + mo(t), r.join(",").trim()]; }));
const kind = (v) => v === undefined ? "." : /^\d+$/.test(v) || v === "visa free" ? "f" : { "visa on arrival": "a", "e-visa": "e", eta: "t", "visa required": "v", "no admission": "x", "-1": "-" }[v] ?? ".";
/** One letter a stay: how many days a visa-free visit is, where both records name the same number. */
const DAYS = { A: 90, B: 30, C: 180, D: 14, E: 60, F: 15, G: 120, H: 360, I: 21, J: 28, K: 45, L: 42, M: 240, N: 10, O: 7 }, LETTER = Object.fromEntries(Object.entries(DAYS).map(([k, n]) => [String(n), k]));

const base = table(await read(BASE, arg("--base"))), now = table(await read(NOW, arg("--now")));
const day = /Last updated:\s*\*\*(\d+ \w+ \d{4})\*\*/.exec(await read(NOTE, arg("--note")))?.[1];
const stamp = day ? new Date(day + " UTC").toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
if (base.size < 39000 || now.size < 39000) { console.log(`the records are shorter than they should be: ${base.size} and ${now.size} pairs`); process.exit(1); }

// what the government's own pages offer, from the library (site/data/visas.json): an authorization or an e-visa, and to whom
const lib = Object.fromEntries(JSON.parse(readFileSync(new URL("../site/data/visas.json", import.meta.url), "utf8")).places.map((p) => [p.code, p.routes]));
const offers = (to, from, test) => (lib[to] ?? []).some((r) => (!r.only || r.only.includes(from)) && !r.notFor?.includes(from) && test(r));
const HARD = { v: 4, e: 3, a: 2, t: 1 };
/* An authorization the record already names and the government doesn't require yet: until that day, no visa and nothing to
   apply for. Kazakhstan's QazETA is voluntary until June 30, 2027 (gov.kz, read 2026-12-24; kz-qazeta). */
const NOT_YET = { KZ: "2027-07-01" }, today = new Date().toISOString().slice(0, 10);
const settle = (kb, kw, from, to, b) => {
  if (kw === "x") return "x";
  if (kw === "t" && today < (NOT_YET[to] ?? "")) return kb === "f" ? LETTER[b] || "0" : "?";
  if (kw === "t" && offers(to, from, (r) => r.auth)) return "t";
  if (kw === "e" && offers(to, from, (r) => r.online || /e-?visa/i.test(r.name[0]))) return "e";
  // no visa then and one on arrival now, where the government's own page in the library offers exactly that (Namibia ended
  // its exemption for 33 countries on April 1, 2025)
  if (kb === "f" && kw === "a" && offers(to, from, (r) => /on arrival/i.test(r.name[0]) && (r.on ?? "").includes("a"))) return "a";
  // on arrival then, an authorization asked for before the trip now: the traveler told "at the border" would set
  // out with nothing, so it is read first, or settled by the government's own page (GOV_SAYS: Sri Lanka)
  if (kb === "a" && kw === "t") return "?";
  if (HARD[kb] && HARD[kw]) return HARD[kb] >= HARD[kw] ? kb : kw;
  return "?";
};
/* Read first whatever both records say: a rule with an end date close by, or one the government's own page in the library
   puts later than the records. Each with its reason; take a line out once the records have caught up. */
const FIRST = [
  // Cabo Verde: since January 1, 2026 its listed nationalities need a visa from an embassy first (ease.gov.cv, cv-ease)
  (from, to, c) => to === "CV" && c === "a",
  // Malaysia's visa-free entry for Indian passports runs to December 31, 2026
  (from, to) => to === "MY" && from === "IN",
];
// what a government's own page settles (src/visas/need.ts GOV_SAYS), while the record's latest reading agrees with it
const lib_ = join(mkdtempSync(join(tmpdir(), "visa-need-")), "n.mjs");
await build({ entryPoints: [new URL("../src/visas/need.ts", import.meta.url).pathname], bundle: true, platform: "node", format: "esm", outfile: lib_, logLevel: "error" });
const { GOV_SAYS } = await import(pathToFileURL(lib_).href);
const settled = (p, d, kw, w) => { const g = GOV_SAYS[p + ">" + d] ?? GOV_SAYS["*>" + d], c = kw === "f" ? LETTER[w] || "0" : kw; return g && (c === g.c || (g.was && c === g.was)) ? g.c : null; };
const pass = [...new Set([...base.keys()].map((k) => k.split(">")[0]))].sort(), dest = [...new Set([...base.keys()].map((k) => k.split(">")[1]))].sort(), to = {}, n = {}, late = {};
for (const d of dest) to[d] = pass.map((p) => {
  const b = base.get(p + ">" + d), w = now.get(p + ">" + d), kb = kind(b), kw = kind(w), c = kb === "-" ? "-" : kb === "." || kw === "." ? "." : kb !== kw ? settle(kb, kw, p, d, b) : kb === "f" ? (b === w && LETTER[b]) || "0" : kb;
  const said = c === "-" ? c : FIRST.some((f) => f(p, d, c)) ? "?" : settled(p, d, kw, w) ?? c;
  // what the record says today about a trip that is read first: never shown, only what a reading is held against (src/visas/checked.ts sure)
  if (said === "?" && kw !== ".") late[p + ">" + d] = kw === "f" ? LETTER[w] || "0" : kw;
  n[said] = (n[said] ?? 0) + 1; return said;
}).join("");
if (process.argv.includes("--check")) {
  const T = JSON.parse(readFileSync(FILE, "utf8")), was = T.pass.split(" "), off = [], word = { f: "no visa", a: "a visa on arrival", e: "an e-visa", t: "an online authorization", v: "a visa", x: "not admitted", "?": "read first" };
  const cls = (c) => (c === undefined ? "." : c === "0" || T.days[c] ? "f" : c);
  for (const [d, row] of Object.entries(T.to)) was.forEach((p, i) => { const a = cls(row[i]), b = cls((to[d] ?? "")[pass.indexOf(p)]); if (a !== b && a !== "." && b !== "." && a !== "-") off.push([p, d, a, b]); });
  // no visa where there is one now, a fee where none is needed or no one is admitted: the ways to be wrong that cost a traveler
  const cost = off.filter(([, , a, b]) => a === "f" || (a !== "?" && (b === "f" || b === "x" || b === "?")));
  console.log(`visa-need: ${was.length} passports, ${Object.keys(T.to).length} places, the record as of ${stamp}: ${off.length} trips changed since the file, ${cost.length} of them between needing a visa and not. ${cost.length ? "Run node scripts/visa-need.mjs, then npm run site:visas and npm run seo." : ""}`);
  for (const [f, t, a, b] of cost.slice(0, 60)) console.log(`  ${f} to ${t}: ${word[a]}, now ${word[b]}`);
  process.exit(cost.length ? 1 : 0);
}
writeFileSync(FILE, JSON.stringify({ source: "Passport Index dataset, 12 January 2025 (MIT, github.com/ilyankou/passport-index-dataset), kept only where the index read again on the second date still says the same, or a government's own page settles it. scripts/visa-need.mjs", read: ["2025-01-12", stamp], days: DAYS, pass: pass.join(" "), to }) + "\n");
writeFileSync(new URL("../supabase/functions/research/late.json", import.meta.url), JSON.stringify({ at: stamp, late }) + "\n");
console.log(`src/visas/need.json: ${pass.length} passports, ${dest.length} places, both records as of ${stamp}`, JSON.stringify(n));
