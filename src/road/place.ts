import { random } from "./mesh.ts";
import { layers, type Shape } from "./tile.ts";

/* The real place around a store: the shapes and heights of its buildings, its streets, and what kinds of shops stand
   where, from the open map (OpenStreetMap, in OpenMapTiles' layers, served free by OpenFreeMap). A store's place is read
   once, kept as this small list, and drawn by the browser (town.ts); nothing is asked of anyone after that. Where there
   is no address yet, `madeUp` gives a street of the same kind that is nobody's.

   Metres from the store, x to the east and z to the south; stored in tenths of a metre so a neighbourhood is ~15 KB sent.
   Pure: bytes in, a Place out (scripts/road-test.ts). The server reads places with this same file. */
export type Way = { /** a: main road, b: street, c: small street, s: driveway, w: for walking, t: tram on the street, r: railway on a bridge */ c: "a" | "b" | "c" | "s" | "w" | "t" | "r"; /** curb to curb */ w: number; one?: 1; n?: string; p: number[] };
export type Place = {
  v: 1; lat: number; lon: number; street?: string; made?: 1;
  /** height, where it starts above the ground, then its outline and any courtyards */ b: [number, number, ...number[][]][];
  r: Way[]; /** real things by kind: [index in KINDS, x, z] */ k: [number, number, number][]; /** grass */ g: number[][]; /** water */ q: number[][];
  /** the scripts its own shops write in beside Latin, most first */ say: string[];
};
export const KINDS = ["restaurant", "fast_food", "cafe", "bar", "bakery", "pharmacy", "bank", "clothes", "grocery", "beauty", "jewelry", "phone", "laundry", "books", "flowers", "clinic", "hotel", "school", "post", "shop", "office", "bus", "bin", "bike"] as const;
export type Kind = typeof KINDS[number];
const KIND: Record<string, Kind> = { restaurant: "restaurant", food_court: "restaurant", fast_food: "fast_food", ice_cream: "cafe", cafe: "cafe", bar: "bar", pub: "bar", beer: "bar", biergarten: "bar", bakery: "bakery", pharmacy: "pharmacy", chemist: "pharmacy", bank: "bank", atm: "bank", clothing_store: "clothes", clothes: "clothes", shoes: "clothes", fashion: "clothes", boutique: "clothes", grocery: "grocery", supermarket: "grocery", convenience: "grocery", greengrocer: "grocery", butcher: "grocery", seafood: "grocery", alcohol_shop: "grocery", hairdresser: "beauty", beauty: "beauty", massage: "beauty", nail_salon: "beauty", cosmetics: "beauty", jewelry: "jewelry", watches: "jewelry", mobile_phone: "phone", electronics: "phone", computer: "phone", laundry: "laundry", dry_cleaning: "laundry", books: "books", library: "books", stationery: "books", florist: "flowers", doctors: "clinic", dentist: "clinic", clinic: "clinic", hospital: "clinic", optician: "clinic", lodging: "hotel", hotel: "hotel", hostel: "hotel", school: "school", college: "school", kindergarten: "school", language_school: "school", post: "post", post_office: "post", shop: "shop", office: "office", bus_stop: "bus", waste_basket: "bin", bicycle_parking: "bike" };

const Z = 14, N = 2 ** Z, EARTH = 40_075_016.686;
/** How far around a store its place reaches, in metres. */
export const REACH = 420;
const tileX = (lon: number) => (lon + 180) / 360 * N, tileY = (lat: number) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * N;
const metres = (lat: number) => EARTH * Math.cos(lat * Math.PI / 180) / N;
/** The squares of the map a place needs: one to four. */
export function tilesFor(lat: number, lon: number): { z: number; x: number; y: number }[] {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 84 || Math.abs(lon) > 180) return [];
  const r = REACH / metres(lat), out = []; for (let x = Math.floor(tileX(lon) - r); x <= Math.floor(tileX(lon) + r); x++) for (let y = Math.floor(tileY(lat) - r); y <= Math.floor(tileY(lat) + r); y++) out.push({ z: Z, x: (x + N) % N, y });
  return out;
}

