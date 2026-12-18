// Neighbourhoods and boroughs inside the cities people open in, each with the city, state or province and country it is
// in, so a place is read right to left (country, state, city, neighbourhood) and a neighbourhood alone or before its state
// is read as its city: "Tribeca" and "Tribeca, NY" are New York, NY; "Gangnam" is Seoul; "Leslieville, ON" is Toronto.
// The open places database (src/geo/gazetteer.ts) holds towns of 1,000 people or more, not the parts of a city, so these
// are typed by hand. Names in lower case, without accents.
import { cityAlias, isCountryName } from "./allCountries";
import { placesNamed, regionsNamed } from "./gazetteer";

type City = { city: string; also: string[]; state?: string; stateNames?: string[]; country: string; countryNames: string[]; at: string; hoods: string[] };
const US = ["usa", "us", "u.s.", "u.s.a.", "united states", "united states of america", "america"];
const NY = { state: "NY", stateNames: ["new york"], country: "US", countryNames: US, at: "NY" };
const CITIES: City[] = [
  { city: "New York", also: ["new york city", "nyc", "manhattan", "brooklyn", "queens", "bronx", "the bronx", "staten island"], ...NY, hoods: [
    "tribeca", "nolita", "soho", "noho", "chelsea", "harlem", "east harlem", "williamsburg", "bushwick", "dumbo", "greenpoint",
    "park slope", "bay ridge", "bensonhurst", "sunset park", "bed-stuy", "bedford-stuyvesant", "crown heights", "fort greene",
    "red hook", "cobble hill", "carroll gardens", "brighton beach", "sheepshead bay", "jackson heights", "bayside",
    "forest hills", "astoria", "long island city", "lic", "rego park", "kew gardens", "sunnyside", "woodside", "ridgewood",
    "lower east side", "east village", "west village", "greenwich village", "upper east side", "upper west side", "midtown",
    "hell's kitchen", "hells kitchen", "financial district", "fidi", "murray hill", "gramercy", "flatiron", "koreatown",
    "washington heights", "inwood", "morningside heights", "hudson yards", "battery park city", "chinatown", "little italy",
    "two bridges", "boerum hill", "prospect heights", "flatbush", "borough park", "dyker heights", "mott haven",
    "riverdale", "long island city"] },
  { city: "San Francisco", also: ["sf", "san fran"], state: "CA", stateNames: ["california"], country: "US", countryNames: US, at: "CA", hoods: [
    "mission district", "the mission", "soma", "nob hill", "north beach", "haight-ashbury", "haight ashbury", "the castro",
    "castro", "pacific heights", "marina district", "hayes valley", "noe valley", "bernal heights", "sunset district",
    "richmond district", "tenderloin", "dogpatch", "potrero hill", "russian hill", "fisherman's wharf", "chinatown",
    "japantown", "outer sunset", "inner sunset", "outer richmond", "inner richmond"] },
  { city: "Chicago", also: [], state: "IL", stateNames: ["illinois"], country: "US", countryNames: US, at: "IL", hoods: [
    "wicker park", "logan square", "lincoln park", "river north", "west loop", "the loop", "pilsen", "bucktown",
    "andersonville", "lakeview", "lake view", "hyde park", "chinatown", "gold coast", "streeterville", "ukrainian village"] },
  { city: "Houston", also: [], state: "TX", stateNames: ["texas"], country: "US", countryNames: US, at: "TX", hoods: [
    "montrose", "the heights", "houston heights", "museum district", "eado", "midtown", "chinatown", "upper kirby",
    "river oaks", "rice village"] },
  { city: "Seattle", also: [], state: "WA", stateNames: ["washington"], country: "US", countryNames: US, at: "WA", hoods: [
    "capitol hill", "ballard", "fremont", "queen anne", "belltown", "south lake union", "wallingford",
    "chinatown-international district", "international district", "pioneer square", "university district", "u district"] },
  { city: "Boston", also: [], state: "MA", stateNames: ["massachusetts"], country: "US", countryNames: US, at: "MA", hoods: [
    "back bay", "beacon hill", "south end", "north end", "jamaica plain", "fenway", "seaport", "chinatown",
    "south boston", "dorchester", "allston", "brighton"] },
  { city: "Toronto", also: ["north york", "scarborough", "etobicoke", "east york"], state: "ON", stateNames: ["ontario"], country: "CA", countryNames: ["canada"], at: "ON", hoods: [
    "leslieville", "yorkville", "the annex", "kensington market", "liberty village", "the beaches", "riverdale",
    "roncesvalles", "cabbagetown", "distillery district", "little italy", "chinatown", "koreatown", "little portugal",
    "the junction", "queen west", "king west", "parkdale", "danforth", "greektown", "leaside", "willowdale"] },
  { city: "Vancouver", also: [], state: "BC", stateNames: ["british columbia"], country: "CA", countryNames: ["canada"], at: "BC", hoods: [
    "gastown", "yaletown", "kitsilano", "mount pleasant", "commercial drive", "coal harbour", "west end", "chinatown",
    "strathcona", "kerrisdale", "main street", "fairview", "olympic village"] },
  { city: "Montréal", also: ["montreal"], state: "QC", stateNames: ["quebec", "québec"], country: "CA", countryNames: ["canada"], at: "QC", hoods: [
    "plateau mont-royal", "le plateau", "mile end", "griffintown", "old montreal", "vieux-montreal", "outremont",
    "verdun", "rosemont", "little italy", "chinatown", "saint-henri", "villeray"] },
  { city: "London", also: [], country: "GB", countryNames: ["united kingdom", "uk", "england", "great britain", "britain"], at: "United Kingdom", hoods: [
    "shoreditch", "soho", "covent garden", "mayfair", "notting hill", "brixton", "camden town", "islington", "hackney",
    "clerkenwell", "marylebone", "fitzrovia", "chelsea", "kensington", "peckham", "dalston", "whitechapel", "bermondsey",
    "canary wharf", "battersea", "clapham", "fulham", "hampstead", "chinatown", "bloomsbury", "spitalfields",
    "borough market", "south bank", "kings cross", "king's cross", "paddington", "hyde park"] },
  { city: "Paris", also: [], country: "FR", countryNames: ["france"], at: "France", hoods: [
    "le marais", "marais", "montmartre", "saint-germain-des-pres", "saint-germain", "belleville", "bastille", "pigalle",
    "la defense", "oberkampf", "latin quarter", "quartier latin", "canal saint-martin", "batignolles"] },
  { city: "Seoul", also: [], country: "KR", countryNames: ["south korea", "korea", "republic of korea"], at: "South Korea", hoods: [
    "gangnam", "gangnam-gu", "hongdae", "itaewon", "myeongdong", "myeong-dong", "apgujeong", "sinsa", "sinsa-dong",
    "seongsu", "seongsu-dong", "jamsil", "yeouido", "insadong", "garosu-gil", "강남", "홍대", "이태원", "명동", "弘大", "明洞", "梨泰院"] },
  { city: "Tokyo", also: [], country: "JP", countryNames: ["japan"], at: "Japan", hoods: [
    "harajuku", "roppongi", "akihabara", "asakusa", "ikebukuro", "ebisu", "nakameguro", "naka-meguro", "shimokitazawa",
    "omotesando", "daikanyama", "原宿", "六本木", "秋叶原", "秋葉原", "浅草", "池袋"] },
  { city: "Hong Kong", also: ["kowloon"], country: "HK", countryNames: ["hong kong", "hong kong sar"], at: "Hong Kong", hoods: [
    "mong kok", "mongkok", "wan chai", "sheung wan", "sham shui po", "yau ma tei", "jordan", "tsuen wan", "kwun tong",
    "central", "soho", "旺角", "湾仔", "灣仔", "中环", "中環", "深水埗", "上环", "上環"] },
  { city: "Singapore", also: [], country: "SG", countryNames: ["singapore"], at: "Singapore", hoods: [
    "orchard", "orchard road", "tanjong pagar", "bugis", "clarke quay", "holland village", "tiong bahru", "katong",
    "chinatown", "little india", "kampong glam", "marina bay", "dempsey hill"] },
  { city: "Sydney", also: [], state: "NSW", stateNames: ["new south wales"], country: "AU", countryNames: ["australia"], at: "NSW", hoods: [
    "surry hills", "bondi", "bondi beach", "newtown", "darlinghurst", "paddington", "the rocks", "chippendale",
    "haymarket", "chinatown", "potts point", "manly", "redfern"] },
  { city: "Melbourne", also: [], state: "VIC", stateNames: ["victoria"], country: "AU", countryNames: ["australia"], at: "VIC", hoods: [
    "fitzroy", "collingwood", "st kilda", "south yarra", "brunswick", "carlton", "southbank", "prahran", "chinatown",
    "richmond", "docklands"] },
  { city: "Shanghai", also: [], country: "CN", countryNames: ["china", "prc"], at: "China", hoods: [
    "xintiandi", "jing'an", "jingan", "lujiazui", "pudong", "the bund", "french concession", "xuhui",
    "静安", "徐汇", "新天地", "陆家嘴", "浦东", "外滩"] },
  { city: "Beijing", also: [], country: "CN", countryNames: ["china", "prc"], at: "China", hoods: [
    "sanlitun", "wangfujing", "guomao", "wudaokou", "三里屯", "王府井", "国贸", "五道口"] },
  { city: "Dubai", also: [], country: "AE", countryNames: ["uae", "united arab emirates"], at: "United Arab Emirates", hoods: [
    "jumeirah", "dubai marina", "downtown dubai", "deira", "business bay", "al barsha", "jlt"] },
  { city: "Mexico City", also: ["cdmx", "ciudad de mexico"], country: "MX", countryNames: ["mexico", "méxico"], at: "Mexico", hoods: [
    "condesa", "la condesa", "roma norte", "roma", "polanco", "coyoacan", "juarez", "centro historico"] },
];

