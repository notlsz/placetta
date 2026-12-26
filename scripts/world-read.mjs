// The world map's two public lists, re-read from their sources (the founder, 2026-12-12: "make the active Embargoes,
// Wars, live"). Until now src/geo/world.ts was a copy made by hand on 2026-12-03, and nine days later the tracker
// listed a war the map didn't (Ethiopia).
//
//   node scripts/world-read.mjs            read the sources and update src/geo/worldRead.json
//   node scripts/world-read.mjs --check    read and report, write nothing
//
// What it reads, with a plain request that says who is asking:
//   OFAC, "Sanctions Programs and Country Information": every program on the page and the day OFAC last updated it.
//   CFR, Global Conflict Tracker: the conflicts it types as a civil war or an interstate war, each with its name, its
//   types and its status, word for word.
// What it writes: exactly what the pages say, and the day it read them. It adds nothing of its own: the map draws a
// war only if the tracker lists it today AND src/geo/worldPlaces.json knows where to put it and what to call it in
// Chinese; a listed war with no place is reported ("pending") and not drawn; a war the tracker no longer lists stops
// being drawn the same day. A page that can't be read, or reads as nothing, changes nothing: the old reading and its
// date stay, and the date on the map says how old it is.
// The file is rewritten when what the pages say changed, or once a day for the date. Run by
// .github/workflows/world-watch.yml; the parsers are tested on saved pages in npm run test:map.
import { readFileSync, writeFileSync } from "node:fs";

export const SOURCES = {
  ofac: "https://ofac.treasury.gov/sanctions-programs-and-country-information",
  civil: "https://www.cfr.org/global-conflict-tracker/type/civil-war",
  interstate: "https://www.cfr.org/global-conflict-tracker/type/interstate-war",
};
const STATUSES = ["Worsening", "Unchanging", "Improving"];
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&apos;|&rsquo;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** OFAC's table: every program with the day it was last updated. Throws when the page isn't that table.
 *  The same table is read however its tags are written: after 2026-12-18 the page came minified, its attributes without
 *  quotes and the links without hreflang, and the reader saw no row until 2026-12-23 (docs/LESSONS.md, 2026-12-23). */
