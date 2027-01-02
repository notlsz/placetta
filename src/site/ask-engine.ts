/* The reader behind /ask, in a thread of its own so typing and the Earth never wait for it: the whole engine (src/ask, the
   app's own plan engine under it), the site's reader of places, and where on Earth each is. A line comes in, an answer goes out
   in a few thousandths of a second; the state's or the country's own list is fetched after the first answer and the line
   answered again with it. Nothing typed leaves the device: the only files asked for are lists.
   Built by `npm run site:check` into site/ask-engine.js; the page falls back to loading it as a script where a browser
   won't start a worker (window.PlacettaAsk). */
import { load, read, type Index } from "./where";
import { ask, type Asked, type Read } from "../ask";
import type { PageShard } from "../licenses/pages";
import AT from "../ask/at.json";
import TOWNS from "../ask/towns.bin";
import { NOISES, rowFor, type Heard } from "../ask/heard";
import { visaCountryName } from "../visas";
import { onlyState, type Row, type Step } from "../hq/rollout";
import { stepsOf } from "../hq/steps";

export type Question = { n: number; line: string; passport?: string; old?: boolean };
/** A place pressed on the planet, and the town nearest to it: its name as a line would say it. */
export type Near = { near: [number, number]; id: number };
export type Town = { id: number; town: { en: string; cc: string; st: string; at: [number, number] } | null };
export type Answer = { n: number; a: Asked; at: [number, number] | null; kind: string; slug: string; name: string; plan: boolean; more: boolean; /** How many live there, in thousands; 0 where nobody has said. */ big: number };
/** A place somebody is listening to, and what each sound would mean there. */
export type Here = { here: string; id: number };
export type Heards = { id: number; heard: Record<string, Heard>; as: Answer | null };
/** A brand's signed stores (src/site/rollout.ts): the places as they were written, and what it opens. */
export type Roll = { roll: Row[]; what: string; id: number };
/** One place of them: where it is and, the first time it's met, everything a store there takes. stand: only its state was given, so this is one of its largest towns. */
export type Spot = { key: string; en: string; zh: string; cc: string; st: string; at: [number, number]; big: number; stand?: true };
/** An answer a line, as each is worked out: n stores at every spot. left: a line that names no place. Then done. */
export type Rolling = { id: number; row: number; n: number[]; spots: Spot[]; steps: Record<string, Step[]>; on?: string; left?: string } | { id: number; done: true };
type Files = Record<string, string>;
const at = AT as { countries: Record<string, number[]>; states: Record<string, number[]>; cities: Record<string, number[]> };
const kept = new Map<string, Promise<PageShard | null>>(); let given: Files = {}, ready: Promise<void> | null = null, towns = new Map<string, number>(), names: { en: string; cc: string; st: string; big: number }[] = [], listed = (_city: string, _kind: string): boolean => false;
const get = async (u: string): Promise<string> => { if (u in given) return given[u]; const r = await fetch(u); if (!r.ok) throw new Error(u); return r.text(); };
const spots = new Int16Array(Uint8Array.from(atob(TOWNS), (c) => c.charCodeAt(0)).buffer), key = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** The lists a first answer needs: the places and the plans' index. Where the towns are comes with this file. */
export function start(files: Files = {}): Promise<void> {
  given = files; return (ready ??= (async () => {
    const [text, index] = await Promise.all([get("/where.txt"), get("/guides/plan/index.json")]);
    const ix = JSON.parse(index) as Index, kinds = new Map(ix.kinds.map((k, i) => [k[0], i])), has = new Map(ix.cities.map((c) => [c[0], c[4]])); load(text, ix); listed = (c, k) => !!has.get(c)?.includes(kinds.get(k) ?? -1);
    let where = "", i = 0; const m = new Map<string, number>(), all: typeof names = []; for (const l of text.slice(text.lastIndexOf("\n\n") + 2).split("\n")) { if (!l) continue; if (l[0] === "=") { where = l.slice(1); continue; } const [en, big] = l.split("|"), k = `${key(en)}|${where}`, [cc, st] = where.split("|"); if (!m.has(k)) m.set(k, i); all.push({ en, cc, st: st ?? "", big: +big || 0 }); i++; } if (i * 2 === spots.length) { towns = m; names = all; } else { towns = new Map(); names = []; }
  })().catch((e) => { ready = null; throw e; }));
}
const ofTown = (en: string, cc: string, st: string): [number, number] | null => { const i = towns.get(`${key(en)}|${cc}${st ? `|${st}` : ""}`); return i === undefined || spots[i * 2] === 32767 ? null : [spots[i * 2] / 180, spots[i * 2 + 1] / 180]; };
/** Where the Earth turns to: the town, else its city, its state's capital or its country's; for a rule of the whole country's, its capital. */
export function spotOf(a: Asked, r: Read): [number, number] | null {
  const p = a.place ?? r.place; if (!p) return a.rows.length ? at.countries.US as [number, number] : null; const own = (p as { at?: [number, number] }).at; if (own) return own;
  const c = p.slug && at.cities[p.slug]; if (c) return c as [number, number]; if (!p.wide) for (const n of [p.en, p.en.split(", ").pop()!, p.en.split(", ")[0]]) { const s = ofTown(n, p.cc, p.st) ?? ofTown(n, p.cc, ""); if (s) return s; }
  return (at.states[`${p.cc}|${p.st}`] ?? at.countries[p.cc] ?? null) as [number, number] | null;
}
/** How many people live in the place, in thousands: the town of that name, there. */
function bigOf(a: Asked, r: Read): number { const p = a.place ?? r.place; if (!p || p.wide) return 0; for (const n of [p.en, p.en.split(", ").pop()!, p.en.split(", ")[0]]) for (const k of [`${key(n)}|${p.cc}${p.st ? `|${p.st}` : ""}`, `${key(n)}|${p.cc}`]) { const i = towns.get(k); if (i !== undefined && names[i]) return names[i].big; } return 0; }
/** The town to say for a place pressed: near, and of some size, since a finger covers a county. */
export async function near(q: Near): Promise<Town> {
  await start(given); const [la, lo] = q.near, c = Math.cos((la * Math.PI) / 180); let best = -1, score = Infinity; for (let i = 0; i < names.length; i++) { const x = spots[i * 2]; if (x === 32767) continue; const a = x / 180 - la, b = (((spots[i * 2 + 1] / 180 - lo + 540) % 360) - 180) * c, d = Math.hypot(a, b); if (d > 14) continue; const s = (d + .25) / Math.pow(1 + names[i].big, .42); if (s < score) { score = s; best = i; } }
  if (best < 0) return { id: q.id, town: null }; const t = names[best], at_: [number, number] = [spots[best * 2] / 180, spots[best * 2 + 1] / 180]; return { id: q.id, town: { en: t.en, cc: t.cc, st: t.st, at: at_ } };
}
/** What every sound the ear knows would need in this place: one line each to the same engine, and the row that's meant. */
export async function hears(q: Here): Promise<Heards> {
  const said = new Map<string, Answer>(), get = async (l: string) => { let x = said.get(l); if (!x) { await answer({ n: -1, line: l.replace("{p}", q.here) }, (y) => { x = y; }); said.set(l, x!); } return x!; }; const first = await get("Open a restaurant in {p}"); if (!first.a.place) return { id: q.id, heard: {}, as: null };
  const heard: Record<string, Heard> = {}; for (const x of NOISES) heard[x.id] = rowFor(x, x.ask ? (await get(x.ask)).a.rows : [], first.a.place.cc); return { id: q.id, heard, as: first };
}
/** Every line of a brand's list: its place, and that place's plan. A state alone stands in its largest towns, one store in each while there are towns. */
export async function roll(q: Roll, say: (x: Rolling) => void, stop: () => boolean = () => false, today = new Date()): Promise<void> {
  await start(given); const day = iso(today), seen = new Map<string, Spot[]>(), known = new Set<string>(), what = q.what.trim() || "shop"; let t0 = Date.now();
  for (let i = 0; i < q.roll.length; i++) {
    const row = q.roll[i], st = onlyState(row.place); if (stop()) return; if (Date.now() - t0 > 24) { await new Promise((f) => setTimeout(f, 0)); t0 = Date.now(); } let spots = seen.get(row.place);
    if (!spots) {
      if (st) spots = names.map((x, k) => ({ x, k })).filter(({ x, k }) => x.cc === "US" && x.st === st && x.big > 0 && spots_(k)).sort((a, b) => b.x.big - a.x.big).slice(0, 60).map(({ x, k }) => ({ key: `${x.en}, ${st}`, en: `${x.en}, ${st}`, zh: "", cc: "US", st, at: spots_(k)!, big: x.big, stand: true as const }));
      else { const line = `Open a coffee shop in ${row.place}`, r = read(line) as unknown as Read, a = ask(line, r, { today: day }), p = a.place, us = p?.cc === "US" || p?.cc === "PR", at = spotOf(a, r), land = p ? visaCountryName(p.cc).en.replace(/^the /, "") : ""; spots = !p || !p.cc || !at || p.wide && us ? [] : [{ key: us ? `${p.en}, ${p.st}` : p.wide || p.en.endsWith(`, ${land}`) ? p.en : `${p.en}, ${land}`, en: us ? `${p.en}, ${p.st}` : p.en, zh: p.zh, cc: p.cc, st: p.st, at, big: bigOf(a, r) }]; }
      seen.set(row.place, spots);
    }
    if (!spots.length) { say({ id: q.id, row: i, n: [], spots: [], steps: {}, left: row.place }); continue; }
    // twelve in Texas are its twelve largest towns; more than it has towns, and the largest take another
    const n = spots.slice(0, st ? row.n : 1).map(() => 0); for (let k = 0; k < row.n; k++) n[k % n.length]++; const used = spots.slice(0, n.length), steps: Record<string, Step[]> = {}; for (const s of used) if (!known.has(s.key)) { known.add(s.key); steps[s.key] = stepsOf(what, s.key, day); }
    say({ id: q.id, row: i, n, spots: used, steps, ...(row.on ? { on: row.on } : {}) });
  }
  say({ id: q.id, done: true });
}
const spots_ = (i: number): [number, number] | null => (spots[i * 2] === 32767 || spots[i * 2] === undefined ? null : [spots[i * 2] / 180, spots[i * 2 + 1] / 180]), iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const shard = (f: string) => { let p = kept.get(f); if (!p) { p = get(`/data/licenses/${f}.json`).then((t) => JSON.parse(t) as PageShard).catch(() => { kept.delete(f); return null; }); kept.set(f, p); } return p; };
const loaded = new Map<string, PageShard>();