const key = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
let BY: Map<string, City[]> | undefined;
const byName = () => {
  if (BY) return BY;
  BY = new Map();
  for (const c of CITIES) for (const h of new Set(c.hoods.map(key))) { const l = BY.get(h); if (l) l.push(c); else BY.set(h, [c]); }
  return BY;
};
/** The cities a neighbourhood of that name is in ("chinatown": many). */
export const hoodCities = (name: string): { city: string; state?: string; country: string }[] =>
  (byName().get(key(name)) ?? []).map(c => ({ city: c.city, ...(c.state ? { state: c.state } : {}), country: c.country }));
/** Every neighbourhood's name, for the reader of slips of the finger (src/geo/typos.ts). */
export const hoodNames = (): string[] => [...byName().keys()];

/** Whether a part names the city, its state or province, or its country. */
const parentOf = (c: City, part: string): "city" | "up" | undefined => {
  const p = key(part).replace(/\s+\d[\d -]*$/, "").replace(/\.$/, "");
  if (!p) return undefined;
  if (key(c.city) === p || c.also.includes(p)) return "city";
  // (a country's own two letters aren't read: "CA" after a town is California's)
  if ((c.state && p === c.state.toLowerCase()) || c.stateNames?.includes(p) || c.countryNames.includes(p)) return "up";
  return undefined;
};
/** A neighbourhood standing alone is read as its city only where nothing else goes by that name: no other city's
 *  neighbourhood, no country, state, listed city or town the US lists know (town: "Newtown" is in Pennsylvania too), and no town of 5,000 people or more elsewhere in the places database ("Woodside" alone may be Woodside, CA; "Harlem" is New York's, as Harlem, GA has 3,000)
 *  ("Williamsburg" alone waits: Williamsburg, VA is a town too). */
