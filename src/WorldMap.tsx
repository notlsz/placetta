import { nOf } from "./count.ts";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { storeState, worstOf } from "./standing.ts";
import { geoContains, geoInterpolate, geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import atlas from "world-atlas/countries-110m.json";
import { useApp } from "./ctx";
import { I, Select } from "./ui";
import { daysFromNow, fmtDay } from "./time";
import type { Store, TradeItem } from "./model";
import { BOX, COUNTRIES, cityName, cluster, locate, type Point } from "./geo/places";
import { CONFLICTS, EMBARGO, type Conflict } from "./geo/world";
import { NEAR_KM, relevantWorld } from "./geo/relevant";
import { anyCountry, countryNamed } from "./geo/allCountries";
import { feesSay, replicate, COVERAGE_SAY } from "./replicate";
import { Building, DrawDrag, DrawPin } from "./Drawings";
import { companyColors } from "./companyColors";
import { cityPhoto, type CityPhoto } from "./cityPhoto";
import { STORE_DRAG, dragging, setDragging, touchPick, type StoreDragDetail } from "./storeDrag";
import "./worldmap.css";

/* The world map: every location of the business on one screen. Asked for on Dec 3 ("see all their locations and click
   on each one… make running a business feel like running an empire"), then, the same night, "design this map like
   Anthropic and OpenAI". So it is quiet: the page's own light ground, the land as a field of dots, the business's
   countries in the brand blue, ink for everything it buys and ships, one row of plain numbers above. No dark wall, no
   glow, no monospace readouts; the only motion is the glide to a country and the dashes of a shipment under way.

   What it draws, and where each thing comes from:
   - Stores: the workspace's own, placed by address (src/geo/places.ts). Same city, one marker with a count.
   - Supply chain: suppliers, customers and shipments from the workspace's records (model.ts TradeItem). A workspace with
     none has no such layer; nothing is invented to fill it.
   - Embargoes and wars: public lists, read from their sources twice a day (src/geo/world.ts), each with its source
     and the day it was read. Only the ones that touch this business are drawn (src/geo/relevant.ts: a place of
     theirs in the country, within 600 km, or a shipment whose usual route passes), each with the sentence that says
     why; with none, the map says so in one line. The rest of the world's are one tap away, never on by default
     (Dec 12: "show relevant ones to the owner; if it's irrelevant don't show it").

   Motion (Dec 12: "when clicked map zooms in… with animations and effects"): anything tapped on the world takes the map
   there (a store or a supplier to its country, a war to itself with the 600 km the rule means by "near" drawn round it); a war the tracker calls worsening breathes one slow ring; a
   card rises into place. All of it stops for anyone who asks for less motion.

   How it works: one projection of the whole world, drawn once. A country is opened by moving and scaling that drawing
   (a CSS transform, so it glides); markers are HTML buttons laid over it at the same point, which keeps them a constant
   size, reachable by keyboard and 44px on a phone. No dragging and no wheel zoom: you pick a country, or the world.

   It's a default export so the Stores page loads it only when it's shown (the outline of the world is 100 KB). */

const W = 1000;
const land = (feature(atlas as never, (atlas as unknown as { objects: { countries: never } }).objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>).features;
/* Centred on the Pacific (155°E): Placetta's customers trade across it, and a map centred on Greenwich cuts every
   Asia to America route in two at the edge. The seam runs down the mid-Atlantic at 25°W. The frame is cut at 84°N and
   60°S: nobody opens a store in Antarctica, and without it the land is a fifth larger. */
const proj = geoNaturalEarth1().rotate([-155, 0]).fitExtent([[8, 8], [W - 8, 512]], { type: "Sphere" });
{ const top = proj([155, 84])![1], [tx, ty] = proj.translate(); proj.translate([tx, ty - top + 8]); }
const H = Math.round(proj([155, -60])![1] + 8);
const path = geoPath(proj);
const SHAPES = land.map(f => ({ id: String(f.id ?? ""), name: f.properties.name, d: path(f as GeoPermissibleObjects) ?? "", f }));
const NUM2CC = Object.fromEntries(Object.entries(COUNTRIES).map(([cc, c]) => [c.num, cc]));
// the outline's abbreviated names, and Georgia (a US state's name too), said outright
const SHAPE_NAMES: Record<string, string> = { "Georgia": "GE", "Dominican Rep.": "DO", "Central African Rep.": "CF", "Solomon Is.": "SB", "Falkland Is.": "FK", "Puerto Rico": "PR", "W. Sahara": "EH" };
const SHAPE_CC = new Map(SHAPES.map(s => [s.id + s.name, SHAPE_NAMES[s.name] ?? countryNamed(s.name)?.code]).filter((x): x is [string, string] => !!x[1]));
const xy = (p: { lat: number; lng: number }) => proj([p.lng, p.lat]) ?? [0, 0];

/* Every city of 40,000 people or more, with where it is (public/data/map-cities-v1.json, GeoNames, docs/PLACES.md), so a
   tap or a dropped store anywhere on earth lands on a named city. Loaded the first time a pointer is over the map, never
   in a bundle: name, country, US state, latitude, longitude, thousands of people. When it can't be read it is asked for
   again at the next tap, and the card says so: an empty list used to be kept as if it were the world's, and a tap on a
   state then did nothing for the rest of the visit (docs/LESSONS.md, 2026-12-27). */
type MapCity = [name: string, cc: string, state: string, lat: number, lng: number, popK: number, zone: number];
let CITY_DB: MapCity[] | null = null, ZONES: string[] = [], cityLoad: Promise<MapCity[]> | null = null;
const loadCities = (): Promise<MapCity[]> => (cityLoad ??= fetch("/app/data/map-cities-v1.json").then(r => (r.ok ? r.json() : Promise.reject(r.status))).then((d: { zones?: string[]; cities: MapCity[] }) => { ZONES = d.zones ?? []; return (CITY_DB = d.cities); }).catch(e => { cityLoad = null; throw e; }));
const kmBetween = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
};
/* Each country's states and provinces (public/data/admin1, Natural Earth, public domain, docs/PLACES.md), fetched when that
   country is opened and kept for the visit. Their outlines are drawn over it, thin and quiet. */
/** Countries whose outlines are a file of their own; a smaller one's are in its first letter's (scripts/places/build-provinces.mjs). */
const OWN_REGIONS = "AF AO AQ AZ BF BG BR CA CI CL CN CO DE DZ ES FI FR GB GL GN GR HR HU ID IE IN IR IT JP KR LV MG MK MM MX NG NO PE PG PH RO RS RU SE SI TH TR TZ UA UG US VE VN".split(" ");
type Region = { code: string; en: string; zh: string; geo: { type: "MultiPolygon"; coordinates: number[][][][] }; d: string };
const ADMIN = new Map<string, Promise<Region[]>>();
const loadRegions = (cc: string): Promise<Region[]> => {
  type Drawn = { code: string; en: string; zh: string; rings: number[][][] }[];
  if (!ADMIN.has(cc)) ADMIN.set(cc, fetch(`/app/data/admin1/${OWN_REGIONS.includes(cc) ? cc : cc[0].toLowerCase()}.json`).then(r => (r.ok ? r.json() : {}))
    .then((d: { regions?: Drawn; countries?: Record<string, Drawn> }) => (d.regions ?? d.countries?.[cc] ?? []).map(x => {
      const geo = { type: "MultiPolygon" as const, coordinates: x.rings.map(r => [r]) };
      return { code: x.code, en: x.en, zh: x.zh, geo, d: path(geo as GeoPermissibleObjects) ?? "" };
    })).catch(() => { ADMIN.delete(cc); return []; }));
  return ADMIN.get(cc)!;
};
/** The state or province a point is in, from the outlines loaded for its country. */
const regionAt = (list: Region[] | undefined, p: { lat: number; lng: number }) => list?.find(r => geoContains(r.geo as GeoPermissibleObjects, [p.lng, p.lat]));

/** The city nearest a point: in the country tapped when that's known, and within 400 km, else none. */
function nearestCity(db: MapCity[], p: { lat: number; lng: number }, cc?: string): MapCity | null {
  let best: MapCity | null = null, bestKm = 400;
  for (const c of db) {
    if (cc && c[1] !== cc) continue;
    const d = kmBetween(p, { lat: c[3], lng: c[4] });
    // a big city a little farther wins over a village at the tap: what someone means by "here" on a world map
    // (a city of millions counts as up to 150 km nearer than it is: a tap in the middle of Sichuan means Chengdu)
    const w = d - Math.min(150, Math.log10(c[5] + 1) * 40);
    if (w < bestKm) { bestKm = w; best = c; }
  }
  return best;
}
/** A city as plans name it: "Austin, TX" in the United States, "Lagos, Nigeria" elsewhere. */
/** A country's name in either language; the United States isn't on the list of the rest (it's the reader's default). */
const ctryOf = (cc: string): { en: string; zh: string } | undefined => (cc === "US" ? { en: "United States", zh: "美国" } : anyCountry(cc));
const placeOfCity = (c: MapCity) => (c[1] === "US" && c[2] ? `${c[0]}, ${c[2]}` : `${c[0]}, ${anyCountry(c[1])?.en ?? c[1]}`);
/** The markets Placetta doesn't serve (docs/growth/MARKETS.md, "Out": sanctions or export controls), beside the
 *  embargoed countries the map reads from OFAC. A city in one gets no plan and no button to open there. */
const OUT = new Set(["RU", "BY", "IR", "KP", "SY", "VE", "CU"]);

type View = { k: number; x: number; y: number };
const WORLD: View = { k: 1, x: 0, y: 0 };
/** The move and scale that puts a box of the drawing in the middle of the frame, with room around it. */
function fit(x0: number, y0: number, x1: number, y1: number): View {
  const k = Math.max(1, Math.min(14, 0.82 / Math.max((x1 - x0) / W, (y1 - y0) / H)));
  return { k, x: W / 2 - k * (x0 + x1) / 2, y: H / 2 - k * (y0 + y1) / 2 };
}
function viewOf(cc: string, shapeId?: string): View {
  const box = BOX[cc];
  if (box) { const [a, b] = xy({ lng: box[0], lat: box[3] }), [c, d] = xy({ lng: box[2], lat: box[1] }); return fit(a, b, c, d); }
  const s = SHAPES.find(x => x.id === (shapeId ?? COUNTRIES[cc]?.num));
  if (!s) return WORLD;
  const [[a, b], [c, d]] = path.bounds(s.f as Feature);
  return fit(a, b, c, d);
}
/** A route between two points as the great circle a ship or plane roughly follows, and the point a share of the way along. */
function arc(from: Point, to: Point) {
  const at = geoInterpolate([from.lng, from.lat], [to.lng, to.lat]);
  const pts = Array.from({ length: 41 }, (_, i) => proj(at(i / 40)) ?? [0, 0]);
  // a route across the date line is cut where it would otherwise run back across the whole map
  let d = "";
  pts.forEach((p, i) => { d += (i === 0 || Math.abs(p[0] - pts[i - 1][0]) > W / 2 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); });
  return { d, point: (t: number) => { const [lng, lat] = at(Math.max(0, Math.min(1, t))); return { lat, lng }; } };
}

type Sel =
  | { kind: "stores"; at: Point; stores: Store[] }
  | { kind: "trade"; at: Point; item: TradeItem }
  | { kind: "conflict"; id: string }
  | { kind: "country"; cc?: string; name: string }
  | { kind: "place"; city: MapCity; at: Point; region?: { en: string; zh: string } }
  /** a tap answered at once, before the cities are here; or what became of it when it leads to none */
  | { kind: "seek"; at: Point; region?: { en: string; zh: string }; how: "looking" | "none" | "failed"; again: () => void };
type Layer = "stores" | "trade" | "embargo" | "conflict";

export default function WorldMap({ onOpen, onCopy }: { onOpen: (storeId: string) => void; onCopy?: (storeId: string | undefined, place: string) => void }) {
  const { ws, b, lang, ask, busy } = useApp();
  const zh = lang === "zh";
  const stores = ws.stores ?? [], trade = ws.trade ?? [];
  const today = daysFromNow(0);

  const placed = useMemo(() => stores.map(s => ({ s, at: locate(s.address) })).filter((x): x is { s: Store; at: Point } => !!x.at), [stores]);
  const unplaced = stores.length - placed.length;
  const marks = useMemo(() => cluster(placed), [placed]);
  const tradeAt = useMemo(() => trade.map(t => ({ t, at: locate(t.place), to: t.to ? locate(t.to) : null })).filter((x): x is { t: TradeItem; at: Point; to: Point | null } => !!x.at), [trade]);
  const routes = useMemo(() => tradeAt.filter(x => x.t.kind === "shipment" && x.to).map(x => ({ ...x, arc: arc(x.at, x.to!) })), [tradeAt]);
  const countries = useMemo(() => {
    const n = new Map<string, number>();
    for (const p of placed) n.set(p.at.cc, (n.get(p.at.cc) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1]);
  }, [placed]);
  const mine = useMemo(() => new Set(countries.map(([cc]) => COUNTRIES[cc]?.num)), [countries]);
  // what of the world touches this business, and why; the rest stays off the map until asked for
  const touch = useMemo(() => relevantWorld(stores, trade, CONFLICTS.items, EMBARGO.countries), [stores, trade]);
  const [all, setAll] = useState(false);
  const wars = all ? CONFLICTS.items : touch.conflicts.map(t => t.of), embs = all ? EMBARGO.countries : touch.embargoes.map(t => t.of);
  const whyWar = (id: string) => touch.conflicts.find(t => t.of.id === id), whyEmb = (cc: string) => touch.embargoes.find(t => t.of.cc === cc);
  const touching = touch.conflicts.length + touch.embargoes.length;
  const embargoed = useMemo(() => new Map(embs.map(c => [COUNTRIES[c.cc]?.num, c])), [embs]);

  // a business in one country opens on that country; in several, on the world
  const home = countries.length === 1 ? countries[0][0] : null;
  const [at, setAt] = useState<string | null>(home);
  const [view, setView] = useState<View>(() => (home ? viewOf(home) : WORLD));
  const [sel, setSel] = useState<Sel | null>(null);
  const now = useRef<Sel | null>(null); now.current = sel;
  const [db, setDb] = useState<MapCity[] | null>(CITY_DB);
  // the open country's states or provinces: drawn once it's opened (the founder, Dec 19)
  const [regions, setRegions] = useState<{ cc: string; list: Region[] } | null>(null);
  const [overRegion, setOverRegion] = useState<string | null>(null);
  // while a store is carried over the map: where the finger or pointer is, and the city under it
  const [hover, setHover] = useState<{ left: string; top: string; city: MapCity | null } | null>(null);
  const cities = () => (db ? Promise.resolve(db) : loadCities().then(d => { setDb(d); return d; }));
  const ahead = () => { if (!db) void cities().catch(() => { /* asked for again by the tap, which says so if it fails */ }); };
  // the store that runs best is the one a new place is planned like: the first open one, else the first
  const best = stores.find(s => s.stage === "open") ?? stores[0];
  // the business's own buildings share one color; each supplier and customer company has its own (src/Drawings.tsx)
  const colors = useMemo(() => companyColors(ws.business.en, trade.filter(t => t.kind !== "shipment").map(t => t.name.en)), [ws.business.en, trade]);
  const ownColor = colors.get(ws.business.en)!, colorOf = (name: string) => colors.get(name) ?? ownColor;
  const [on, setOn] = useState<Record<Layer, boolean>>({ stores: true, trade: true, embargo: true, conflict: true });
  /* a dot is the same size on every screen: the drawing is 1000 units wide whatever the frame's width, so the pattern
     is scaled by units per pixel (and back by the zoom) */
  const frame = useRef<HTMLDivElement>(null), card = useRef<HTMLElement>(null);
  const [unit, setUnit] = useState(1.2);
  useEffect(() => {
    const el = frame.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => { const w = el.clientWidth; if (w > 0) setUnit(W / w); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // on a phone the card opens under the map: bring it into view
  useEffect(() => { if (sel && card.current && window.matchMedia?.("(max-width: 699px)").matches) card.current.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [sel]);
  useEffect(() => { if (!sel) return; const key = (e: KeyboardEvent) => { if (e.key === "Escape") setSel(null); }; document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key); }, [sel]);

  const world = () => { setAt(null); setView(WORLD); setSel(null); };
  /* a war, tapped: the map glides to it, wide enough to hold the 600 km the rule calls near and the place of the
     business that brought it up */
  const openWar = (c: Conflict) => {
    const why = whyWar(c.id), dLat = (NEAR_KM / 111) * 2.4, dLng = dLat / Math.max(.35, Math.cos(c.lat * Math.PI / 180));
    const pts = [xy({ lat: c.lat + dLat, lng: c.lng - dLng }), xy({ lat: c.lat - dLat, lng: c.lng + dLng }), ...(why?.at ? [xy(why.at)] : [])];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    setAt("war:" + c.id); setView(fit(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys))); setSel({ kind: "conflict", id: c.id });
  };
  // a place of the business, tapped on the world: the map goes to its country as its card opens
  const goTo = (cc: string) => { if (view.k < 1.6 && cc && (BOX[cc] || COUNTRIES[cc])) { setAt(cc); setView(viewOf(cc)); } };
  const openEmb = (cc: string) => { setAt(cc); setView(viewOf(cc)); setSel({ kind: "country", cc, name: cname(cc, cc) }); };
  const open = (cc: string | undefined, name: string, shapeId?: string) => {
    setAt(cc ?? name); setView(cc ? viewOf(cc, shapeId) : viewOf("", shapeId));
    const here = cc ? marks.filter(m => m.at.cc === cc) : [];
    // one place there: its card; several: the markers are the next tap, so nothing covers them; none: the country's card
    setSel(here.length === 1 ? { kind: "stores", at: here[0].at, stores: here[0].items.map(x => x.s) } : here.length ? null : { kind: "country", cc, name });
  };
  // "Where you stand" (src/Standing.tsx) names a country or a city: the map goes there and, for a city, opens its card
  useEffect(() => {
    const go = (e: Event) => {
      const d = (e as CustomEvent<{ cc?: string; city?: string }>).detail ?? {};
      if (!d.cc) { world(); return; }
      open(d.cc, cname(d.cc, d.cc));
      const m = d.city ? marks.find(x => x.at.cc === d.cc && x.at.city === d.city) : undefined;
      if (m) setSel({ kind: "stores", at: m.at, stores: m.items.map(x => x.s) });
    };
    window.addEventListener("placetta:map-place", go);
    return () => window.removeEventListener("placetta:map-place", go);
  });
  // where a point of the drawing sits in the frame now, as a share of it (markers are laid over the drawing)
  const spot = (p: { lat: number; lng: number }) => { const [x, y] = xy(p); return { left: `${((x * view.k + view.x) / W) * 100}%`, top: `${((y * view.k + view.y) / H) * 100}%` }; };
  // zoomed in, a marker shows only when its whole 44px target is inside the frame (half of it, in the drawing's units);
  // on the world nothing of the business sits that near the edge, and a store must never drop off for a margin
  const edge = view.k > 1 ? 23 * unit : 4;
  const inFrame = (p: { lat: number; lng: number }) => { const [x, y] = xy(p); const fx = x * view.k + view.x, fy = y * view.k + view.y; return fx > edge && fx < W - edge && fy > edge && fy < H - edge; };
  const cname = (cc: string | undefined, fallback: string) => (cc && COUNTRIES[cc] ? b(COUNTRIES[cc].name) : cc && ctryOf(cc) ? (zh ? ctryOf(cc)!.zh : ctryOf(cc)!.en) : fallback);
  /** The point of the world under a pointer: the drawing's own units, undone of the zoom, then the projection undone. */
  const pointAt = (clientX: number, clientY: number): { lat: number; lng: number } | null => {
    const svg = frame.current?.querySelector("svg");
    if (!svg) return null;
    const r = svg.getBoundingClientRect(), sx = ((clientX - r.left) / r.width) * W, sy = ((clientY - r.top) / r.height) * H;
    const ll = proj.invert?.([(sx - view.x) / view.k, (sy - view.y) / view.k]);
    return ll ? { lng: ((ll[0] + 540) % 360) - 180, lat: ll[1] } : null;
  };
  useEffect(() => {
    const cc = at && /^[A-Z]{2}$/.test(at) ? at : null;
    if (!cc) return;
    let live = true;
    void loadRegions(cc).then(list => { if (live) setRegions({ cc, list }); });
    return () => { live = false; };
  }, [at]);
  const shownRegions = regions && regions.cc === at ? regions.list : null;
  // a store carried by a finger (src/storeDrag.ts): the same line follows it, and letting go over the map drops it
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<StoreDragDetail>).detail;
      if (d.phase === "move") hoverAt(d.x, d.y);
      else if (d.phase === "end") { const r = frame.current?.getBoundingClientRect(); if (r && d.x >= r.left && d.x <= r.right && d.y >= r.top && d.y <= r.bottom) dropAt(d.id, d.x, d.y); else setHover(null); }
      else setHover(null);
    };
    // a mouse drag let go anywhere, or called off with Escape: the line goes with it
    const done = () => { setHover(null); setDragging(null); };
    window.addEventListener("placetta:store-drag", on); window.addEventListener("dragend", done);
    return () => { window.removeEventListener("placetta:store-drag", on); window.removeEventListener("dragend", done); };
  });
  // a city, tapped or dropped on: its card, with what a store like theirs would take there
  const openCity = (c: MapCity) => {
    const at2 = { lat: c[3], lng: c[4], cc: c[1], city: c[0] };
    const here = (r?: Region) => setSel({ kind: "place", city: c, at: at2, ...(r ? { region: { en: r.en, zh: r.zh } } : {}) });
    here(regionAt(regions?.cc === c[1] ? regions.list : undefined, at2));
    if (regions?.cc !== c[1]) void loadRegions(c[1]).then(list => { const r = regionAt(list, at2); if (r) setSel(s => (s?.kind === "place" && s.city === c ? { ...s, region: { en: r.en, zh: r.zh } } : s)); });
  };
  const tapPlace = (clientX: number, clientY: number, cc?: string) => { const p = pointAt(clientX, clientY); if (p) seek(p, cc); };
  /** The city nearest a point of the map: said at once that it's being looked for, and what became of it. Asked again, it's the
   *  same point of the map, wherever the page has scrolled to since. */
  const seek = (p: { lat: number; lng: number }, cc?: string) => {
    const here = regionAt(regions?.cc === cc ? regions?.list : undefined, p), region = here && { en: here.en, zh: here.zh };
    const say = (how: "looking" | "none" | "failed") => ({ kind: "seek" as const, at: { ...p, cc: cc ?? "" }, region, how, again: () => seek(p, cc) });
    // the later tap counts: an answer that comes after another tap, or after the card was closed, is dropped
    const had = !!db, wait = say("looking"), still = () => had || now.current === wait;
    if (!had) setSel(wait);
    void cities().then(d => { if (!still()) return; const c = nearestCity(d, p, cc) ?? nearestCity(d, p); if (c) openCity(c); else setSel(say("none")); }, () => { if (still()) setSel(say("failed")); });
  };
  // the city under a carried store, for the line that follows it: found as it moves, once the cities have loaded
  const hoverAt = (clientX: number, clientY: number) => {
    const el = frame.current, p = pointAt(clientX, clientY);
    if (!el || !p) return;
    const r = el.getBoundingClientRect();
    if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) { setHover(null); return; }
    const c = db ? nearestCity(db, p) : null;
    ahead();
    setHover({ left: `${((clientX - r.left) / r.width) * 100}%`, top: `${((clientY - r.top) / r.height) * 100}%`, city: c });
  };
  const dropAt = (id: string, clientX: number, clientY: number) => { const p = pointAt(clientX, clientY); setHover(null); setDragging(null); if (id && p) copyTo(id, p); };
  const copyTo = (id: string, p: { lat: number; lng: number }) => {
    const say = (how: "none" | "failed") => setSel({ kind: "seek", at: { ...p, cc: "" }, how, again: () => copyTo(id, p) });
    void cities().then(d => { const c = nearestCity(d, p); if (c) onCopy?.(id, placeOfCity(c)); else say("none"); }, () => say("failed"));
  };
  const dropOn = (e: React.DragEvent) => {
    const id = e.dataTransfer.getData(STORE_DRAG) || dragging() || "";
    if (!id) { setHover(null); return; }
    e.preventDefault();
    dropAt(id, e.clientX, e.clientY);
  };
  /** "in the United States", "in Japan": English names that take "the" */
  const inEn = (name: string) => (/^(United|Netherlands|Philippines|Bahamas|Dominican|Czech|Central African|Democratic|Republic)/.test(name) ? "the " : "") + name;
  // the card stands on the side away from what it describes, so it never covers the marker it's about
  const cardLeft = !!sel && "at" in sel && (xy(sel.at)[0] * view.k + view.x) / W > 0.52;

  const openN = stores.filter(s => s.stage === "open").length, openingN = stores.length - openN;
  const shipN = trade.filter(t => t.kind === "shipment").length, supN = trade.filter(t => t.kind === "supplier").length, custN = trade.filter(t => t.kind === "customer").length;
  const stats = [
    { n: stores.length, l: zh ? "网点" : stores.length === 1 ? "Location" : "Locations" }, { n: countries.length, l: zh ? "国家" : countries.length === 1 ? "Country" : "Countries" },
    { n: openingN, l: zh ? "筹备中" : "Opening" }, { n: supN, l: zh ? "供应商" : supN === 1 ? "Supplier" : "Suppliers" },
    { n: custN, l: zh ? "客户" : custN === 1 ? "Customer" : "Customers" }, { n: shipN, l: zh ? "在途货物" : shipN === 1 ? "Shipment" : "Shipments" },
  ].filter(x => x.n > 0);

  const layers: { id: Layer; label: string; n?: number; show: boolean }[] = [
    { id: "stores", label: zh ? "网点" : "Locations", n: stores.length, show: true },
    { id: "trade", label: zh ? "供应链" : "Supply chain", n: trade.length, show: trade.length > 0 },
    // on the map of the United States there is neither, so the legend doesn't offer a layer with nothing on it
    // and a layer with nothing on it for this business isn't offered either
    { id: "embargo", label: zh ? "禁运" : "Embargoes", show: at !== "US" && embs.length > 0 },
    { id: "conflict", label: zh ? "战争" : "Wars", show: at !== "US" && wars.length > 0 },
  ];
  const conflict = sel?.kind === "conflict" ? CONFLICTS.items.find(c => c.id === sel.id) : undefined;
  const selEmbargo = sel?.kind === "country" && sel.cc ? EMBARGO.countries.find(c => c.cc === sel.cc) : undefined;
  // the 600 km the rule calls near, in the drawing's own units, around the war that is open
  const near = conflict ? (() => { const [x, y] = xy(conflict), [, y2] = xy({ lat: Math.min(84, conflict.lat + NEAR_KM / 111), lng: conflict.lng }); return { x, y, r: Math.abs(y - y2) }; })() : null;
  const day = (iso: string) => fmtDay(iso, lang, true);

  return (
    <section className="wm" aria-label={zh ? "世界地图" : "World map"}>
      {/* on a phone the numbers stand in even rows (five as three and two, never four and one): --wm-n is a row's count */}
      <dl className="wm-stats" style={{ "--wm-n": stats.length <= 3 ? stats.length : Math.ceil(stats.length / 2) } as CSSProperties}>{stats.map(x => <div key={x.l}><dt>{x.l}</dt><dd>{x.n}</dd></div>)}</dl>
      <div className="wm-top">
        <div className="wm-places" role="group" aria-label={zh ? "切换国家" : "Switch country"}>
          <button type="button" aria-pressed={!at} onClick={world}>{zh ? "全球" : "World"}</button>
          {countries.map(([cc, n]) => <button key={cc} type="button" aria-pressed={at === cc} onClick={() => open(cc, cname(cc, cc))}>{cname(cc, cc)}<em>{n}</em></button>)}
        </div>
        <div className="wm-layers" role="group" aria-label={zh ? "图层" : "Layers"}>
          {layers.filter(l => l.show).map(l => <button key={l.id} type="button" className={"l-" + l.id} aria-pressed={on[l.id]} onClick={() => setOn(o => ({ ...o, [l.id]: !o[l.id] }))}><i aria-hidden="true" />{l.label}</button>)}
        </div>
      </div>

      {/* on the United States, every state is one choice away, Alaska and Hawaii too (they sit off the map's frame) */}
      {at === "US" && (
        <label className="wm-state wm-state-top"><span className="sr-only">{zh ? "选一个州" : "Pick a state"}</span>
          <Select value="" onChange={e => { const code = e.target.value; void cities().then(d => { const c = d.find(x => x[1] === "US" && x[2] === code); if (c) openCity(c); }, () => setSel({ kind: "country", cc: "US", name: cname("US", "United States") })); }}>
            <option value="" disabled>{zh ? "选一个州，看在那里开店" : "Pick any of the 50 states, or DC"}</option>
            {US_STATES.map(([code, en, zhName]) => <option key={code} value={code}>{zh ? zhName : en}</option>)}
          </Select></label>
      )}
      {/* which color is which company: the business's own first, then each supplier and customer it trades with */}
      {on.trade && trade.some(t => t.kind !== "shipment") && (
        <ul className="wm-co" aria-label={zh ? "公司颜色" : "Companies by color"}>
          {[{ name: ws.business, color: ownColor }, ...[...new Map(trade.filter(t => t.kind !== "shipment").map(t => [t.name.en, t])).values()].map(t => ({ name: t.name, color: colorOf(t.name.en) }))].slice(0, 8).map(c => (
            <li key={c.name.en}><i style={{ background: c.color }} aria-hidden="true" />{b(c.name)}</li>
          ))}
        </ul>
      )}
      {onCopy && stores.length > 0 && <p className="wm-hint"><DrawDrag size={34} /><span>{zh ? "把门店拖到地图上任何地方，就能在那里照样开一家；点任何城市，看在那里开店需要什么。" : "Drag a store anywhere on the map to open one like it there. Tap any city to see what it would take."}</span></p>}
      <div className="wm-body">
      <div className={"wm-frame" + (hover ? " dropping" : "")} ref={frame} data-surface="" onPointerEnter={ahead}
        onDragOver={e => { if (!onCopy || !e.dataTransfer.types.includes(STORE_DRAG)) return; e.preventDefault(); e.dataTransfer.dropEffect = "copy"; hoverAt(e.clientX, e.clientY); }}
        onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHover(null); }}
        onDrop={dropOn}>
        {hover && <span className="wm-drop" style={{ left: hover.left, top: hover.top }} aria-hidden="true" />}
        {hover?.city && <HoverLine city={hover.city} left={hover.left} top={hover.top} />}
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={zh ? "世界地图，标有您的网点" : "Map of the world with your locations"}>
          {/* the land is a field of dots; the pattern is scaled back by the zoom so a dot is the same size at every scale */}
          <defs>
            {(["land", "mine", "emb", "hover"] as const).map(id => (
              <pattern key={id} id={"wm-" + id} width={5.2} height={5.2} patternUnits="userSpaceOnUse" patternTransform={`scale(${unit / view.k})`}>
                <circle cx={2.6} cy={2.6} r={id === "land" ? 1.15 : 1.35} className={"wm-dot d-" + id} />
              </pattern>
            ))}
          </defs>
          <g className="wm-world" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
            {SHAPES.map(s => {
              // every country has its code, not only the ones the business is in: the outline's own name read as a country
              const cc = NUM2CC[s.id] ?? SHAPE_CC.get(s.id + s.name), emb = on.embargo && embargoed.has(s.id);
              return <path key={s.id + s.name} d={s.d} className={"wm-c" + (on.stores && mine.has(s.id) ? " mine" : "") + (emb ? " emb" : "") + (at && (at === cc || at === s.name) ? " at" : "")}
                onClick={e => (view.k >= 1.6 && at === cc ? tapPlace(e.clientX, e.clientY, cc) : (open(cc, s.name, s.id), ahead()))}><title>{cname(cc, s.name)}</title></path>;
            })}
            {shownRegions && <g className="wm-adm">{shownRegions.map(r => (
              <path key={r.code + r.en} d={r.d} className={"wm-region" + (overRegion === r.code + r.en ? " over" : "") + (sel?.kind === "place" && sel.region?.en === r.en && sel.at.cc === at ? " picked" : "")}
                onPointerEnter={() => setOverRegion(r.code + r.en)} onPointerLeave={() => setOverRegion(o => (o === r.code + r.en ? null : o))}
                onClick={e => tapPlace(e.clientX, e.clientY, at ?? undefined)}><title>{zh && r.zh ? r.zh : r.en}</title></path>
            ))}</g>}
            {on.trade && routes.map(r => <path key={r.t.id} className={"wm-route" + (r.t.progress ? " live" : "")} d={r.arc.d} />)}
            {on.conflict && near && <circle key={conflict!.id} className="wm-near" cx={near.x} cy={near.y} r={near.r} />}
          </g>
        </svg>

        {/* markers: HTML over the drawing, so they keep their size and take a tap or a tab */}
        {on.conflict && wars.filter(inFrame).map((c, n) => (
          <button key={c.id} type="button" className={"wm-m m-conflict" + (whyWar(c.id) ? " mine" : "") + (c.worsening ? " worse" : "") + (sel?.kind === "conflict" && sel.id === c.id ? " on" : "")} style={{ ...spot(c), animationDelay: `${n * 60}ms` }} onClick={() => openWar(c)} aria-label={b(c.name)}><i aria-hidden="true" /></button>
        ))}
        {on.trade && tradeAt.filter(x => x.t.kind !== "shipment" && inFrame(x.at)).map(x => (
          <button key={x.t.id} type="button" className={"wm-m m-bld m-" + x.t.kind + (sel?.kind === "trade" && sel.item.id === x.t.id ? " on" : "")} style={spot(x.at)} onClick={() => { goTo(x.at.cc); setSel({ kind: "trade", at: x.at, item: x.t }); }} aria-label={b(x.t.name)}><Building kind={x.t.kind === "customer" ? "customer" : "supplier"} color={colorOf(x.t.name.en)} /></button>
        ))}
        {on.trade && routes.map(r => { const p = r.arc.point(r.t.progress ?? 0); return inFrame(p) && (
          <button key={r.t.id} type="button" className={"wm-m m-ship" + (sel?.kind === "trade" && sel.item.id === r.t.id ? " on" : "")} style={spot(p)} onClick={() => setSel({ kind: "trade", at: { ...p, cc: "" }, item: r.t })} aria-label={b(r.t.name)}><i aria-hidden="true" /></button>
        ); })}
        {on.stores && marks.filter(m => inFrame(m.at)).map(m => {
          const opening = m.items.some(x => x.s.stage !== "open"), city = m.at.city ? cityName(m.at.city, zh) : undefined, label = m.items.length === 1 ? b(m.items[0].s.name) : `${city ?? cname(m.at.cc, "")}: ${m.items.length}`;
          // the marker in the state that asks the most of the owner (src/standing.ts): amber when something waits on them
          const state = worstOf(m.items.map(x => storeState(x.s, ws, today)));
          return (
            <button key={`${m.at.lat},${m.at.lng}`} type="button" draggable={!!onCopy} onDragStart={e => { e.dataTransfer.setData(STORE_DRAG, m.items[0].s.id); e.dataTransfer.effectAllowed = "copy"; setDragging(m.items[0].s.id); }} onDragEnd={() => { setDragging(null); setHover(null); }}
              onTouchStart={onCopy ? e => touchPick(e, m.items[0].s.id, b(m.items[0].s.name)) : undefined} className={"wm-m m-store m-bld" + (opening ? " opening" : "") + " s-" + state + (sel?.kind === "stores" && sel.at === m.at ? " on" : "")} style={spot(m.at)}
              onClick={() => { goTo(m.at.cc); setSel({ kind: "stores", at: m.at, stores: m.items.map(x => x.s) }); }} aria-label={label}>
              <Building kind="store" color={ownColor} opening={opening && m.items.every(x => x.s.stage !== "open")} />{state === "needs" && <i className="bld-dot" aria-hidden="true" />}{m.items.length > 1 && <b>{m.items.length}</b>}{view.k > 2.2 && <span>{city ?? label}</span>}
            </button>
          );
        })}


        {shownRegions && overRegion && !hover && (() => { const r = shownRegions.find(x => x.code + x.en === overRegion); return r && <span className="wm-region-name" aria-hidden="true">{zh && r.zh ? r.zh : r.en}</span>; })()}
        {(sel?.kind === "place" || sel?.kind === "seek") && inFrame(sel.at) && <span className="wm-m m-place on" style={spot(sel.at)} aria-hidden="true"><i /></span>}
      </div>
      {sel && (
        <aside ref={card} className={"wm-card" + (cardLeft ? " left" : "")} aria-live="polite">
          <button type="button" className="wm-x" onClick={() => setSel(null)} aria-label={zh ? "关闭" : "Close"}><I.x /></button>
          {sel.kind === "stores" && <>
            <p className="wm-k">{sel.at.city ? cityName(sel.at.city, zh) : cname(sel.at.cc, "")}</p>
            <ul className="wm-list">{sel.stores.map(s => (
              <li key={s.id}>
                <span><b>{b(s.name)}</b><small>{s.stage === "open" ? (zh ? "已开业" : "Open") : s.projectedOpen || s.plannedOpen ? (zh ? `筹备中，预计 ${day(s.projectedOpen ?? s.plannedOpen!)}` : `Opening ${day(s.projectedOpen ?? s.plannedOpen!)}`) : zh ? "筹备中" : "Opening"}</small></span>
                <button type="button" className="wm-go" onClick={() => onOpen(s.id)}>{zh ? "查看" : "View"}<I.chevR /></button>
              </li>
            ))}</ul>
          </>}
          {sel.kind === "trade" && <>
            <p className="wm-k">{sel.item.kind === "supplier" ? (zh ? "供应商" : "Supplier") : sel.item.kind === "customer" ? (zh ? "客户" : "Customer") : zh ? "在途货物" : "Shipment"}</p>
            <h3>{b(sel.item.name)}</h3>
            {sel.item.what && <p>{b(sel.item.what)}</p>}
            <p className="wm-d">{sel.item.to ? `${sel.item.place.replace(/\s*\(sample\)/, "")} → ${sel.item.to.replace(/\s*\(sample\)/, "")}` : sel.item.place.replace(/\s*\(sample\)/, "")}</p>
            {sel.item.status && <p className="wm-d">{b(sel.item.status)}{sel.item.eta ? (zh ? `，预计 ${day(sel.item.eta)} 到` : `. Arrives about ${day(sel.item.eta)}`) : ""}</p>}
            {sel.item.ref && <p className="wm-ref">{sel.item.ref}</p>}
          </>}
          {conflict && <>
            <p className="wm-k k-war">{b(conflict.type)}</p>
            <h3>{b(conflict.name)}</h3>
            {whyWar(conflict.id) && <p className="wm-why">{b(whyWar(conflict.id)!.why)}</p>}
            <p className="wm-d">{zh ? "追踪器标注的状态：" : "Status on the tracker: "}<span className={"wm-st" + (conflict.worsening ? " worse" : "")}>{b(conflict.status)}</span></p>
            <p className="wm-src"><a href={conflict.url} target="_blank" rel="noopener noreferrer">{CONFLICTS.source}<I.ext /></a><span className="wm-read">{zh ? `${day(CONFLICTS.read)} 读取` : `Read ${day(CONFLICTS.read)}`}</span></p>
          </>}
          {sel.kind === "place" && <PlaceCard city={sel.city} region={sel.region} best={best} near={stores} onCopy={onCopy} />}
          {sel.kind === "seek" && <div className="wm-seek" aria-busy={sel.how === "looking"}>
            <p className="wm-k">{sel.region ? (zh ? "州、省或地区" : "Region") : zh ? "地图上的这一点" : "This spot"}</p>
            {sel.region && <h3>{zh && sel.region.zh ? sel.region.zh : sel.region.en}</h3>}
            <p className="wm-d">{sel.how === "looking" ? (zh ? "正在找最近的城市" : "Finding the nearest city") : sel.how === "none" ? (zh ? "附近没有四万人以上的城市。换一个地方点。" : "No city of 40,000 people is near here. Tap another spot.") : zh ? "城市列表没有读到。" : "The list of cities didn't load."}</p>
            {sel.how === "looking" ? <div className="wm-wait" aria-hidden="true"><i /><i /><i /></div> : sel.how === "failed" && <button type="button" className="wm-go" onClick={sel.again}>{zh ? "重试" : "Try again"}</button>}
          </div>}
          {sel.kind === "country" && <>
            <p className="wm-k">{zh ? "国家或地区" : "Country"}</p>
            <h3>{cname(sel.cc, sel.name)}</h3>
            {selEmbargo ? <>
              <p className="wm-d k-emb">{b(selEmbargo.program)}</p>
              {whyEmb(selEmbargo.cc) && <p className="wm-why">{b(whyEmb(selEmbargo.cc)!.why)}</p>}
              <p className="wm-d">{zh ? "快哉不服务这个市场。" : "Placetta doesn't serve this market."}</p>
              <p className="wm-src"><a href={selEmbargo.url} target="_blank" rel="noopener noreferrer">{EMBARGO.source}<I.ext /></a><span className="wm-read">{zh ? `${day(EMBARGO.read)} 读取。OFAC 于 ${day(selEmbargo.updated)} 更新该项目。` : `Read ${day(EMBARGO.read)}. OFAC last updated this program ${day(selEmbargo.updated)}.`}</span></p>
            </> : <>
              <p className="wm-d">{(() => { const n = sel.cc ? countries.find(c => c[0] === sel.cc)?.[1] ?? 0 : 0; return n ? (zh ? `您在这里有 ${n} 个网点。点一个标记查看。` : `You have ${nOf(n, "location")} here. Pick a marker to see ${n === 1 ? "it" : "one"}.`) : zh ? "您在这里还没有网点。" : "You have no locations here yet."; })()}</p>
              {/* the United States: every state, and DC, one choice away (the founder, Dec 19: "allow all 50 us states") */}
              {db && sel.cc === "US" && (
                <label className="wm-state"><span className="wm-k">{zh ? "选一个州" : "Pick a state"}</span>
                  <Select value="" onChange={e => { const c = db.find(x => x[1] === "US" && x[2] === e.target.value); if (c) openCity(c); }}>
                    <option value="" disabled>{zh ? "全部 50 个州和华盛顿特区" : "All 50 states and DC"}</option>
                    {US_STATES.map(([code, en, zhName]) => <option key={code} value={code}>{zh ? zhName : en}</option>)}
                  </Select></label>
              )}
              {db && sel.cc && (() => { const big = db.filter(c => c[1] === sel.cc).slice(0, 6); return big.length > 0 && (
                <div className="wm-cities"><p className="wm-k">{zh ? "最大的城市" : "Largest cities"}</p>
                  <div>{big.map(c => <button key={c[0] + c[3]} type="button" onClick={() => openCity(c)}>{c[0]}</button>)}</div></div>
              ); })()}
              <button type="button" className="wm-go wide" disabled={busy} onClick={() => ask(zh ? `在${cname(sel.cc, sel.name)}开一家店需要什么？列出执照、谁可以代为提交，以及大概要多久。` : `What would it take to open a location in ${inEn(cname(sel.cc, sel.name))}? List the licenses, who may file them, and about how long it takes.`)}>{zh ? "在这里开店需要什么" : "What it takes to open here"}<I.chevR /></button>
            </>}
          </>}
        </aside>
      )}
      </div>

      {/* what of the world touches this business: each one a button that takes the map there; with none, one line that
          says so; the rest of the world's a tap away */}
      <div className="wm-watch">
        {touching > 0
          ? <p><span>{zh ? `${touching} 项与您的业务有关：` : `${touching === 1 ? "1 touches" : `${touching} touch`} your business:`}</span>
              {touch.embargoes.map(t => <button key={t.of.cc} type="button" className="w-emb" onClick={() => openEmb(t.of.cc)}><i aria-hidden="true" />{b(t.of.program).split(/[:：(（]/)[0].trim()}</button>)}
              {touch.conflicts.map(t => <button key={t.of.id} type="button" className="w-war" onClick={() => openWar(t.of)}><i aria-hidden="true" />{b(t.of.name)}</button>)}</p>
          : <p><span>{/* it names only what it looked at: with no supplier or shipment on record, the locations */}{zh ? `没有战争或禁运涉及您的${trade.length ? "网点、供应商或货物" : "网点"}。${day(CONFLICTS.read)} 读取。` : `No war or embargo touches your ${trade.length ? "locations, suppliers or shipments" : "locations"}. Read ${day(CONFLICTS.read)}.`}</span></p>}
        <button type="button" className="w-all" aria-pressed={all} onClick={() => { if (!all) world(); else if (sel?.kind === "conflict" && !whyWar(sel.id)) world(); setAll(a => !a); }}>{all ? (zh ? "只看与我有关的" : "Show only mine") : zh ? `查看全球 ${CONFLICTS.items.length} 场战争和 ${EMBARGO.countries.length} 项禁运` : `Show all ${CONFLICTS.items.length} wars and ${EMBARGO.countries.length} embargoes`}</button>
      </div>
      {unplaced > 0 && <p className="wm-foot"><span>{zh ? `${unplaced} 个网点的地址还无法在图上定位。` : `${unplaced} ${unplaced === 1 ? "location has" : "locations have"} an address the map can't place yet.`} </span></p>}
      {/* where the layers come from: one word under the map, the sentences a tap away (Dec 3) */}
      <details className="wm-foot wm-srcs">
        <summary><span>{zh ? "地图仅供了解情况，不构成建议。" : "The map is for orientation, not advice."}</span><u>{zh ? "来源" : "Sources"}</u></summary>
        <p>
        <span>{zh ? "两份名单每天从来源重新读取两次；只显示与您有关的。战争周围的虚线圆为 600 公里。" : "Both lists are read from their sources twice a day; only what touches your business is shown. The dashed circle around a war is 600 km. "}</span>
        <span>{zh ? "城市与人口：" : "Cities and their people: "}<a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a>{zh ? "（CC BY 4.0，4 万人以上的城市）。" : " (CC BY 4.0, cities of 40,000 people or more). "}</span>
        {on.embargo && <span>{zh ? "禁运：" : "Embargoes: "}<a href={EMBARGO.url} target="_blank" rel="noopener noreferrer">OFAC</a>{zh ? `（美国的全面制裁，${day(EMBARGO.read)} 读取）。` : ` (comprehensive United States programs, read ${day(EMBARGO.read)}). `}</span>}
        {on.conflict && <span>{zh ? "战争：" : "Wars: "}<a href={CONFLICTS.url} target="_blank" rel="noopener noreferrer">{zh ? "美国外交关系协会全球冲突追踪器" : "CFR Global Conflict Tracker"}</a>{zh ? `（${day(CONFLICTS.read)} 读取）。` : ` (read ${day(CONFLICTS.read)}). `}</span>}
        </p>
      </details>
    </section>
  );
}

