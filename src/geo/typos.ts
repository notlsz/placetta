/* A place typed with a slip of the finger, read as the place that was meant: "Toronot, ON" is Toronto, "Flushng, NY" is
   Flushing, "Mumbia, India" is Mumbai, "Califronia" is California, "Germnay" is Germany. A phone's keyboard does the same:
   a key next to the one meant counts as a smaller slip than one across the board.

   Until 2026-12-14 a place with one wrong letter matched nothing, so the plan lost its city and the line asked "Which
   city?" (the founder: "like how when typing on iphone typing nearby keys also taps the key the iphone predicts you meant
   to tap"). Nothing here calls a model or the network: it runs on the open places database already loaded
   (src/geo/gazetteer.ts), in well under a millisecond a part once its index is built.

   Only a part that names nothing as written is read again, and only as a whole part (between commas): a street, a ZIP, a
   name the database or the lists hold, or anything not in Latin letters is left as written. */

import { gazetteerVersion, placeKey, placesNamed, regionsNamed, nameKeys, nameShelves } from "./gazetteer";

// QWERTY, each row set off by its stagger, so "Torontp" (p beside o) is a smaller slip than "Torontz"
const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const AT: Record<string, [number, number]> = {};
ROWS.forEach((r, y) => [...r].forEach((ch, x) => (AT[ch] = [x + y * 0.5, y])));
const near = (a: string, b: string) => { const p = AT[a], q = AT[b]; return !!p && !!q && Math.abs(p[0] - q[0]) <= 1 && Math.abs(p[1] - q[1]) <= 1; };
// what one key typed for another costs, by character code: looked up, not worked out, in the inner loop
const SUB = new Float64Array(128 * 128).fill(1);
// (only letters sit beside each other: 676 pairs, not the table's 16,384, which cost every server start 15 ms)
for (let a = 0; a < 128; a++) SUB[a * 128 + a] = 0;
for (const a of Object.keys(AT)) for (const b of Object.keys(AT)) if (a !== b && near(a, b)) SUB[a.charCodeAt(0) * 128 + b.charCodeAt(0)] = 0.5;
const R0 = new Float64Array(64), R1 = new Float64Array(64), R2 = new Float64Array(64);

/** How far apart two names are as typing slips: a neighbouring key 0.5, any other key 1, a letter left out or added 0.8
 *  (0.4 for a doubled letter: "Torronto"), two letters swapped 0.6. Stops early once past `most`. */
export function slipDistance(a: string, b: string, most = 3): number {
  const n = a.length, m = b.length;
  if (n > 62 || m > 62 || Math.abs(n - m) * 0.4 > most) return most + 1;
  let prev2 = R0, prev = R1, cur = R2;
  for (let j = 0; j <= m; j++) prev[j] = j * 0.8;
  for (let i = 1; i <= n; i++) {
    const x = a.charCodeAt(i - 1) & 127, xp = i > 1 ? a.charCodeAt(i - 2) : -1;
    cur[0] = i * 0.8;
    let low = cur[0];
    for (let j = 1; j <= m; j++) {
      const y = b.charCodeAt(j - 1) & 127, yp = j > 1 ? b.charCodeAt(j - 2) : -1;
      let v = prev[j - 1] + SUB[x * 128 + y];
      const d = prev[j] + (x === xp ? 0.4 : 0.8), ins = cur[j - 1] + (y === yp ? 0.4 : 0.8);
      if (d < v) v = d;
      if (ins < v) v = ins;
      if (i > 1 && j > 1 && x === yp && xp === y && prev2[j - 2] + 0.6 < v) v = prev2[j - 2] + 0.6;
      cur[j] = v;
      if (v < low) low = v;
    }
    if (low > most) return most + 1;
    const t = prev2; prev2 = prev; prev = cur; cur = t;
  }
  return prev[m];
}

/** The most slip a part of that length may carry and still be read as a name: one slip in a short name, two in a long one. */
const allowed = (len: number) => (len < 4 ? 0 : len <= 5 ? 0.8 : len <= 8 ? 1.3 : 2);