/** A place in the places database by that name, of that many thousand people or more, other than a listed city's own
 *  entry for its neighbourhood (the database holds Harlem, NY and Chinatown, CA: New York's and San Francisco's). */
const elsewhere = (name: string, min: number) => {
  const cs = byName().get(name) ?? [];
  return placesNamed(name).some(x => x.pop >= min && !cs.some(c => x.country === c.country && (!c.state || x.region === c.state)));
};
const alone = (name: string, cs: City[], town?: (name: string) => boolean): City | undefined => {
  if (cs.length !== 1 || /^(central|jordan|roma|orchard|richmond|carlton|paddington|brighton|riverdale|midtown|fairview|soho|chinatown|koreatown|little italy|main street|west end|jlt|lic)$/.test(name)) return undefined;
  if (town?.(name) || isCountryName(name) || cityAlias(name) || regionsNamed(name).length || elsewhere(name, 5)) return undefined;
  return cs[0];
};

/** A place with a neighbourhood or borough written before its state or country, or alone, given its city: "Tribeca" →
 *  "Tribeca, New York, NY", "Bakery in Tribeca, NY 10013" → "Bakery in Tribeca, New York, NY 10013", "Gangnam" →
 *  "Gangnam, Seoul, South Korea", "Leslieville, ON" → "Leslieville, Toronto, ON". Read right to left: a neighbourhood is
 *  read as one only inside the city, state or country written after it, so "Chinatown, ON" is Toronto's and "Chinatown,
 *  IL" Chicago's. A place whose city is already written, or that names no neighbourhood, is left as written. Until
 *  2026-12-14 "Tribeca" and "Gangnam" alone read as no place (and a slip reader made them Trinec and Gannan), and
 *  "Bakery in Tribeca" started no account. */
export function hoodSaid(text: string, town?: (name: string) => boolean): string {
  if (!text || text.length > 200) return text;
  const parts = text.split(/[,，]/);
  for (let i = parts.length - 1; i >= 0; i--) {
    const m = /^(.*\b(?:in|at|near)\s+)?(.+?)\s*$/i.exec(parts[i]);
    if (!m) continue;
    const name = key(m[2]), cs = byName().get(name);
    if (!cs) continue;
    const rest = parts.slice(i + 1).filter(p => p.trim());
    if (rest.length && cs.some(c => parentOf(c, rest[0]) === "city")) return text;
    // before a state or country alone, a name a town of 10,000 people or more goes by elsewhere stays that town's name
    // ("Fremont, WA" isn't Seattle's Fremont, and "Richmond, VIC" isn't read either way)
    const c = rest.length ? cs.find(c => rest.every(p => parentOf(c, p)) && !elsewhere(name, 10)) : alone(name, cs, town);
    if (!c) return text;
    const before = parts.slice(0, i + 1).join(text.includes("，") ? "，" : ","), after = text.slice(before.length);
    return rest.length ? `${before}, ${c.city}${after}` : `${before.replace(/\s+$/, "")}, ${c.city}, ${c.at}${after}`;
  }
  return text;
}