/** A city anywhere on earth, tapped or dropped on: who lives there, and what a store like the owner's best would take
 *  there, planned the same way a copy is (src/replicate.ts): new filings, what carries over, agency fees, when the
 *  licenses could be in hand, and how much Placetta holds for the place. One press opens a store there. */
function PlaceCard({ city, region, best, near, onCopy }: { city: MapCity; region?: { en: string; zh: string }; best?: Store; near: Store[]; onCopy?: (storeId: string | undefined, place: string) => void }) {
  const { ws, b, lang, ask, busy } = useApp();
  const zh = lang === "zh";
  const place = placeOfCity(city), country = ctryOf(city[1]);
  const banned = OUT.has(city[1]) || EMBARGO.countries.some(c => c.cc === city[1]);
  // the city's photo, from its Wikipedia article (src/cityPhoto.ts): none until it's found, and none if it isn't
  const [photo, setPhoto] = useState<{ key: string; p: CityPhoto | null } | null>(null);
  const key = city[0] + city[3] + city[4];
  useEffect(() => {
    let live = true;
    void cityPhoto(city[0], ctryOf(city[1])?.en ?? city[1], region?.en ?? (city[1] === "US" ? US_STATES.find(s => s[0] === city[2])?.[1] : undefined)).then(p => { if (live) setPhoto({ key, p }); });
    return () => { live = false; };
  }, [city, key, region?.en]);
  const shot = photo?.key === key ? photo.p : null;
  const plan = useMemo(() => (best && !banned ? replicate(ws, best.id, [place], { today: daysFromNow(0) })?.targets[0] : undefined), [ws, best, place, banned]);
  const war = CONFLICTS.items.find(c => kmBetween(c, { lat: city[3], lng: city[4] }) <= NEAR_KM);
  const mine = near.map(s => ({ s, at: locate(s.address) })).filter((x): x is { s: Store; at: Point } => !!x.at).map(x => ({ ...x, km: kmBetween(x.at, { lat: city[3], lng: city[4] }) })).sort((a, z) => a.km - z.km)[0];
  // GeoNames' count, in thousands: millions past a thousand of them; 万 in Chinese
  const people = zh ? `约 ${(city[5] / 10).toFixed(city[5] >= 100 ? 0 : 1)} 万人` : city[5] >= 1000 ? `${(city[5] / 1000).toFixed(city[5] >= 10000 ? 0 : 1)} million people` : `${city[5].toLocaleString("en-US")},000 people`;
  return <>
    <div className="wm-place-h"><DrawPin size={44} /><span><p className="wm-k">{region ? (zh ? `${country?.zh ?? ""}${region.zh || region.en}` : `${region.en}, ${country?.en ?? city[1]}`) : <>{country ? (zh ? country.zh : country.en) : city[1]}{city[1] === "US" && city[2] ? (zh ? `，${city[2]}` : `, ${city[2]}`) : ""}</>}</p><h3>{city[0]}</h3></span></div>
    {shot && (
      <figure className="wm-photo">
        <img src={shot.src} srcSet={shot.srcSet} width={shot.width} height={shot.height} alt={zh ? `${city[0]}的照片` : `${city[0]}`} decoding="async" onLoad={e => e.currentTarget.classList.add("in")} />
      </figure>
    )}
    <LocalLine city={city} />
    <p className="wm-d">{people}{mine ? (zh ? `，距 ${b(mine.s.name)} ${Math.round(mine.km).toLocaleString("en-US")} 公里` : `, ${Math.round(mine.km).toLocaleString("en-US")} km from ${b(mine.s.name)}`) : ""}</p>
    {banned ? <p className="wm-d k-emb">{zh ? "因制裁或出口管制，快哉不服务这个市场。" : "Placetta doesn't serve this market, because of sanctions or export controls."}</p> : plan && <>
      <div className="wm-stats2">
        <span><small>{zh ? "新申请" : "new filings"}</small><b>{plan.counts.new}</b></span>
        <span><small>{zh ? "沿用" : "carry over"}</small><b>{plan.counts.same + plan.counts.covered}</b></span>
        <span><small>{zh ? "机构规费" : "agency fees"}</small><b className="sm">{plan.fees.unknown && !plan.fees.published ? (zh ? `${plan.fees.unknown} 项待确认` : `${plan.fees.unknown} to confirm`) : plan.fees.unknown ? (zh ? `${feesSay({ ...plan.fees, unknown: 0 }).zh}，另 ${plan.fees.unknown} 项待确认` : `${feesSay({ ...plan.fees, unknown: 0 }).en} + ${plan.fees.unknown} to confirm`) : b(feesSay(plan.fees))}</b></span>
        {/* where no agency on the way publishes a time, the date is a planning figure, and says so in two words */}
        <span><small>{zh ? "许可齐全" : "licenses by"}</small><b>{plan.opening ? fmtDay(plan.opening.date, lang) : (zh ? "待定" : "Not yet")}</b>{plan.opening && plan.opening.hinge.length > 0 && plan.opening.hinge.every(h => h.timing?.kind === "default") && <em>{zh ? "机构未公布时限" : "no published times"}</em>}</span>
      </div>
    </>}
    {war && <p className="wm-why">{zh ? `${Math.round(kmBetween(war, { lat: city[3], lng: city[4] }))} 公里内有一场冲突：${b(war.name)}。` : `A conflict within ${NEAR_KM} km: ${b(war.name)}.`}</p>}
    {!banned && <div className="wm-acts">
      {onCopy && best && <button type="button" className="wm-open" onClick={() => onCopy(best.id, place)}>{zh ? "在这里开一家" : "Open a store here"}</button>}
      <button type="button" className="wm-go" disabled={busy} onClick={() => ask(zh ? `在${city[0]}开一家像${b(best?.name ?? ws.business)}这样的店，需要什么？也请查一下那里的商铺租金和客流，每个数字都注明来源和日期。` : `What would it take to open a store like ${b(best?.name ?? ws.business)} in ${place}? Also look up retail rents and foot traffic there, with the source and date for every number.`)}>{zh ? "问 Odelia：租金、客流和执照" : "Ask Odelia: rent, foot traffic, licenses"}<I.chevR /></button>
    </div>}
    {plan && !banned && <p className="wm-d wm-cov">{zh ? `按 ${b(best!.name)} 规划。${b(COVERAGE_SAY[plan.coverage])}` : `Planned like ${b(best!.name)}. ${b(COVERAGE_SAY[plan.coverage])}`}</p>}
  </>;
}

