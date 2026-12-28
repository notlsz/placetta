/* Odelia's presence: what she is looking at, pressing and working on, drawn on the screen (Dec 7, the founder: "for
   when something is being controlled or navigated by odelia make sure it also has a nametag next to the border ...
   let users easily understand ok this is what odelia is seeing, accessing, clicking on or working on ... you can see
   the different buttons it pressed to get there ... feel free to also give her an exceptionally designed cursor").

   Copied from what already reads at a glance: Claude in Sheets rings the range it edits in its color, its name hung
   from the ring's corner; Figma puts a name on every cursor; ChatGPT agent lets you watch the pointer press each
   button. One grammar for all of it:
     her cursor   a pointer drawn for her, in her color, carrying her name. It glides to what she presses along a
                  hand's shallow arc and presses it: a ripple spreads from the tip, as from a touch on still water.
     her frame    what she is working on, ringed in her color, her name hung from the ring's bottom-left corner. The
                  line draws itself around the thing, starting and ending under her name, and a soft light breathes
                  around it while she works.
     footprints   each button she pressed keeps a faint ring for two seconds, so the way she came can still be read.
   One color, hers (design.css: the customer's accent is Odelia's); ink and "You" where the person has the page.

   It never takes a click (pointer-events: none), steps aside the moment the person moves, keys or scrolls, and with
   reduced motion it appears without moving. A visual only: anything that fails here hides it, never the page
   (LESSONS 2026-10: an ornament that breaks disappears). The numbers that become a position, a size or a time are
   clamped where they are computed and tested at their extremes (scripts/presence-test.ts). */

export type Pt = { x: number; y: number };
export type Box = { left: number; top: number; width: number; height: number };
type Who = "odelia" | "you";
export type FrameOpts = {
  /** the name hung from the frame: hers by default, "You" for the person's, null for none */
  tag?: string | null;
  who?: Who;
  /** the light that breathes around it while she works on it */
  glow?: boolean;
  /** gone after this many ms; 0 keeps it until its remover is called or the element leaves the page */
  ms?: number;
  /** a footprint: a lighter ring with no name, on a button she pressed */
  print?: boolean;
  /** the room between the thing and the line, when the thing's own padding shouldn't decide it (a window) */
  gap?: number;
};

/* ------------------------------------------------------------------ the numbers, clamped where computed */

/** v held between lo and hi; NaN and the infinities land on lo or hi, never through. */
export const clampNum = (v: number, lo: number, hi: number): number => (Number.isNaN(v) ? lo : Math.min(hi, Math.max(lo, v)));
/** How long she takes to cross d pixels: quick across a button, never slow across the screen. */
export const glideMs = (d: number): number => Math.round(clampNum(220 + clampNum(d, 0, 1e5) * 0.42, 220, 700));
/** Out of a quick start into a soft landing, as a hand moves a mouse (ease-out cubic), 0 to 1 and no further. */
export const ease = (t: number): number => { const x = clampNum(t, 0, 1); return 1 - (1 - x) ** 3; };
/** A point t of the way along her path from a to b: a shallow arc, the way a hand moves, never a ruler's line. */
export function arcAt(a: Pt, b: Pt, t: number): Pt {
  const k = clampNum(t, 0, 1);
  const ax = clampNum(a.x, -1e5, 1e5), ay = clampNum(a.y, -1e5, 1e5), bx = clampNum(b.x, -1e5, 1e5), by = clampNum(b.y, -1e5, 1e5);
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  const bend = clampNum(d * 0.12, 0, 64);
  // the middle of the way, pushed a little to one side
  const cx = (ax + bx) / 2 + (d ? (-dy / d) * bend : 0), cy = (ay + by) / 2 + (d ? (dx / d) * bend : 0);
  const u = 1 - k;
  return { x: u * u * ax + 2 * u * k * cx + k * k * bx, y: u * u * ay + 2 * u * k * cy + k * k * by };
}
/** Where she aims: on a button, into its words, in from the left edge where an icon sits, at its middle; on a block
 *  (a settings section, a card), at its heading's corner, where a person's eye goes first, never over its text. */
export function aimAt(r: Box): Pt {
  const w = clampNum(r.width, 0, 1e5), h = clampNum(r.height, 0, 1e5), x = clampNum(r.left, -1e5, 1e5), y = clampNum(r.top, -1e5, 1e5);
  if (h > 72) return { x: x + Math.min(w / 2, 14), y: y + Math.min(h / 2, 12) };
  return { x: x + Math.min(w / 2, 22 + Math.min(w * 0.18, 26)), y: y + h * 0.56 };
}
/** The room between a thing and her frame: a little around something with its own padding (a card, a button), more
 *  around a block whose words run to its edge, so the line never touches the words. */