const area = (p: number[]) => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a / 2; };
/** Straight runs lose their middle points, and corners closer than `least` become one. */
function tidy(p: number[], least: number): number[] {
  const q: number[] = []; for (let i = 0; i < p.length; i += 2) { const n = q.length; if (n && Math.hypot(p[i] - q[n - 2], p[i + 1] - q[n - 1]) < least) continue; q.push(p[i], p[i + 1]); }
  if (q.length > 6 && Math.hypot(q[0] - q[q.length - 2], q[1] - q[q.length - 1]) < least) q.length -= 2;
  for (let i = 0; q.length > 6 && i < q.length;) { const n = q.length, a = (i + n - 2) % n, b = (i + 2) % n, ux = q[i] - q[a], uz = q[i + 1] - q[a + 1], vx = q[b] - q[i], vz = q[b + 1] - q[i + 1]; if (Math.abs(ux * vz - uz * vx) < .02 * Math.hypot(ux, uz) * Math.hypot(vx, vz) && ux * vx + uz * vz > 0) q.splice(i, 2); else i += 2; }
  return q;
}
const near = (p: number[]) => { let d = Infinity; for (let i = 0; i < p.length; i += 2) d = Math.min(d, Math.hypot(p[i], p[i + 1])); return d; };
const dm = (p: number[]) => p.map(v => Math.round(v * 10));
const WIDE: Record<string, [Way["c"], number]> = { motorway: ["a", 16], trunk: ["a", 16], primary: ["a", 15], secondary: ["b", 13.5], tertiary: ["b", 11.5], minor: ["c", 9.2], service: ["s", 5] };
const SCRIPT: [string, RegExp][] = [["zh", /\p{Script=Han}/u], ["ko", /\p{Script=Hangul}/u], ["ja", /[\p{Script=Hiragana}\p{Script=Katakana}]/u], ["th", /\p{Script=Thai}/u], ["ar", /\p{Script=Arabic}/u], ["ru", /\p{Script=Cyrillic}/u], ["hi", /\p{Script=Devanagari}/u], ["he", /\p{Script=Hebrew}/u], ["el", /\p{Script=Greek}/u]];

