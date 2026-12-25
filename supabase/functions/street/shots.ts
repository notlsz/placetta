// Photographs of the street a store is on, among pictures anyone may use: Wikimedia Commons knows where each of its files
// was taken, and asks for no key. One question a store, asked once. What comes back is ranked by what makes a picture a
// street: it names the street, it was taken near and lately, it's as wide as a view is; a plaque, a portrait, a room or
// a map is none. A license that asks for the author's name comes with it, or the picture isn't used.
import type { Shot } from "../../../src/road/where.ts";
import type { Ask } from "./find.ts";

const AGENT = "Placetta/1.0 (https://www.placetta.com; support@placetta.com)";
type File = { title?: string; coordinates?: { lat?: number; lon?: number }[]; imageinfo?: { thumburl?: string; thumbwidth?: number; thumbheight?: number; width?: number; height?: number; mime?: string; descriptionurl?: string; extmetadata?: Record<string, { value?: unknown }> }[] };

const text = (x: unknown) => String(x ?? "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const FREE = /^(cc0|cc-zero|public domain|pd\b|no restrictions)/i, NAMED = /^cc by(-sa)? [1-4]\.\d( [a-z]{2,3})?$/i;
const NOT_A_STREET = /\b(plaques?|signature|portraits?|interiors?|inside|indoor|lobby|platform|mezzanine|subway|underground|logos?|maps?|plans?|diagram|coats? of arms|seal of|flag of|paintings?|murals?|statues?|sculptures?|monuments?|gravestones?|tombs?|cemetery|museum|exhibits?|specimen|food|dish|menu|insects?|birds?|flowers?|fish|dogs?|cats?|selfie|meetup|conference|parade|protests?|fire engine|aerial|satellite|night|panorama 360|equirectangular|black and white|postcards?|historical|demolished|former)\b|内部|室内|地图/i;
const A_THING = /\b((bicycle|bike) (racks?|parking|shar\w+)|citi ?bike|hydrants?|manholes?|sidewalk (stamps?|markers?)|mailbox(es)?|benches|newsstands?|street signs?|traffic (lights?|signals?|signs?)|parking meters?|bus stops?|graffiti|trees?|nypd|skywatch|cranes?|construction|garbage|trash)\b/i, A_RIDE = /\b(bus(es)?|lirr|subway|metro|light rail|railway|railroad|trolley|tram|locomotive|trains?|trucks?|motorcycle|police car|ambulance|taxi)\b/i, A_BUILDING = /\b(fire (department|station|house)|police|church|temple|cathedral|synagogue|mosque|school|college|university|hospital|library|courthouse|city hall|post office|embassy|consulate|station|museum|theat(er|re)|hotel|apartments?|residences?|house|center|centre|building|tower|bank|memorial)\b|[éÉ]glise|[éÉ]cole|mairie|教堂|学校|医院|车站/i, A_VIEW = /\b(street(scape| scene| view)|corner|intersection|storefronts?|shops?|shopping|downtown|chinatown|looking (north|south|east|west)|view (of|from|down|along))\b|街|路/i;
const SAME: Record<string, string> = { street: "st", saint: "st", avenue: "ave", av: "ave", boulevard: "blvd", road: "rd", drive: "dr", lane: "ln", north: "n", south: "s", east: "e", west: "w", first: "1st", second: "2nd", third: "3rd", fourth: "4th", fifth: "5th", sixth: "6th", seventh: "7th", eighth: "8th", ninth: "9th", tenth: "10th" };
const words = (s: string) => text(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => SAME[w] ?? w);
/** The street in an address, as words: "41-28 North Main Street, Flushing" is main, st. */
const NO_NAME = new Set(["n", "s", "e", "w", "apt", "suite", "ste", "unit", "floor", "fl", "shop", "no"]);
export const streetWords = (address: string): string[] => { for (const part of address.split(/[,，]/)) { const w = words(part).filter(x => !/^\d+[a-z]?$/.test(x) && !NO_NAME.has(x)); if (w.length) return w; } return []; };
const metres = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => Math.hypot((a.lat - b.lat) * 110_574, (a.lon - b.lon) * 111_320 * Math.cos(a.lat * Math.PI / 180));

/** How good a view of this street a file is; null when it can't be shown as one. */
export function worth(f: File, at: { lat: number; lon: number }, street: string[]): { shot: Shot; score: number } | null {
  const i = f.imageinfo?.[0], m = i?.extmetadata ?? {}, c = f.coordinates?.[0], w = i?.thumbwidth ?? 0, h = i?.thumbheight ?? 0, src = i?.thumburl ?? "", link = i?.descriptionurl ?? "";
  if (i?.mime !== "image/jpeg" || (i.width ?? 0) < 1200 || w < 900 || w / h < 1.2 || w / h > 2.3 || !/^https:\/\/(upload|thumb)\.wikimedia\.org\/[^\s"'<>]{1,380}$/.test(src) || !/^https:\/\/commons\.wikimedia\.org\/[^\s"'<>]{1,460}$/.test(link)) return null;
  const license = text(m.LicenseShortName?.value), free = FREE.test(license), by = text(m.Artist?.value).slice(0, 80); if (!free && (!NAMED.test(license) || !by)) return null;
  const title = text(f.title).replace(/^File:|\.\w+$/g, ""), tells = text(m.ImageDescription?.value).slice(0, 400), about = `${title} ${text(m.Categories?.value).replace(/\|/g, " ")} ${tells}`, of = `${title} ${tells.slice(0, 90)}`; if (NOT_A_STREET.test(title) || /\b(interiors? of|maps? of|black and white|portrait photographs|aerial photographs)\b/i.test(about)) return null;
  const year = Number(/\b(19|20)\d\d\b/.exec(text(m.DateTimeOriginal?.value))?.[0] ?? 0); if (year && year < 2010) return null;
  // it says it is this street, in its name, its description or the shelf it is kept on, or it isn't shown as it: a side street round the corner is as near, and is somebody else's
  const has = new Set(words(about)), first = words(title), named = street.length > 0 && street.every(x => has.has(x)); if (!named) return null;
  const inTitle = street.every(x => first.includes(x)), opens = inTitle && street.every(x => first.slice(0, street.length + 3).includes(x)), far = c && Number.isFinite(c.lat) && Number.isFinite(c.lon) ? metres(at, { lat: c.lat!, lon: c.lon! }) : 300; if (far > 400) return null;
  // what it is of is in its name and the first words said of it: a view along the street before a building on it, and a building before a bus or a bicycle rack
  const score = 30 + (inTitle ? 14 : 0) + (opens ? 6 : 0) + (A_VIEW.test(title) ? 8 : A_VIEW.test(about) ? 4 : 0) - (A_RIDE.test(of) ? 16 : 0) - (A_BUILDING.test(title) ? 14 : 0) - (A_THING.test(of) ? 16 : 0) - far / 9 + (year ? Math.min(14, year - 2012) : -4) + (free ? 5 : 0);
  // Wikimedia serves a few set widths of every picture: 1280 for a sharp screen, 960 for a small one, 250 for the corner of the page
  const at_ = (n: number) => src.replace(/\/1280px-/, `/${n}px-`); return { shot: { src, ...(at_(960) !== src ? { mid: at_(960), thumb: at_(250) } : {}), w, h, by: by || "Wikimedia Commons", license: free ? "" : license, link, eye: .57 }, score };
}
/** The best few, or none: a picture that says nothing of being this street isn't shown as it. */
export const best = (files: File[], at: { lat: number; lon: number }, address: string): Shot[] => { const street = streetWords(address); return files.map(f => worth(f, at, street)).filter(x => !!x).filter(x => x.score > 6).sort((a, b) => b.score - a.score).slice(0, 4).map(x => x.shot); };

/** The archive turns a crowded address away for a second at a time (a server shares its address with many): it is asked again
 *  when it says to, twice, and no longer than a person would wait. */
export async function shotsNear(at: { lat: number; lon: number }, address: string, ask: Ask, rest = (ms: number) => new Promise<void>(r => setTimeout(r, ms))): Promise<Shot[]> {
  const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", generator: "geosearch", ggscoord: `${at.lat.toFixed(5)}|${at.lon.toFixed(5)}`, ggsradius: "350", ggslimit: "50", ggsnamespace: "6", prop: "imageinfo|coordinates", colimit: "50", iiprop: "url|extmetadata|mime|size", iiurlwidth: "1280", iiextmetadatafilter: "Artist|LicenseShortName|Categories|ImageDescription|DateTimeOriginal" });
  const once = () => ask(`https://commons.wikimedia.org/w/api.php?${q}`, { headers: { "User-Agent": AGENT, Accept: "application/json" }, signal: AbortSignal.timeout(12_000) }); let r = await once();
  for (let i = 0, s = 0; i < 2 && r.status === 429 && (s = Number(r.headers.get("retry-after"))) > 0 && s <= 4; i++) { await r.body?.cancel(); await rest(s * 1000 + 700); r = await once(); }
  if (!r.ok) { await r.body?.cancel(); throw new Error(`commons ${r.status}`); }
  const j = await r.json().catch(() => null) as { query?: { pages?: File[] } } | null; return best(Array.isArray(j?.query?.pages) ? j!.query!.pages! : [], at, address);
}

/** The block from the air: the U.S. Geological Survey's own photographs, in the public domain, 420 metres across. Only
 *  where they were taken. */
export function airOf(at: { lat: number; lon: number }): Shot | null {
  if (!(at.lat > 24.4 && at.lat < 49.5 && at.lon > -125 && at.lon < -66.8)) return null; const R = 6378137, x = at.lon * Math.PI / 180 * R, y = Math.log(Math.tan(Math.PI / 4 + at.lat * Math.PI / 360)) * R, k = 1 / Math.cos(at.lat * Math.PI / 180), dx = 210 * k, dy = dx * 843 / 1280, box = [x - dx, y - dy, x + dx, y + dy].map(v => v.toFixed(1)).join(",");
  const src = (size: string) => `https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?bbox=${box}&bboxSR=3857&imageSR=3857&size=${size}&format=jpg&f=image`; return { src: src("1280,843"), mid: src("900,593"), thumb: src("272,179"), w: 1280, h: 843, by: "USGS", license: "", link: "https://www.usgs.gov/programs/national-geospatial-program/national-map", eye: .5 };
}