export function programsOn(html) {
  const rows = [...html.matchAll(/<a\b[^>]*?\bhref="?(\/sanctions-programs-and-country-information\/[^"\s>]+)"?[^>]*>([^<]+)<\/a>\s*<\/td>\s*<td[^>]*>(?:\s*<a[^>]*>)?\s*<time\b[^>]*?\bdatetime="?(\d{4}-\d{2}-\d{2})/g)]
    .map((m) => ({ name: text(m[2]), url: "https://ofac.treasury.gov" + m[1], updated: m[3] }));
  if (rows.length < 10) throw new Error(`OFAC's page lists ${rows.length} programs: not the page it was`);
  if (rows.some((r) => r.name.length > 120 || /[<>{}]/.test(r.name) || /["'\s<>]/.test(r.url))) throw new Error("OFAC's page has a row that isn't a program's name and address");
  return rows;
}

/** A tracker page's conflicts in its own order: the name, the address, the types and the status. Throws when a conflict
 *  it lists has no type or no status it knows, so a changed page is never read as a quiet world. */
export function conflictsOn(html) {
  const listed = [...html.matchAll(/"@type":"ListItem","position":\d+,"name":"([^"]+)","url":"(https:\/\/www\.cfr\.org\/global-conflict-tracker\/conflict\/[^"]+)"/g)];
  if (!listed.length) throw new Error("the tracker's page lists no conflicts: not the page it was");
  return listed.map(([, name, url]) => {
    const at = html.indexOf(`>${name}</span></a></h3>`);
    // an entry's own block ends where the next entry's heading does, so one with no type can't borrow its neighbour's
    const end = at < 0 ? -1 : html.indexOf("</span></a></h3>", at + name.length + 20);
    const block = at < 0 ? "" : html.slice(at, end < 0 ? at + 8000 : Math.min(end, at + 8000));
    const type = />Type<\/dt><dd[^>]*>([\s\S]*?)<\/dd>/.exec(block), status = />Status<\/dt><dd[^>]*>([\s\S]*?)<\/dd>/.exec(block);
    const types = type ? [...type[1].matchAll(/>([^<>]+)</g)].map((m) => text(m[1])).filter(Boolean) : [];
    const st = status ? text(status[1]) : "";
    if (!types.length || !STATUSES.includes(st)) throw new Error(`the tracker's entry for "${name}" has no type or a status the map doesn't know ("${st}")`);
    // what a page says is data: a name is a short line of text, a type a short label, or the page isn't the page
    if (name.length > 90 || /[<>{}]/.test(name) || types.length > 6 || types.some((t) => t.length > 40)) throw new Error("the tracker's page has an entry that isn't a conflict's name and types");
    return { name: text(name), url, types, status: st };
  });
}

/** What the map may draw of a reading: wars by the tracker's own typing, one entry a conflict. */
export function wars(civil, interstate) {
  const seen = new Map();
  for (const c of [...interstate, ...civil]) if (!seen.has(c.name)) seen.set(c.name, c);
  return [...seen.values()];
}

/** The next file: the reading when it differs from the last, the last with today's date when a day has passed, else null. */
export function next(prev, read, today) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const out = { embargo: { read: today, programs: read.programs }, conflicts: { read: today, listed: read.listed } };
  const changed = !prev || !same(prev.embargo?.programs, read.programs) || !same(prev.conflicts?.listed, read.listed);
  if (changed) return out;
  return prev.embargo.read < today || prev.conflicts.read < today ? out : null;
}

const FILE = new URL("../src/geo/worldRead.json", import.meta.url), PLACES = new URL("../src/geo/worldPlaces.json", import.meta.url);
async function page(url) {
  const r = await fetch(url, { headers: { "user-agent": "PlacettaWorldRead/1.0 (+https://www.placetta.com; reads this page twice a day)", accept: "text/html" }, signal: AbortSignal.timeout(40_000) });
  if (!r.ok) throw new Error(`${url} answered ${r.status}`);
  return r.text();
}

// only when run by name: bundled into a test, this file is somebody else's module and must read and write nothing
if (/(^|[\\/])world-read\.mjs$/.test(process.argv[1] ?? "")) {
  const check = process.argv.includes("--check"), today = new Date().toISOString().slice(0, 10);
  const prev = JSON.parse(readFileSync(FILE, "utf8")), places = JSON.parse(readFileSync(PLACES, "utf8"));
  let read;
  try {
    const [o, c, i] = await Promise.all([page(SOURCES.ofac), page(SOURCES.civil), page(SOURCES.interstate)]);
    read = { programs: programsOn(o), listed: wars(conflictsOn(c), conflictsOn(i)) };
  } catch (e) {
    console.error(`not read: ${e.message}. The last reading stays (embargoes ${prev.embargo.read}, wars ${prev.conflicts.read}).`);
    process.exit(2);
  }
  const pending = read.listed.filter((c) => !places.conflicts[c.name]).map((c) => c.name);
  const gone = Object.keys(places.conflicts).filter((n) => !read.listed.some((c) => c.name === n));
  const lost = places.embargoes.filter((e) => !read.programs.some((p) => p.name === e.program)).map((e) => e.program);
  const was = new Map((prev.conflicts.listed ?? []).map((c) => [c.name, c.status]));
  const moved = read.listed.filter((c) => was.has(c.name) && was.get(c.name) !== c.status).map((c) => `${c.name}: ${was.get(c.name)} to ${c.status}`);
  console.log(`read ${today}: ${read.programs.length} OFAC programs, ${read.listed.length} wars on the tracker`);
  for (const m of moved) console.log(`status changed: ${m}`);
  for (const n of gone) console.log(`no longer listed as a war (the map stops drawing it): ${n}`);
  for (const n of pending) console.log(`pending: the tracker lists "${n}" and src/geo/worldPlaces.json has no place for it, so the map doesn't draw it yet`);
  for (const n of lost) console.log(`pending: OFAC's page no longer lists "${n}", so the map stops calling that country embargoed; read why`);
  const out = next(prev, read, today);
  if (out && !check) { writeFileSync(FILE, JSON.stringify(out, null, 1) + "\n"); console.log("wrote src/geo/worldRead.json"); }
  else console.log(out ? "would write src/geo/worldRead.json" : "nothing new today");
  process.exit(pending.length || lost.length ? 3 : 0);
}