/** The place around a point, from the map's squares that cover it. null when there is no street in reach. */
export function fromTiles(tiles: { x: number; y: number; bytes: Uint8Array }[], lat: number, lon: number): Place | null {
  const X = tileX(lon), Y = tileY(lat), m = metres(lat), at: Place = { v: 1, lat, lon, b: [], r: [], k: [], g: [], q: [], say: [] }, names: { n: string; p: number[] }[] = [], says = new Map<string, number>(); let named = 0;
  for (const t of tiles) {
    const L = layers(t.bytes, ["building", "transportation", "transportation_name", "poi", "landcover", "water", "park"]);
    const own = (x: number, y: number, e: number) => x >= 0 && y >= 0 && x < e && y < e, to = (p: number[], e: number) => { const o: number[] = new Array(p.length); for (let i = 0; i < p.length; i += 2) { o[i] = (t.x + p[i] / e - X) * m; o[i + 1] = (t.y + p[i + 1] / e - Y) * m; } return o; };
    const rings = (s: Shape, e: number, least: number) => { const out: number[][][] = []; for (const part of s.parts) { if (part.length < 6) continue; const hole = area(part) < 0; let cx = 0, cy = 0; for (let i = 0; i < part.length; i += 2) { cx += part[i]; cy += part[i + 1]; } if (hole) { if (out.length) { const q = tidy(to(part, e), least); if (q.length >= 6 && Math.abs(area(q)) > 8) out[out.length - 1].push(q); } continue; } out.push(own(cx / (part.length / 2), cy / (part.length / 2), e) ? [tidy(to(part, e), least)] : []); } return out.filter(r => r[0]?.length >= 6); };
    for (const s of L.building?.shapes ?? []) {
      if (s.tags.hide_3d === true) continue; const h = +s.tags.render_height || 0, low = +s.tags.render_min_height || 0;
      for (const r of rings(s, L.building.extent, .45)) { const a = Math.abs(area(r[0])), d = near(r[0]); if (a < 14 || d > REACH || (d > 260 && (a < 90 && h < 14))) continue; at.b.push([Math.round(Math.max(3, h) * 10), Math.round(Math.max(0, Math.min(low, h - 1)) * 10), ...r.map(dm)]); }
    }
    for (const s of L.transportation?.shapes ?? []) {
      const c = String(s.tags.class ?? ""), sub = String(s.tags.subclass ?? ""), under = s.tags.brunnel === "tunnel", over = s.tags.brunnel === "bridge", e = L.transportation.extent; if (under || s.kind !== 2) continue;
      const kind = WIDE[c] ?? (c === "path" && sub === "pedestrian" ? ["w", 6] : (c === "transit" || c === "rail") && !over && /tram|light_rail/.test(sub) ? ["t", 0] : c === "rail" && over ? ["r", 9] : null) as [Way["c"], number] | null; if (!kind || (over && kind[0] !== "r" && c === "motorway")) continue;
      for (const part of s.parts) for (const run of inside(part, e)) { const p = tidyLine(to(run, e)); if (p.length >= 4 && near(dense(p)) < REACH - 20) at.r.push({ c: kind[0], w: kind[1], ...(Number(s.tags.oneway) ? { one: 1 as const } : {}), p: Number(s.tags.oneway) < 0 ? back(p) : p }); }
    }
    for (const s of L.transportation_name?.shapes ?? []) if (s.kind === 2 && typeof s.tags.name === "string" && WIDE[String(s.tags.class)]) for (const p of s.parts) names.push({ n: String(s.tags["name:latin"] || s.tags.name), p: to(p, L.transportation_name.extent) });
    for (const s of L.poi?.shapes ?? []) {
      const k = KIND[String(s.tags.subclass)] ?? KIND[String(s.tags.class)], p = s.parts[0]; if (!k || !p || !own(p[0], p[1], L.poi.extent)) continue; const [x, z] = to(p, L.poi.extent); if (Math.hypot(x, z) > REACH - 40) continue;
      at.k.push([KINDS.indexOf(k), Math.round(x * 10), Math.round(z * 10)]); const n = String(s.tags.name ?? ""), said = n + String(s.tags["name:zh"] ?? "") + String(s.tags["name:ko"] ?? "") + String(s.tags["name:ja"] ?? ""); if (n && k !== "bus") { named++; for (const [l, re] of SCRIPT) if (re.test(said)) says.set(l, (says.get(l) ?? 0) + 1); }
    }
    for (const [from, into] of [["landcover", at.g], ["water", at.q]] as const) for (const s of L[from]?.shapes ?? []) { if (s.kind !== 3 || (from === "landcover" && !/grass|wood/.test(String(s.tags.class))) || (from === "water" && s.tags.class === "swimming_pool")) continue; for (const part of s.parts) { const p = tidy(to(part, L[from].extent), 1.5); if (p.length >= 6 && area(part) > 0 && Math.abs(area(p)) > 60 && near(p) < REACH) into.push(dm(p.map(v => Math.max(-900, Math.min(900, v))))); } }
  }
  for (const r of at.r) { if (r.c === "t" || r.c === "r" || r.c === "s") continue; const i = Math.max(0, (r.p.length >> 2) * 2 - (r.p.length > 4 ? 0 : 2)), mx = (r.p[i] + (r.p[i + 2] ?? r.p[i])) / 2, mz = (r.p[i + 1] + (r.p[i + 3] ?? r.p[i + 1])) / 2; let best = 6; for (const n of names) { const d = toLine(n.p, mx, mz).d; if (d < best) { best = d; r.n = n.n; } } }
  const main = nearest(at.r, 0, 0); if (!main) return null;
  at.street = main.way.n; at.say = [...says].filter(([, n]) => n >= 3 && n / Math.max(1, named) > .03).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 2);
  widths(at); for (const r of at.r) { r.p = dm(r.p); r.w = Math.round(r.w * 10); }
  return at;
}
const back = (p: number[]) => { const o: number[] = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; };
const tidyLine = (p: number[]) => { const q = [p[0], p[1]]; for (let i = 2; i < p.length; i += 2) { const last = i === p.length - 2, n = q.length; if (!last && Math.hypot(p[i] - q[n - 2], p[i + 1] - q[n - 1]) < 1) continue; q.push(p[i], p[i + 1]); } return q; };
/** A point every ten metres of a line, so a long straight one counts as near when only its middle is. */
const dense = (p: number[]) => { const o = [...p]; for (let i = 0; i + 3 < p.length; i += 2) { const n = Math.min(60, Math.floor(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 10)); for (let k = 1; k < n; k++) o.push(p[i] + (p[i + 2] - p[i]) * k / n, p[i + 1] + (p[i + 3] - p[i + 1]) * k / n); } return o; };
/** The stretches of a line inside its own square, so two squares never both draw the seam. */
function inside(p: number[], e: number): number[][] {
  const out: number[][] = []; let now: number[] = [];
  for (let i = 0; i + 3 < p.length; i += 2) {
    let a = 0, b = 1; const x = p[i], y = p[i + 1], dx = p[i + 2] - x, dy = p[i + 3] - y; let ok = true;
    for (const [q, d] of [[x, dx], [y, dy]]) { if (Math.abs(d) < 1e-9) { if (q < 0 || q > e) ok = false; continue; } const t0 = (0 - q) / d, t1 = (e - q) / d; a = Math.max(a, Math.min(t0, t1)); b = Math.min(b, Math.max(t0, t1)); }
    if (!ok || a >= b) { if (now.length) out.push(now); now = []; continue; }
    if (!now.length) now.push(x + dx * a, y + dy * a); now.push(x + dx * b, y + dy * b); if (b < 1) { out.push(now); now = []; }
  }
  if (now.length) out.push(now); return out;
}