/** The fifty states and DC, by code, for the map's picker. */
const US_STATES: [string, string, string][] = ([
  ["AL", "Alabama", "阿拉巴马州"], ["AK", "Alaska", "阿拉斯加州"], ["AZ", "Arizona", "亚利桑那州"], ["AR", "Arkansas", "阿肯色州"], ["CA", "California", "加利福尼亚州"],
  ["CO", "Colorado", "科罗拉多州"], ["CT", "Connecticut", "康涅狄格州"], ["DE", "Delaware", "特拉华州"], ["DC", "District of Columbia", "华盛顿特区"], ["FL", "Florida", "佛罗里达州"],
  ["GA", "Georgia", "佐治亚州"], ["HI", "Hawaii", "夏威夷州"], ["ID", "Idaho", "爱达荷州"], ["IL", "Illinois", "伊利诺伊州"], ["IN", "Indiana", "印第安纳州"],
  ["IA", "Iowa", "艾奥瓦州"], ["KS", "Kansas", "堪萨斯州"], ["KY", "Kentucky", "肯塔基州"], ["LA", "Louisiana", "路易斯安那州"], ["ME", "Maine", "缅因州"],
  ["MD", "Maryland", "马里兰州"], ["MA", "Massachusetts", "马萨诸塞州"], ["MI", "Michigan", "密歇根州"], ["MN", "Minnesota", "明尼苏达州"], ["MS", "Mississippi", "密西西比州"],
  ["MO", "Missouri", "密苏里州"], ["MT", "Montana", "蒙大拿州"], ["NE", "Nebraska", "内布拉斯加州"], ["NV", "Nevada", "内华达州"], ["NH", "New Hampshire", "新罕布什尔州"],
  ["NJ", "New Jersey", "新泽西州"], ["NM", "New Mexico", "新墨西哥州"], ["NY", "New York", "纽约州"], ["NC", "North Carolina", "北卡罗来纳州"], ["ND", "North Dakota", "北达科他州"],
  ["OH", "Ohio", "俄亥俄州"], ["OK", "Oklahoma", "俄克拉何马州"], ["OR", "Oregon", "俄勒冈州"], ["PA", "Pennsylvania", "宾夕法尼亚州"], ["RI", "Rhode Island", "罗得岛州"],
  ["SC", "South Carolina", "南卡罗来纳州"], ["SD", "South Dakota", "南达科他州"], ["TN", "Tennessee", "田纳西州"], ["TX", "Texas", "得克萨斯州"], ["UT", "Utah", "犹他州"],
  ["VT", "Vermont", "佛蒙特州"], ["VA", "Virginia", "弗吉尼亚州"], ["WA", "Washington", "华盛顿州"], ["WV", "West Virginia", "西弗吉尼亚州"], ["WI", "Wisconsin", "威斯康星州"], ["WY", "Wyoming", "怀俄明州"],
] as [string, string, string][]);

