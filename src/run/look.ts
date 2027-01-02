/* A brand's own look, worked out from what it sells. Its wall is one color. Its stripe is made of its products: each has its
   own color, and how wide that color is, is how much of the day it was. So no two brands have the same one, no designer has to
   draw it, and on a day the guava sells out the red gets wider. The awning wears it, the boxes are tied with it, a bar fills
   with it, a guest's scarf is knitted from it, and it can be played. Pure (scripts/run-test.ts). */

export type Band = { c: string; w: number; /** whose color it is */ id?: string };
export type Look = { name: string; wall: string; /** what it sells, and how much of a day each is */ mix: { id: string; c: string; share: number }[] };

/** Ten walls: solid, fresh, none of them neon. Any other color may be given. */
export const WALLS = ["#F5A3B7", "#F6C445", "#E9573F", "#9AD6BB", "#8CC4EE", "#2C5BD0", "#B8A4EC", "#F1E3CB", "#1E5A45", "#22262E"] as const;

const rgb = (c: string) => { const h = c.replace("#", ""), f = h.length === 3 ? h.split("").map(x => x + x).join("") : h; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) || 0); };
const hexOf = (v: number[]) => "#" + v.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("").toUpperCase();
export const isColor = (c: unknown): c is string => typeof c === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c);
const light = (c: string) => { const [r, g, b] = rgb(c).map(v => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
/** How well two colors can be told apart as text, 1 to 21 (WCAG). */
export const contrast = (a: string, b: string) => { const x = light(a), y = light(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const mixed = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hexOf(x.map((v, i) => v + (y[i] - v) * t)); };
export const INK = "#17191D", PAPER = "#FFFFFF";
/** Two colors of a guest's scarf that nobody can buy: from the crew, and for coming with somebody (regulars.ts). */
export const GOLD = "#E7B23A", WHITE = "#FFFFFF";
/** What to write with on a color, so that it can always be read: ink where it can be, white where ink can't. */
export const inkOn = (c: string) => (contrast(INK, c) >= 4.5 || contrast(INK, c) >= contrast(PAPER, c) ? INK : PAPER);
/** A quieter ink that can still be read on that color. */
export const softOn = (c: string) => { const ink = inkOn(c); for (const t of [.38, .3, .22, .14]) { const m = mixed(ink, c, t); if (contrast(m, c) >= 4.5) return m; } return ink; };
/** The wall a shade deeper, for a button or a field on it. */
export const deeper = (c: string, t = .12) => mixed(c, light(c) > .5 ? "#3A1020" : "#000000", t);

/** A number that is always the same for the same words, so a brand's stripe is its own and never changes by itself. */
export const seedOf = (s: string) => { let h = 2166136261; for (const ch of s.trim().toLowerCase()) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 16777619); } return h >>> 0; };
export const dice = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** The stripe. Every color comes `times` over, in an order that is the brand's own, and the widths of one color always add up to
 *  its share of the day. No color stands beside itself. */
export function stripeOf(l: Look, times = 3): Band[] {
  const mix = l.mix.filter(m => m.share > 0), all = mix.reduce((s, m) => s + m.share, 0); if (!all) return [{ c: l.wall, w: 1 }]; const r = dice(seedOf(l.name || "a shop")), cuts = mix.map(() => { const v = Array.from({ length: times }, () => .35 + r()), t = v.reduce((a, b) => a + b, 0); return v.map(x => x / t); }), out: Band[] = [];
  for (let k = 0; k < times; k++) {
    const order = mix.map((_, i) => i).sort((a, b) => cuts[a][k] * 7 % 1 - cuts[b][k] * 7 % 1); if (order.length > 1 && out.length && out[out.length - 1].id === mix[order[0]].id) order.push(order.shift()!);
    for (const i of order) out.push({ id: mix[i].id, c: mix[i].c, w: mix[i].share / all * cuts[i][k] });
  } return out;
}
/** As a picture a page can draw with: hard edges, no fading from one to the next. */
export function css(b: Band[], to = "90deg"): string { const t = b.reduce((s, x) => s + x.w, 0) || 1; let at = 0; return `linear-gradient(${to}, ${b.map(x => { const from = at; at += x.w / t * 100; return `${x.c} ${from.toFixed(3)}% ${at.toFixed(3)}%`; }).join(", ")})`; }

/** The stripe as a sound: a note for each of its widest colors, high for a light one, long for a wide one. Five notes that always
 *  fit together, so whatever a shop sells it is a tune and never a noise. */
export function tuneOf(b: Band[]): { hz: number; at: number; long: number }[] {
  const notes = [0, 2, 4, 7, 9, 12, 14, 16], by = new Map<string, Band>(); for (const x of b) if (!by.has(x.c)) by.set(x.c, { ...x }); else by.get(x.c)!.w += x.w; const top = [...by.values()].slice(0, 5), sum = top.reduce((s, x) => s + x.w, 0) || 1; let at = 0;
  return top.map((x, i) => { const n = notes[Math.min(7, Math.round(light(x.c) * 5) + (i === top.length - 1 ? 2 : 0))], long = .09 + .16 * x.w / sum, o = { hz: Math.round(523.25 * 2 ** (n / 12) * 100) / 100, at, long }; at += long * .82; return o; });
}