/** The nearest point of a line: how far, where, which piece, and how far along it. */
export function toLine(p: number[], x: number, z: number): { d: number; x: number; z: number; i: number; s: number } {
  let best = { d: Infinity, x: 0, z: 0, i: 0, s: 0 }, run = 0;
  for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz) || 1e-9, t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (l * l))), qx = p[i] + dx * t, qz = p[i + 1] + dz * t, d = Math.hypot(x - qx, z - qz); if (d < best.d) best = { d, x: qx, z: qz, i, s: run + t * l }; run += l; }
  return best;
}
export function nearest(r: Way[], x: number, z: number, kinds = "abc"): { way: Way; at: ReturnType<typeof toLine> } | null {
  let best: { way: Way; at: ReturnType<typeof toLine> } | null = null; for (const way of r) { if (!kinds.includes(way.c)) continue; const at = toLine(way.p, x, z); if (at.d < (best?.at.d ?? 90)) best = { way, at }; } return best;
}
/** How wide each street really is, from how far apart the buildings along it stand: a sixth of that is pavement on
 *  either side, and the rest is road, within what its class can be. */
function widths(at: Place) {
  const edges: number[] = []; for (const b of at.b) { const p = b[2]; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; edges.push(p[i] / 10, p[i + 1] / 10, p[j] / 10, p[j + 1] / 10); } }
  const cell = 30, grid = new Map<number, number[]>(), key = (x: number, z: number) => (Math.floor(x / cell) + 500) * 1000 + Math.floor(z / cell) + 500;
  for (let i = 0; i < edges.length; i += 4) { const seen = new Set<number>(); const n = Math.ceil(Math.hypot(edges[i + 2] - edges[i], edges[i + 3] - edges[i + 1]) / 10) + 1; for (let k = 0; k <= n; k++) { const q = key(edges[i] + (edges[i + 2] - edges[i]) * k / n, edges[i + 1] + (edges[i + 3] - edges[i + 1]) * k / n); if (!seen.has(q)) { seen.add(q); const g = grid.get(q); if (g) g.push(i); else grid.set(q, [i]); } } }
  const cast = (x: number, z: number, dx: number, dz: number) => { let best = 26; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of grid.get(key(x + a * cell, z + b * cell)) ?? []) { const ex = edges[i + 2] - edges[i], ez = edges[i + 3] - edges[i + 1], det = dx * ez - dz * ex; if (Math.abs(det) < 1e-6) continue; const t = ((edges[i] - x) * ez - (edges[i + 1] - z) * ex) / det, u = ((edges[i] - x) * dz - (edges[i + 1] - z) * dx) / det; if (t > 0 && t < best && u >= 0 && u <= 1) best = t; } return best; };
  for (const r of at.r) {
    if (!"abc".includes(r.c)) continue; const gaps: number[] = [];
    for (let i = 0; i + 3 < r.p.length; i += 2) { const dx = r.p[i + 2] - r.p[i], dz = r.p[i + 3] - r.p[i + 1], l = Math.hypot(dx, dz); if (l < 6) continue; for (let s = 4; s < l; s += 9) { const x = r.p[i] + dx * s / l, z = r.p[i + 1] + dz * s / l, a = cast(x, z, -dz / l, dx / l), b = cast(x, z, dz / l, -dx / l); if (a < 26 && b < 26) gaps.push(2 * Math.min(a, b) * .5 + (a + b) * .5); } }
    const [lo, hi] = r.c === "a" ? [11, 21] : r.c === "b" ? [9, 17] : [3.6, 11.5]; if (gaps.length > 2) { gaps.sort((a, b) => a - b); const g = gaps[Math.floor(gaps.length * .35)]; r.w = Math.max(lo, Math.min(hi, g * .66)); }
  }
}

/** The same place in metres, ready to draw. */
export function open(p: Place): Place { const m = (a: number[]) => a.map(v => v / 10); return { ...p, b: p.b.map(([h, l, ...r]) => [h / 10, l / 10, ...r.map(m)]), r: p.r.map(x => ({ ...x, w: x.w / 10, p: m(x.p) })), k: p.k.map(([k, x, z]) => [k, x / 10, z / 10]), g: p.g.map(m), q: p.q.map(m) }; }