export const gapOf = (padLeft: number, padTop: number, print = false): number => clampNum((print ? 11 : 13) - Math.min(clampNum(padLeft, 0, 99), clampNum(padTop, 0, 99)), print ? 3 : 4, print ? 8 : 11);
/** The frame's corners: the thing's own rounding plus the gap around it, never a pill and never a knife. */
export const radiusOf = (css: string, gap: number): number => clampNum((parseFloat(css) || 6) + gap, 4, 20);
/** A rounded rectangle w by h, drawn from its bottom-left corner up, round and back along the bottom, so the line
 *  starts and ends under her name; with a name hung there (named) that corner is square, the frame's left edge running
 *  straight down into the name, and without one it is round like the rest. */
export function framePath(w: number, h: number, r: number, named = true): string {
  const W = clampNum(w, 1, 1e5), H = clampNum(h, 1, 1e5), R = clampNum(r, 0, Math.min(W, H) / 2);
  const n = (v: number) => Math.round(v * 100) / 100;
  const start = named ? `M0 ${n(H)}` : `M${n(R)} ${n(H)}A${n(R)} ${n(R)} 0 0 1 0 ${n(H - R)}`;
  return `${start}V${n(R)}A${n(R)} ${n(R)} 0 0 1 ${n(R)} 0H${n(W - R)}A${n(R)} ${n(R)} 0 0 1 ${n(W)} ${n(R)}V${n(H - R)}A${n(R)} ${n(R)} 0 0 1 ${n(W - R)} ${n(H)}Z`;
}
/** The part of a box that shows inside every box that clips it (a scrolling list, a drawer, the window); null if none. */
export function clipOf(r: Box, clips: Box[]): Box | null {
  let l = r.left, t = r.top, rr = r.left + r.width, b = r.top + r.height;
  for (const c of clips) { l = Math.max(l, c.left); t = Math.max(t, c.top); rr = Math.min(rr, c.left + c.width); b = Math.min(b, c.top + c.height); }
  return rr - l >= 1 && b - t >= 1 ? { left: l, top: t, width: rr - l, height: b - t } : null;
}
/** A color as red, green and blue (0 to 255), from "#rgb", "#rrggbb" or "rgb(r, g, b)"; null if it's none of those. */
export function rgbOf(color: string): [number, number, number] | null {
  const c = String(color ?? "").trim();
  const hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i), rgb = c.match(/^rgba?\(\s*(-?[\d.]+)[,\s]+(-?[\d.]+)[,\s]+(-?[\d.]+)/i);
  if (hex) { const h = hex[1].length === 3 ? hex[1].replace(/./g, x => x + x) : hex[1]; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  if (rgb) return [clampNum(+rgb[1], 0, 255), clampNum(+rgb[2], 0, 255), clampNum(+rgb[3], 0, 255)];
  return null;
}
/** The text color that reads on her color: white, or deep ink on a light accent (the customer picks the accent). */
export function inkOn(color: string): string {
  const v = rgbOf(color);
  if (!v) return "#FFFFFF";
  const [r, g, b] = v;
  const lin = (v: number) => { const s = clampNum(v, 0, 255) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  // whichever of white and ink (#0F1B33, luminance 0.0113) stands out more from it
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.0613 ? "#FFFFFF" : "#0F1B33";
}

/* ------------------------------------------------------------------ the layer */

const SVG = "http://www.w3.org/2000/svg";
// the pointer, drawn for her: an arrowhead whose tip is the exact spot she presses (3,3), round at every corner, in one
// color; a white rim so it reads on any page, and a shadow so it floats above it. It is the one on the website's stage
// too (site/someday.js, pointer). Until 2026-12-27 it was sharp and folded like paper: the founder asked for "a custom
// cursor … a cursor like claude duet"
const ARROW = "M4.28 4.12L8.76 19.32Q9.4 21.08 10.36 19.4L12.92 14.36Q13.32 13.48 14.2 13.16L19.32 11Q21 10.2 19.24 9.48Z";

let root: HTMLDivElement | null = null;
const live = () => typeof document !== "undefined" && typeof window !== "undefined";
export const stillMotion = (): boolean => { try { return !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches; } catch { return false; } };

function layer(): HTMLDivElement | null {
  if (!live()) return null;
  if (root?.isConnected) return root;
  root = document.createElement("div");
  root.className = "od-layer";
  root.setAttribute("aria-hidden", "true");
  document.body.appendChild(root);
  paint();
  return root;
}
/** Her color, and the ink that reads on it, from the page's own tokens (the customer can change her color). */
function paint() {
  if (!root) return;
  try {
    const cs = getComputedStyle(document.documentElement);
    const her = cs.getPropertyValue("--accent").trim() || "#4D73A3";
    const ink = cs.getPropertyValue("--ink").trim() || "#0F1B33";
    root.style.setProperty("--od", her);
    root.style.setProperty("--od-on", inkOn(her));
    const v = rgbOf(her);
    if (v) root.style.setProperty("--od-rgb", v.join(", "));
    root.style.setProperty("--od-you", ink);
    root.style.setProperty("--od-you-on", inkOn(ink));
  } catch { /* the defaults in presence.css hold */ }
}

/* ------------------------------------------------------------------ frames and footprints */

type Frame = { el: Element; box: HTMLDivElement; path: SVGPathElement; svg: SVGSVGElement; gap: number; w: number; h: number; r: number; until: number; clips: Element[]; named: boolean };
const frames = new Set<Frame>();
let raf = 0;

/** Every element around el that cuts off what overflows it (a scrolling list, a drawer), found once a frame. */
function clippersOf(el: Element): Element[] {
  const out: Element[] = [];
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (/(auto|scroll|hidden|clip)/.test(s.overflowX + s.overflowY)) out.push(p);
  }
  return out;
}
/** Their boxes now, and the window's. */
function clipsOf(f: Frame): Box[] {
  const out: Box[] = [{ left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }];
  for (const p of f.clips) { const r = p.getBoundingClientRect(); out.push({ left: r.left, top: r.top, width: r.width, height: r.height }); }
  return out;
}

function place(f: Frame): boolean {
  const r = f.el.getBoundingClientRect();
  if (!r.width && !r.height) { f.box.style.visibility = "hidden"; return true; }
  const w = r.width + f.gap * 2, h = r.height + f.gap * 2, x = r.left - f.gap, y = r.top - f.gap;
  // the part that shows: a frame never paints over the edge of the drawer or list it scrolls in; its name hangs below
  const seen = clipOf({ left: x, top: y, width: w, height: h + 26 }, clipsOf(f));
  if (!seen) { f.box.style.visibility = "hidden"; return true; }
  f.box.style.visibility = "";
  f.box.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  const full = seen.left <= x + 0.5 && seen.top <= y + 0.5 && seen.left + seen.width >= x + w - 0.5 && seen.top + seen.height >= y + h + 25.5;
  f.box.style.clipPath = full ? "" : `polygon(${seen.left - x}px ${seen.top - y}px, ${seen.left + seen.width - x}px ${seen.top - y}px, ${seen.left + seen.width - x}px ${seen.top + seen.height - y}px, ${seen.left - x}px ${seen.top + seen.height - y}px)`;
  if (Math.abs(w - f.w) > 0.5 || Math.abs(h - f.h) > 0.5) {
    f.w = w; f.h = h;
    f.box.style.width = `${w}px`; f.box.style.height = `${h}px`;
    f.svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    f.svg.setAttribute("width", String(w)); f.svg.setAttribute("height", String(h));
    f.path.setAttribute("d", framePath(w, h, f.r, f.named));
  }
  return true;
}

function loop() {
  raf = 0;
  try {
    const now = performance.now();
    for (const f of frames) {
      if (!f.el.isConnected || (f.until && now > f.until)) { drop(f); continue; }
      place(f);
    }
    follow();
  } catch { clearPresence(); return; }
  if (frames.size || cur?.on) raf = requestAnimationFrame(loop);
}
const wake = () => { if (!raf && live()) raf = requestAnimationFrame(loop); };

function drop(f: Frame) {
  frames.delete(f);
  const box = f.box;
  box.classList.add("od-out");
  window.setTimeout(() => box.remove(), stillMotion() ? 0 : 420);
}

/** Ring el in her color with her name hung from its corner (or the person's, or none). Returns its remover. */
export function frame(el: Element | null | undefined, o: FrameOpts = {}): () => void {
  try {
    const L = layer();
    if (!L || !el) return () => undefined;
    // one frame a thing: a new one replaces the old
    for (const f of frames) if (f.el === el && !o.print) drop(f);
    const print = !!o.print, who: Who = o.who ?? "odelia";
    const box = document.createElement("div");
    box.className = "od-frame" + (print ? " od-print" : "") + (who === "you" ? " od-you" : "") + (o.glow ? " od-glow" : "") + (stillMotion() ? " od-still" : "");
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("class", "od-line");
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("pathLength", "1");
    svg.appendChild(path);
    box.appendChild(svg);
    const tag = print ? null : o.tag === undefined ? "Odelia" : o.tag;
    if (tag) { const t = document.createElement("span"); t.className = "od-tag"; t.textContent = tag; box.appendChild(t); }
    else box.classList.add("od-untagged");
    L.appendChild(box);
    const cs = getComputedStyle(el);
    const gap = o.gap !== undefined ? clampNum(o.gap, 0, 16) : gapOf(parseFloat(cs.paddingLeft), parseFloat(cs.paddingTop), print);
    const r = radiusOf(cs.borderTopLeftRadius, gap);
    box.style.borderRadius = tag ? `${r}px ${r}px ${r}px 0` : `${r}px`;
    const f: Frame = { el, box, svg, path, gap, w: 0, h: 0, r, until: o.ms ? performance.now() + o.ms : 0, clips: clippersOf(el), named: !!tag };
    frames.add(f);
    paint();
    place(f);
    if (tag && cur?.on && within(cur.at, el)) cur.el.classList.add("od-docked");   // her name moves from her cursor to the frame
    wake();
    return () => { if (frames.has(f)) drop(f); };
  } catch { return () => undefined; }
}

/** A footprint: the button she pressed keeps a faint ring for a moment, so the way she came can be read. */
export const footprint = (el: Element | null | undefined, ms = 2200) => frame(el, { print: true, ms });

const within = (p: Pt, el: Element) => { const r = el.getBoundingClientRect(); return p.x >= r.left - 8 && p.x <= r.right + 8 && p.y >= r.top - 8 && p.y <= r.bottom + 8; };

/* ------------------------------------------------------------------ her cursor */

type Cursor = { el: HTMLDivElement; at: Pt; on: boolean; to: Element | null; aim: (r: Box) => Pt; moving: boolean; hide: number };
let cur: Cursor | null = null;

function cursor(): Cursor | null {
  const L = layer();
  if (!L) return null;
  if (cur?.el.isConnected) return cur;
  const el = document.createElement("div");
  el.className = "od-cur";
  el.innerHTML = `<svg class="od-arrow" viewBox="0 0 24 24" width="24" height="24"><path class="od-rim" d="${ARROW}"/><path class="od-body" d="${ARROW}"/></svg><span class="od-cur-tag">Odelia</span>`;
  L.appendChild(el);
  cur = { el, at: { x: window.innerWidth / 2, y: window.innerHeight - 96 }, on: false, to: null, aim: aimAt, moving: false, hide: 0 };
  return cur;
}
const put = (c: Cursor, p: Pt) => {
  c.at = { x: clampNum(p.x, -50, window.innerWidth + 50), y: clampNum(p.y, -50, window.innerHeight + 50) };
  c.el.style.transform = `translate3d(${Math.round(c.at.x - 3)}px, ${Math.round(c.at.y - 3)}px, 0)`;
};
/** While she rests on something that scrolls (a settings row moving to the middle), she stays on it. */
function follow() {
  if (!cur?.on || cur.moving || !cur.to) return;
  if (!cur.to.isConnected) { cur.to = null; return; }
  put(cur, cur.aim(cur.to.getBoundingClientRect()));
}

/** Her cursor carries her name, or not: inside her browser the window's frame already says whose it is. */
export function named(on: boolean): void {
  try { cursor()?.el.classList.toggle("od-anon", !on); } catch { /* no cursor, nothing to name */ }
}

/** What her cursor says beside it: what she's doing this second, as Claude's does, or her name (null). */
export function saying(what: string | null): void {
  try { const t = cursor()?.el.querySelector<HTMLElement>(".od-cur-tag"); if (t) t.textContent = what ? (what.length > 34 ? what.slice(0, 33).trimEnd() + "…" : what) : "Odelia"; } catch { /* her cursor simply says nothing */ }
}

/** Her cursor comes onto the page at a point (where the person asked her: the composer), or where it last was. */
export function arrive(from?: Element | Pt | null): void {
  try {
    const c = cursor();
    if (!c) return;
    window.clearTimeout(c.hide);
    if (!c.on) {
      const p = from && "getBoundingClientRect" in from ? aimAt(from.getBoundingClientRect()) : (from as Pt | null | undefined) ?? c.at;
      put(c, p);
      c.el.classList.remove("od-gone", "od-docked");
      void c.el.offsetWidth;
      c.el.classList.add("od-on");
      c.on = true;
      paint();
      wake();
    }
  } catch { /* she simply doesn't show */ }
}

/** Where she aims in a box she types into: the start of its words, where the caret would be. */
export const caretAt = (r: Box): Pt => ({ x: clampNum(r.left, -1e5, 1e5) + Math.min(clampNum(r.width, 0, 1e5) / 2, 14), y: clampNum(r.top, -1e5, 1e5) + clampNum(r.height, 0, 1e5) * 0.62 });

/** Her cursor glides to something (or a point) along a shallow arc. Resolves when she's there. */
export function glide(to: Element | Pt, aim: (r: Box) => Pt = aimAt): Promise<void> {
  const c = cursor();
  if (!c) return Promise.resolve();
  if (!c.on) arrive(null);
  const el = "getBoundingClientRect" in to ? to : null;
  const end = () => (el ? aim(el.getBoundingClientRect()) : (to as Pt));
  c.to = el;
  c.aim = aim;
  c.el.classList.remove("od-docked");
  if (stillMotion()) { put(c, end()); return Promise.resolve(); }
  const a = { ...c.at }, ms = glideMs(Math.hypot(end().x - a.x, end().y - a.y));
  c.moving = true;
  return new Promise(done => {
    const t0 = performance.now();
    const step = (now: number) => {
      try {
        const t = (now - t0) / ms;
        // the end is read again each frame: what she aims at may still be scrolling into view
        put(c, arcAt(a, end(), ease(t)));
        if (t < 1 && c.on) { requestAnimationFrame(step); return; }
      } catch { /* fall through: she's there */ }
      c.moving = false;
      done();
    };
    requestAnimationFrame(step);
  });
}

/** She presses something: glides to it, the pointer dips, a ripple spreads from its tip, a footprint stays on it, and
 *  then the press itself happens (act, by default a click). */
export async function press(el: Element | null | undefined, act: () => void = () => (el as HTMLElement | null)?.click()): Promise<void> {
  if (!el) return;
  try {
    await glide(el);
    const c = cur;
    if (c?.on) {
      c.el.classList.remove("od-down"); void c.el.offsetWidth; c.el.classList.add("od-down");
      ripple(c.at);
      window.setTimeout(() => c.el.classList.remove("od-down"), 220);
    }
    footprint(el);
    await new Promise(r => setTimeout(r, stillMotion() ? 0 : 110));
  } catch { /* the press still happens */ }
  act();
}

function ripple(p: Pt) {
  const L = layer();
  if (!L) return;
  const r = document.createElement("span");
  r.className = "od-ripple" + (stillMotion() ? " od-still" : "");
  r.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`;
  L.appendChild(r);
  window.setTimeout(() => r.remove(), 760);
}

/** She steps back: her cursor fades after ms (her frames keep their own time). */
export function rest(ms = 0): void {
  const c = cur;
  if (!c) return;
  window.clearTimeout(c.hide);
  c.hide = window.setTimeout(() => {
    c.on = false; c.to = null;
    c.el.classList.remove("od-on", "od-docked");
    c.el.classList.add("od-gone");
  }, Math.max(0, ms));
}

/** Everything she has drawn, gone at once. */
export function clearPresence(): void {
  for (const f of [...frames]) drop(f);
  rest(0);
}

/* ------------------------------------------------------------------ a walk: several presses that make one errand */

export type Walk = {
  /** false once the person has taken over (pointer, keys, wheel): she stops moving and lets go */
  readonly live: boolean;
  press: (el: Element | null | undefined, act?: () => void) => Promise<void>;
  glide: (to: Element | Pt) => Promise<void>;
  frame: (el: Element | null | undefined, o?: FrameOpts) => () => void;
  /** the errand is over: her cursor rests after ms */
  end: (ms?: number) => void;
};

/** Start an errand: her cursor arrives (from where the person asked her), and the first move of theirs ends it. */
export function walk(from?: Element | Pt | null): Walk {
  let on = true;
  const stop = () => {
    if (!on) return;
    on = false;
    window.removeEventListener("pointerdown", stop, true); window.removeEventListener("keydown", stop, true); window.removeEventListener("wheel", stop, true);
    rest(0);
  };
  if (live()) {
    window.addEventListener("pointerdown", stop, true); window.addEventListener("keydown", stop, true); window.addEventListener("wheel", stop, { capture: true, passive: true });
    arrive(from);
  }
  return {
    get live() { return on; },
    press: (el, act) => (on ? press(el, act) : (act ? Promise.resolve(act()) : Promise.resolve((el as HTMLElement | null)?.click()))),
    glide: to => (on ? glide(to) : Promise.resolve()),
    frame: (el, o) => frame(el, o),
    end: (ms = 1400) => { if (!on) return; on = false; window.removeEventListener("pointerdown", stop, true); window.removeEventListener("keydown", stop, true); window.removeEventListener("wheel", stop, true); rest(ms); },
  };
}
