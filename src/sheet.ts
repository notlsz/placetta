import { layout, type Box } from "./forms/boxes";
import type { Wrote } from "./forms/fill";

/* Where each answer lands on an agency's own page, worked out as it's typed (src/SheetView.tsx draws it).
   What goes on which line is the code that fills the real PDF (src/forms/fill.ts linesOf), so the picture can't say
   anything the filed form doesn't: that code names a box, and the box's place is the PDF's own. Everything here is in
   points from the page's top left, pages from 0. Pure: scripts/sheet-test.mts runs it over every form in the library. */

export type SheetBox = { name: string; page: number; x: number; y: number; w: number; h: number; on?: string; max?: number; comb?: boolean; multi?: boolean };
/** t: the page's own transform, from PDF points to points from the top left (a turned or cropped page included). */
export type SheetPage = { w: number; h: number; t: readonly number[] };
export type SheetGeo = { pages: SheetPage[]; boxes: SheetBox[] };
/** One thing on the page: a run of text (t, at size s, y its baseline) or a tick (no t, y its top), with the line it came
 *  from. */
export type Ink = { id: string | null; page: number; x: number; y: number; w: number; h: number; s?: number; t?: string; comb?: number };
export type Area = { page: number; x: number; y: number; w: number; h: number };
export type Measure = (text: string, size: number) => number;

const at = (p: SheetPage, x: number, y: number): [number, number] => [p.t[0] * x + p.t[2] * y + p.t[4], p.t[1] * x + p.t[3] * y + p.t[5]];
/** A box's words: on one line when they fit at a readable size, else on as many as the box holds. */
function rows(v: string, w: number, h: number, multi: boolean, width: Measure): { s: number; rows: string[] } {
  const one = Math.max(5.5, Math.min(10.5, h * .74, (w - 3) / Math.max(.01, width(v, 1))));
  if (!multi || h < 24 || one >= 8) return { s: one, rows: [v] };
  for (let s = 9; s >= 5.5; s -= .5) {
    const out: string[] = []; let row = "";
    for (const word of v.split(/\s+/)) { const next = row ? row + " " + word : word; if (!row || width(next, s) <= w - 4) row = next; else { out.push(row); row = word; } }
    if (row) out.push(row);
    if (out.length * s * 1.2 <= h - 2 || s === 5.5) return { s, rows: out };
  }
  return { s: one, rows: [v] };
}

