import type { Application } from "./model";
import { B, type Bi } from "./bi";

/* Each license is a thing from the shop's own world: a cash register for the seller's permit, a hard hat for the building
   permit, a fire engine for the fire inspection. Our own 3D objects (scripts/art/emoji), the ones the website's pages use,
   packed in one picture for the app (src/ob.webp, `python3 scripts/art/emoji/pack.py <folder> src/ob.webp app`, in this order).
   The founder, 2026-12-26: "Make app after login with odelia 100,000x better. Make ui 100,000x better". What stood here was
   a row of small pages with blue bars and no names: what each one was took a press to find out. */

/** The picture's order, seven to a row: a name's place in this list is its place in the picture. */
export const OBS = [
  "badge", "register", "clock", "cloche", "kitchen", "noodles", "frame",
  "hardhat", "shopsign", "truck", "wine", "smokes", "stamp", "flask",
  "passport", "binder", "hall", "map", "door", "mic", "parcel",
  "foodtruck", "umbrella", "clipboard", "invoice", "lock", "school", "dog",
  "suitcase", "house", "store", "stores", "magnifier", "calendar", "envelope",
  "bubble", "phone", "tag", "report", "cabinet", "headset", "gear",
  "coffee", "boba", "croissant", "pantry", "palette", "sprout", "gavel",
] as const;
export type ObName = (typeof OBS)[number];

/** Which thing a license is, read from its English name: the first line that fits. The world's names too: a terrace permit in
 *  Paris, a Gewerbeanmeldung, a one-stop portal in Chengdu (`npm run test:home` reads every form Placetta holds). */
