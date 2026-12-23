// The places a store is in that its address doesn't spell, so a label can name the store by them (docs/AUTONOMY.md item
// 91, 2026-12-21): "Queens phone" for a store in Flushing, "NYC hours" for one in Brooklyn, "Texas phone" for one in
// Dallas, 法拉盛电话 for one recorded in English. Read from the address alone, with the names the library already holds
// (ZH_CITIES, places.ts, counties.ts); a place nothing on file settles names no store, and Odelia asks.
import { countyOf, stateCode } from "../counties";
import { simpPlace } from "../zhFold";
import { US_STATE, spellingsOf } from "./places";
import { ZH_CITIES } from "./zhCities";

/** New York City's boroughs: what each is called, and its county (src/counties.ts), which a neighborhood is listed by. */
const BOROUGHS: { county: string; en: string[]; zh: string[] }[] = [
  { county: "New York County", en: ["manhattan"], zh: ["曼哈顿"] },
  { county: "Kings County", en: ["brooklyn"], zh: ["布鲁克林"] },
  { county: "Queens County", en: ["queens"], zh: ["皇后区"] },
  { county: "Bronx County", en: ["the bronx", "bronx"], zh: ["布朗克斯"] },
  { county: "Richmond County", en: ["staten island"], zh: ["史泰登岛", "斯塔滕岛"] },
];
/** The borough a New York ZIP code is in, by its first three digits. 10463 and 11001 cross a line, and say none. */
const zipBorough = (zip: string): number =>
  /^(10463|11001)/.test(zip) ? -1 : /^10[0-2]/.test(zip) ? 0 : /^112/.test(zip) ? 1 : /^(11[134]|116|1100[45])/.test(zip) ? 2 : /^104/.test(zip) ? 3 : /^103/.test(zip) ? 4 : -1;
/** The names people shorten a state to in Chinese. */
const ZH_STATE: Record<string, string[]> = { CA: ["加州"], TX: ["德州", "德克萨斯"], FL: ["佛州"], MA: ["麻州", "麻省"], PA: ["宾州"] };
/** Marks a state's Chinese name said without 州 (纽约, 华盛顿): with 市 after it, it is the city (纽约市), not the state. */
const STATE_ZH = "\u0000";
/** First names too ("Virginia phone", "Georgia's number"): never read as the state. */
const ALSO_NAMES = new Set(["VA", "GA"]);

/** The names, in lower case or in Simplified characters, of the places an address is in. */
export function placeNamesOf(address: string): string[] { return placeNames(address).map(n => n.replace(STATE_ZH, "")); }
function placeNames(address: string): string[] {
  const text = simpPlace(String(address ?? "").normalize("NFKC")).replace(/\s*\([^)]*\)\s*$/, "").replace(/,\s*(usa|u\.s\.a?\.?|us|united states)\s*$/i, "");
  const parts = text.split(",").map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  const m = /^(.*?)\s*(\d{5}(?:-\d{4})?)?$/.exec(parts[parts.length - 1] ?? ""), state = parts.length > 1 ? stateCode(m?.[1] ?? "") : "";
  // Kowloon is one side of Hong Kong: never a name for a store on the Island
  if (!state) return [...new Set(spellingsOf(text).map(simpPlace))].filter(n => !/^(kowloon|九龙)$/.test(n) || /kowloon|九龙/i.test(text));
  const zip = m?.[2] ?? "", city = parts[parts.length - 2].toLowerCase(), out: string[] = [];
  const st = US_STATE[state];
  if (st && !ALSO_NAMES.has(state)) out.push(st.en.toLowerCase(), st.zh, `${st.zh.replace(/州$/, "")}${STATE_ZH}`, ...(ZH_STATE[state] ?? []));
  if (state === "NY") {
    // the borough by the city or neighborhood written, and by the ZIP code; where the two disagree neither is taken.
    // "New York, NY" with no ZIP is written for any borough, so it says the city and no borough
    const county = countyOf(city, "NY").en.replace(/, NY$/, ""), byName = city === "new york" ? -1 : BOROUGHS.findIndex(b => b.county === county), byZip = zipBorough(zip);
    const at = byName < 0 || byZip < 0 ? Math.max(byName, byZip) : byName === byZip ? byName : -1;
    if (at >= 0) out.push(...BOROUGHS[at].en, ...BOROUGHS[at].zh);
    if (at >= 0 || /^new york( city)?$|^nyc$/.test(city)) out.push("new york city", "nyc", "纽约市");
  }
  // the city itself in Chinese: 法拉盛 for "Flushing, NY", 尔湾 for "Irvine, CA"
  for (const [re, en] of ZH_CITIES) if (en.toLowerCase() === `${city}, ${state.toLowerCase()}`) out.push(...simpPlace(re.source.replace(/\[(.)[^\]]*\]/g, "$1")).split("|"));
  out.push(...spellingsOf(`${city}, ${st?.en ?? state}`).map(simpPlace));
  return [...new Set(out)];
}

/** After a place's name, the words that make it another name: a street, a park, a county, another town ("Queens Blvd",
 *  "Brooklyn Park", "Kansas City"), or a person's ("Austin's"). Before it: "West Virginia", "North Brooklyn". */
const NOT_AFTER = "(?!['’]s\\b|\\s+(?:st|street|ave?|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|way|pl|place|plaza|pkwy|parkway|hwy|highway|turnpike|expressway|bridge|county|state|city|beach|park|heights|village|hills|springs|township|island|falls)\\b)";
const NOT_BEFORE = "(?<!\\b(?:west|east|north|south|new|old|fort|port|lake|mount|little|upper|lower|van)\\s)";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A label with the names of the places an address is in taken out of it, so what is left is what else it says:
 *  "Queens Main St phone" at a Flushing address leaves "Main St phone". */
export function placesOut(label: string, address: string): string {
  let t = simpPlace(label.normalize("NFKC"));
  for (const n of placeNames(address).sort((a, b) => b.length - a.length)) {
    const z = n.replace(STATE_ZH, "");
    t = /[\u3400-\u9fff]/.test(n) ? t.replace(new RegExp(`${esc(z)}(?!大道|大街|街|路|公园${z === n ? "" : "|市"})[市州]?`, "g"), " ") : t.replace(new RegExp(`${NOT_BEFORE}(?<![\\p{L}\\p{N}])${esc(n)}(?![\\p{L}\\p{N}])${NOT_AFTER}`, "giu"), " ");
  }
  return t;
}