/** Answers a line, then answers it again when a list that could say more has come. */
export async function answer(q: Question, say: (x: Answer) => void, today = new Date()): Promise<void> {
  await start(given); const r = read(q.line) as unknown as Read, o = { today: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`, ...(q.passport ? { passport: q.passport } : {}), ...(q.old === undefined ? {} : { old: q.old }) }, out = (a: Asked, more: boolean) => say({ n: q.n, a, at: spotOf(a, r), big: bigOf(a, r), kind: r.kind, slug: a.place?.slug || "", name: r.name, plan: !!r.kind && listed(a.place?.slug || "", r.kind), more });
  const first = ask(q.line, r, o), here = first.files.map((f) => loaded.get(f)); if (first.files.length && here.every(Boolean)) { out(ask(q.line, r, { ...o, shards: here as PageShard[] }), false); return; }
  out(first, first.files.length > 0); if (!first.files.length) return; const got = await Promise.all(first.files.map(shard)); got.forEach((s, i) => { if (s) loaded.set(first.files[i], s); }); const l = got.filter((s): s is PageShard => !!s); if (l.length) out(ask(q.line, r, { ...o, shards: l }), false);
}
if (typeof document === "undefined") { if (typeof self !== "undefined") { const me = self as unknown as { onmessage: (e: MessageEvent) => void; postMessage: (x: unknown) => void }; let last = 0, rolls = 0;
  me.onmessage = (e) => { const m = e.data as { files?: Files } | Question | Near | Here | Roll; if ("roll" in m) { rolls = m.id; roll(m, (x) => { if (x.id === rolls) me.postMessage(x); }, () => m.id !== rolls).catch(() => me.postMessage({ id: m.id, done: true })); return; } if ("here" in m) { hears(m).then((x) => me.postMessage(x), () => me.postMessage({ id: m.id, heard: {}, as: null })); return; } if ("near" in m) { near(m).then((x) => me.postMessage(x), () => me.postMessage({ id: m.id, town: null })); return; } if (!("n" in m)) { start(m.files).then(() => me.postMessage({ ready: true }), () => me.postMessage({ failed: true })); return; } last = m.n; answer(m, (x) => { if (x.n === last) me.postMessage(x); }).catch(() => me.postMessage({ failed: true })); };
} } else (window as unknown as { PlacettaAsk: object }).PlacettaAsk = { start, answer, near, hears, roll };
