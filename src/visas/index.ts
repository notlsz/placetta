/* Work visas for employees: which routes a country offers, from src/visas/routes.ts, and Odelia's answer in words.
   Fail closed, like the forms library: a route is named only while its own sentence has been seen on its source page
   within the proof window, a country with no route here is "not verified yet", and nothing is said from memory. */
import { B, type Bi } from "../bi";
import { COUNTRIES, worldPlaces } from "../forms/world";
import { proofCurrent } from "../plan/ask";
import type { Cite } from "../sources";
import { ADVISER_RULES, VISAS, type VisaProof, type VisaRoute } from "./routes";
import { WORLD_COUNTRIES } from "./countries";
import { HOLDS_A_COUNTRY, anyCountry, countryNamed } from "../geo/allCountries";
import { I129_ID } from "../forms/visa";
import { VISA_PORTAL_OF } from "../forms/visaPortals";
import { US_STATE_NAMES } from "../forms/usplace";
import NEED_FILE from "./need.json";
import { arrivalCard, type ArrivalCard } from "./arrival";
import { answerFor, ETA_PAGE, govSays, heldBy, heldNames, heldSays, PERMITS, PLACE_AS, VISAS_HELD, type Answer, type GovSays, type NeedRoute, type NeedTable, type VisaHeld } from "./need";
import { NOT_SOLD, visaMarks } from "./sell";

/** Countries the forms library doesn't name (it has no filings there yet) but a visa route here covers. */
const MORE_COUNTRIES: { code: string; en: string; zh: string; names: RegExp }[] = [
  { code: "BG", en: "Bulgaria", zh: "保加利亚", names: /\bbulgaria\b|保加利亚/i }, { code: "HR", en: "Croatia", zh: "克罗地亚", names: /\bcroatia\b|克罗地亚/i },
  { code: "CY", en: "Cyprus", zh: "塞浦路斯", names: /\bcyprus\b|塞浦路斯/i }, { code: "EE", en: "Estonia", zh: "爱沙尼亚", names: /\bestonia\b|爱沙尼亚/i },
  { code: "LV", en: "Latvia", zh: "拉脱维亚", names: /\blatvia\b|拉脱维亚/i }, { code: "LT", en: "Lithuania", zh: "立陶宛", names: /\blithuania\b|立陶宛/i },
  { code: "LU", en: "Luxembourg", zh: "卢森堡", names: /\bluxembourg\b|卢森堡/i }, { code: "MT", en: "Malta", zh: "马耳他", names: /\bmalta\b|马耳他/i },
  { code: "RO", en: "Romania", zh: "罗马尼亚", names: /\bromania\b|罗马尼亚/i }, { code: "SK", en: "Slovakia", zh: "斯洛伐克", names: /\bslovakia\b|斯洛伐克/i },
  { code: "SI", en: "Slovenia", zh: "斯洛文尼亚", names: /\bslovenia\b|斯洛文尼亚/i },
  { code: "IN", en: "India", zh: "印度", names: /\bindia\b|印度(?!尼西亚)/i },
];
/** How many entries at the head of WORLD_COUNTRIES are the longer names (through North Macedonia). */
const LONGER = WORLD_COUNTRIES.findIndex(c => c.code === "MK") + 1;
const US_NAMES = /\b(u\.?s\.?a?\.?|united states|america|stateside)\b|美国/i;
export const visaCountryName = (code: string): Bi => {
  if (code === "US") return B("the United States", "美国");
  const w = WORLD_COUNTRIES.find(x => x.code === code), any = anyCountry(code === "MAC" ? "MO" : code);
  // the world list writes some Chinese names as patterns ("(?<!内)蒙古国?", "印度(?!尼西亚|洋)"): the name shown is the plain one
  const c = COUNTRIES.find(x => x.code === code) ?? MORE_COUNTRIES.find(x => x.code === code) ?? (w ? { ...w, zh: /[?()|\\]/.test(w.zh) ? any?.zh ?? w.zh.replace(/\(\?[<!=]+[^)]*\)|[?]/g, "") : w.zh } : any);
  if (!c) return B(code, code);
  return B(/^(United Kingdom|Netherlands|Philippines|United Arab Emirates|Bahamas|Maldives|Gambia|Seychelles|Comoros|Solomon Islands|Marshall Islands|Dominican Republic|Central African Republic|Democratic Republic of the Congo|Republic of the Congo)$/.test(c.en) ? `the ${c.en}` : c.en, c.zh);
};

/** The country a place is in: a country's name, one of the library's cities, or a US address. */
export function countryOf(place: string): string | undefined {
  const t = (place ?? "").trim();
  if (!t) return undefined;
  // "Lebanon, PA 17042", "Holland, MI 49423", "Panama City, FL" and "Mexico, Maine" are US towns: until 2026-12-09 they
  // were read as Lebanon, the Netherlands, Panama and Mexico, so a business there got that country's visa routes and a
  // trademark owner there was told a US attorney must file for them
  if (usTownNamedForCountry(t)) return "US";
  // "1660 India St, San Diego, CA 92101", "Hong Kong Supermarket, 6400 Bellaire Blvd, Houston, TX 77036" and "Singapore
  // Ave, Cleveland, OH" are US stores: until 2026-12-10 the street or the shop's own name was read as India, Hong Kong
  // and Singapore, and Home hid the EIN, ITIN, trademark and patent starts. In an address that ends in a US state, the
  // town and the state decide; a street or a name before them doesn't
  const tail = usAddressTail(t);
  if (tail !== null) return tail;
  // and a US state the one place reader reads (src/forms/world.ts, worldPlaces, on the open places database) makes it
  // the US where the rules above don't reach: no comma before the state ("Shreveport LA"), or a street named for a place
  // abroad with no ZIP ("Macau Street, Los Angeles, CA"). A country written with its own code ("Malta, MT", "Panama,
  // PA") stays that country.
  const said = worldPlaces(t);
  if (said.state && !said.country && !ownCodeCountry(t)) return "US";
  // "a work visa for New Mexico" asked about the US state, and was answered with Mexico's routes (2026-12-09): a name
  // that holds a country's and is somewhere else is no country's name here, as in the place reader
  const bare = t.replace(HOLDS_A_COUNTRY, " ");
  const extra = MORE_COUNTRIES.find(c => c.names.test(bare));
  if (extra) return extra.code;
  // a name that holds another country's name ("North Korea", "South Sudan") is read before the shorter one
  const longer = WORLD_COUNTRIES.slice(0, LONGER).find(c => c.names.test(bare));
  if (longer) return longer.code;
  const p = worldPlaces(t);
  if (p.country) return p.country.code;
  if (p.city) return p.city.country;
  if (US_NAMES.test(t)) return "US";
  // every other country a person can name (src/visas/countries.ts): understood as itself, never as the business's own
  const named = WORLD_COUNTRIES.find(c => c.names.test(bare));
  if (named) return named.code;
  if (p.codes.length) return "US";                        // a US state's name or postal code is a US place
  return undefined;
}

const US_STATES: [string, string][] = Object.entries(US_STATE_NAMES).map(([n, c]) => [c, n]);
const STATE_CODE_OR_NAME = new RegExp(`^(?:(${US_STATES.map(([c]) => c).join("|")})\\.?|(${US_STATES.map(([, n]) => n.replace(/ /g, "\\s+")).join("|")}))(?:\\s+(\\d{5}(?:-\\d{4})?))?$`, "i");
/** A place whose last part is a US state (its code or its name, with or without a ZIP) and whose town, the part before
 *  it, names a country: a US town named for that country. "Batumi, Georgia" names no country before the state, so it stays abroad;
 *  "Panama, PA" and "Malta, MT" with no ZIP name the country by its own code, so they stay that country. */
