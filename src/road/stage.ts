import { P, type Layout, type Seen, type View } from "./parts";
import { H, TRACE, W, aim, back, behind, closer, css, faces, onto, type About, type Box, type Frame, type Quad } from "./look";

/* The photographs on the page. The store was photographed once, by a light simulator, from seven places, finished and
   bare (scripts/store-photo/): here the two are laid over each other, so what is approved is the photograph and what
   isn't is a drawing on the bare room. Nothing is worked out while anyone looks: a picture is put together once, in a
   few milliseconds, and after that the browser only moves and fades it. Standing still costs nothing at all. */

type Part = { box: readonly number[]; out: string; pen?: string };
type Marked = About & { parts: Record<string, Part>; grid: string[] };
const DATA: Record<View, () => Promise<unknown>> = { whole: () => import("./photos/whole.json"), front: () => import("./photos/front.json"), till: () => import("./photos/till.json"), staff: () => import("./photos/staff.json"), kitchen: () => import("./photos/kitchen.json"), wall: () => import("./photos/wall.json"), open: () => import("./photos/open.json") };
const one = (name: string) => new URL(`./photos/${name}.avif`, import.meta.url).href, two = (name: string) => new URL(`./photos/${name}.two`, import.meta.url).href;
/** The same place after dark has a photograph of its own, finished and bare (scripts/store-photo/night.sh). A place's finished and bare
 *  ones are one file (two.mjs), and which of them is meant stands after a #. Seen from across the street there is only the finished one. */
export const shot = (v: View, bare: boolean, small: boolean, night?: boolean) => { const n = `${v}${night ? "-night" : ""}${small ? "-m" : ""}`; return v === "open" ? one(n) : `${two(n)}#${bare ? 1 : 0}`; };
const pairs = new Map<string, Promise<string[]>>();
/** A file of two, as two addresses a picture can be made from. (Inside a page that is one file, the file is a data: address.) */
const apart = (u: string): Promise<string[]> => { let p = pairs.get(u); if (!p) { p = (async () => { const b = u.startsWith("data:") ? Uint8Array.from(atob(u.slice(u.indexOf(",") + 1)), c => c.charCodeAt(0)).buffer : await fetch(u).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }), k = 4 + new DataView(b).getUint32(0); return [b.slice(4, k), b.slice(k)].map(x => URL.createObjectURL(new Blob([x], { type: "image/avif" }))); })(); pairs.set(u, p); p.catch(() => pairs.delete(u)); } return p; };
/** Whose move it is, as the ink a drawing is made in. */
export const INK: Record<Seen["state"], string> = { done: "#2F5E94", you: "#C9780F", agency: "#2C6BC4", odelia: "#2C6BC4", later: "#4A6078" };
/** In a dark room a drawing is made in light. */
const GLOW: Record<Seen["state"], string> = { done: "#BFD9F5", you: "#FFC76B", agency: "#9CCBFF", odelia: "#9CCBFF", later: "#C6CFDB" };
const LETTER = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";