/** A street that is nobody's, for a store with no address yet: a main road with a bend in it, streets across, and rows
 *  of buildings as tall as a town of that kind has. Drawn by the same builder, and never named as a real place. */
export function madeUp(seed: number, lat = 40, lon = -74): Place {
  const r = random(seed), some = (a: number, b: number) => a + r() * (b - a), a0 = r() * 6, X = (z: number) => -10.4 + 5 * (Math.sin(z / 66 + a0) - Math.sin(a0)) + 2.4 * (Math.sin(z / 27 + a0 * 2) - Math.sin(a0 * 2)), line = (f: (z: number) => number) => { const p: number[] = []; for (let z = 396; z >= -396; z -= 6) p.push(f(z), z); return p; };
  const at: Place = { v: 1, lat, lon, made: 1, b: [], r: [{ c: "b", w: 13.4, p: line(X) }, { c: "c", w: 9.4, p: line(z => X(z) + 96) }, { c: "c", w: 9.4, p: line(z => X(z) - 92) }], k: [], g: [], q: [], say: [] }, cuts: number[] = []; for (let z = -352 + some(0, 20); z < 380; z += some(78, 96)) cuts.push(Math.abs(z) < 24 ? 36 : z);
  for (const z of cuts) at.r.push({ c: "c", w: 9.4, p: [X(z) - 280, z + some(-4, 4), X(z), z, X(z) + 280, z + some(-4, 4)] });
  const row = (side: number, off: number, deep: number, tall: number) => { for (let i = 0; i <= cuts.length; i++) { const z1 = (cuts[i] ?? 396) - 8.6; let z = (cuts[i - 1] ?? -396) + 8.6; while (z < z1 - 6) { let w = some(7, 17); if (z + w > z1 - 6) w = z1 - z; const d = deep * some(.82, 1.1), x = (q: number, e: number) => X(q) + side * (off + e), h = r() < .1 ? some(26, 44) * tall : some(6.5, 17) * tall; at.b.push([h, 0, side > 0 ? [x(z, 0), z, x(z, d), z, x(z + w, d), z + w, x(z + w, 0), z + w] : [x(z, d), z, x(z, 0), z, x(z + w, 0), z + w, x(z + w, d), z + w]]); if (off < 12 && r() < .8) at.k.push([Math.floor(r() * 21), x(z + w / 2, 2), z + w / 2]); z += w + (r() < .08 ? some(3, 7) : 0); } } };
  for (const s of [1, -1]) { row(s, 10.4, 19, 1); row(s, 58, 18, .9); } row(1, 104, 20, 1.1); row(-1, 100, 20, 1.1);
  at.k.push([KINDS.indexOf("bus"), X(-58) + 8.4, -58]); return { ...at, b: at.b.map(([h, l, ...q]) => [Math.round(h * 10), l * 10, ...q.map(dm)]), r: at.r.map(w => ({ ...w, w: Math.round((w.c === "b" ? 13.4 : 9.4) * 10), p: dm(w.p) })), k: at.k.map(([k, x, z]) => [k, Math.round(x * 10), Math.round(z * 10)]) };
}

/** An address with a street in it: a number or a street word, not only a city. */
export const hasStreet = (a: string) => /\d/.test(a.replace(/\b\d{5}(-\d{4})?\b/g, "")) || /(?<!\p{L})(st|street|ave|avenue|rd|road|blvd|boulevard|dr|drive|ln|lane|way|plaza|hwy|highway|pkwy|calle|rua|via|rue|strasse|straße|platz)(?!\p{L})|[路街道巷號号]/iu.test(a);
/** What came back is a place, with a street and nothing out of range: anything else is drawn as made up, never half drawn. */
export function isPlace(p: unknown): p is Place {
  const x = p as Place | null, num = (a: unknown): a is number[] => Array.isArray(a) && a.length % 2 === 0 && a.every(v => Number.isFinite(v) && Math.abs(v as number) < 40_000);
  return !!x && x.v === 1 && Number.isFinite(x.lat) && Number.isFinite(x.lon) && Array.isArray(x.b) && x.b.length < 6000 && x.b.every(b => Array.isArray(b) && b.length > 2 && Number.isFinite(b[0]) && Number.isFinite(b[1]) && b.slice(2).every(num) && (b[2] as number[]).length >= 6) && Array.isArray(x.r) && x.r.some(w => "abc".includes(w.c)) && x.r.every(w => num(w.p) && w.p.length >= 4 && Number.isFinite(w.w)) && Array.isArray(x.k) && Array.isArray(x.g) && x.g.every(num) && Array.isArray(x.q) && x.q.every(num) && Array.isArray(x.say);
}