/** The country of an address of three parts or more that ends in a US state, read from its town and state alone, or
 *  null when the rule doesn't apply. A state code that is also a country's code ("CA", "IN", "DE", "PA") counts only with
 *  its ZIP, and Georgia only with its ZIP: "Toronto, Ontario, CA", "Mumbai, MH, IN" and "Medellín, Antioquia, CO" keep
 *  their country. The town is never a two-letter code ("Vancouver, BC, CA"), and without a ZIP it must read as no place
 *  abroad by itself ("Calgary, Alberta, CA"). */
function usAddressTail(t: string): string | undefined | null {
  const parts = t.replace(/[,\s]*\b(u\.?s\.?a?\.?|united states(?: of america)?)\s*$/i, "").split(",").map(x => x.trim()).filter(Boolean);
  if (parts.length < 3) return null;
  const lastPart = parts[parts.length - 1], town = parts[parts.length - 2];
  const last = STATE_CODE_OR_NAME.exec(lastPart);
  if (!last || /^[A-Za-z]{2}\.?$/.test(town)) return null;
  const zip = !!last[3];
  if (!zip) {
    if (last[1] && [...MORE_COUNTRIES, ...WORLD_COUNTRIES].some(c => c.code === last[1].toUpperCase())) return null;
    if (last[2] && /^georgia$/i.test(last[2])) return null;
    const alone = countryOf(town);
    if (alone && alone !== "US") return null;
  }
  const r = countryOf(`${town}, ${lastPart}`);
  return r === undefined ? "US" : r;
}

/** "Malta, MT", "Panama, PA", "Macau, MO", "Tbilisi, Georgia": a country, or a place in it, followed by that country's
 *  own code or name and no ZIP. The code is the country's, not a US state's. */
function ownCodeCountry(t: string): boolean {
  const parts = t.split(",").map(x => x.trim()).filter(Boolean);
  if (parts.length < 2) return false;
  const lastPart = parts[parts.length - 1], town = parts[parts.length - 2];
  if (/\d{5}/.test(lastPart)) return false;
  const named = [...MORE_COUNTRIES, ...WORLD_COUNTRIES].find(c => c.names.test(town));
  const code = lastPart.replace(/\.$/, "").toUpperCase();
  return !!named && (named.code === code || (named.code === "MAC" && code === "MO") || named.names.test(lastPart));
}

function usTownNamedForCountry(t: string): boolean {
  const s = t.replace(/[,\s]*\b(u\.?s\.?a?\.?|united states(?: of america)?)\s*$/i, "").trim();
  let parts = s.split(",").map(x => x.trim()).filter(Boolean);
  // no comma before the state: "Holland MI 49423" counts only with its ZIP
  if (parts.length === 1) {
    const m = /^(.+?)\s+([A-Za-z]{2})\.?\s+(\d{5}(?:-\d{4})?)$/.exec(s);
    if (!m) return false;
    parts = [m[1], `${m[2]} ${m[3]}`];
  }
  if (parts.length < 2) return false;
  const last = STATE_CODE_OR_NAME.exec(parts[parts.length - 1]);
  if (!last) return false;
  const code = (last[1] ?? US_STATES.find(([, n]) => n.toLowerCase() === last[2].replace(/\s+/g, " ").toLowerCase())?.[0] ?? "").toUpperCase(), zip = !!last[3];
  // the town is the part right before the state, a name of a few words: "a work visa for Canada, I'm in Dallas, TX" is
  // a question, not an address, and keeps its country
  const town = parts[parts.length - 2];
  if (town.split(/\s+/).length > 4) return false;
  const named = [...MORE_COUNTRIES, ...WORLD_COUNTRIES].find(c => c.names.test(town));
  if (!named) return false;
  // a state that is the named country's own code or name, with no ZIP, is the country ("Panama, PA", "Macau, MO",
  // "Tbilisi, Georgia")
  const own = named.code === code || (named.code === "MAC" && code === "MO") || named.names.test(parts[parts.length - 1])
    || (named.code === "GE" && /^georgia$/i.test(parts[parts.length - 1]));
  return zip || !own;
}

/** A nationality as people write it: "Chinese", "from China", "中国籍". */
const DEMONYMS: [RegExp, string][] = [
  [/\bchinese\b|中国(籍|公民|人|员工)/i, "CN"], [/\bindian\b|印度(籍|公民|人)/i, "IN"], [/\bcanadian\b|加拿大(籍|公民|人)/i, "CA"], [/\bmexican\b|墨西哥(籍|公民|人)/i, "MX"],
  [/\baustralian\b|澳大利亚(籍|公民|人)|澳洲(籍|公民|人)/i, "AU"], [/\bbritish\b|英国(籍|公民|人)/i, "GB"], [/\bjapanese\b|日本(籍|公民|人)/i, "JP"], [/\bkorean\b|韩国(籍|公民|人)/i, "KR"],
  [/\bsingaporean\b|新加坡(籍|公民|人)/i, "SG"], [/\bgerman\b|德国(籍|公民|人)/i, "DE"], [/\bfrench\b|法国(籍|公民|人)/i, "FR"], [/\bamerican\b|美国(籍|公民|人)/i, "US"],
  [/\bbrazilian\b|巴西(籍|公民|人)/i, "BR"], [/\bfilipin[oa]\b|菲律宾(籍|公民|人)/i, "PH"], [/\bvietnamese\b|越南(籍|公民|人)/i, "VN"], [/\bmalaysian\b|马来西亚(籍|公民|人)/i, "MY"],
];
/** Residents of Hong Kong, Macau, Taiwan and the mainland, as people write them. */
const RESIDENTS: [RegExp, string][] = [
  [/\bhong\s*kong(?:er|\s+(?:permanent\s+)?residents?|\s+(?:id|passport)\s+holders?)\b|香港(永久性?)?(居民|人|籍|身份证持有人)|港人/i, "HK"],
  [/\bmaca[uo]\s+(?:permanent\s+)?residents?\b|澳[门門](永久性?)?(居民|人)/i, "MAC"],
  [/\btaiwan(?:ese|\s+residents?)\b|台[湾灣](居民|人|籍|同胞)/i, "TW"],
  [/\bmainland(?:er|\s+(?:chinese|residents?|engineers?|employees?|workers?|talents?|staff|professionals?|hires?|candidates?|graduates?|chefs?|cooks?|managers?))\b|(内地|大陆)(居民|人|员工|人才)/i, "CN"],
];
/* The rest of the world's people, read only where the word is said of a person ("I'm Thai", "a Nigerian passport", "my
   Italian friend") and never of a thing ("a Thai restaurant", "Italian coffee"). */
const PEOPLE: Record<string, string> = Object.fromEntries(`thai:TH indonesian:ID italian:IT spanish:ES dutch:NL turkish:TR russian:RU nigerian:NG pakistani:PK bangladeshi:BD egyptian:EG south african:ZA kenyan:KE
  ghanaian:GH ethiopian:ET moroccan:MA algerian:DZ tunisian:TN saudi:SA emirati:AE qatari:QA kuwaiti:KW israeli:IL iranian:IR iraqi:IQ jordanian:JO lebanese:LB syrian:SY afghan:AF nepali:NP nepalese:NP sri lankan:LK burmese:MM cambodian:KH lao:LA laotian:LA mongolian:MN
  kazakh:KZ uzbek:UZ georgian:GE armenian:AM ukrainian:UA belarusian:BY polish:PL czech:CZ slovak:SK hungarian:HU romanian:RO bulgarian:BG greek:GR portuguese:PT irish:IE swiss:CH austrian:AT belgian:BE swedish:SE norwegian:NO danish:DK finnish:FI icelandic:IS croatian:HR
  serbian:RS bosnian:BA albanian:AL estonian:EE latvian:LV lithuanian:LT argentinian:AR argentine:AR chilean:CL peruvian:PE colombian:CO venezuelan:VE ecuadorian:EC bolivian:BO uruguayan:UY paraguayan:PY cuban:CU jamaican:JM haitian:HT guatemalan:GT honduran:HN salvadoran:SV
  costa rican:CR panamanian:PA new zealand:NZ kiwi:NZ fijian:FJ`.split(/\s+(?=[a-z ]+:[A-Z]{2})/).map(x => x.trim().split(":")).map(([n, c]) => [n, c]));