const marks = new Map<View, Promise<Marked>>(), pictures = new Map<string, Promise<HTMLImageElement>>();
export const marksOf = (v: View): Promise<Marked> => { let m = marks.get(v); if (!m) { m = DATA[v]().then(x => ((x as { default?: Marked }).default ?? x) as Marked); marks.set(v, m); m.catch(() => marks.delete(v)); } return m; };
/** A picture, ready to be shown without a flash. */
export const picture = (src: string): Promise<HTMLImageElement> => { let p = pictures.get(src); if (!p) { p = (async () => { const i = new Image(), pair = /^(.*)#([01])$/s.exec(src); i.decoding = "async"; i.src = pair ? (await apart(pair[1]))[Number(pair[2])] : src; await i.decode(); return i; })(); pictures.set(src, p); p.catch(() => pictures.delete(src)); } return p; };

/** What the store looks like on a day: which parts are real, whose move each of the others is. all: opening day. */
export type Day = { parts: Layout["parts"]; all: boolean; outline: boolean };
/** What is written on things: the store's name over the door and on the middle screen, and the papers on the wall. */
export type Words = { name: string; papers: ({ title: string; from: string; line: string } | null)[] };
export type Scene = { view: View; box: Box; most: number; day: Day; words: Words; night?: boolean; behind?: { src: string; eye: number; look?: number; w: number; h: number } };

/** A small screen gets the small photograph: as many pixels as it can show, and no more. */
export const little = (host: HTMLElement) => host.clientWidth * Math.min(2, window.devicePixelRatio || 1) < 1300;

const node = (cls: string, tag = "div") => { const e = document.createElement(tag); e.className = cls; return e; };
/** One photograph with what is drawn and written on it. It is wider than the stage on purpose (data-bleed, scripts/fit-check.mjs). */
const layer = (view: string) => { const e = node("rd-cam"); e.dataset.view = view; e.dataset.bleed = ""; return e; };
const path = new Map<string, Path2D>(), line = (d: string) => { let p = path.get(d); if (!p) { p = new Path2D(d); path.set(d, p); } return p; };

/** The picture of one place on one day. Where all of it is real, or none, it is the photograph itself. */
async function plate(v: View, small: boolean, day: Day, m: Marked, night?: boolean): Promise<HTMLElement> {
  const ids = Object.keys(m.parts).map(Number), share = (q: number) => { const p = day.parts.get(q); return !p || !p.show ? 0 : day.all || p.real ? 1 : TRACE; }, full = ids.every(q => share(q) === 1);
  const done = await picture(shot(v, false, small, night)), shown = (i: HTMLImageElement) => { const e = i.cloneNode() as HTMLImageElement; e.alt = ""; e.draggable = false; return e; };
  if (full || v === "open") return shown(done);
  const bare = await picture(shot(v, true, small, night)), w = done.naturalWidth, h = done.naturalHeight, cv = document.createElement("canvas"), g = cv.getContext("2d"); if (!g) return shown(done);
  cv.width = w; cv.height = h;
  // the walls and the floor go over to the finished store around what is real, softly: a thing brings its own shadow
  const gw = m.grid[0].length, gh = m.grid.length, soft = document.createElement("canvas"), sg = soft.getContext("2d")!; soft.width = gw; soft.height = gh; const px = sg.createImageData(gw, gh); m.grid.forEach((row, y) => { for (let x = 0; x < gw; x++) px.data[(y * gw + x) * 4 + 3] = share(LETTER.indexOf(row[x])) === 1 ? 255 : 0; }); sg.putImageData(px, 0, 0);
  // the soft edge is made small and laid on large: a quarter of the width is all it can hold
  const sw = Math.round(w / 4), sh = Math.round(h / 4), blur = document.createElement("canvas"), bg = blur.getContext("2d")!; blur.width = sw; blur.height = sh; bg.imageSmoothingQuality = "high"; bg.globalAlpha = 1 / 9; bg.globalCompositeOperation = "lighter"; for (const dx of [-1.6, 0, 1.6]) for (const dy of [-1.6, 0, 1.6]) bg.drawImage(soft, dx * sw / gw, dy * sh / gh, sw, sh);
  g.imageSmoothingQuality = "high"; g.drawImage(blur, 0, 0, w, h); g.setTransform(w / W / 2, 0, 0, h / H / 2, 0, 0);
  for (const q of ids) { const p = line(m.parts[q].out), a = share(q); g.globalCompositeOperation = "destination-out"; g.fill(p, "evenodd"); if (a) { g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.fill(p, "evenodd"); g.globalAlpha = 1; } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-in"; g.drawImage(done, 0, 0, w, h); g.globalCompositeOperation = "destination-over"; g.drawImage(bare, 0, 0, w, h); return cv;
}

/** What isn't approved, drawn where it will stand; and on an open store, a line around what runs out soon. */
function pens(day: Day, m: Marked, night?: boolean): SVGSVGElement | null {
  const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", `0 0 ${W} ${H}`); s.setAttribute("class", "rd-pens");
  for (const [k, { pen }] of Object.entries(m.parts)) { const p = day.parts.get(Number(k)); if (!p?.show || !pen || !(day.outline ? p.state === "you" : !day.all && !p.real)) continue; const l = document.createElementNS(NS, "path"); l.setAttribute("d", pen); l.setAttribute("stroke", (night ? GLOW : INK)[p.state]); s.append(l); }
  return s.childElementCount ? s : null;
}

/** How large a name is written so it fits its sign: a Chinese character is as wide as it is high, an i is a third of it. */
export const fit = (name: string, most: number, wide: number) => Math.min(most, wide / Math.max(3, [...name].reduce((s, c) => s + (/[\u2E80-\uFFEF]/.test(c) ? 1.04 : /[A-Z]/.test(c) ? .7 : /[ilj.,' ]/.test(c) ? .3 : .52), 0)));
const sign = (e: HTMLElement, name: string) => { e.style.fontSize = `${fit(name, 86, 1050)}px`; e.textContent = name; };
/** A word or a paper laid on a flat thing in the photograph. */
const lay = (e: HTMLElement, w: number, h: number, q: Quad) => { e.style.width = `${w}px`; e.style.height = `${h}px`; e.style.transform = onto(w, h, q); return e; };
function written(v: View, day: Day, m: Marked, words: Words): HTMLElement[] {
  const out: HTMLElement[] = [], real = (q: number) => day.all || !!day.parts.get(q)?.real;
  if (m.sign && faces(m.sign)) { const e = node("rd-sign"); e.dataset.real = String(real(P.sign)); sign(e, words.name); out.push(lay(e, 1200, 140, m.sign)); }
  if (m.menu && v !== "front" && faces(m.menu)) { const e = node("rd-menu"); e.dataset.real = String(real(P.build)); e.style.fontSize = `${fit(words.name, 74, 470)}px`; e.textContent = words.name; const seen = node("rd-clear"); if (m.clear) seen.style.clipPath = `path(evenodd, "${m.clear}")`; seen.append(lay(e, 552, 310, m.menu)); out.push(seen); }
  m.frames?.forEach((q, i) => { const t = words.papers[i], b = m.parts[P.frame + i]; if (!t || !b || !faces(q)) return; const e = node("rd-paper"); e.dataset.stack = ""; e.dataset.real = String(real(P.frame + i)); if (real(P.frame + i)) e.style.background = m.paper?.[i] ?? "#E9E4DA"; const a = node("rd-paper-t"), c = node("rd-paper-f"), d = node("rd-paper-l"); a.textContent = t.title; c.textContent = t.from; d.textContent = t.line; e.append(a, c, d); out.push(lay(e, 300, 400, q)); });
  return out;
}

/** Everything one place needs, fetched before it's asked for. */
export async function warm(v: View, small: boolean, day: Day, night?: boolean): Promise<void> { const m = await marksOf(v), bare = v !== "open" && !day.all && Object.keys(m.parts).some(q => { const p = day.parts.get(Number(q)); return !p?.show || !p.real; }); await Promise.all([picture(shot(v, false, small, night)), ...(bare ? [picture(shot(v, true, small, night))] : [])]); }
let ruler: CanvasRenderingContext2D | null = null;
/** Which part of the store is at this point of the stage. */
export async function thingAt(v: View, f: Frame | null, x: number, y: number): Promise<number | null> {
  if (!f) return null; const m = await marksOf(v), g = ruler ??= document.createElement("canvas").getContext("2d"); if (!g) return null;
  for (const [q, part] of Object.entries(m.parts)) if (g.isPointInPath(line(part.out), (x - f.x) / f.k * 2, (y - f.y) / f.k * 2, "evenodd")) return Number(q); return null;
}

type Layer = { el: HTMLElement; frame: Frame; most: number; box: Box; ih: number; key: string };
const EASE = "cubic-bezier(.32,.02,.12,1)";

export type Stage = {
  /** Walk to a place. The picture there is put together first, so nothing is ever half shown. */
  go(s: Scene, how?: "cut" | "walk" | "turn"): Promise<Frame | null>;
  /** A photograph on its own: the street, the block from above. */
  photo(src: string, box: Box, most: number, w: number, h: number, ms: number): Promise<boolean>;
  /** The same place with one more thing approved: it comes out of its drawing, from its middle outward. */
  become(s: Scene, at: readonly [number, number], ms?: number): Promise<Frame | null>;
  /** Slide it along under a finger, as far as there is picture. Answers how far it went. */
  pan(dx: number): number;
  frame(): Frame | null;
  /** Another name on the sign, as it is typed. */
  name(name: string): void;
  /** Laid again after the stage changed its size. */
  size(): Frame | null; free(): void;
};

export function stage(host: HTMLElement, calm: () => boolean): Stage {
  let now: Layer | null = null, turn = 0, gone = false; const wide = () => host.clientWidth, tall = () => host.clientHeight;
  const put = (l: Layer, f: Frame) => { l.frame = f; l.el.style.transform = css(f); };
  const show = (l: Layer, how: "cut" | "walk" | "turn", ms = 560) => {
    const was = now, w = wide(), h = tall(), still = calm() || !was; now = l; l.el.style.transform = css(l.frame); host.append(l.el);
    if (still || how === "cut") { if (!still || was) l.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm() ? 1 : 420, easing: "ease-out" }); if (was) setTimeout(() => was.el.remove(), calm() ? 0 : 440); return; }
    // walking: the place left grows past the edges while the next comes up out of it, from a step back
    if (how === "walk") { was.el.animate([{ transform: css(was.frame) }, { transform: css(closer(was.frame, w / 2, h / 2, 1.16)) }], { duration: ms, easing: EASE, fill: "forwards" }); l.el.animate([{ transform: css(back(l.frame, w, h, 1.035, l.ih)) }, { transform: css(l.frame) }], { duration: ms, easing: EASE }); l.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms * .55, easing: "ease-in-out" }); }
    else { if (was.ih === l.ih) { was.el.animate([{ transform: css(was.frame) }, { transform: css(l.frame) }], { duration: ms, easing: EASE, fill: "forwards" }); l.el.animate([{ transform: css(was.frame) }, { transform: css(l.frame) }], { duration: ms, easing: EASE }); } l.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms * .7, easing: "ease-in-out" }); }
    setTimeout(() => was.el.remove(), ms + 40);
  };
  /** One place, put together and not yet shown. */
  const made = async (s: Scene, mine: number): Promise<Layer | null> => {
    const small = little(host), m = await marksOf(s.view), pic = await plate(s.view, small, s.day, m, s.night); if (mine !== turn || gone) return null;
    const el = layer(s.view); el.dataset.day = s.day.all ? "opening" : "today"; if (s.night) el.dataset.night = ""; if (s.behind && s.view === "open") { const b = new Image(); b.src = s.behind.src; b.alt = ""; b.className = "rd-behind"; const q = behind(s.behind, m.horizon); b.style.width = `${s.behind.w * q.k}px`; b.style.left = `${q.x}px`; b.style.top = `${q.y}px`; el.append(b); }
    pic.classList.add("rd-pic"); el.append(pic); const p = pens(s.day, m, s.night); if (p) el.append(p); el.append(...written(s.view, s.day, m, s.words));
    return { el, box: s.box, most: s.most, ih: H, frame: aim(s.box, wide(), tall(), s.most), key: s.view };
  };
  return {
    async go(s, how = "walk") { const l = await made(s, ++turn); if (!l) return null; show(l, now?.key === s.view ? "turn" : how); return l.frame; },
    async become(s, at, ms = 1700) {
      const l = await made(s, ++turn), was = now; if (!l) return null; if (!was || was.key !== s.view || calm()) { show(l, "turn"); return l.frame; }
      put(l, was.frame); l.box = was.box; l.most = was.most; now = l; host.append(l.el); const [x, y] = [at[0] * W, at[1] * H], r = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), to = (q: number) => `circle(${q.toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;
      l.el.animate([{ clipPath: to(0) }, { clipPath: to(r * .34), offset: .55, easing: "cubic-bezier(.5,0,.3,1)" }, { clipPath: to(r + 40) }], { duration: ms, easing: "cubic-bezier(.16,.8,.3,1)" });
      const ring = node("rd-ring"); ring.style.left = `${x}px`; ring.style.top = `${y}px`; l.el.append(ring); ring.animate([{ transform: "translate(-50%, -50%) scale(.06)", opacity: 0 }, { opacity: 1, offset: .18 }, { transform: "translate(-50%, -50%) scale(1)", opacity: 0 }], { duration: ms * .9, easing: "cubic-bezier(.16,.8,.3,1)" }).finished.then(() => ring.remove(), () => ring.remove());
      setTimeout(() => was.el.remove(), ms + 60); return l.frame;
    },
    async photo(src, box, most, w, h, ms) {
      const mine = ++turn, i = await picture(src).catch(() => null); if (!i || mine !== turn || gone) return false; const el = layer("photo"), e = i.cloneNode() as HTMLImageElement, ih = W * h / w; e.alt = ""; e.draggable = false; e.className = "rd-pic"; e.style.height = `${ih}px`; el.append(e);
      const l: Layer = { el, box, most, ih, frame: aim(box, wide(), tall(), most, ih), key: src }; show(l, "walk", ms); return true;
    },
    pan(dx) { if (!now) return 0; const f = now.frame, x = Math.max(wide() - W * f.k, Math.min(0, f.x + dx)), went = x - f.x; if (went) { now.el.getAnimations().forEach(a => a.finish()); put(now, { ...f, x }); } return went; },
    frame() { return now?.frame ?? null; },
    name(name) { const e = now?.el.querySelector<HTMLElement>(".rd-sign"); if (e) sign(e, name); },
    size() { if (now) { now.el.getAnimations().forEach(a => a.cancel()); put(now, aim(now.box, wide(), tall(), now.most, now.ih)); } return now?.frame ?? null; },
    free() { gone = true; turn++; host.replaceChildren(); now = null; },
  };
}
