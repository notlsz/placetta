/* What the demo runs on: the product's own code, not a copy of it. The plan of a business in a city, which piece of a shop each license
   stands for, and the agencies' own forms with the answers written where they belong. No network and no model: it runs with the Wi-Fi off. */
import { Facts, type Answers, type Kind, type Place } from "../../src/once/facts.ts";
import { linesFor, notFor } from "../../src/once/lines.ts";
import { traced, type Code, type How } from "../../src/forms/coded.ts";
import type { FormMap } from "../../src/forms/boxes.ts";
import { inkOf, inOrder, spotsFor, type Ink, type SheetBox, type SheetGeo, type SheetPage } from "../../src/sheet.ts";
import { kindOf } from "../../src/road/parts.ts";
import { cityIn, type City, type Country, type Row } from "../../src/site/planLink.ts";

type Said = string[];
type Pack = { i: string; yr?: number; n: { t: Said; a: Said }; at: Place; t: string; f: string; c?: Code; m?: FormMap; p: (SheetPage & { g?: string })[]; b: SheetBox[]; l: { i: string; v?: 1; q: Said; p?: string[][] }[]; k: Record<string, Record<string, string>>; o?: { t: [number, number, number, number, number, string][]; b: [number, number, number, number, number][] } };
export type Need = { id: string; name: string; agency: string; fee: string; time: string; how: string; url: string; quote: string; page: string; read: string; level: number; part: string; again: string; form: string };
type Ev = Record<string, [number, string?, string?, string?]>;

const NAMES = [0, 1] as const;
/** What a business needs in a city, in filing order. */
export function plan(city: City, kind: string, ev: Ev, zh = false): Need[] {
  const l = zh ? 1 : 0; return city.g[kind].f.map((i) => { const f = city.f[i] as Row, m = f[6] as unknown as Record<string, any>, e = ev[m.i] ?? [0]; return { id: m.i, name: f[l] || f[0], agency: f[2 + l] || f[2], fee: f[4 + l] || f[4] || "", time: m.t?.[l] ?? "", how: m.m?.[l] ?? "", url: m.u, quote: e[1] ?? "", page: e[2] || m.u, read: e[3] ?? "", level: Math.max(0, Math.min(3, (e[0] as number) | 0)), part: kindOf({ en: f[0], zh: f[1] }), again: m.r?.[l] ?? "", form: m.o ?? "" }; });
}
export const cityOf = (file: City | Country, slug: string) => cityIn(file, slug);

const pen = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
const wide = (t: string, s: number): number => { if (!pen) return t.length * s * .5; pen.font = `500 ${s * 10}px Helvetica, Arial, sans-serif`; return pen.measureText(t).width / 10; };
/** An example person and address, so a form can be whole: the page says it is one. */
export const EXAMPLE = (name: string, who: string, zip: string, open: string): Answers => ({ made: "no", legal: /\b(llc|l\.l\.c\.?)$/i.test(name) ? name : `${name} LLC`, brand: name, who: who || "Alex Morgan", street: "100 Main St", unit: "8", zip, phone: "2135550142", email: "hello@example.com", open, from: "07:00", to: "19:00", space: "new", sqft: "1100", seats: "24", people: "6", pay: open, owners: "1", abroad: "no", run: "owners", hs: "24 Hill St", hc: "", agent: "owner" });
export type Sheet = { id: string; title: string; by: string; w: number; h: number; pages: number; img: string; ink: Ink[]; own?: Pack["o"]; page: number; boxes: number; name: number; how: How; values: Record<string, string>; pdf: string };
/** One form with the answers on it: every line the product's own code can answer, at the place the agency printed for it. */
export function sheet(p: Pack, kind: Kind, place: Place, a: Answers, today: string, zh = false): Sheet | null {
  const x = new Facts({ ...a, hc: a.hc || `${place.city}, ${place.st} ${a.zip}` }, kind, place, today); if (notFor(p.i, x, p.yr)) return null;
  const how: How = p.c ? { code: p.c } : { map: p.m! }, geo: SheetGeo = { pages: p.p, boxes: p.b }, got = linesFor(p.i, x, p.l.map((l) => l.i), p.k[kind.slug] ?? {}), val: Record<string, string> = {};
  for (const l of p.l) { const v = got[l.i]; if (typeof v !== "string" || !v || v[0] === "\u0001") continue; val[l.i] = v[0] === "\u0002" ? v.slice(1) : v; }
  const ink = inkOf(traced(how, val), geo, wide), write = (id: string) => (v: string) => traced(how, { [id]: v });
  // the page that says the most: where the name is asked, and the most answers with it
  const real = new Set(p.l.filter((l) => !l.v).map((l) => spotsFor({ id: l.i, label: l.q[0], options: l.p?.map((q) => q[0]) }, p.m?.boxes[l.i], (v: string) => traced(how, { [l.i]: v }), geo).map((q) => q.page)).filter((q) => new Set(q).size === 1).flat());
  const brand = (a.brand ?? "").toLowerCase(), named = (i: Ink) => !!i.t && !!brand && i.t.toLowerCase().includes(brand), worth = p.p.map((_, n) => (real.size && !real.has(n) ? 0 : 1) * ink.reduce((q, i) => q + (i.page === n ? (named(i) ? 5 : 1) : 0), 0)), page = p.o ? 0 : worth.indexOf(Math.max(...worth)), g = p.p[page];
  return { id: p.i, title: p.n.t[zh ? 1 : 0] ?? p.n.t[0], by: p.n.a[zh ? 1 : 0] ?? p.n.a[0], w: g.w, h: g.h, pages: p.p.length, img: p.o ? "" : `forms/${p.i}-${page + 1}`, ink: inOrder(ink.filter((i) => i.page === page)), own: p.o, page, boxes: ink.length, name: ink.filter(named).length, how, values: val, pdf: p.f };
}
export { NAMES };