const PERSON = "passports?|citizens?|nationals?|travell?ers?|tourists?|visitors?|engineers?|chefs?|cooks?|bakers?|baristas?|employees?|workers?|staff|managers?|friends?|husband|wife|partner|parents?|mother|father|family|students?|colleagues?|clients?";
const DEMONYM = new RegExp(`\\b(?:(?:i['’]?m|i am|we['’]?re|we are|he is|she is|they are|he['’]s|she['’]s)\\s+(?:an?\\s+)?(${Object.keys(PEOPLE).join("|")})\\b(?=\\s*(?:[,.?!;]|$|and\\b|so\\b|but\\b|going\\b|(?:${PERSON})\\b))|(${Object.keys(PEOPLE).join("|")})\\s+(?=(?:${PERSON})\\b))`, "i");
/** One nationality said on its own: a people first ("German" is also a parish of the Isle of Man, and "Indian" the old
 *  abbreviation of Indiana), then a country. */
const nation = (name: string): string | undefined => DEMONYMS.find(([re]) => re.test(name))?.[1] ?? PEOPLE[name.toLowerCase()] ?? (US_NAMES.test(name) ? "US" : /^u\.?k\.?$/i.test(name) ? "GB" : countryOf(name));
/** The passport a question names, in any case and with any article: "with a US passport", "on my indian passport". A
 *  country's name is the capitalized words right before "passport", never what stands before "with" ("France with a US"
 *  was read as the nationality, and "Do I need a visa for France with a US passport?" was answered with the United
 *  States' work visas, 2026-12-24). */
