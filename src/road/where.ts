/* Photographs of the place a store is on: its street, taken by somebody who stood there, and its block from the air. A
   sample store's ship with the app; a customer's are found once by the server among pictures anyone may use
   (supabase/functions/street) and kept there, so the browser never asks anyone else for them. Each carries who took it,
   under what terms and where it's from, and the page says so wherever it shows it. With no address yet, or nowhere
   anyone has photographed, there is only the store. It imports nothing: the server reads this file too, and a type taken
   from the app would carry the whole app up with it (scripts/function-size.mjs). */
export type Shot = { src: string; /** the same picture for a small screen */ mid?: string; /** and for a corner of the page */ thumb?: string; w: number; h: number; by: string; license: string; link: string; /** how far down the picture the horizon is, 0 to 1 */ eye: number; /** how far across it the store's window faces, where somebody looked */ look?: number };
export type Where = { shots: Shot[]; air?: Shot };

const at = (name: string) => new URL(`./samples/${name}.avif`, import.meta.url).href, USGS = "https://www.usgs.gov/programs/national-geospatial-program/national-map";
const SAMPLES: Record<string, () => Where> = {
  sanjose: () => ({ shots: [{ src: at("street-san-jose"), mid: at("street-san-jose-m"), thumb: at("street-san-jose-s"), w: 1226, h: 920, by: "Mxn", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:Hop_on_Light_Rail_in_the_Historic_District.jpg", eye: .75, look: .6 }], air: { src: at("air-san-jose"), mid: at("air-san-jose-m"), w: 1280, h: 843, by: "USGS", license: "", link: USGS, eye: .5 } }),
  flushing: () => ({ shots: [{ src: at("street-flushing"), mid: at("street-flushing-m"), thumb: at("street-flushing-s"), w: 1280, h: 853, by: "Tdorante10", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:Main_St_37th_Av_14.jpg", eye: .57 }], air: { src: at("air-flushing"), mid: at("air-flushing-m"), w: 1280, h: 843, by: "USGS", license: "", link: USGS, eye: .5 } }),
};

const num = (x: unknown, a: number, b: number): x is number => typeof x === "number" && x >= a && x <= b, text = (x: unknown, most: number): x is string => typeof x === "string" && x.length <= most;
const isShot = (x: unknown): x is Shot => { const s = x as Shot | null; return !!s && typeof s === "object" && text(s.src, 400) && /^https:\/\//.test(s.src) && [s.mid, s.thumb].every(x => x === undefined || (text(x, 400) && /^https:\/\//.test(x))) && num(s.w, 200, 8000) && num(s.h, 200, 8000) && num(s.eye, .1, .95) && (s.look === undefined || num(s.look, 0, 1)) && text(s.by, 120) && s.by.length > 0 && text(s.license, 40) && text(s.link, 500) && /^https:\/\//.test(s.link); };
/** What the server sent, kept only as far as it is what it should be: a picture with no name to credit isn't shown. */
export function whereFrom(x: unknown): Where | null { const w = x as { shots?: unknown; air?: unknown } | null; if (!w || typeof w !== "object") return null; const shots = (Array.isArray(w.shots) ? w.shots : []).filter(isShot).slice(0, 6), air = isShot(w.air) ? w.air : undefined; return shots.length || air ? { shots, ...(air ? { air } : {}) } : null; }

const kept = new Map<string, Promise<Where | null>>();
/** The first line of an address, as its owner wrote it: what the street is called on the page. */
export const streetOf = (address: string | undefined) => (address ?? "").replace(/\s*\((sample|示例)\)/, "").split(/[,，]/)[0].trim();
export function placeOf(store: { id: string; address?: string }, ask?: (address: string) => Promise<unknown>): Promise<Where | null> {
  const a = (store.address ?? "").trim(), key = `${store.id}|${a}`, had = kept.get(key); if (had) return had;
  const sample = /\((sample|示例)\)/.test(a) ? SAMPLES[store.id] : undefined, got = (sample ? Promise.resolve(sample()) : ask && hasStreet(a) ? ask(a).then(whereFrom) : Promise.resolve(null)).catch(() => null); kept.set(key, got); return got;
}
/** An address with a street in it, not only a city: there is no photograph of "San Jose, CA" that is anyone's street. */
export const hasStreet = (a: string) => /\d/.test(a.replace(/\b\d{5}(-\d{4})?\b/g, "")) || /(?<!\p{L})(st|street|ave|avenue|rd|road|blvd|boulevard|dr|drive|ln|lane|way|plaza|hwy|highway|pkwy|calle|rua|via|rue|strasse|straße|platz)(?!\p{L})|[路街道巷號号]/iu.test(a);