/** The time there now, and the money it's paid in: the time zone from GeoNames, the currency from the country's own. */
function LocalLine({ city }: { city: MapCity }) {
  const { lang } = useApp();
  const zh = lang === "zh", loc = zh ? "zh-CN" : "en-US";
  const zone = ZONES[city[6]], cur = city[1] === "US" ? "USD" : anyCountry(city[1])?.currency;
  const [now] = useState(() => new Date());
  let time = "", money = "";
  try { if (zone) time = new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit", weekday: "short", timeZone: zone }).format(now); } catch { /* an unknown zone: no time */ }
  try { if (cur) money = `${new Intl.DisplayNames([loc], { type: "currency" }).of(cur) ?? cur} (${cur})`; } catch { money = cur ?? ""; }
  if (!time && !money) return null;
  return <p className="wm-d wm-local">{time && <span>{zh ? `当地时间 ${time}` : `${time} there`}</span>}{money && <span>{zh ? `使用${money}` : `Pays in ${money}`}</span>}</p>;
}

/** The line that follows a carried store over the map: the city it would land on, and what a store there takes. */
function HoverLine({ city, left, top }: { city: MapCity; left: string; top: string }) {
  const { ws, lang, b } = useApp();
  const zh = lang === "zh";
  const id = dragging(), src = (ws.stores ?? []).find(s => s.id === id) ?? (ws.stores ?? [])[0];
  const out = OUT.has(city[1]) || EMBARGO.countries.some(c => c.cc === city[1]);
  const plan = useMemo(() => (src && !out ? replicate(ws, src.id, [placeOfCity(city)], { today: daysFromNow(0) })?.targets[0] : undefined), [ws, src, city, out]);
  return (
    <span className="wm-hover" style={{ left, top }} aria-live="polite">
      <b>{city[0]}{city[1] === "US" && city[2] ? `, ${city[2]}` : ""}</b>
      <small>{out ? (zh ? "快哉不服务这个市场" : "Not a market Placetta serves") : plan ? (zh ? `${plan.counts.new} 项新申请${plan.opening ? `，${fmtDay(plan.opening.date, lang)} 前后许可齐全` : ""}` : `${plan.counts.new} new filing${plan.counts.new === 1 ? "" : "s"}${plan.opening ? `, licenses by ${fmtDay(plan.opening.date, lang)}` : ""}`) : (zh ? `复制 ${src ? b(src.name) : ""}` : `Copy ${src ? b(src.name) : "a store"} here`)}</small>
    </span>
  );
}