function passportIn(text: string): { code: string; said: string } | undefined {
  const m = /\b(?:with|on|using|hold(?:s|ing)?|ha(?:ve|s)|got|under|carry(?:ing)?|travell?ing on)\s+(?:an?\s+|my\s+|our\s+|the\s+|his\s+|her\s+|their\s+)?([a-z][a-z.'’ -]{1,30}?)\s+passports?\b/i.exec(text) ?? /\b(?:an?|my|our|the)\s+([a-z][a-z.'’ -]{1,30}?)\s+passports?\b/i.exec(text) ?? /(?:^|[\s,(])([A-Z][A-Za-z.'’-]*(?:\s+(?:of|and|the|[A-Z][A-Za-z.'’-]*)){0,6})\s+passports?\b/.exec(text);
  if (!m) return undefined;
  const code = nation(m[1].trim());
  return code ? { code, said: m[0] } : undefined;
}
/** The nationality a question names, and the question with those words taken out (what's left names where they'll work). */
export function nationalityIn(text: string): { code?: string; rest: string } {
  // "a Hong Kong resident to work in Shanghai": the place before "resident" is who they are, not where they will work
  for (const [re, code] of RESIDENTS) if (re.test(text)) return { code, rest: text.replace(re, " ") };
  const pass = passportIn(text);
  if (pass) return { code: pass.code, rest: text.replace(pass.said, " ").replace(/^\s*holders?\b/i, " ").replace(/\s{2}holders?\b/i, " ") };
  const res = /\b([A-Z][A-Za-z.'-]*(?:\s+(?:of|and|the|[A-Z][A-Za-z.'-]*)){0,6})\s+(?:permanent\s+)?(?:residents?|citizens?|nationals?)\b/.exec(text);
  if (res) { const code = nation(res[1].replace(/^(I'm|I am|As|An?|My|Our|The)\s+/i, "")); if (code) return { code, rest: text.replace(res[0], " ") }; }
  // "work in French Polynesia", "the British Virgin Islands": a demonym that opens a country's own name is where they
  // will work, not who they are; taking "French" out left "Polynesia", which names nowhere (2026-12-09)
  const where = countryNamed(text)?.code;
  for (const [re, code] of DEMONYMS) if (re.test(text) && countryNamed(text.replace(re, " "))?.code === where) return { code, rest: text.replace(re, " ") };
  const who = DEMONYM.exec(text), of = who && PEOPLE[(who[1] ?? who[2]).toLowerCase()];
  if (who && of && countryNamed(text.replace(who[0], " "))?.code === where) return { code: of, rest: text.replace(who[1] ?? who[2], " ") };
  // any country in Chinese: "我是尼日利亚公民", "持肯尼亚护照", "巴西籍员工"
  const zh = /(?:我(?:们)?是|身为|作为|持有?)?([\u4e00-\u9fff]{2,10}?)(?:公民|国籍|籍|护照(?:持有人)?)/.exec(text);
  // "刚果民主共和国籍" is the DR Congo's 国 and its 籍: read the name with its 国 first, or the shortest match stops at
  // "刚果民主共和" (the Republic of the Congo) and "中非共和" (nothing) (2026-12-06)
  if (zh) for (const name of zh[0].endsWith("国籍") ? [`${zh[1]}国`, zh[1]] : [zh[1]]) { const code = countryOf(name); if (code) return { code, rest: text.replace(zh[0], " ") }; }
  const m = /\b(?:from|citizens? of|nationals? of|passport from)\s+([A-Za-z][A-Za-z .'-]{2,30}?)(?=\s+(?:to|who|and|for|in|at|working|work)\b|[,.?!]|$)/i.exec(text) ?? /来自([一-鿿]{2,6}?)(?:的|，|,|$)/.exec(text);
  if (m) { const code = countryOf(m[1]); if (code) return { code, rest: text.replace(m[0], " ") }; }
  return { rest: text };
}

/** work: bringing someone in to work. visit: a short trip (meetings, a trade show, tourism). */
export type Purpose = "work" | "visit";
/** A question about a short trip, not about working there. */
const WORKS = /\b(work(s|ing|ers?)?|jobs?|hir(e|ing)|employ\w*|sponsor\w*|engineers?|chefs?|cooks?|bakers?|baristas?|staff|managers?|relocat\w*|transfer\w*|h-?1b|l-?1[ab]?|o-?1|e-?2|tn)\b|工作|聘|雇|员工|厨师|工程师|派驻|调动|工签|用工/i;
/** A traveler's own question with no work in it: which passport, or whether they need a visa to go. */
const TRIP = /\bpassports?\b|护照|\b(do|does|will|would) (i|we|my (wife|husband|partner|parents?|mother|father|family|kids?|son|daughter|friends?)) need (a |any )?visas?\b|\bvisa[- ]free\b|免签|我(们)?去.{1,16}(要|需要|用).{0,4}签证/i;
export const purposeOf = (q: string): Purpose => TRIP.test(q) && !WORKS.test(q) ? "visit" : /\b(travel(l?ing)?|trips?|visit(s|ing|ors?)?|tourists?|tourism|business (trip|visit|meetings?|travel)|conferences?|trade (show|fair)s?|short stay|schengen|b-?1|b-?2)\b|出差|旅行|旅游|访问|探亲|参展|考察|商务签|旅游签/i.test(q)
  && !/\b(work permits?|work visas?|hire|hiring|employ(ee|ment)?|sponsor\w*|relocat\w*|transfer\w*)\b|工作签|工作许可|聘用|雇用|派驻|调动/i.test(q) ? "visit" : "work";
export type VisaFact = { says: Bi; source: string; quote: string; seen: string };
export type VisaOption = { route: VisaRoute; seen: string; facts: VisaFact[]; fee?: VisaRoute["fee"]; takes?: VisaRoute["takes"] };
const current = (p: VisaProof, today: string) => proofCurrent(p, today);

/** The verified routes for someone who will work in `to` (an ISO code). A route open only to other nationalities is
 *  left out when the nationality is known. National routes first, then the EU-wide one. */
export function visaRoutes(o: { to: string; from?: string; today: string; purpose?: Purpose }): VisaOption[] {
  const out: VisaOption[] = [], visit = o.purpose === "visit";
  for (const v of VISAS) {
    if ((v.kind === "visit") !== visit) continue;
    if (v.country !== o.to && !v.countries?.includes(o.to)) continue;
    if (v.only && o.from && !v.only.nationals.includes(o.from)) continue;
    if (v.notFor && o.from && v.notFor.includes(o.from)) continue;
    const seen = current(v.proof, o.today);
    if (!seen) continue;                                            // its own sentence isn't current: say nothing of it
    const facts = (v.more ?? []).flatMap(m => { const d = current(m.proof, o.today); return d ? [{ says: m.text, source: m.proof.read, quote: m.proof.quote, seen: d }] : []; });
    out.push({ route: v, seen, facts, fee: v.fee && current(v.fee.proof, o.today) ? v.fee : undefined, takes: v.takes && current(v.takes.proof, o.today) ? v.takes : undefined });
  }
  return out.sort((a, b) => Number(!!a.route.countries) - Number(!!b.route.countries));
}
/** Who may advise on immigration for pay there, when the country restricts it and the rule's sentence is current. */
export const adviserRule = (country: string, today: string) => { const a = ADVISER_RULES.find(x => x.country === country); return a && current(a.proof, today) ? a : undefined; };
/** Who handles a work visa in a country (the founder, 2026-12-01: "licensed immigration partner for those, maybe a law
 *  firm"). partner: the country's law restricts who may advise on immigration for pay (a sourced rule in ADVISER_RULES),
 *  so a licensed immigration firm advises and files, and Odelia prepares the packet for it. prepare: Odelia prepares
 *  and tracks, and the employer or the worker files after approving. No firm is named until one is signed. */
export const IMMIGRATION_PARTNER = "[Placetta's licensed immigration partner: the team introduces one; no firm named yet]";
export type Handling = { by: "partner" | "prepare"; text: Bi };
export function handling(country: string, today: string): Handling {
  const name = visaCountryName(country);
  return adviserRule(country, today)
    ? { by: "partner", text: B(`So in ${name.en} a licensed immigration firm advises and files, and I prepare the packet for it. No firm is named yet: our team introduces one.`, `因此在${name.zh}，由持牌移民机构提供咨询并递交申请，我负责为其准备材料。目前尚未指定合作机构，将由我们的团队为您引荐。`) }
    : { by: "prepare", text: B("I prepare the documents and track each step; the employer or the worker files once you approve.", "我负责准备材料并跟进每一步；经您批准后，由雇主或员工本人递交。") };
}
/** The steps of one employee's case on a route, for a job's plan: only what the route's own source supports, plus
 *  the approval and the handoff. */
export function caseSteps(x: VisaOption, to: string, today: string): { steps: string[]; done: string[]; handled_by: Handling["by"]; partner?: string } {
  const v = x.route, h = handling(to, today);
  // the route's own document is in the forms library line by line: she opens it and fills it before she says anything
  // (the founder, 2026-12-03: "pulling up the exact document and starting to fill it after users tell her they want one")
  // an online application Odelia files on the government's portal (src/forms/visaPortals.ts), where no licensed adviser is required
  const portal = h.by !== "partner" ? VISA_PORTAL_OF[v.id] : undefined;
  const onForm = portal ? [`Prepare it now, before asking anything: prepare_application with official_form_id "${portal}" (the portal's own lines). Then ask only for the lines still empty, all at once, and for the passport page to read the rest from; the passport number stays "By hand"`]
    : /^us-(h1b|l1|o1)$/.test(v.id) ? [`Prepare it now, before asking anything: prepare_application with official_form_id "${I129_ID}" (Form I-129). It fills from the business's records; then ask only for the lines still empty, all at once, and for the passport page and the job offer to read the rest from. Identity numbers are "By hand"`] : [];
  const steps = [...onForm, `Confirm the route fits: ${v.who.en}`, `Employer's part: ${v.employer.en}`, ...x.facts.map(f => `Check: ${f.says.en}`),
    `Collect the documents the source lists (${v.url}) from the company and the employee; passport and ID numbers are written by the person, never typed into chat`,
    ...(h.by === "partner" ? ["Send the packet to the licensed immigration partner for advice and filing (after the person approves the handoff)"]
      : portal ? [`Put it up for approval with request_filing_approval. The approval card names who submits it on the government's portal; the passport number, the declaration and the fee are the applicant's, written, accepted and paid on that page`]
      : ["Put the application up for the person's approval; the employer or the worker files it"]),
    "Record the receipt, then the decision, and put the permit's end date on Deadlines"];
  return { steps, done: ["The route is confirmed against its source", "Every document on the source's list is on file", h.by === "partner" ? "The partner has the packet" : "The person approved the application", "The decision and the end date are recorded"], handled_by: h.by, ...(h.by === "partner" ? { partner: IMMIGRATION_PARTNER } : {}) };
}

/** A case in a country the library holds no verified route for (2026-12-03). She does not stop there: she reads the
 *  government's own pages now, quotes what they say, and runs the case as a job like any other. Nothing here states a
 *  route; the first step is to find one at the source. */
export function openCase(to: string, purpose: Purpose): { steps: string[]; done: string[]; handled_by: "prepare"; how: string } {
  const name = visaCountryName(to).en, visit = purpose === "visit";
  return {
    how: `Placetta's library has no verified ${visit ? "visitor" : "work"} route for ${name} yet. When this session has web research tools, look it up now on the government's own pages only (the immigration authority, the labour or interior ministry, the foreign ministry, or the law on the official legislation site), never a law firm's or an agency's summary. Quote the sentence that states the route and link the page. Say plainly that you read it today and that it is not yet in the library's nightly re-read. Without research tools, or if no official page can be read, say so and name the authority to ask; state nothing from memory.`,
    steps: [`Find the ${visit ? "visitor" : "work"} route for ${name} on the government's own page and quote the sentence that states it, with its link`,
      visit ? "Check on that source whether this passport needs the visa at all" : "Read on that source what the employer must do first (a permit, a sponsorship, a quota, a labour test) and who files",
      "Check on that source whether only a licensed person may advise or file there; if so, say it and offer a licensed partner (no firm is named yet)",
      "Collect the documents that source lists from the company and the employee; passport and ID numbers are written by the person, never typed into chat",
      "Put the application up for the person's approval; the employer or the worker files it",
      "Record the receipt, then the decision, and put the permit's end date on Deadlines"],
    done: ["The route is quoted from a government page, with its link and today's date", "Every document on the source's list is on file", "The person approved the application", "The decision and the end date are recorded"],
    handled_by: "prepare",
  };
}

/** Every country with at least one work route in the library (whether or not its sentence is current today). */
export const VISA_COUNTRIES: string[] = [...new Set(VISAS.filter(v => v.kind !== "visit").flatMap(v => v.countries ?? [v.country]))].sort();
/** Every country with a short-visit route in the library. */
export const VISIT_COUNTRIES: string[] = [...new Set(VISAS.filter(v => v.kind === "visit").flatMap(v => v.countries ?? [v.country]))].sort();

/** A question about bringing someone in to work: a visa, a work permit, sponsorship, or a route by name. */
export const asksVisa = (q: string) => /\b(visas?|visitor (status|permits?)|work permits?|work authori[sz]ation|sponsor(ship|ing)?|sponsor licen[cs]e|h-?1b|l-?1[ab]?|o-?1|e-?2|tn (visa|status)|blue card|employment pass|skilled worker|work visa|immigration)\b|签证|工作许可|工签|工作准证|就业准证|蓝卡|担保/i.test(q);

const money = (n: number, cur: string) => { try { return new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n); } catch { return `${cur} ${n}`; } };
const TAIL_VISIT = B("A visitor route does not allow working there, and whether a given passport needs the visa at all depends on the nationality: the source's own list decides. This is what the official sources say, not legal advice.",
  "访客途径不允许在当地工作；某一护照是否需要签证取决于国籍，以官方来源的名单为准。以上内容来自官方来源，不构成法律意见。");
const TAIL_TRIP = B("A short visit doesn't allow working or studying there. This is not legal advice.", "短期访问不允许在当地工作或学习。以上内容不构成法律意见。");
const TAIL_PARTNER = B("Nothing goes to the partner or the agency until you approve it. This is what the official sources say, not legal advice.", "未经您批准，不会向合作机构或主管部门递交任何材料。以上内容来自官方来源，不构成法律意见。");
const TAIL = B("I can prepare the documents and track each step, and nothing is filed until you approve it. This is what the official sources say, not legal advice.",
  "我可以准备材料并跟进每一步，未经您批准不会提交任何申请。以上内容来自官方来源，不构成法律意见。");

/* What a passport needs for a short visit, said before any route (2026-12-24: "whether a given passport needs the visa at
   all depends on the nationality" was the whole answer to "do I need a visa for France with a US passport"). The same rule
   as the /visas page and its checkout (src/visas/need.ts answerFor), over the library's own routes. */
const NEED = NEED_FILE as NeedTable & { source: string };
const RECORD: Cite = { title: "Public record of entry rules (Passport Index dataset)", url: "https://github.com/ilyankou/passport-index-dataset", read: NEED.read[1] };
const RECORD_SAYS = B("This comes from the public record of entry rules, the same in January 2025 and December 2026. Rules can change, so look at the government's own page before booking.",
  "以上依据公开的入境规定记录，2025 年 1 月与 2026 年 12 月两次一致。规定可能变化，预订前请再查看政府官方页面。");
const RECORD_FORM = B("Some countries also ask every visitor for a free arrival form online.", "有些国家还要求所有旅客在线填写免费的入境申报。");
/** gov: the government's own words, in the record's place where they settle the trip. card: the form this passport fills in
 *  online before landing, visa or none (src/visas/arrival.ts). */
export type VisitNeed = { answer: Answer<NeedRoute & { opt?: VisaOption }>; say: Bi; record: boolean; list: boolean; page?: string; named: VisaOption[]; gov?: GovSays; card?: ArrivalCard; held?: { by: VisaHeld[]; names: Bi; say: Bi; url: string } };
/** "a US visa", "my green card", "申根签证": a visa the traveler already has, when the question also names somewhere to go. Any but the
 *  United States' has to be said to be had ("I have a Chinese passport and a Schengen visa"): "a Japanese visa and a Korean visa"
 *  is somebody asking for two. What is needed, got or applied for is never had. */
const ZH_PLACE = "(?:美[国國]|申根|欧盟|歐盟|英[国國]|加拿大|日本|澳大利[亚亞]|澳洲|爱尔兰|愛爾蘭|[韩韓][国國])", EN_PLACE = "(?:u\\.?s\\.?(?:a\\.?)?|american|schengen|eu|european|u\\.?k\\.?|british|canadian|japanese|australian|irish|korean)";
// "a US or Schengen visa", "美国或申根签证" name two
const visaOf = (en: string, zh: string) => new RegExp(`\\b(?:an?\\s+|my\\s+)?(?:valid\\s+)?(?:multiple[- ]entry\\s+)?(?:${en})\\s+(?:(?:tourist|visitor|student|work|multiple[- ]entry|b1\\/?b2|f-?1|h-?1b|l-?1|j-?1|o-?1)\\s+)?visas?\\b|\\b(?:an?\\s+|my\\s+)?(?:valid\\s+)?(?:${en})\\s*(?:or|nor|/)\\s*(?=${EN_PLACE}\\s+visas?\\b)|${zh}`, "gi"), ZH_KIND = "的?(?:有效|旅游|旅遊|商务|商務|学生|學生|工作|多次)?[签簽][证證]";
const HELD_SAID: [VisaHeld, RegExp][] = [
  ["US", visaOf("u\\.?s\\.?(?:a\\.?)?|united states|american", `\\bgreen[ -]?cards?\\b|美[国國]${ZH_KIND}|美[国國](?:或者?|、)(?=${ZH_PLACE}${ZH_KIND})|美[签簽]|[绿綠]卡`)],
  ["SCH", visaOf("schengen|eu|european", `(?:申根|欧盟|歐盟)(?:国家|國家)?${ZH_KIND}|申根(?:或者?|、)(?=${ZH_PLACE}${ZH_KIND})|申根[签簽]`)],
  ["GB", visaOf("u\\.?k\\.?|british|united kingdom", `英[国國]${ZH_KIND}|英[签簽]`)],
  ["CA", visaOf("canadian|canada", `加拿大${ZH_KIND}|加[签簽]`)],
  ["JP", visaOf("japanese|japan", `日本${ZH_KIND}|日[签簽]`)],
  ["AU", visaOf("australian|australia", `澳(?:大利亚|大利亞|洲)${ZH_KIND}|澳[签簽]`)],
  ["IE", visaOf("irish|ireland", `(?:爱尔兰|愛爾蘭)${ZH_KIND}`)],
];
const HAD = /\b(?:have|has|hold|holds|holding|got|with|on)\b[^.?!]{0,60}$|[有持拿][^。？！?!]{0,12}$/i, SOUGHT = /\b(?:needs?|get|getting|appl(?:y|ying)(?:\s+for)?|requires?|want)\s*$|(?:需要|要|办|辦|办理|辦理|申请|申請|用)$/i;
/* A visa named is not a visa had (2026-12-25, bug hunt): "I don't have a US visa", "my US visa was refused" and "没有美国签证" were
   told theirs takes the place of Mexico's. What stands right before it and right after it says which. */
const EN_FROM = `${EN_PLACE}(?:\\s+visas?)?\\s*(?:,\\s*)?(?:or|nor|and|,|/)`;
const FILL_EN = `(?:(?:a|an|any|my|the|our|me|us|him|her|them|on|valid|current|either|such|even|yet|ever|longer|actually|currently|multiple[- ]entry|\\d+[- ]years?|b1\\/?b2|tourist|visitor|to|for|have|having|had|has|hold|holding|got|get|gotten|getting|own|carry|possess|receive[sd]?|one|of|${EN_FROM})\\s+){0,6}`;
const NONE_BEFORE = new RegExp(`(?:\\b(?:no|not|never|nor|neither|without|lack(?:s|ing)?|refused|denied|rejected)|n['’]t|\\b(?:do|does|did|ca|wo|is|was|has|have|had|are|were|would|could)nt)\\s+${FILL_EN}$|\\b(?:none|nobody|no one)\\b[^.?!,;]{0,30}$`, "i");
const OPEN_BEFORE = new RegExp(`\\b(?:expired|lapsed|revoked|cancell?ed|old|previous|former|overstayed|pending|appl(?:y|ied|ies|ying)|waiting|wait|need(?:s|ed)?|want(?:s|ed)?|planning|hoping|going to|trying|used to|(?:was|were) on|lost|renew(?:ing)?|get|getting|(?<!(?:have|has|['’]ve|['’]s)\\s)had|application|interview|appointment)\\s+${FILL_EN}$`, "i");
// "I have a US visa. It expired last year": the next sentence is still about it
const AFTER = "^(?:\\s+stamp)?[\\s,(]*(?:[.;]\\s*(?=(?:it|but|that|they)\\b))?(?:(?:from|of|issued in)\\s+\\d{4}\\s+)?";
const NONE_AFTER = new RegExp(`${AFTER}(?:(?:that|which|it|but|has|have|had|got|get|gets|is|was|were|just|already|recently|been|application|request|interview)\\s+)*(?:refused|denied|rejected|refusal|denial|rejection|revoked|cancell?ed)\\b|^\\s*[:?]\\s*no\\b(?!\\s+\\w)`, "i");
const OPEN_AFTER = new RegExp(`${AFTER}(?:(?:(?:that|which|it|but|and|has|have|had|is|was|just|already|recently|since|been|it['’]s|still|now)\\s+)*(?:expired|lapsed|ran out|lost|stolen|invalid|void|pending|in process|processing|under review|application|interview|appointment|no longer (?:valid|good))\\b|(?:(?:it|but|that|which)\\s+)*(?:is|was|has|does|did)(?:n['’]?t| not)\\s+(?:(?:yet|been|currently|even|actually)\\s+)*(?:valid|approved|issued|ready|arrived|come|granted|current)\\b)`, "i");
const NONE_BEFORE_ZH = new RegExp(`(?:没有?|沒有?|[無无]|未|不(?:持有?|具有?|拥有|擁有))(?:持有?|拥有|擁有|拿到|取得|获得|獲得|办过|辦過|办|辦|任何|有效期内的?|有效期內的?|有效的?|过|過|长期|長期|十年|多次|往返|的|${ZH_PLACE}(?:[签簽][证證]?)?(?:或者?|和|、|及|跟|[与與]|也)|\\s){0,4}$`);
const OPEN_BEFORE_ZH = /(?:申[请請]|[办辦]理?|等待?|想要?|打算|准[备備]|需要?|要|必[须須]|[过過]期的?|失效的?|作[废廢]的?|[续續])(?:持?有|拿|一个|一個|个|個|的|到|去|中|了|十年|多次|往返|\s){0,3}$/;
const HELD_AFTER_ZH = /^[^，。,；;？?！!]{0,4}(?:没有?|沒有?|未|不会|不會)(?:[过過]期|到期|失效)/;
const NONE_AFTER_ZH = /^(?:[\s，,]*[^，。,；;？?！!]{0,4}(?:被拒|拒[签簽]|被[注註][销銷]|被取消|被吊[销銷]|没了|沒了|没有了|沒有了|没过(?!期)|沒過(?!期))|\s*(?:也|都|[还還])?(?:没有|沒有)(?=[\s，。,；;？?！!]|$))/;
const OPEN_AFTER_ZH = /^[\s，,（(]*(?:但是|但|不过|不過|可是|是|也|都|已[经經]?|早就?|[刚剛]|就|前年|去年|上个月|上個月)*(?:[过過]期|失效|[无無]效|不在有效期|不再有效|作[废廢]|到期了|[还還][没沒在]|尚未|没下来|沒下來|没批|沒批|正在|在[办辦]|申[请請]中|[办辦]理中|[审審]理中|待批)/;
const OTHER_CARD = /\b(?:e\.?u\.?|european|canadian|mexican|german|uk|austrian|[a-z]+(?:ese|ish))\s+$/i, OTHER_CARD_ZH = /(?:[^\s，。,；;？?！!美]{1,4}[国國](?:的|永久居留)?|欧盟的?|歐盟的?)$/;
/** had: in hand. no: they say there is none, or it was refused. open: expired, applied for, or another country's green card, so
 *  nothing is said to be in hand. */
export type VisaSaid = "had" | "no" | "open";
/** What a question says of the visas it names, and the question without them. A visa only asked for ("do I need a Schengen visa?")
 *  is where they are going, and stays in it. */
export function visasSaid(q: string): { had: VisaHeld[]; no: VisaHeld[]; rest: string } {
  const at: { v: VisaHeld; i: number; end: number; t: string; said: VisaSaid | "sought" | null; chain: number; sure: boolean }[] = [];
  for (const [v, re] of HELD_SAID) for (const m of q.matchAll(re)) at.push({ v, i: m.index!, end: m.index! + m[0].length, t: m[0], said: null, chain: 0, sure: false });
  at.sort((a, b) => a.i - b.i);
  at.forEach((x, k) => {
    const zh = /[\u4e00-\u9fff]/.test(x.t), before = q.slice(0, x.i), after = q.slice(x.end, x.end + 90), last = at[k - 1];
    x.chain = k;
    const other = /green|卡$/i.test(x.t) && (zh ? OTHER_CARD_ZH : OTHER_CARD).test(before);
    const ended = zh ? (HELD_AFTER_ZH.test(after) ? null : NONE_AFTER_ZH.test(after) ? "no" : OPEN_AFTER_ZH.test(after) ? "open" : null) : NONE_AFTER.test(after) ? "no" : OPEN_AFTER.test(after) ? "open" : null;
    const kept = zh && HELD_AFTER_ZH.test(after);
    // "no US visa or green card", "没有美签和绿卡": the second is said with the first, and what ends the second ends the first
    if (last && /^\s*(?:or|nor|and|\/|,|或者?|和|、|及|跟|[与與]|也)?\s*$/i.test(q.slice(last.end, x.i)) && !other && !/^my\b/i.test(x.t)) {
      x.chain = last.chain; x.said = ended ?? last.said; x.sure = last.sure;
    } else if (kept) x.said = "had";
    else if (ended === "no" || (zh ? NONE_BEFORE_ZH : NONE_BEFORE).test(before)) x.said = "no";
    else if (ended || other) x.said = "open";
    else if (SOUGHT.test(before)) x.said = "sought";
    else if ((zh ? OPEN_BEFORE_ZH : OPEN_BEFORE).test(before)) x.said = "open";
    else if (x.v === "US" || HAD.test(before)) { x.said = "had"; x.sure = HAD.test(before.slice(-24)); }
    if (ended) for (const y of at.slice(0, k)) if ((y.chain === x.chain || (k > 0 && y === last && /^\s*(?:and|or|和|、)\s+(?:my\s+)?$/i.test(q.slice(y.end, x.i)))) && y.said === "had" && (y.chain === x.chain || !y.sure)) y.said = ended;
  });
  const out = (on: (x: (typeof at)[number]) => boolean) => { let s = "", i = 0; for (const x of at) { if (x.i < i) continue; s += q.slice(i, x.i) + (on(x) ? " " : x.t); i = x.end; } return s + q.slice(i); };
  const said = (x: (typeof at)[number]) => x.said === "had" || x.said === "no" || x.said === "open";
  let rest = out(said);
  // "I'm applying for a US visa. Do I need a visa for Mexico?": another visa is asked about, so the first isn't where they are going
  const applied = (x: (typeof at)[number]) => x.said === "sought" && /(?:\bapplying(?:\s+for)?|正在(?:申[请請]|[办辦]理?))\s*$/i.test(q.slice(0, x.i));
  if (at.some(applied)) { const r = out(x => said(x) || applied(x)); if (/visa|[签簽][证證]/i.test(r) && countryOf(nationalityIn(r).rest)) rest = r; }
  const list = (w: VisaSaid) => [...new Set(at.filter(x => x.said === w).map(x => x.v))], had = list("had");
  return { had, no: list("no").filter(v => !had.includes(v)), rest };
}
export function visitNeed(to: string, from: string, today: string): VisitNeed {
  const held = !!adviserRule(PLACE_AS[to] === "GB" ? "GB" : to, today) || !!NOT_SOLD[to], place = held ? { advise: 1 } : undefined;
  const routes = visaRoutes({ to, today, purpose: "visit" }).map(x => ({ ...visaMarks({ id: x.route.id, name: [x.route.name.en], online: VISA_PORTAL_OF[x.route.id] ? 1 : 0, only: x.route.only?.nationals, notFor: x.route.notFor }, place), opt: x }));
  const a = answerFor({ code: to, routes, advise: place?.advise }, from, NEED), named = [a.r, a.also && (a.st === "free" || (a.also as NeedRoute).sell) ? a.also : null].flatMap(r => r?.opt ? [r.opt] : []);
  const f = visaCountryName(from), F = f.en.replace(/^the /, ""), T = visaCountryName(to), eta = ETA_PAGE[to], days = a.days ? B(`, for up to ${a.days} days`, `，最长可停留 ${a.days} 天`) : B("", "");
  const free = B(`${F} passport holders don't need a visa for a short visit to ${T.en}${days.en}.`, `持${f.zh}护照短期前往${T.zh}无需签证${days.zh}。`);
  const says: Record<string, Bi> = {
    move: B(`${F} passport holders travel freely in ${T.en}: no visa, and the 90-day limit for other visitors doesn't apply.`, `持${f.zh}护照可自由前往${T.zh}：无需签证，其他旅客的 90 天限制也不适用。`),
    free,
    arrival: B(`${F} passport holders can get their visa for ${T.en} on arrival, at the border.`, `持${f.zh}护照可在抵达${T.zh}时在口岸办理落地签证。`),
    eta: B(`${F} passport holders don't need a visa for a short visit to ${T.en}, but they need its online travel authorization${eta ? ` (${eta[0]})` : ""} before they travel${eta ? `, on the government's own site: ${eta[1]}` : ""}.`, `持${f.zh}护照短期前往${T.zh}无需签证，但出行前须在线办理旅行许可${eta ? `（${eta[0]}），在政府官网申请：${eta[1]}` : ""}。`),
    no: B(`The public record of entry rules shows entry to ${T.en} barred or suspended for ${F} passport holders. Ask its embassy before booking anything.`, `公开的入境规定记录显示，${T.zh}禁止或暂停持${f.zh}护照者入境。预订前请先咨询其使馆。`),
    permit: B(`From ${F} to ${T.en} the trip runs on a travel permit, not a visa: ${PERMITS[`${from}>${to}`]?.en ?? ""}.`, `从${f.zh}前往${T.zh}使用的是通行证，而非签证：${PERMITS[`${from}>${to}`]?.zh ?? ""}。`),
    changed: B(`The rule for ${F} passport holders going to ${T.en} changed lately, or isn't on record, so I won't state one from memory. I can read the government's own page for you now.`, `持${f.zh}护照前往${T.zh}的规定最近有变化，或尚无记录，因此我不会凭记忆作答。我可以现在为您查阅政府官方页面。`),
    need: B(`${F} passport holders need a visa before they travel to ${T.en}.${a.r0?.full ? ` Theirs isn't on the government's own list of passports that enter without one.` : ""}${a.r || held ? "" : " I can read the government's own rule, prepare the application on its form and list what goes with it."}`,
      `持${f.zh}护照，出行前须取得${T.zh}签证。${a.r0?.full ? "该国政府公布的免签名单中没有这本护照。" : ""}${a.r || held ? "" : "我可以查阅该国政府的规定，用官方表格备好申请，并列出需要一并提交的材料。"}`),
    auth: B(`${F} passport holders don't need a visa for a short visit to ${T.en}, but they need this authorization before they travel.`, `持${f.zh}护照短期前往${T.zh}无需签证，但出行前须办理以下许可。`),
    own: B(`${T.en.replace(/^the /, "The ")}'s own rules name ${F} passports for this route.`, `${T.zh}的规定中，这一途径适用于${f.zh}护照。`),
  };
  const k = a.st === "own" ? (a.none ? "free" : a.r?.auth ? "auth" : "own") : a.st === null ? (a.needs ? (a.r?.auth ? "auth" : "need") : "changed") : a.move ? "move" : a.st;
  // a list, a route or a page of the government's own is its proof; the rest rests on the record, and says so
  const gov = a.st === "own" || k === "changed" ? null : govSays(NEED, from, to), there = k === "arrival" && (a.r0?.on ?? "").includes("a");
  const record = !a.move && !gov && !there && !["own", "permit", "changed"].includes(k) && !(a.st === "own") && !a.r0?.full;
  const card = k === "no" || k === "permit" ? null : arrivalCard(to, from);
  // a visa somebody may already have that does for this trip: said wherever something would otherwise be applied for
  const by = held || ["free", "move", "no", "permit"].includes(k) ? [] : heldBy(from, to), h = heldSays(from, to, by);
  return { answer: a, say: k === "need" && a.needs === "arr_too" ? B(`${says.need.en} It can usually be had on arrival too.`, `${says.need.zh}通常也可办理落地签证。`) : says[k], record, page: gov ? gov.url : k === "eta" && eta ? eta[1] : (a.r0 ?? (a.st === "own" ? a.r : null))?.opt?.route.url, list: !!a.r0?.full || a.st === "own" || there, named, ...(gov ? { gov } : {}), ...(card ? { card } : {}), ...(h ? { held: { by, names: heldNames(by), say: h.say, url: h.url } } : {}) };
}

export type VisaAnswer = { country: string; from?: string; purpose: Purpose; covered: boolean; text: Bi; texts: Bi[]; sources: Cite[]; routes: string[] };
/** Odelia's answer to a work visa question, from the library alone. home: where the business is, used when the
 *  question names no country. covered false: the country has no verified route, and the text says so. */
export function visaAnswer(q: string, o: { home?: string; today?: string } = {}): VisaAnswer | null {
  // "Georgia" alone is both a country and a US state (2026-12-04, the end-to-end test): answer both, the US state first
  // (these customers' own country, src/visas/countries.ts), unless the question says which (Atlanta, the US, Tbilisi, 格鲁吉亚)
  if (/\bgeorgia\b/i.test(q) && !/\b(atlanta|savannah|augusta|u\.?s\.?a?\.?|united states|america|state of georgia|tbilisi|batumi|caucasus|(country|republic) of georgia)\b|美国|佐治亚|格鲁吉亚|,\s*GA\b/i.test(q)) {
    const ge = visaAnswer(q.replace(/\bgeorgia\b/gi, "Georgia (the country) Tbilisi"), o), us = visaAnswer(q.replace(/\bgeorgia\b/gi, "Atlanta, GA"), o);
    if (ge && us) {
      const head = (a: VisaAnswer, en: string, zh: string) => B(`${en}\n\n${a.text.en}`, `${zh}\n\n${a.text.zh}`);
      const g = head(ge, "If you mean Georgia the country:", "如果您指的是格鲁吉亚（国家）："), u = head(us, "If you mean the US state of Georgia:", "如果您指的是美国佐治亚州：");
      return { ...ge, text: B(`${u.en}\n\n${g.en}`, `${u.zh}\n\n${g.zh}`), texts: [u, g], sources: [...us.sources, ...ge.sources], routes: [...us.routes, ...ge.routes], covered: ge.covered || us.covered };
    }
  }
  const today = o.today ?? new Date().toISOString().slice(0, 10);
  // "a Chinese passport and a US visa, to Mexico": the visa is something they have, not where they are going
  const said = visasSaid(q), bare = nationalityIn(said.rest), else_ = said.rest !== q && !!countryOf(bare.rest), has = else_ ? said.had : [], nat = else_ ? bare : nationalityIn(q);
  const to = countryOf(nat.rest) ?? (o.home ? countryOf(o.home) : undefined);
  if (!to) return null;
  const purpose = purposeOf(q), visit = purpose === "visit";
  const name = visaCountryName(to), all = visaRoutes({ to, from: nat.code, today, purpose });
  // the passport is known: whether it needs one comes first, and only that passport's own route is named
  const need = visit && nat.code && nat.code !== to ? visitNeed(to, nat.code, today) : undefined, opts = need ? need.named : all;
  const joined = (texts: Bi[]) => ({ texts, text: { en: texts.map(t => t.en).join("\n\n"), zh: texts.map(t => t.zh).join("\n\n") } });
  // what every visitor fills in before landing, and what the answer rests on: the government's own words, or the record
  const card = need?.card ? [B(`Before landing: ${need.card.say.en} The form: ${need.card.url}`, `落地前：${need.card.say.zh}填写网址：${need.card.url}`)] : [];
  const rests = need?.gov ? [need.gov.say] : need?.record ? [need.card ? RECORD_SAYS : B(`${RECORD_SAYS.en} ${RECORD_FORM.en}`, RECORD_SAYS.zh + RECORD_FORM.zh)] : [];
  // somebody who says they have none, or that it was refused, isn't told what that one would do
  const might = need?.held?.by.filter(v => !else_ || !said.no.includes(v)) ?? [], would = nat.code && might.length ? heldSays(nat.code, to, might) : null;
  const heldPage = (url?: string): Cite[] => url ? [{ title: `${name.en.replace(/^the /, "The ")}: on a visa already held`, url }] : [];
  const govPage: Cite[] = [...(need?.gov ? [{ title: `${name.en.replace(/^the /, "The ")}: the government's page`, url: need.gov.url }] : []), ...heldPage(would?.url)];
  // they said they have one, and it does for this trip: that is the answer, and nothing is offered. One given for this very place first
  const own = visit && nat.code && nat.code !== to ? has.find(v => VISAS_HELD[v].own.includes(to)) : undefined, does = need?.held && nat.code ? heldSays(nat.code, to, has) : null;
  if (own) return { country: to, from: nat.code, purpose, covered: true, ...joined([B(`Your ${VISAS_HELD[own].name.en} is what ${name.en} asks for. Check its dates and how many entries it allows before you book.`, `前往${name.zh}需要的正是${VISAS_HELD[own].name.zh}。订票前请核对有效期和可入境次数。`), ...card]), sources: [], routes: [] };
  if (does) return { country: to, from: nat.code, purpose, covered: true, ...joined([B(`Your ${VISAS_HELD[does.v].name.en} can take the place of a visa for ${name.en}. ${does.say.en}`, `持有${VISAS_HELD[does.v].name.zh}，前往${name.zh}可以不用另办签证。${does.say.zh}`), ...card]), sources: heldPage(does.url), routes: [] };
  if (would) rests.unshift(B(`If you have ${heldNames(might).en}, you may not need this one. ${would.say.en}`, `如果您持有${heldNames(might).zh}，可能不需要另办签证。${would.say.zh}`));
  // the rule moved, or no record has it: nothing is answered at once; the government's page is read first
  if (need?.answer.st === "changed") return { country: to, from: nat.code, purpose, covered: false, ...joined([need.say, ...card]), sources: [], routes: [] };
  if (!all.length) {
    const text = visit
      ? B(`I haven't verified ${name.en}'s visitor visa at the government's own source yet, so I won't state one from memory. I can research the official pages for you now.`, `我尚未在${name.zh}政府的官方来源核实其访客签证，因此不会凭记忆作答。我可以现在为您查阅官方页面。`)
      : B(`I haven't verified ${name.en}'s work visa routes at the government's own source yet, so I won't state one from memory. I can research the official pages for you now.`, `我尚未在${name.zh}政府的官方来源核实其工作签证途径，因此不会凭记忆作答。我可以现在为您查阅官方页面。`);
    return { country: to, from: nat.code, purpose, covered: false, ...joined([...(need ? [need.say, ...card, ...rests] : []), text]), sources: govPage, routes: [] };
  }
  const n = opts.length;
  const lead = need ? need.say : visit
    ? B(`For a short visit to ${name.en} (meetings, a trade show, travel), ${n === 1 ? "this is the visitor route" : `these are the ${n} visitor routes`} I have verified at the government's own source.`, `短期访问${name.zh}（会议、展会、旅行），以下是我已在政府官方来源核实的 ${n} 条访客途径。`)
    : B(`For an employee who will work in ${name.en}, ${n === 1 ? "this is the work visa route" : `these are the ${n} work visa routes`} I have verified at the government's own source.`, `员工赴${name.zh}工作，以下是我已在政府官方来源核实的 ${n} 条工作签证途径。`);
  const para = (x: VisaOption): Bi => {
    const v = x.route, fee = x.fee ? B(` Government fee: ${money(x.fee.amount, x.fee.currency)}.${x.fee.note ? " " + x.fee.note.en : ""}`, `政府规费：${money(x.fee.amount, x.fee.currency)}。${x.fee.note?.zh ?? ""}`) : B("", "");
    return B(`${v.short}: ${v.who.en} ${v.employer.en}${fee.en}${x.takes ? " " + x.takes.text.en : ""}${v.only && !need ? " " + v.only.text.en : ""}`,
      `${v.name.zh}：${v.who.zh}${v.employer.zh}${fee.zh}${x.takes?.text.zh ?? ""}${need ? "" : v.only?.text.zh ?? ""}`);
  };
  const adv = visit ? undefined : adviserRule(to, today);
  const texts = [lead, ...opts.map(para), ...card, ...rests, ...(adv ? [B(`${adv.text.en} ${handling(to, today).text.en}`, `${adv.text.zh}${handling(to, today).text.zh}`)] : []), need ? TAIL_TRIP : visit ? TAIL_VISIT : adv ? TAIL_PARTNER : TAIL];
  const sources: Cite[] = [...opts.map(x => ({ title: `${x.route.short}: ${x.route.agency.en}`, url: x.route.url, quote: x.route.proof.quote, read: x.seen })),
    ...(need && !opts.length && need.answer.r0?.opt ? [{ title: `${need.answer.r0.opt.route.short}: ${need.answer.r0.opt.route.agency.en}`, url: need.answer.r0.opt.route.url, quote: need.answer.r0.opt.route.proof.quote, read: need.answer.r0.opt.seen }] : []), ...govPage, ...(need && (need.record || need.answer.move) ? [RECORD] : []),
    ...(adv ? [{ title: "Who may give immigration advice", url: adv.url, quote: adv.proof.quote, read: current(adv.proof, today) }] : [])];
  return { country: to, from: nat.code, purpose, covered: true, ...joined(texts), sources, routes: opts.map(x => x.route.id) };
}