const KIND: [RegExp, ObName][] = [
  [/\bEIN\b|\bITIN\b|employer identification|taxpayer identification/i, "badge"],
  [/trade ?mark|service mark|copyright|^stamp /i, "stamp"],
  [/patent/i, "flask"],
  [/visas?\b|passport|\bESTA\b|\bETA\b|immigra|work permit|residence permit|entry permit|travel authori[sz]ation|non-resident workers/i, "passport"],
  [/liquor|alcohol|\bwine\b|\bbeer\b|spirits|\bABC\b|tied-house|statement re: residences/i, "wine"],
  [/seller'?s permit|sales (and use |& use |and service )?tax|use tax|resale|transaction privilege|excise tax permit|\bVAT\b|\bGST\b|\bIVA\b|\bTVA\b/i, "register"],
  [/worker'?s'?.? comp|insurance (policy|certificate|cover)|liability insurance|surety|\bbond\b/i, "umbrella"],
  [/payroll|withholding|unemployment|commercial employers|employer|\bwage|disability benefits|pension|pre-hiring|social (security|insurance)|compensation fund|insurance and housing fund|(new|departing) employee|list of employees/i, "clock"],
  [/insurance/i, "umbrella"],
  [/food (handler|protection|safety|manager|staff|hygiene training)|certified food|food worker|allergen|infection protection/i, "cloche"],
  [/plan (check|review)|kitchen|\bhood\b|grease/i, "kitchen"],
  [/tobacco|\bvap(e|or)|cigar|smok(e|ing)/i, "smokes"],
  [/food truck|mobile food|vend(or|ing)|\bcart\b/i, "foodtruck"],
  [/health (permit|department|inspection)|\bfoods?\b|catering|restaurant (permit|licen[cs]e)|sanitation|sanitary|hygiene/i, "noodles"],
  [/milk|confection|\bfruit\b|sushi|oyster|shellfish|bottled drink/i, "pantry"],
  [/terrace|sidewalk|pavement|outdoor|patio|tables (and chairs )?(outside|on the street)|street use|seating/i, "coffee"],
  [/\bfire\b|hazardous materials|sprinkler|civil protection/i, "truck"],
  [/\bsigns?\b|signage|signboard|banners|awning/i, "shopsign"],
  [/stormwater|\bair (quality|permit|plan)|emitting|wastewater/i, "sprout"],
  [/build(ing|-out)|construction|tenant improvement|electrical|plumbing|mechanical|demolition|encroachment|works permit/i, "hardhat"],
  [/occupancy|change of use|place of assembly|notice (of operation|to start)|opening (notice|declaration)|operating permit/i, "door"],
  [/zoning|land use|conditional use|site plan|planning|coastal|use (approval|permit)|formula retail/i, "map"],
  [/music|entertainment|dance|cabaret|karaoke|performance/i, "mic"],
  [/auction/i, "gavel"],
  [/repair (shop|dealer)|motor vehicle|automotive/i, "gear"],
  [/label|proposition 65/i, "tag"],
  [/import|customs|prior notice|\bentry\b|packaging|\bEPR\b|FDA|facility registration|product safety|deforestation|lacey|safety standard|tip-over|flammab/i, "parcel"],
  [/cosmetic|laborator|chemical|medic(al|ine)|drug|pharmac|clinic/i, "flask"],
  [/fictitious|assumed name|trade name|\bDBA\b/i, "tag"],
  [/one-stop portal|government portal/i, "hall"],
  [/articles|incorporat|organization|formation|corporat|limited liability|\bLLC\b|foreign (qualif|investment)|statement of information|annual (report|accounts)|registered agent|good standing|beneficial owner|(company|companies|commercial|trade|enterprise|branch|business) (or branch )?(register|registration|creation|establishment|house|deed)|companies house|confirmation statement|limited company|entity classification|notary|enterprises registration|out-of-state|annual return|registered (office|seat)|company setup|register a (branch|non-|move)|significant controllers|departing director|business (identification )?number/i, "binder"],
  [/extension of time|change of address/i, "calendar"],
  // abroad (2026-12-29): an investor's report to a central bank, a company's name held, a factory's consent to operate
  [/foreign (direct )?(shareholder|invest)|branch of a foreign company|set up a (private )?company|company name/i, "binder"],
  [/pollution|environmental (clearance|commitment|consent)/i, "sprout"],
  [/online store|online and mail order|mail order sales/i, "parcel"],
  [/factory completion/i, "hardhat"],
  [/new hire|\bworkplace\b/i, "clock"],
  [/serving manager/i, "wine"],
  [/inspection/i, "clipboard"],
  [/child|school|tutoring|education/i, "school"],
  [/\bpets?\b|animal|\bdog\b|kennel/i, "dog"],
  [/hotel|lodging|short.term rental/i, "suitcase"],
  [/privacy|data protection|cyber|alarm|electronic signature/i, "lock"],
  [/poster|labor law notice/i, "clipboard"],
  [/\btax(payer|es)?\b|\bfees?\b|business rates/i, "invoice"],
  [/licen[cs](e|ing)|permit|certificat|regist(er|ration|ry)|approval|authori[sz]ation|dealer/i, "frame"],   // whatever else hangs on the wall
];
/** The words the first lines read too well: a business tax certificate is a license on the wall, not a bill. */
const WALL = /business (tax|licen[cs]e|registration) (certificate|receipt)|business licen[cs]e|local business tax/i;
type Named = Pick<Application, "name"> & Partial<Pick<Application, "agency">>;
export const obOf = (a: Named): ObName => (WALL.test(a.name.en) ? "frame" : KIND.find(([re]) => re.test(a.name.en))?.[1]) ?? "clipboard";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The names people already use for what has a long one. */
const KNOWN: [RegExp, Bi][] = [
  [/\bEIN\b|employer identification number/i, B("EIN", "EIN 税号")],
  [/\bITIN\b|individual taxpayer identification/i, B("ITIN", "ITIN 税号")],
  [/registration form for commercial employers/i, B("Employer payroll tax", "雇主工资税登记")],
  [/^trademark:/i, B("Trademark", "商标")],
  [/food (protection|safety) manager/i, B("Food safety manager", "食品安全经理")],
  [/formula retail/i, B("Chain store affidavit", "连锁店声明书")],
];
/** Where a long name goes on to say for whom, where or how: what stands before it is what the thing is. */
const TAIL = /[:：;,]\s|\s(?:for|in|with|at|on|to|through|by|before|every|from|filed|registered|under)\s/i;
const STATES = "Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming";
/** A license's name without the place it begins with, when its agency says that place: "Chicago retail food establishment
 *  license", from the City of Chicago, is a retail food establishment license. */
function noPlace(en: string, agency: string): string {
  const W = "[\\p{Lu}][\\p{L}'.-]*", at = [...agency.matchAll(new RegExp(`(?:City|County|Town|Village) of (${W})(?: (${W}))?|(?:(${W}) )?(${W}) (?:City|County)\\b`, "gu"))].flatMap(m => [m[2] && `${m[1]} ${m[2]}`, m[1], m[3] && `${m[3]} ${m[4]}`, m[4]]).filter((x): x is string => !!x);
  const said = new RegExp(`^(?:${[...at.map(x => x.replace(/[.]/g, "\\.")), ...(new RegExp(`\\b(?:${STATES})\\b`).test(agency) ? [STATES] : [])].join("|") || "(?!)"})(?: (?:City|County))? (?=\\S+ \\S)`), t = en.replace(/^(?:City|County|Town|Village) of /, "");
  return said.test(t) ? t.replace(said, "") : en;
}
/** A license's name as it fits under its thing, two short lines: what it is, without the form's number, the place or who it's
 *  for. The whole name is what a screen reader says and what stands on the license's own page. */
export function brief(a: Named): Bi {
  const known = KNOWN.find(([re]) => re.test(a.name.en)); if (known) return known[1];
  const zh = a.name.zh.replace(/\s*[（(][^（）()]*[）)]/g, "").trim() || a.name.zh;
  let en = a.name.en.replace(/\s*\([^()]*(?:\([^()]*\)[^()]*)*\)/g, "").replace(/^(application|registration form|form|request) (for|to) (an? |the )?/i, "")
    .replace(/^.*\b(business) (registration|tax|licen[cs]e)( certificate| receipt)?$/i, (_, w: string, k: string, c: string) => `${w} ${k}${k.toLowerCase() === "tax" ? c ?? "" : ""}`)
    .replace(/^certified (?=food)/i, "").replace(/^food (facility|establishment|enterprise|service) (?=\S+ \S+)/i, "").replace(/workers' compensation insurance/i, "Workers' comp").replace(/\s+application$/i, "").replace(/,\s+\p{Lu}[^,]*$/u, "").trim();
  if (en.length > 24 && a.agency) en = noPlace(en, a.agency.en);
  // a short one keeps "to operate"; a long one stops where it begins to say for whom, and never after a single word
  for (let m; en.length > 24 && (m = TAIL.exec(en)) && /\S\s+\S/.test(en.slice(0, m.index).trim());) en = en.slice(0, m.index).trim();
  en = en.replace(/\s+(for|in) (the|your|a|an|staff|new|[A-Z][a-z]+)\b.*$/, "").replace(/\s+registration$/i, m => (a.name.en.length > 26 && /\S\s+\S+\s+registration$/i.test(en) ? "" : m)).trim();
  while (/\s(of|and|or|the|an?)$/i.test(en)) en = en.replace(/\s\S+$/, "");
  return B(cap(en || a.name.en), zh);
}
/** A Chinese name that takes two lines ends the first between two words, 食品从业 and 人员卡, never inside one (食品从 and 业人员卡 was
 *  how it stood): a place to break, unseen, before each word of two characters or more, as the browser finds them. */
let words: Intl.Segmenter | null | undefined;
export function byWords(s: string): string {
  if (words === undefined) words = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("zh", { granularity: "word" }) : null;
  return words && /[\u3400-\u9fff]/.test(s) ? [...words.segment(s)].map((w, i) => (i && w.segment.length > 1 ? "\u200b" : "") + w.segment).join("") : s;
}
/** The names of a row, each told from the others: two stores' sign permits say which store, and what still reads the same
 *  goes by its full name. */
export function briefs(apps: (Named & { id: string })[], stores: { name: Bi; apps?: string[] }[] = []): Map<string, Bi> {
  const out = new Map(apps.map(a => [a.id, brief(a)])), twice = () => { const n = new Map<string, number>(); for (const x of out.values()) n.set(x.en, (n.get(x.en) ?? 0) + 1); return apps.filter(a => n.get(out.get(a.id)!.en)! > 1); };
  for (const a of twice()) { const s = stores.find(x => x.apps?.includes(a.id)), x = out.get(a.id)!, at = (t: string) => /^[\u3400-\u9fff]{2,}/.exec(t)?.[0] ?? t.split(/[,，]/)[0].trim(); if (s) out.set(a.id, B(`${x.en}, ${at(s.name.en)}`, `${at(s.name.zh)}${/^[A-Za-z0-9]/.test(x.zh) || /[A-Za-z0-9.]$/.test(at(s.name.zh)) ? " " : ""}${x.zh}`)); }
  for (const a of twice()) out.set(a.id, a.name);
  return out;
}