/** Everything the form's own code writes for these answers, each at its place. */
export function inkOf(wrote: readonly Wrote[], geo: SheetGeo, width: Measure): Ink[] {
  const by = new Map<string, SheetBox[]>();
  for (const b of geo.boxes) { const had = by.get(b.name); if (had) had.push(b); else by.set(b.name, [b]); }
  const out: Ink[] = [];
  for (const w of wrote) {
    if (w.kind === "draw") {
      const p = geo.pages[w.at.page]; if (!p) continue;
      const s = w.at.size ?? 10;
      if (w.v === "X") { const [x, y] = at(p, w.at.x, w.at.y); out.push({ id: w.id, page: w.at.page, x, y: y - s * .72, w: s * .67, h: s * .72 }); continue; }
      for (const q of layout(w.at, w.v, width)) { const [x, y] = at(p, q.x, q.y); out.push({ id: w.id, page: q.page, x, y, w: width(q.text, q.size), h: q.size, s: q.size, t: q.text }); }
      continue;
    }
    const all = by.get(w.name); if (!all) continue;
    const b = w.kind === "radio" ? all.find(x => x.on === w.v || x.on === w.v.replace(/^\//, "")) ?? all[0] : all[0];
    if (w.kind === "check" || w.kind === "radio") { out.push({ id: w.id, page: b.page, x: b.x, y: b.y, w: b.w, h: b.h }); continue; }
    const v = b.max ? w.v.slice(0, b.max) : w.v; if (!v) continue;
    if (b.comb && b.max) { const s = Math.min(10.5, b.h * .74); out.push({ id: w.id, page: b.page, x: b.x, y: b.y + b.h / 2 + s * .35, w: b.w, h: s, s, t: v, comb: b.max }); continue; }
    const r = rows(v, b.w, b.h, !!b.multi, width), lead = r.s * 1.2;
    r.rows.forEach((t, i) => out.push({ id: w.id, page: b.page, x: b.x + 2, y: (b.multi && b.h > 24 ? b.y + r.s + 2 : b.y + b.h / 2 + r.s * .35) + i * lead, w: width(t, r.s), h: r.s, s: r.s, t }));
  }
  return out;
}

/** One box of a line: a place for words, or (tick) one of the choices it could tick. */
export type Spot = Area & { tick: boolean };
function spotsIn(id: string, wrote: readonly Wrote[], geo: SheetGeo): Spot[] {
  const rects: Spot[] = [];
  for (const w of wrote) {
    if (w.id !== id) continue;
    if (w.kind === "draw") { const p = geo.pages[w.at.page]; if (!p) continue; const s = w.at.size ?? 10, n = w.at.lines ?? 1, [x, y] = at(p, w.at.x, w.at.y); rects.push({ page: w.at.page, x: x - 1, y: y - s, w: w.v === "X" ? s : w.at.w ?? Math.max(60, w.v.length * s * .5), h: s * 1.35 + (n - 1) * (w.at.lead ?? s * 1.25), tick: w.v === "X" }); continue; }
    const b = geo.boxes.find(x => x.name === w.name && (w.kind !== "radio" || x.on === w.v)) ?? geo.boxes.find(x => x.name === w.name);
    if (b) rects.push({ page: b.page, x: b.x, y: b.y, w: b.w, h: b.h, tick: w.kind === "check" || w.kind === "radio" });
  }
  return rects;
}
/** The boxes a line fills, as one area to look at: from what the form's code writes for a stand-in answer. `main`: the
 *  form's own page, where it's looked at when it's there and on a cover sheet too (California's LLC-1). */
export function areaOf(id: string, wrote: readonly Wrote[], geo: SheetGeo, main?: number): Area | null {
  const rects: Area[] = spotsIn(id, wrote, geo);
  if (!rects.length) return null;
  // a line's boxes are looked at together when they're near each other on its first page; a second copy of the line
  // lower down or on another page (a name asked again at the signature) is not
  const page = rects.some(r => r.page === main) ? main! : Math.min(...rects.map(r => r.page)), here = rects.filter(r => r.page === page).sort((a, b) => a.y - b.y || a.x - b.x), near = [here[0]];
  for (const r of here.slice(1)) { const end = Math.max(...near.map(q => q.y + q.h)); if (r.y - end < 26) near.push(r); }
  const x = Math.min(...near.map(r => r.x)), y = Math.min(...near.map(r => r.y));
  return { page, x, y, w: Math.max(...near.map(r => r.x + r.w)) - x, h: Math.max(...near.map(r => r.y + r.h)) - y };
}

/** A line's own boxes, as its map names them, whatever the answer turns out to be (every choice it could tick). */
const boxesOf = (id: string, boxes: readonly Box[]): Wrote[] => boxes.map((b): Wrote => ("text" in b ? { kind: "text", name: b.text, v: "", id } : "check" in b ? { kind: "check", name: b.check, id } : "radio" in b ? { kind: "radio", name: b.radio, v: b.value, id }
  : "choice" in b ? { kind: "choice", name: b.choice, v: "", id } : "at" in b ? { kind: "draw", at: b.at, v: "", id } : { kind: "draw", at: { ...b.mark }, v: "X", id }));

/** Where a line sits, answered or not: its boxes on the form's map; on the two forms filled by code, which have none, the
 *  boxes its code writes for a stand-in answer. */
export function lookAt(line: Line, boxes: readonly Box[] | undefined, write: (v: string) => readonly Wrote[], geo: SheetGeo, main?: number): Area | null {
  if (boxes) return areaOf(line.id, boxesOf(line.id, boxes), geo, main);
  for (const v of standIns(line)) { const a = areaOf(line.id, write(v), geo, main); if (a) return a; }
  return null;
}
/** The page a form is known by: its first with a line of its own. A cover sheet in front isn't it: what's on that is who
 *  to call about the filing, and copies of the form's own lines. */
export function mainPage(lines: Iterable<{ cover?: boolean; pages: readonly number[] }>): number {
  const own = [...lines].filter(l => l.pages.length), first = (ls: typeof own) => Math.min(...ls.flatMap(l => l.pages));
  const mine = own.filter(l => !l.cover && new Set(l.pages).size === 1);
  return mine.length ? first(mine) : own.length ? first(own) : 0;
}
/** Each box of a line by itself, for the marker that leaves it to the owner's pen: every choice it could tick, or the
 *  place its words go. */
export function spotsFor(line: Line, boxes: readonly Box[] | undefined, write: (v: string) => readonly Wrote[], geo: SheetGeo): Spot[] {
  if (boxes) return spotsIn(line.id, boxesOf(line.id, boxes), geo);
  const all = (line.options?.length ? line.options : standIns(line)).map(v => spotsIn(line.id, write(v), geo)), one = line.options?.length ? all.flat() : all.find(x => x.length) ?? [];
  return one.filter((a, i) => one.findIndex(b => b.page === a.page && b.x === a.x && b.y === a.y) === i);
}
type Line = { id: string; label: string; options?: readonly string[] };
/** Answers a line's code would take, to see where it writes them. */
function standIns(line: Line): string[] {
  const l = line.label.toLowerCase(), guess = line.options?.[0] ?? (/date|began|mm\/dd/.test(l) ? "01/15/2027" : /phone|fax/.test(l) ? "213-555-0142" : /address|street|location/.test(l) ? "100 Main St, Suite 8, Los Angeles, CA 90012" : /number|how many|code|year/.test(l) ? "123456" : "Mei Chen");
  return [...new Set([guess, ...(line.options ?? []), "Yes", "No", "123456", "Mei Chen"])];
}

export type Cam = { x: number; y: number; s: number };
/** Where to look from: `s` screen pixels to a point, and the point of the page at the window's top left (below zero, the
 *  desk shows beside the page). whole: the page, edge to edge. wide: its width, at the line. close: near enough to read
 *  the line and its printed words, following the words as they run past the edge (`tip`, where the last letter is). */
export function camera(page: SheetPage, win: { w: number; h: number }, area: Area | null, how: "whole" | "wide" | "close", tip?: number): Cam {
  const W = Math.max(80, win.w || 0), H = Math.max(80, win.h || 0), small = W < 480, m = small ? 10 : 20;
  const wide = (W - 2 * m) / page.w, whole = Math.min(wide, (H - 2 * m) / page.h);
  const s = how === "whole" ? whole : how === "close" && area ? Math.max(wide, small ? 1.12 : 1.22) : wide;
  const vw = W / s, vh = H / s, edge = m / s;
  // an axis the page fits in is centered on it (a page read top to bottom starts at its top); else the camera stops at its edges
  const hold = (at: number, size: number, seen: number, mid: boolean) => (size + 2 * edge <= seen + .01 ? (mid ? (size - seen) / 2 : -edge) : Math.min(size - seen + edge, Math.max(-edge, at)));
  if (!area || how === "whole") return { x: hold(0, page.w, vw, true), y: hold(-edge, page.h, vh, how === "whole"), s };
  const left = area.w + 40 < vw ? area.x + area.w / 2 - vw / 2 : area.x - 22;
  const x = tip != null && tip > left + vw * .86 ? tip - vw * .86 : left;
  return { x: hold(x, page.w, vw, true), y: hold(area.y + area.h / 2 - vh * .46, page.h, vh, false), s };
}

/** The order a person would write it in: page by page, down the page, left to right. */
export const inOrder = (ink: readonly Ink[]): Ink[] => [...ink].sort((a, b) => a.page - b.page || (Math.abs(a.y - b.y) < 4 ? a.x - b.x : a.y - b.y));