type Entry = { key: string; bag: number };
type Index = Map<string, Entry[]>;
const bagOf = (s: string) => { let b = 0; for (const ch of s) { const c = ch.charCodeAt(0) - 97; if (c >= 0 && c < 26) b |= 1 << c; } return b; };
const bits = (x: number) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
const build = (names: Iterable<string>, skip?: Index): Index => { const out: Index = new Map(); file(out, new Set(), names, skip); return out; };
function file(out: Index, seen: Set<string>, names: Iterable<string>, skip?: Index): void {
  for (const raw of names) {
    const key = raw.trim();
    if (key.length < 4 || seen.has(key) || /[^a-z '-]/.test(key) || skip?.get(key.length + key[0])?.some(e => e.key === key)) continue;
    seen.add(key);
    // filed by length and first letter: a slip is rarely in the first letter, and then mostly a key beside it
    const at = key.length + key[0], l = out.get(at), e = { key, bag: bagOf(key) };
    if (l) l.push(e); else out.set(at, [e]);
  }
}
/** The database's places and divisions, built once per load; the caller's own names (countries, US states, the lists
 *  typed by hand) beside them, built once per list. */
let BASE: { version: number; index: Index } | null = null;
const EXTRA = new WeakMap<string[], Index>();
function indexes(extra: string[]): Index[] {
  if (!BASE || BASE.version !== gazetteerVersion()) BASE = { version: gazetteerVersion(), index: build(nameKeys()) };
  let x = EXTRA.get(extra);
  if (!x) { x = build(extra.map(placeKey), BASE.index); EXTRA.set(extra, x); }
  return [BASE.index, x];
}
const breath = () => new Promise<void>(r => { const i = (globalThis as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => void }).requestIdleCallback; if (i) i(() => r(), { timeout: 1500 }); else setTimeout(r, 30); });
let warming: { v: number; p: Promise<void> } | null = null;
/** Builds the index ahead, so the first slip is read as fast as the rest: a few milliseconds, then the page has its turn, then
 *  a few more. In one piece it held a phone for four tenths of a second, just after Home came (docs/LESSONS.md, 2026-12-27). A slip
 *  that can't wait builds it at once, and this leaves it at that. Asked for twice it is built once: work that would read a slip
 *  and is in no hurry (the forms filled in the background, src/App.tsx) waits for it here. */
export function warmSlips(rest: () => Promise<unknown> = breath, slice = 5): Promise<void> {
  const v = gazetteerVersion(); if (BASE?.version === v) return Promise.resolve();
  if (warming?.v !== v) warming = { v, p: inPieces(v, rest, slice) };
  return warming.p;
}
async function inPieces(v: number, rest: () => Promise<unknown>, slice: number): Promise<void> {
  const done = () => BASE?.version === v || gazetteerVersion() !== v;
  const out: Index = new Map(), seen = new Set<string>(); let t = performance.now();
  for (const names of nameShelves()) for (let i = 0; i < names.length; i += 200) {
    file(out, seen, names.slice(i, i + 200));
    if (performance.now() - t < slice) continue;
    await rest(); if (done()) return; t = performance.now();
  }
  if (!done()) BASE = { version: v, index: out };
}

/** How big the places a name is are, for a tie: the bigger place is the likelier one meant. */
const weight = (key: string) => Math.max(placesNamed(key)[0]?.pop ?? 0, regionsNamed(key).length ? 5000 : 0);

/** The name a part was most likely meant to be, and the next likeliest when it is as close: undefined when nothing is
 *  near enough. `fits`: a name that agrees with the rest of the place (a town in the state written after it) counts as nearer. */
export function nearestName(part: string, extra: string[], fits?: (key: string) => boolean): { key: string; slip: number; close?: string } | undefined {
  const q = placeKey(part);
  const most = allowed(q.replace(/[ '-]/g, "").length);
  if (!most || /[^a-z '-]/.test(q)) return undefined;
  const ixs = indexes(extra), bag = bagOf(q);
  const found: { key: string; slip: number; w: number }[] = [];
  const firsts = new Set([q[0], q[1], ...[...ROWS.join("")].filter(c => near(c, q[0]))]), span = most < 1 ? 1 : 2;
  for (let len = q.length - span; len <= q.length + span; len++) for (const f of firsts) {
    for (const ix of ixs) for (const e of ix.get(len + f) ?? []) {
      if (bits(e.bag ^ bag) > (most < 1 ? 2 : 4)) continue;
      const slip = slipDistance(q, e.key, most);
      if (slip <= most) found.push({ key: e.key, slip: slip - (fits?.(e.key) ? 0.3 : 0), w: weight(e.key) });
    }
  }
  if (!found.length) return undefined;
  found.sort((a, b) => a.slip - b.slip || b.w - a.w);
  const [best, next] = found;
  return { key: best.key, slip: best.slip, ...(next && next.slip - best.slip < 0.3 ? { close: next.key } : {}) };
}

/** A part's name with each word's first letter capital, as it is shown back ("toronto" → "Toronto", "new york" → "New York"). */
export const shown = (key: string) => key.replace(/(^|[\s'-])([a-z])/g, (_m, s: string, c: string) => s + c.toUpperCase());
