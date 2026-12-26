/* What somebody means when they type into the site's first box: "resturant in new yrok", "湾区 奶茶店", "Moon Tea, Berkeley".
   Three things are read, on their own machine, as they type: the place (any town people open shops in, on earth), the
   business, and the name when one is there. It answers only what it is sure of: a name that is two places' says which, a
   business we have no list for is named and never counted, and common words are never lit on the sign as a name.

   Until 2026-12-26 the box knew the 171 cities the free lists cover and little else: of 247 lines people type it said
   nothing to 98, and was wrong on others ("clothing store in SoHo" was London; "pizzeria" was lit on the sign as a name).
   The app reads far more (src/plan/line.ts), but in 735 KB; this and its list of places (site/where.txt) are a tenth of
   that, fetched when somebody steps into the box. scripts/where-test.ts holds it to its answers. */
import { simpPlace } from "../zhFold";
import { ALSO, ANY_STORE, AREAS, BRANDS, COUNTRY_ALSO, CUISINE, FAMOUS, HERE, HOOD_FIRST, KINDS, NAMED, NAMES, NOT_THE_SHOP, OTHER_SCRIPTS, PLAIN, REAL, STATES_ZH_ALSO, TRADES, WEAK, ZH_PARTS, ZH_TOWNS, ZH_TRADES, ZIPS } from "./whereWords";

/** The plans' index (site/guides/plan/index.json): cities [slug, en, zh, other names, kinds listed, country, 国家, state, label]; kinds [slug, en, zh, …]. */
export type Index = { cities: [string, string, string, string[], number[], string, string, string, string][]; kinds: string[][] };
export type Place = { en: string; zh: string; cc: string; st: string; pop: number; slug: string; what: "city" | "state" | "country" | "area"; city?: string };
export type Said = {
  /** Where: the name to show (in both languages), the plans' city when its lists are ready, and whether it is only a state or a country. */
  place: { en: string; zh: string; slug: string; wide: boolean; cc: string; st: string } | null;
  /** The kind of business, one of the lists' own; "" when it is another. */
  kind: string;
  /** What to call the business: ["bar", "酒吧"]. */
  named: [string, string] | null;
  /** They said what they open, and it is nothing we have a word for ("axe throwing in Austin"). */
  other: boolean;
  /** The name for the sign, "" when none is there. */
  name: string;
  /** The line with what it left out put in ("boba shop in Berkeley, CA"), for the app, which draws a plan anywhere. */
  line: string;
};

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/, LAT = /[\u00c0-\u024f\u1e00-\u1eff]+/g;
const fold = (s: string) => s.replace(LAT, x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ø/g, "o").replace(/ł/g, "l").replace(/ß/g, "ss").replace(/đ/g, "d").replace(/ı/g, "i").replace(/æ/g, "ae")).replace(/İ/g, "I").toLowerCase().replace(/[‘’ʻ`´]/g, "'");
const SHORT: Record<string, string> = { saint: "st", sainte: "ste", mount: "mt", fort: "ft" };
const word = (t: string) => { const x = t.replace(/'s$/, "s").replace(/['.]/g, ""); return SHORT[x] ?? x; };
/** A name as it is looked up: "St. Louis", "Saint Louis" and "saint-louis" are one. */
export const keyOf = (s: string) => fold(s).replace(/&/g, " and ").split(/[\s,/-]+/).map(word).filter(Boolean).join(" ");

type Tok = { k: string; raw: string; a: number; b: number; comma: boolean };
/** The words of a line, with where each stands in it. comma: one stands before it. */
function words(s: string): Tok[] {
  const out: Tok[] = []; let comma = false;
  for (const m of s.matchAll(/[,，;；|(){}[\]!?！？。、:：]|&|[^\s,，;；|(){}[\]!?！？。、:：&/-]+/g)) {
    if (/^[,，;；|()!?！？。、:：{}[\]]$/.test(m[0])) { comma = true; continue; }
    const k = m[0] === "&" ? "and" : /^cafeterías?$/i.test(m[0]) ? "cafe" : word(fold(m[0])); if (!k) continue;
    out.push({ k, raw: m[0], a: m.index!, b: m.index! + m[0].length, comma }); comma = false;
  }
  return out;
}

/* ---- the places ---- */
let IX: Index | null = null, TEXT = "", LOW = "", TOWNS_AT = 0, SLIP: string[] = []; type Ref = Place | string;
const AT = new Map<string, Place[]>(), HAN: [string, Ref, string?][] = [], STATE = new Map<string, Place>(), LAND = new Map<string, Place>(), LANDNAME = new Map<string, string>(), PARTS = new Map<string, { city: Ref; name: string }[]>(), CODE = new Map<string, Place>(), CITY = new Map<string, Place>(), GOT = new Map<string, Place[]>();
const put = (k: string, p: Place) => { const l = AT.get(k); if (!l) AT.set(k, [p]); else if (!l.includes(p)) l.push(p); };
const han = (z: string, p: Ref, en?: string) => { if (z && CJK.test(z)) HAN.push([simpPlace(z), p, en]); };
const part = (k: string, city: Ref, name: string) => { const g = PARTS.get(k); if (!g) PARTS.set(k, [{ city, name }]); else if (!g.some(x => x.city === city || typeof x.city === "string" && typeof city !== "string" && x.city.startsWith(city.en + "|"))) g.push({ city, name }); };
export const ready = () => !!IX;
/** The towns of a name, read out of the text where they stand. */
function towns(k: string): Place[] {
  const had = GOT.get(k); if (had) return had; const out: Place[] = []; if (k.length < 2) { GOT.set(k, out); return out; }
  const take = (at: number) => { const a = LOW.lastIndexOf("\n", at) + 1, e = LOW.indexOf("\n", at), row = TEXT.slice(a, e).split("|"); if (row[0][0] === "=") return; const h = LOW.lastIndexOf("\n=", at), [cc, st = ""] = TEXT.slice(h + 2, LOW.indexOf("\n", h + 1)).split("|");
    const id = `${k}|${cc}|${st}`, p = CITY.get(id) ?? { en: row[0], zh: ZH.get(`${row[0]}|${cc}|${st}`) ?? "", cc, st, pop: Number(row[1]) * (FAMOUS.has(id) ? 4 : HERE.has(id) ? 60 : 1), slug: "", what: "city" as const }; if (!out.includes(p)) out.push(p); };
  for (let i = LOW.indexOf(`\n${k}|`, TOWNS_AT); i >= 0; i = LOW.indexOf(`\n${k}|`, i + 1)) take(i + 1);
  for (let i = LOW.indexOf(`|${k}\n`, TOWNS_AT); i >= 0; i = LOW.indexOf(`|${k}\n`, i + 1)) take(i);
  GOT.set(k, out); return out;
}
const ZH = new Map<string, string>();
/** Every place a name may be. */
const named = (k: string): Place[] => { const a = AT.get(k), b = towns(k); return !a ? b : b.length ? [...new Set([...a, ...b])] : a; };
const find = (at: Ref): Place | undefined => { if (typeof at !== "string") return at; if (at[0] === "=") { const [c, s] = at.slice(1).split("|"); return s ? STATE.get(c + "|" + s) : LAND.get(c); }
  const [n, c, s] = at.split("|"), l = named(keyOf(n)).filter(p => p.what === "city" && p.cc === c && (!s || p.st === s || !p.st)); return l.sort((a, b) => b.pop - a.pop)[0]; };
/** The list of places (site/where.txt) and the plans' index, read once. */
export function load(text: string, index: Index): void {
  for (const m of [AT, STATE, LAND, LANDNAME, PARTS, CODE, CITY, GOT, ZH]) m.clear(); HAN.length = 0; IX = index; TEXT = text; LOW = text.toLowerCase();
  let from = text.indexOf("\n\n") + 2; const next = () => { const e = text.indexOf("\n\n", from), l = text.slice(from, e).split("\n"); from = e + 2; return l.map(x => x.split("|")); };
  for (const [cc, en, zh] of next()) { const p: Place = { en: cc === "US" ? "the United States" : cc === "AE" ? "the UAE" : cc === "GB" ? "the UK" : /^(Netherlands|Philippines|Dominican Rep|Bahamas|Maldives|Gambia|Cayman|Solomon|Marshall|US Virgin|Northern Mar)/.test(en) ? "the " + en : en, zh, cc, st: "", pop: 0, slug: "", what: "country" };
    LAND.set(cc, p); LANDNAME.set(cc, en); if (cc !== "GE") put(keyOf(en), p); for (const n of (COUNTRY_ALSO[cc] ?? "").split(";").filter(Boolean)) if (CJK.test(n)) han(n, p); else put(keyOf(n), p); han(zh, p); }
  for (const [cc, st, en, zh = "", pop = "0", other = ""] of next()) { const p: Place = { en, zh, cc, st, pop: Number(pop), slug: "", what: "state" }; LAND.get(cc)!.pop += p.pop;
    STATE.set(cc + "|" + st, p); put(keyOf(en), p); if (other) put(keyOf(other), p); if (zh.length > 1) { han(zh, p); if (cc === "US" && !/州$/.test(zh) && st !== "DC") han(zh + "州", p); } if (cc === "US") CODE.set(st.toLowerCase(), p); }
  for (const c of ["ON", "BC", "QC", "AB", "MB", "SK", "NS", "NB"]) { const p = STATE.get("CA|" + c); if (p && !CODE.has(c.toLowerCase())) CODE.set(c.toLowerCase(), p); }
  for (const c of ["PR", "GU", "VI", "MP"]) { const p = LAND.get(c); if (p) CODE.set(c.toLowerCase(), p); }      // "San Juan PR"
  const where = new Map(next().map(r => [r[0], r]));
  // a city the lists cover goes by its own names; the parts of it the lists name ("Shibuya", "Hollywood") are its neighbourhoods
  for (const c of index.cities) { const [, pop = "300", cc = "US", st = ""] = where.get(c[0]) ?? []; const en = c[0] === "new-york-city" ? "New York" : c[1], zh = /市$/.test(c[2]) && c[2].length > 2 ? c[2].slice(0, -1) : c[2], p: Place = { en, zh, cc, st: c[7] || st, pop: Number(pop), slug: c[0], what: "city" };
    if (LAND.get(cc)!.pop < p.pop) LAND.get(cc)!.pop = p.pop; const own = (n: string) => { const k = keyOf(n); put(k, p); CITY.set(`${k}|${cc}|${p.st}`, p); }; own(c[1].replace(/, DC$/, "")); own(en); han(c[2], p); han(zh, p);
    for (const n of c[3]) { if (CJK.test(n)) { if (n === zh || n === c[2] || c[2].startsWith(n)) han(n, p); else part(n, p, n); continue; } if (n.includes(",") || / (or|tx|va|nj|oh|ca|ga|md|nsw|vic)$/.test(n)) { const [x, y] = n.split(","); if (y && keyOf(x) !== keyOf(c[1]) && /^ ?[a-z]{2}$/.test(y)) CITY.set(`${keyOf(x)}|${cc}|${p.st}`, { ...p, en: x.replace(/(^| )([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase()).replace(/^Mclean/, "McLean"), zh: "", pop: 24 }); continue; }
      if (NAMES.has(n)) own(n); else if (keyOf(n) !== keyOf(c[1])) part(keyOf(n), p, n); } }
  SLIP = next()[0].join("|").split(";").map(keyOf).filter(k => k.length > 4); for (const [k, l] of AT) if (k.length > 4 && l.some(p => p.slug || p.what === "state" && p.cc === "US" || p.what === "country" && p.pop > 3000)) SLIP.push(k); SLIP = [...new Set(SLIP)];
  for (const [z, n, c, s] of next()) { if (!CITY.get(`${keyOf(n)}|${c}|${s}`)) { han(z, `${n}|${c}|${s ?? ""}`); if (/^[\u3400-\u9fff]+$/.test(z) && !ZH.has(`${n}|${c}|${s ?? ""}`)) ZH.set(`${n}|${c}|${s ?? ""}`, z); } else han(z, CITY.get(`${keyOf(n)}|${c}|${s}`)!); }
  for (const [z, at] of ZH_TOWNS) { han(z, at); const [n, c, s] = at.split("|"); if (s && !ZH.has(at)) ZH.set(`${n}|${c}|${s}`, z); }
  const hoods = next(); TOWNS_AT = from - 1;
  for (const [en, c, s, names] of hoods) { const k = keyOf(en), city = [...CITY.values()].find(p => p.cc === c && p.slug && (keyOf(p.en) === k) && (!s || p.st === s)) ?? `${en}|${c}|${s}`; for (const n of names.split(";")) part(CJK.test(n) ? n : keyOf(n), city, n); }
  for (const n of ["bronx", "the bronx", "staten island"]) part(n, CITY.get("new york|US|NY")!, n === "bronx" ? "the bronx" : n);
  for (const [n, at] of ALSO) { const p = find(at); if (p) put(n, p); }
  for (const [n, en, zh, c, s] of AREAS) { const p: Place = { en, zh, cc: c, st: s, pop: 9000, slug: "", what: "area" }; put(n, p); han(zh, p); }
  for (const [z, s] of Object.entries(STATES_ZH_ALSO)) { const p = STATE.get("US|" + s); if (p) han(z, p); }
  for (const [z, at, en] of ZH_PARTS) han(z, at, en); for (const [z, at] of Object.entries(OTHER_SCRIPTS)) han(z, at);
  for (const [k, l] of PARTS) if (CJK.test(k)) for (const x of l) han(k, x.city, k);
  // one meaning to a Chinese name: the city before the division named after it (上海, 汉堡)
  const one = new Map<string, [string, Ref, string?]>(), rank = (r: Ref) => (typeof r === "string" ? (r[0] === "=" ? 1 : 2) : r.slug ? 4 : r.what === "city" ? 2 : r.what === "country" ? 3 : 1); for (const h of HAN) { const had = one.get(h[0]); if (!had || rank(h[1]) > rank(had[1]) || (h[2] && !CJK.test(h[2]) && !(had[2] && !CJK.test(had[2])))) one.set(h[0], h); }
  HAN.length = 0; HAN.push(...[...one.values()].sort((a, b) => b[0].length - a[0].length));
}
/** How likely a bare name means this place: its size, an American one three times over, and a city we have lists for four times more. */
const weigh = (p: Place) => (p.pop + 1) * (/^(US|PR|GU|VI|MP)$/.test(p.cc) ? 3 : 1) * (p.slug ? 4 : 1);
/** The likeliest of the places a name may be. A division named after its own city is that city ("São Paulo"). */
const likeliest = (l: Place[]): Place => l.reduce((a, b) => (weigh(b) > weigh(a) && !(b.what === "state" && a.what === "city" && a.cc === b.cc && a.cc !== "US" && a.pop > 90) || a.what === "state" && b.what === "city" && a.cc === b.cc && a.cc !== "US" && b.pop > 90 ? b : a));

/** How far apart two words are as slips of the finger: a letter wrong, missing, extra, or two swapped. Stops past `most`. */
export function slips(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1; let p2: number[] = [], p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const c = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); c.push(v); if (v < low) low = v; }
    if (low > most) return most + 1; p2 = p; p = c; }
  return p[b.length];
}
const room = (n: number) => (n < 5 ? 0 : n < 8 ? 1 : 2);

const PREP = new Set("in at near to into around en nach im inside across throughout within em".split(" ")), FROM = new Set("from of like".split(" "));
const BESIDE = new Set("the downtown greater central metro north south east west upper lower old city of area sunny beautiful rural".split(" "));
/** Towns whose names are words first: read as places only after "in", after a comma, or with their state. */
const WORDY = new Set(`mobile reading nice bath tea of bar commerce industry paradise enterprise normal orange corona ontario opera buffalo franklin liberty union independence hope love star sun lake river ocean beach forest hill hills valley spring springs summit bend eagle phoenix deer fox bear bee may june april august king queen prince duke earl
baker butcher cook fisher mason miller porter potter taylor tyler parker carter hunter page price rice bell ball hall wells lodge temple church college university park field garden gardens grove center centre plant farm mills mill lakes moon sky rock stone gold silver diamond iron copper salt sugar honey cherry apple peach plum olive pine oak cedar maple elm ash rose lily daisy
white black green brown gray grey red blue golden crystal pearl ruby amber jade coral ivory jackson lincoln washington madison monroe jefferson adams grant clinton nixon ford marion marshall lee howard henry james john paul peter mary ann anna elizabeth victoria alexandria augusta florence helena charlotte savannah sandy dallas austin houston troy paris rome milan
eden media force best nature beauty venus mars mercury delta alpha omega metro royal imperial crown regal victor victory champion pioneer frontier heritage legacy harmony unity trinity faith grace joy bliss dream dreams magic wonder happy lucky cool hot spa bali java china turkey chile jersey guinea mali chad niger jordan georgia cuba panama nassau hamburg cologne bologna champagne burgundy
hollywood sale deal ripley delight early novice energy surprise eureka success welcome sandwich ware pizza lima congo tours lens nancy angers brest cork split bergen essen lund bari pisa siena como bra ham barking rugby battle rye crew bury burn derby hove poole sunrise sunset boom fine drum home house shop store market sushi ramen noodle soup matcha boba coffee cafe luna vista global prime classic modern grand lucky mango lemon fresh`.split(/\s+/));
/** Of those, the ones big enough to be meant at the end of a line all the same. */
const SURE = new Set("dallas austin houston phoenix washington charlotte savannah alexandria victoria paris rome milan hamburg bali china turkey chile panama lima buffalo hollywood georgia jordan cuba florence cologne corona ontario cork essen bergen nice orange reading".split(" "));
/** Neighbourhoods a dozen cities have: read only with the city beside them. */
const LOOSE = new Set("chinatown;midtown;downtown;uptown;little italy;little tokyo;hyde park;main street;west end;financial district;east village;central;south end;north end;brighton;fairview;riverdale;richmond;mount pleasant;gold coast;university district;international district;museum district;arts district;the heights;jordan;roma;orchard;carlton;paddington;baiyun;heping;nanshan;jiangbei;binhai;sip;gulou;xihu".split(";"));
/** What people write beside a neighbourhood for its city. */
const CITYSAID: Record<string, string[]> = { "new-york-city": ["new york city", "new york", "nyc", "manhattan", "brooklyn", "queens", "bronx"], "los-angeles": ["los angeles", "la"], "san-francisco": ["san francisco", "sf"] };

type Hit = { p: Place; i: number; j: number; name: string; w: number; sure: boolean; land?: string; to: number };
const isIn = (p: Place, r: Place) => p !== r && p.cc === r.cc && (r.what === "country" || (r.what === "area" ? !r.st || r.st === p.st : r.what === "state" && p.st === r.st));
const text = (t: Tok[], i: number, j: number) => { let s = ""; for (let a = i; a < j; a++) s += (a > i ? " " : "") + t[a].k; return s; };
const CAPS = /^[A-Z]\.?[A-Z]\.?$/;

/** The state or country written from word i on: [it, how many words]. A code is read in capitals; in small letters after a town of that state, or after a comma where the line ends. */
function regionAt(t: Tok[], i: number, near?: Place[]): [Place, number] | null {
  for (let n = Math.min(4, t.length - i); n > 0; n--) { if (t.slice(i + 1, i + n).some(x => x.comma)) continue; const k = text(t, i, i + n); if (k.length < 3) continue;
    const l = (AT.get(k) ?? []).filter(p => p.what === "state" || p.what === "country"), p = near ? l.find(r => near.some(q => isIn(q, r))) : l.length ? likeliest(l) : undefined; if (p) return [p, n]; }
  const x = t[i]; if (!x || x.k.length !== 2) return null; const p = CODE.get(x.k) ?? (x.k === "uk" || x.k === "us" ? AT.get(x.k)?.[0] : undefined); if (!p || (near && !near.some(q => isIn(q, p)))) return null;
  // "dallas tx restaurant": in small letters it is a code after a town of that state, whatever follows. "In", "or", "me" and "on" are words before
  // they are states: not with another place after them ("Gary in Chicago", "Bend or Portland")
  const ends = i === t.length - 1 || t[i + 1].comma || /^\d{5}$/.test(t[i + 1].k); return CAPS.test(x.raw) || (near || x.comma) && ends || near && !(/^(in|or|me|on)$/.test(x.k) && placeAt(t, i + 1)) ? [p, 1] : null;
}
/** Whether a place's name begins at word i, or what stands before one ("downtown"). */
function placeAt(t: Tok[], i: number): boolean {
  if (BESIDE.has(t[i].k)) return true; for (let n = Math.min(4, t.length - i); n > 0; n--) { const k = text(t, i, i + n); if (!WORDY.has(k) && k.length > 2 && (PARTS.has(k) || named(k).length)) return true; } return false;
}

/** Every place the line may name, the likeliest first. */
function places(t: Tok[]): Hit[] {
  const out: Hit[] = [], N = t.length, lead = (i: number) => { let a = i - 1; while (a >= 0 && BESIDE.has(t[a].k) && !t[a + 1].comma) a--; return a < 0 ? "" : /^[àÀ]$/.test(t[a].raw) ? "in" : t[a].k; };
  const add = (p: Place, i: number, j: number, w: number, name = "", land?: string, to = j) => {
    const before = lead(i), after = PREP.has(before), comma = !!t[i].comma, ends = to >= N || t[to].comma, key = text(t, i, j); if (!land && !after && !comma && WORDY.has(key) && !(SURE.has(key) && ends)) return;
    out.push({ p, i, j, to, name, land, sure: !!land || after, w: w * (land ? 1e9 : 1) * (after ? 1e6 : 1) * (FROM.has(before) ? 1e-7 : 1) * (ends ? 100 : 1) * (comma ? 30 : 1) * (i === 0 ? 10 : 1) * (j - i > 1 ? 4 : 1) });
  };
  for (let i = 0; i < N; i++) {
    for (let n = Math.min(5, N - i); n > 0; n--) {
      const j = i + n; if (t.slice(i + 1, j).some(x => x.comma)) continue; const k = text(t, i, j); if (n === 1 && k.length < 3 && !/^(la|sf|dc|kl|hk|uk)$/.test(k) && !(k === "us" && CAPS.test(t[i].raw))) continue;
      const l = named(k), h = PARTS.get(k); if (!l.length && !h) continue;
      if (l.length) { const own = l.filter(p => p.what === "city"), r = own.length && j < N ? regionAt(t, j, own) : null;
        if (r) { const p = likeliest(own.filter(x => isIn(x, r[0]))); const e = j + r[1]; add(p, i, j, weigh(p), "", r[0].what === "country" ? r[0].cc : r[0].st, e < N && !t[e].comma && /^\d{5}$/.test(t[e].k) ? e + 1 : e); }
        const p = likeliest(l); add(p, i, j, weigh(p)); }
      if (h) { // a city's own neighbourhood: with its city or its state beside it, or alone when one city is known by it
        const all = h.map(x => ({ ...x, p: find(x.city)! })).filter(x => x.p); let got: (typeof all)[number] | undefined, to = j;
        for (const x of all) { const said = CITYSAID[x.p.slug] ?? [keyOf(x.p.en)], nx = said.find(n => text(t, j, Math.min(N, j + n.split(" ").length)) === n), pv = said.find(n => i >= n.split(" ").length && text(t, i - n.split(" ").length, i) === n); if (nx || pv) { got = x; if (nx) to = j + nx.split(" ").length; break; } }
        const r = got ? (to < N ? regionAt(t, to, [got.p]) : null) : j < N ? regionAt(t, j, all.map(x => x.p)) : null; if (r) { got ??= all.find(x => isIn(x.p, r[0])); to += r[1]; }
        if (got) add(got.p, i, j, weigh(got.p) * 2, got.name, got.p.st || got.p.cc, to);
        else if (!LOOSE.has(k)) { const us = all.filter(x => x.p.cc === "US"), first = all.find(x => x.p.en === HOOD_FIRST[k]), one = first ?? (us.length === 1 ? us[0] : !us.length && all.length === 1 ? all[0] : undefined); if (one && !out.some(x => x.i === i && x.j === j && x.land) && (first || !l.some(p => p.what !== "city" || p.pop > (p.cc === "US" ? one.p.cc === "US" ? 15 : 5 : 100)))) { for (const x of out) if (x.i === i && x.j === j) x.w = 0; add(one.p, i, j, weigh(one.p), one.name); } }
      }
    }
    if (t[i].k.length === 2 && t[i].k !== "la" && t[i].k !== "us" && t[i].k !== "uk" && i > 0) { const r = regionAt(t, i); if (r) add(r[0], i, i + 1, weigh(r[0]) * .5); }      // "boba CA", "warehouse, NJ"
    const z = /^(\d{5})$/.exec(t[i].k); if (z) { const z3 = Number(z[1].slice(0, 3)), s = ZIPS.find(x => z3 >= x[0] && z3 <= x[1])?.[2], ny = z3 >= 100 && z3 <= 104 || z3 >= 111 && z3 <= 114 || z3 === 116, p = ny ? AT.get("new york")?.find(x => x.slug) : z3 === 941 && z[1] !== "94128" ? AT.get("san francisco")?.[0] : s ? STATE.get("US|" + s) : undefined; if (p) out.push({ p, i, j: i + 1, to: i + 1, name: "", sure: true, w: weigh(p) * 1e3 }); }
  }
  // the longer name wins over the one inside it: "Kansas City" over "Kansas"
  return out.filter(h => h.w && !out.some(g => g !== h && g.i <= h.i && g.j >= h.j && g.j - g.i > h.j - h.i && (g.w > h.w * 1e-4 || !!g.land))).sort((a, b) => b.w - a.w || a.i - b.i);
}

/* ---- the business ---- */
type Biz = { slug: string; label: [string, string] | null; len: number; i: number; j: number; brand?: boolean; n?: number; weak?: boolean; odd?: boolean };
type Word = { slug: string; n?: number; brand?: boolean; weak?: boolean };
let VOC: Map<string, Word> | null = null, LONG = 1; const HANVOC: [string, Word][] = [], KNOWN = new Set<string>();
function voc() {
  if (VOC) return VOC; VOC = new Map(); const add = (raw: string, v: Word) => { if (CJK.test(raw)) { HANVOC.push([simpPlace(raw).toLowerCase(), v]); return; } const k = keyOf(raw); if (!VOC!.has(k)) VOC!.set(k, WEAK.has(raw) ? { ...v, weak: true } : v); LONG = Math.max(LONG, k.split(" ").length); if (!v.brand) for (const x of k.split(" ")) KNOWN.add(x); };
  NAMED.forEach(([, , ws], n) => ws.forEach(x => add(x, { slug: "", n }))); for (const [slug, ws] of Object.entries(KINDS)) for (const x of ws) add(x, { slug }); for (const [slug, ws] of BRANDS) for (const x of ws) add(x, { slug, brand: true });
  for (const k of IX?.kinds ?? []) for (const x of [k[1], k[2], k[4], k[5]]) if (x) add(x, { slug: k[0] });      // the lists' own names for them, where none above is that word
  HANVOC.sort((a, b) => b[0].length - a[0].length || Number(!!a[1].brand) - Number(!!b[1].brand)); return VOC;
}
const named2 = (n: string): [string, string] => { const x = NAMED.find(y => y[0] === n)!; return [x[0], x[1]]; };
/** The known word this one is a slip of ("resturant"), or "". */
function meant(k: string): string { if (k.length < 5 || REAL.has(k)) return ""; if (/^rest[aeour]+nte?s?$/.test(k)) return "restaurant"; const m = k.length < 11 ? 1 : 2; for (const w of KNOWN) if (w.length > 4 && w[0] === k[0] && slips(k, w, m) <= m) return w; return ""; }
const isWord = (k: string) => PLAIN.has(k) || TRADES.has(k) || CUISINE.has(k) || KNOWN.has(k);
/** The business named in the words: a longer name over a shorter one, the last over the first. */
function business(t: Tok[], skip: (i: number) => boolean): Biz | null {
  const V = voc(), K = t.map((x, i) => (isWord(x.k) || skip(i) || V.has(x.k) ? x.k : meant(x.k) || x.k)); let best: Biz | null = null, brand: Biz | null = null;
  for (let i = 0; i < t.length; i++) for (let n = Math.min(LONG, t.length - i); n > 0; n--) {
    if (t.slice(i, i + n).some((x, d) => skip(i + d) || (d > 0 && x.comma))) continue; const k = K.slice(i, i + n).join(" "), v = V.get(k) ?? V.get(k.replace(/s$/, "")) ?? V.get(k.replace(/es$/, "")); if (!v) continue;
    // a word on its own says less than two: "tea" in "tea house and restaurant", "bar" in "sushi bar"
    const len = n * 10 + (n === 1 ? Math.min(9, k.length) : 0), b: Biz = { slug: v.slug, label: v.n === undefined ? null : [NAMED[v.n][0], NAMED[v.n][1]], len, i, j: i + n, brand: v.brand, n: v.n, weak: v.weak || v.brand || t.slice(i, i + n).some((x, d) => x.k !== K[i + d]) }; if (v.brand) { brand ??= b; break; } if (!best || len > best.len || (len === best.len && i > best.i)) best = b; break;
  }
  if (brand && (!best || best.i >= brand.i && best.j <= brand.j || best.len < 20)) return brand;
  const has = (re: RegExp) => K.some((k, i) => !skip(i) && re.test(k));
  if (best && best.label?.[0] === "food brand" && has(/^(shops?|stores?|locations?|house|cafe)$/)) { if (has(/^tea$/)) return { ...best, slug: "milk-tea-shop", label: null, weak: true }; if (has(/^coffee$/) && !has(/^roast/)) return { ...best, slug: "coffee-shop", label: null, weak: true }; }
  if (best && !best.slug) return best;
  if (best && has(/^(beer|wine|wines|cocktails?|alcohol|liquor|sake|soju|spirits)$/) && /^(restaurant|hot-pot-restaurant|coffee-shop|bakery|dessert-shop)$/.test(best.slug)) return { ...best, slug: "", n: undefined, label: named2("restaurant that serves alcohol") };
  // the word before says it is some other shop, which is called what they call it and has no count: "drone store", "tea factory", "coffee importer"
  const of = (b: number) => b >= 0 && !skip(b) && !t[b + 1].comma && !PREP.has(K[b]) && !ANY_STORE.has(K[b]) && K[b] !== "for", theirs = (a: number, j: number): [string, string] => { const x = t.slice(a, j).map(y => y.raw.toLowerCase()).join(" "); return [x, x]; };
  if (best) {
    // and a word after it, that it is somebody else's business: "boba supplier", "restaurant software", "hot pot soup base"; or before, "software for restaurants"
    let f = best.i - 1; while (f >= 0 && /^(a|an|the|my|our)$/.test(K[f])) f--; const next = [best.j, best.j + 1].filter((x, d) => x < t.length && !skip(x) && !t[x].comma && (d === 0 || !skip(best!.j) && !t[best!.j].comma && !PREP.has(K[best!.j]))).map(x => K[x]);
    if (next.some(k => NOT_THE_SHOP.has(k)) || K[f] === "for" && K.slice(0, f).some((k, i) => !skip(i) && NOT_THE_SHOP.has(k)) || best.slug === "game-studio" && next.some(k => /^(shops?|stores?|cafes?)$/.test(k))) return { ...best, slug: "", label: null, n: undefined, odd: true };
    if (has(/^franchis(e|es|ed|ee|ees|or|ing)$/)) return { ...best, slug: "", n: NAMED.findIndex(y => y[0] === "franchise"), label: named2("franchise"), weak: true };
    return /^(light-manufacturing|retail-store|tech-office|importer-ecommerce)$/.test(best.slug) && !t[best.i].comma && of(best.i - 1) ? { ...best, slug: "", label: theirs(best.i - 1, best.j) } : best;
  }
  // only "a shop" or "a store", with nothing before it that says of what
  const g = K.findIndex((k, i) => !skip(i) && /^(shops?|stores?|storefront|tienda|boutique|negozio|laden|geschaft|magasin)$/.test(k)); if (g < 0) return null;
  const odd = g > 0 && !t[g].comma && of(g - 1); return { slug: odd ? "" : "retail-store", label: odd ? theirs(g - 1, g + 1) : null, len: 5, i: g, j: g + 1 };
}

/* ---- the name ---- */
const TALK = new Set("i im we want wanna need looking look plan planning hope thinking think how what which when where who can could should would is are am was will do does did help please opening open start starting launch expanding expand relocating moving".split(" "));
const ENDS = new Set("shop shops store stores school studio company clinic office center centre agency factory brand business service services restaurant cafe bar salon gym kitchen franchise startup club lounge place spot joint warehouse firm supplier manufacturer distributor truck market hotel spa".split(" "));
const title = (s: string) => (/[A-Z]/.test(s) ? s : s.replace(/(^|[\s-])([a-zà-ÿ])/g, (_m, a: string, b: string) => a + b.toUpperCase()));
function nameIn(line: string, t: Tok[], at: Hit | null, b: Biz | null): string {
  const called = /\b(?:called|named)\s+["“']?(.+?)["”']?(?=\s+(?:in|at|near)\s|[,.!?]|$)/i.exec(line); if (called && !/^(a|an|the)$/i.test(called[1])) return title(called[1].trim()).slice(0, 40);
  if (b?.brand) return title(line.slice(t[b.i].a, t[b.j - 1].b)).slice(0, 40);
  let from = 0, to = t.length; if (at) { let a = at.i; while (a > 0 && BESIDE.has(t[a - 1].k) && !t[a].comma) a--; if (a > 0 && (PREP.has(t[a - 1].k) || /^[àÀ]$/.test(t[a - 1].raw))) a--; if (a > 0) to = a; else from = at.to; }
  let seg = t.slice(from, to);
  // "I want to open Golden Wok": what they say they open, when it is written as a name is; "a Drone School" is what it is, not what it's called
  const v = seg.findIndex((x, i) => i > 0 && /^(open|start|launch|bring|run|build)(ing)?$/.test(x.k)), told = v > 0 && seg.slice(0, v).every(x => TALK.has(x.k) || PLAIN.has(x.k) || x.k === "to"); if (told) { seg = seg.slice(v + 1); if (seg.length && /^(a|an)$/.test(seg[0].k)) return ""; }
  const c = seg.findIndex((x, i) => i > 0 && (x.comma || x.k === "@" || PREP.has(x.k) || x.k === "opening" || x.k === "expanding")); if (c > 0) seg = seg.slice(0, c);
  while (seg.length && /^(the|a|an|my|our|open|opening|start|starting|launch|launching)$/.test(seg[0].k) && !(seg[0].k === "the" && /^[A-Z]/.test(seg[0].raw) && seg.length > 1)) seg = seg.slice(1);
  if (!seg.length || seg.length > 5 || seg.some(x => TALK.has(x.k))) return "";
  // a word nobody describes a shop with; or, where they wrote it as a name is written (Sunrise Bakery), a word that is a place's too
  const caps = seg.length > 1 && seg.slice(1).every(x => /^[A-Z0-9&]/.test(x.raw) || /^(and|of|the|de|la)$/.test(x.k)) && /^[A-Z]/.test(seg[0].raw), V = voc(); if (told && !caps) return "";
  // "Petal nail salon": a capital before a trade of two words is a name; before "shop" or "school" it may only begin the line ("Drone shop")
  const kindAt = b && !b.odd && b.j - b.i > 1 ? seg.indexOf(t[b.i]) : -1, own = kindAt > 0 && seg.slice(0, kindAt).every(x => /^[A-Z0-9&]/.test(x.raw) || /^(and|of|the)$/.test(x.k));
  // the word still being typed may yet be one we know ("mi" of "milk tea", "ber" of "Berkeley")
  const last = t[t.length - 1], half = typing && seg[seg.length - 1] === last && last.k.length < 9 && ([...KNOWN].some(w => w.startsWith(last.k)) || [...PLAIN, ...TRADES].some(w => w.startsWith(last.k)) || (last.k.length > 2 && SLIP.some(w => w.startsWith(last.k)))) ? last : null;
  const odd = seg.filter(x => x !== half && !isWord(x.k) && !V.has(x.k) && !/^\d+$/.test(x.k) && !meant(x.k) && (caps || own || !named(x.k).length)); if (!odd.length) return "";
  if (!caps && !own && seg.length > 1 && ENDS.has(seg[seg.length - 1].k)) return "";
  // one small word by itself is what they sell more often than what they're called, when it is made like one ("automobiles", "kitchenware", "pottery")
  if (seg.length === 1 && /^[a-z]/.test(seg[0].raw) && /(s|ing|tion|ment|ics|ware|wear|gear|ery|aphy|ology)$/.test(seg[0].k)) return "";
  const s = line.slice(seg[0].a, seg[seg.length - 1].b).replace(/\s+/g, " ").trim(); return s.length > 40 || !/[a-z]/i.test(s) || CJK.test(s) ? "" : title(s);
}

/* ---- a line in Chinese (or Japanese, or Korean) ---- */
const FILL = /我想|我们|我要|我|想要|想|打算|准备|计划|希望|需要|如何|怎么|怎样|什么|哪些|办理|申请|执照|许可证|许可|流程|费用|多少钱|第一家|第二家|第一|新店|分店|门店|店铺|店面|开设|开办|开一家|开一个|开家|开个|开店|开张|开业|开|一家|一间|一个|家|间|个|在|到|去|的|要|做|卖|经营|投资|美国|地区|附近|市中心|市|区|州|县|品牌|公司|工厂|中心|加盟|连锁|旗舰|小型|大型|中式|中国|国内|海外|出海|店|馆|坊|で|を|に|の|開く|開店|出店|したい|에서|에|를|을|열고|싶어요|싶습니다|오픈|창업|가게|매장|里|内|和|与|及|吗|呢|吧|请问|[\s,，。、!?！？:：;；"“”'‘’()（）·-]+/g;
const TRADE = new RegExp(`^(?:${ZH_TRADES.join("|")})+$`);
/** After a shop's own word: whose business it is instead ("火锅底料厂", "奶茶设备", "咖啡机"), so the shop's count isn't theirs. */
const ZH_NOT = /^(?:店|馆|屋|铺|吧)?的?(?:厂|工厂|加工|制造|生产|批发|供应|设备|机械|机(?!场|会|构)|原料|底料|食材|配料|料(?!理)|用品|耗材|包装|软件|系统|平台|协会|展会|设计|装修|家具|机器人|炉|粉|豆(?!花|腐|浆)|模具|外设|充值|报关|投资|管理|集团|课程|教程|招聘|贷款|保险|进口|出口|贸易|清洁|周边)/, ZH_LEAD = /^[\s,，。、!！?？]*(?:我们想|我们|我想|我要|我|想要|想|打算|准备|计划|希望|要|去|到|来|在|开一家|开一个|开一间|开设|开办|开个|开家|开|做|办|经营|[\s,，])+/;
type Zh = { hit: Hit | null; said: string; biz: Biz | null; other: boolean; name: string; phrase: string };
function zhLine(line: string): Zh {
  const s = simpPlace(line).toLowerCase(); let left = s, hit: Hit | null = null, said = "", wide: Place | null = null, wideSaid = "";
  // every place named, the longest names first; a kitchen's name is no place ("四川菜", "日本料理", and "重庆小面 洛杉矶" is in Los Angeles)
  const got: { z: string; p: Place; en: string; loose: boolean; at: number }[] = [];
  for (const [z, ref, en] of HAN) { const at = left.indexOf(z); if (at < 0) continue; const next = left.slice(at + z.length); if (/^(菜|料理|风味|口味|式|粉|面(?!包)|人(?!民)|[\u3040-\u309f]*料理)/.test(next) || (z === "汉堡" && /^[店包王餐馆铺]/.test(next))) continue;
    const from = /[从由自]/.test(left[at - 1] ?? ""), p = from ? undefined : find(ref); left = left.replace(z, " ".repeat(z.length)); if (p) got.push({ z, p, en: en ?? "", loose: z === "汉堡" || /^[\u3400-\u9fff]/.test(next) && !/^[市州开的省县区国]/.test(next) && !/[在到去于]/.test(s[at - 1] ?? ""), at }); }
  const towns_ = got.filter(x => x.p.what === "city"), best = towns_.find(x => !x.loose) ?? (got.some(x => !x.loose) ? undefined : towns_[0]), outer = got.find(x => x.p.what !== "city" && !x.loose) ?? got.find(x => x.p.what !== "city");
  if (outer) { wide = outer.p; wideSaid = outer.z; } const pick = best && wide && !isIn(best.p, wide) ? towns_.find(x => isIn(x.p, wide!)) ?? best : best; if (pick) { hit = { p: pick.p, i: pick.at, j: pick.at + pick.z.length, to: pick.at + pick.z.length, name: pick.en, w: 1, sure: true }; said = pick.z; }
  left = s; for (const z of [said, wideSaid]) if (z) left = left.replace(z, " ".repeat(z.length));      // what was no place after all is read as a business or a name
  if (!hit && wide) { hit = { p: wide, i: 0, j: 0, to: 0, name: "", w: 1, sure: true }; said = wideSaid; }
  voc(); const w = HANVOC.find(([z]) => left.includes(z)), after = w ? left.slice(left.indexOf(w[0]) + w[0].length) : "", odd = !!w && !!w[1].slug && !w[1].brand && (ZH_NOT.test(after) || w[1].slug === "importer-ecommerce" && /^[\u3400-\u9fff]/.test(after) && !/^(商|公司|贸易|企业|业务|生意|电商|卖家|平台)/.test(after)); const biz: Biz | null = w && !odd ? { slug: w[1].slug, label: w[1].n === undefined ? null : [NAMED[w[1].n][0], NAMED[w[1].n][1]], len: w[0].length, i: 0, j: 0, brand: w[1].brand, n: w[1].n } : null, plain = !w && /店|商铺|铺面|가게|매장/.test(left);
  // what is left in one piece of two to eight signs, beside the place and not a business: their name ("霸王茶姬 洛杉矶")
  const rest = (w ? left.replace(w[0], " ") : left).replace(FILL, " ").trim(), one = !w && /^[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]{2,8}$/.test(rest) && !/[店馆厅吧厂]$/.test(rest) ? rest : "", trade = !!one && TRADE.test(one), name = w?.[1].brand ? w[0] : trade ? "" : one, at = name ? s.indexOf(name) : -1;
  const phrase = left.replace(ZH_LEAD, "").replace(/(?:需要|要|怎么|如何|办理|申请)?(?:什么|哪些)?(?:执照|许可证|许可|手续|流程|费用|多少钱|证件)+.*$/, "").replace(/[\s,，。、!！?？]+/g, "").slice(0, 14);
  return { hit, said, phrase, other: odd || !biz && !name && (!plain && rest.length > 1 || TRADE.test(phrase)), biz: biz ?? (plain && !name && !odd ? { slug: "retail-store", label: null, len: 1, i: 0, j: 0 } : null), name: at < 0 ? name : line.slice(at, at + name.length) };
}

const zhName = (p: Place) => p.zh || p.en.replace(/^the /, "");
/** The place as the app reads it, with its state or its country. */
const full = (p: Place) => { const land = LANDNAME.get(p.cc) ?? ""; return p.what === "country" ? land : p.what === "area" ? p.en.replace(/^the /, "") : p.cc === "US" ? (p.st === "DC" ? "Washington, DC" : p.what === "state" ? p.en : `${p.en.replace(/, DC$/, "")}, ${p.st}`) : p.en === land ? land : `${p.en}, ${land}`; };
/** Whether the last word may still be on its way: no space after it yet. */
let typing = false;
/** Reads one line. */
export function read(input: string): Said {
  const line = String(input ?? "").replace(/\s+/g, " ").trim(); typing = !/\s$/.test(String(input ?? "")); if (!IX || !line) return { place: null, kind: "", named: null, other: false, name: "", line };
  const label = (b: Biz | null): [string, string] | null => { const k = b?.slug ? IX!.kinds.find(x => x[0] === b.slug) : null; return b?.label ?? (k ? [k[1], k[2]] : null); };
  const at = (h: Hit, en: string, zh: string) => ({ en, zh, slug: h.p.slug, wide: h.p.what !== "city" && !/^(GU|VI|MP|AS)$/.test(h.p.cc), cc: h.p.cc, st: h.p.st });
  if (CJK.test(line)) {
    const z = zhLine(line), other = line.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g, " , "), x = /[a-z]{2}/i.test(other) ? latin(other) : null, hit = z.hit ?? x?.hit ?? null, p = hit?.p, lb = label(z.biz) ?? x?.label ?? null, kd = z.biz?.slug ? IX.kinds.find(k => k[0] === z.biz!.slug) : null, nm = z.biz?.n !== undefined && !z.biz.slug ? NAMED[z.biz.n] : null, what = kd ? kd[5] ?? kd[2] : nm ? nm[4] ?? nm[1] : lb ? lb[1] : z.name || x?.name || (z.other ? z.phrase : ""), whatEn = kd ? kd[4] ?? kd[1] : nm ? nm[3] ?? nm[0] : lb ? lb[0] : what;
    const place = p ? at(hit!, z.hit ? (z.hit.name || z.hit.p.en) : show(hit!, other), z.hit ? (/^[\u3400-\u9fff]+$/.test(z.said) && !/州$/.test(z.said) && !z.hit.p.slug ? z.said : z.hit.name ? z.said : zhName(p)) : zhName(p)) : null, land = LAND.get(p?.cc ?? "")?.zh ?? "";
    // the app reads a Chinese line with the Chinese names it knows, and any other with the place in English
    return { place, kind: z.biz?.slug || x?.kind || "", named: lb, other: !lb && z.other, name: z.name || x?.name || "", line: !p ? line : p.slug && p.zh ? `${what}${what ? "，" : ""}${p.cc === "US" || p.zh === land ? "" : land}${p.zh}` : `${whatEn.charAt(0).toUpperCase() + whatEn.slice(1)}${whatEn ? " in " : ""}${full(p)}` };
  }
  const r = latin(line), en = r.hit ? show(r.hit, line) : "", part = r.hit?.name || r.hit?.p.slug === "new-york-city" ? ZH_PARTS.find(x => x[2].toLowerCase() === en.split(",")[0].toLowerCase())?.[0] : ""; return { place: r.hit ? at(r.hit, en, part || (r.hit.name ? en : zhName(r.hit.p))) : null, kind: r.kind, named: r.label, other: r.other, name: r.name, line: r.full };
}
/** Towns with a famous namesake we don't open in: always shown with their state. */
const ELSEWHERE = new Set("moscow st petersburg damascus sochi kazan".split(" ").concat("st petersburg"));
const HOODS: Record<string, string> = { soho: "SoHo", noho: "NoHo", tribeca: "Tribeca", dumbo: "DUMBO", nolita: "Nolita", soma: "SoMa", lic: "Long Island City", fidi: "the Financial District", dtla: "Downtown", "k-town": "Koreatown", ktown: "Koreatown", lkf: "Lan Kwai Fong" };
/** The name on the page: their neighbourhood when they named one, and the state when another town goes by the name or they wrote it. */
function show(h: Hit, line: string): string {
  const p = h.p, cap = (s: string) => HOODS[s.toLowerCase()] ?? s.replace(/(^|[\s-])([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase()).replace(/ (Of|The|De|Del|La)(?= )/g, x => x.toLowerCase());
  if (h.name) return /^(brooklyn|queens|manhattan|flushing|the bronx|staten island)$/i.test(h.name) ? cap(h.name).replace(/^The /, "the ") : `${cap(h.name)}, ${p.en.replace(/, DC$/, "")}`;
  if (p.slug === "new-york-city") { const said = ` ${keyOf(line)} `, own = ["brooklyn", "queens", "flushing", "manhattan"].find(x => said.includes(` ${x} `)); return own ? cap(own) : "New York"; }
  if (p.what !== "city" || /, DC$/.test(p.en)) return p.en; const same = ELSEWHERE.has(keyOf(p.en)) || named(keyOf(p.en)).some(x => x !== p && x.what === "city" && weigh(x) * 8 > weigh(p));
  return p.cc === "US" ? (h.land || same) && p.st ? `${p.en}, ${p.st}` : p.en : (h.land || same && !p.slug) && p.en !== LANDNAME.get(p.cc) ? full(p).replace(/, United Kingdom$/, ", UK") : p.en;
}
function latin(line: string): { hit: Hit | null; kind: string; label: [string, string] | null; other: boolean; name: string; full: string } {
  const t = words(line), l = places(t); let hit: Hit | null = l[0] ?? null; if (hit && hit.w < 1e-2) hit = null;      // only "from Shanghai"
  // a town said beside its state or its country ("in California, Los Angeles")
  if (hit && hit.p.what !== "city") hit = l.find(h => h.p.what === "city" && isIn(h.p, hit!.p) && h.w > 1 && (h.sure || t[h.i].comma)) ?? hit;
  if (!hit || (!hit.sure && hit.w < 1e5)) hit = slip(t, hit) ?? hit;
  // a town too small for the list, with its state written: "cafe in Shafter, CA"
  if (hit && hit.p.what === "state" && hit.p.cc === "US" && hit.i > 0) { let a = hit.i - 1; while (a >= 0 && hit.i - a <= 4 && !PREP.has(t[a].k) && !(a + 1 < hit.i && t[a + 1].comma)) a--; const run = t.slice(a + 1, hit.i); if (a >= 0 && PREP.has(t[a].k) && run.length && run.length < 5 && run.some(x => !isWord(x.k)) && !run.some(x => /\d/.test(x.k))) { const en = title(line.slice(run[0].a, run[run.length - 1].b)); hit = { ...hit, p: { ...hit.p, en, zh: en, what: "city", slug: "", pop: 1 }, i: a + 1, land: hit.p.st }; } }
  const b = business(t, i => !!hit && i >= hit.i && i < hit.to), kd = b?.slug ? IX!.kinds.find(k => k[0] === b.slug) : null, label: [string, string] | null = b?.label ?? (kd ? [kd[1], kd[2]] : null), name = nameIn(line, t, hit, b);
  // what they typed about the business, short of the place: the app takes it as it stands
  const cut = (from: number, to: number) => { let seg = t.slice(from, to); if (b && !(b.i >= from && b.j <= to)) return ""; while (seg.length && (PREP.has(seg[seg.length - 1].k) || BESIDE.has(seg[seg.length - 1].k) || /^[àÀ]$/.test(seg[seg.length - 1].raw))) seg = seg.slice(0, -1); return seg.length && seg.length < 7 && !seg.some(x => TALK.has(x.k) || FROM.has(x.k)) ? line.slice(seg[0].a, seg[seg.length - 1].b) : ""; };
  const noun = kd ? kd[4] ?? kd[1] : (b?.n !== undefined && !b.slug ? NAMED[b.n][3] : "") || label?.[0] || "", what = (hit && !(noun && (b?.weak || name)) ? cut(0, hit.i) || (hit.i === 0 ? cut(hit.to, t.length) : "") : "") || noun || name;
  const other = !b && !name && t.some((x, i) => !(hit && i >= hit.i && i < hit.to) && !PREP.has(x.k) && !BESIDE.has(x.k) && !TALK.has(x.k) && !PLAIN.has(x.k) && !CUISINE.has(x.k) && x.k.length > 2) || !!b?.odd;
  return { hit, kind: b?.slug ?? "", label, other, name, full: hit ? (what ? `${what.charAt(0).toUpperCase() + what.slice(1)} in ${full(hit.p)}` : full(hit.p)) : line };
}
/** A place typed with a slip of the finger: the words after "in", or the last ones when a business was named before them. */
function slip(t: Tok[], had: Hit | null): Hit | null {
  let i = -1; for (let a = t.length - 1; a > 0; a--) if (PREP.has(t[a - 1].k)) { i = a; break; } const after = i > 0; if (!t.length || (had && !after)) return null; voc();
  let best = "", d0 = 9, at = 0, len = 0;
  const tryAt = (a: number, n: number) => { const seg = t.slice(a, a + n), k = text(t, a, a + n); if (seg.slice(1).some(x => x.comma) || seg.every(x => isWord(x.k) || VOC!.has(x.k))) return; const m = Math.min(room(k.length), after || k.length > 8 ? 2 : 1); if (!m) return;
    for (const s of SLIP) if (s[0] === k[0] && Math.abs(s.length - k.length) <= m) { const d = slips(k, s, m); if (d > m || d > d0) continue; if (d < d0 || weigh(likeliest(named(s))) > weigh(likeliest(named(best)))) { best = s; d0 = d; at = a; len = n; } } };
  if (after) { while (i < t.length && BESIDE.has(t[i].k)) i++; for (let n = Math.min(4, t.length - i); n > 0; n--) tryAt(i, n); } else if (t.length > 1) for (let n = Math.min(3, t.length - 1); n > 0; n--) tryAt(t.length - n, n);
  if (!best) return null; const l = named(best); if (!l.length) return null; const p = likeliest(l), j = at + len, r = j < t.length ? regionAt(t, j, [p]) : null; return { p, i: at, j, to: r ? j + r[1] : j, name: "", w: 1, sure: true, land: r ? p.st || p.cc : undefined };
}
if (typeof window !== "undefined") (window as unknown as { PlacettaWhere: object }).PlacettaWhere = { load, read };
