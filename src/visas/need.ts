/* Whether a passport needs a visa for a short visit somewhere, before anything is offered for a fee. The table is
   src/visas/need.json (scripts/visa-need.mjs: two public records of entry rules, January 2025 and now, where they agree).
   A government's own list wins over it (a route's `only`, src/visas/routes.ts), and a list that is complete (FULL)
   answers for every passport: on it, or a visa. The page (site/visas.js ANSWER) and the checkout (supabase/functions/
   visa/order.ts) follow answerFor below; scripts/visas-page-test.mjs checks the page's copy against it on every pair. */
import { B, type Bi } from "../bi.ts";

/** free: no visa. arrival: given at the border. evisa, eta: applied for online first. visa: an embassy's. no: this
 *  passport isn't admitted. changed: the two records disagree, so the rule moved lately. permit: not a visa at all, a
 *  travel permit between the mainland, Hong Kong, Macau and Taiwan. */
export type Need = { k: "free" | "arrival" | "evisa" | "eta" | "visa" | "no" | "changed" | "permit"; days?: number };
export type NeedTable = { read: string[]; days: Record<string, number>; pass: string; to: Record<string, string>; as?: Record<string, string>; place?: Record<string, string>; eea?: string[]; permit?: Record<string, string[]> };

/** Whose passport the people of a place hold: a Greenlander's is Danish, a Jerseyman's British. */
export const PASSPORT_AS: Record<string, string> = { AW: "NL", BQ: "NL", CW: "NL", SX: "NL", FO: "DK", GL: "DK", AX: "FI", PF: "FR", NC: "FR", GG: "GB", JE: "GB", IM: "GB" };

/** Places whose entry rules are another's: Greenland and the Faroes admit whom Denmark admits, and Jersey, Guernsey and
 *  the Isle of Man whom the United Kingdom does (one UK visa or ETA covers all four); Puerto Rico and the US Virgin
 *  Islands are the United States at the border. The Caribbean Netherlands, France's overseas territories, Guam and the
 *  Northern Marianas keep lists of their own, so they are not here. */
export const PLACE_AS: Record<string, string> = { FO: "DK", GL: "DK", AX: "FI", GG: "GB", JE: "GB", IM: "GB", PR: "US", VI: "US" };

/** The online authorization a visitor who needs no visa applies for, and that government's own page for it. */
export const ETA_PAGE: Record<string, [string, string]> = {
  US: ["ESTA", "https://esta.cbp.dhs.gov/"], PR: ["ESTA", "https://esta.cbp.dhs.gov/"], VI: ["ESTA", "https://esta.cbp.dhs.gov/"], CA: ["eTA", "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta.html"],
  AU: ["ETA or eVisitor", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601"], NZ: ["NZeTA", "https://www.immigration.govt.nz/"],
  LK: ["ETA", "https://eta.gov.lk/"],
  GB: ["ETA", "https://www.gov.uk/eta"], GG: ["UK ETA", "https://www.gov.uk/eta"], JE: ["UK ETA", "https://www.gov.uk/eta"], IM: ["UK ETA", "https://www.gov.uk/eta"],
};

/** Trips a government's own page settles where the two readings of the record don't: `c` the letter it gives them
 *  (scripts/visa-need.mjs), taken only while the record's latest reading says that too, or still says `was`. The page and
 *  Odelia give these words and this page in the record's place. The first five were read on 2026-12-24 in the search engine's copy. */
export type GovSays = { c: string; was?: string; say: Bi; url: string };
export const GOV_SAYS: Record<string, GovSays> = {
  // the record still calls it a visa on arrival; the Department of Immigration and Emigration's notice of May 25, 2026 and its
  // embassy in Muscat's of August 16, 2026 both ask every visitor for the ETA before the trip
  "*>LK": { c: "t", was: "a", say: B("Sri Lanka's Department of Immigration and Emigration asks for the ETA before you travel. For tourists from 40 countries it is free.", "斯里兰卡移民局要求旅客在出行前取得 ETA。其中 40 个国家的游客免费。"), url: "https://eta.gov.lk/" },
  "CN>PH": { c: "D", say: B("The Philippines' foreign ministry: since January 16, 2026 Chinese nationals enter without a visa for up to 14 days.", "菲律宾外交部：自 2026 年 1 月 16 日起，中国公民可免签入境，停留不超过 14 天。"), url: "https://tokyo.philembassy.net/consular-section/services/visa/visa-free-entry-for-temporary-visits/" },
  "IN>PH": { c: "D", say: B("The Philippines' foreign ministry: Indian nationals enter without a visa for 14 days, for tourism. It can't be extended.", "菲律宾外交部：印度公民可免签入境旅游 14 天，不得延期。"), url: "https://dfa.gov.ph/dfa-news/statements-and-advisoriesupdate/36660-visa-free-privileges-for-indian-nationals-entering-the-philippines" },
  // read by Odelia on that government's own page on 2026-12-25 (a trip's reading, docs/VISAS.md), and what today's record says too
  "US>QA": { c: "A", was: "a", say: B("Qatar's Ministry of Interior: United States citizens enter for 90 days without a visa.", "卡塔尔内政部：美国公民可免签入境，停留 90 天。"), url: "https://portal.moi.gov.qa/wps/portal/MOIInternet/departmentcommittees/ganationalborderexpatriateaffairs/" },
  "CN>BR": { c: "B", say: B("Brazil's embassy in Beijing: Chinese citizens visit for tourism or business without a visa, for up to 30 days in a year. Work needs one.", "巴西驻华大使馆：中国公民赴巴西旅游或商务可免签，每年累计停留不超过 30 天。工作须办理签证。"), url: "https://www.gov.br/mre/pt-br/embaixada-pequim/setor-consular-2/novas-regras-de-visto-para-nacionais-chineses-4e2d56fd516c6c118d745df47b7e8bc165b089c4" },
  ...Object.fromEntries(["BR", "TR"].map((f) => [f + ">ID", { c: "0", was: "B", say: B("Indonesia's immigration ministry: since July 3, 2025 travelers on Brazilian and Turkish passports visit without a visa.", "印度尼西亚移民部：自 2025 年 7 月 3 日起，持巴西和土耳其护照者可免签访问。"), url: "https://tribratanews.polri.go.id/article/indonesia-bebaskan-visa-kunjungan-untuk-wna-brasil-dan-turki-per-3-juli-89621" }])),
  ...Object.fromEntries(["BE", "BG", "HR", "CZ", "HU", "LU", "NL", "PL", "RO", "SK", "SI", "CH"].map((f) => [f + ">VN", { c: "0", was: "K", say: B("Vietnam's foreign ministry: citizens of 12 European countries, yours among them, visit without a visa from August 15, 2025 to August 14, 2028.", "越南外交部：自 2025 年 8 月 15 日至 2028 年 8 月 14 日，包括贵国在内的 12 个欧洲国家的公民可免签访问。"), url: "https://mofa.gov.vn/tin-chi-tiet/chi-tiet/viet-nam-mien-thi-thuc-theo-chuong-trinh-kich-cau-phat-trien-du-lich-cho-cong-dan-12-nuoc-bi-bulgaria-croatia-sec-hungary-luxembourg-ha-lan-ba-lan-romania-slovakia-slovenia-va-thuy-sy-57388-595.html" }])),
  "IN>MV": { c: "a", was: "A", say: B("The Maldives gives tourists of every nationality their visa when they land, with nothing to approve before the trip. Fill in its Traveller Declaration in the 4 days before you land.", "马尔代夫为所有国籍的游客办理落地签证，出行前无需审批。请在抵达前 4 天内填写旅客申报表。"), url: "https://www.immigration.gov.mv/visa/tourist-visa" },
  // the same reading, in the search engine's copy of the embassy's page
  "AU>CL": { c: "A", say: B("Chile's embassy in Canberra: since September 17, 2025 Australian citizens need no visa for visits under 90 days.", "智利驻堪培拉大使馆：自 2025 年 9 月 17 日起，澳大利亚公民入境停留少于 90 天无需签证。"), url: "https://www.chile.gob.cl/canberra/visas/visa" },
  ...Object.fromEntries(["US", "CA", "AU"].map((f) => [f + ">BR", { c: "e", say: B("Brazil's foreign ministry: since April 10, 2025 travelers on United States, Canadian and Australian passports need a visa, and apply for it online.", "巴西外交部：自 2025 年 4 月 10 日起，持美国、加拿大和澳大利亚护照者须办理签证，可在线申请。"), url: "https://www.gov.br/mre/pt-br/consulado-miami/information-about-visas-in-english/electronic-visitor-visa-e-visa" }])),
};
/** What a government's own page settles for a trip, by the passport the record knows it under: only where the table says
 *  what that page does. Sri Lanka's "every visitor asks for the ETA" isn't shown to a passport the record says needs a visa. */
export const govSays = (t: NeedTable, from: string, to: string): GovSays | null => {
  const g = GOV_SAYS[(PASSPORT_AS[from] ?? from) + ">" + to] ?? GOV_SAYS["*>" + to];
  return g && g.c === letterOf(t, from, to) ? g : null;
};

/** The visas a traveler may already hold, by the letters a shared link carries (docs/VISAS.md, "Visas already held"): what each is
 *  called, and the places it is given for. Schengen is the EU's countries but Ireland and Cyprus, with Iceland, Liechtenstein, Norway
 *  and Switzerland (routeTable.ts SCHENGEN_STATES, held to this list by `npm run test:visa-e2e`), and Monaco and the Vatican,
 *  which are entered on it. A US visa is federal: it is for the territories too, but American Samoa's own permits. */
export type VisaHeld = "US" | "SCH" | "GB" | "CA" | "JP" | "AU" | "IE";
/** Whose citizens move freely between these countries: the EU, Iceland, Liechtenstein, Norway and Switzerland. The 90 days
 *  other visitors have don't bind them. Dutch, French and Finnish citizens of the territories are among them, and so are
 *  Greenlanders; the Faroese are Danish citizens outside the EU's rules, on the visa-exempt list like anyone else. */
export const EEA = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "CH", "AX"];
export const VISAS_HELD: Record<VisaHeld, { short: Bi; name: Bi; own: string[] }> = {
  US: { short: B("US visa", "美国签证"), name: B("US visa or green card", "美国签证或绿卡"), own: ["US", "PR", "GU", "MP", "VI"] },
  SCH: { short: B("Schengen visa", "申根签证"), name: B("Schengen visa", "申根签证"), own: [...EEA.filter(c => c !== "CY" && c !== "IE"), "MC", "VA"] },
  GB: { short: B("UK visa", "英国签证"), name: B("UK visa", "英国签证"), own: ["GB"] },
  CA: { short: B("Canadian visa", "加拿大签证"), name: B("Canadian visa", "加拿大签证"), own: ["CA"] },
  JP: { short: B("Japanese visa", "日本签证"), name: B("Japanese visa", "日本签证"), own: ["JP"] },
  AU: { short: B("Australian visa", "澳大利亚签证"), name: B("Australian visa", "澳大利亚签证"), own: ["AU"] },
  IE: { short: B("Irish visa", "爱尔兰签证"), name: B("Irish visa", "爱尔兰签证"), own: ["IE"] },
};
export const HOLDS = Object.keys(VISAS_HELD) as VisaHeld[];

/** Where a visa for one country does in place of another's: what the government that is visited says of it in plain words with its
 *  conditions ({v} is the visa's name), its own sentence and its page. `by` the visas it is said of, `days` the longest stay where it
 *  says one, `only` the passports it covers, `not` the ones it leaves out. Nothing is sold to somebody who has one. Read on
 *  2026-12-25 in the search engine's copy of each page; the Dominican Republic's and Belize's are sentences the library reads every
 *  night (src/visas/world.ts). Panama took its three conditions away on 2024-10-28 (Decree 196), and its page still prints the old
 *  article above the new one. */
export type HeldSays = { by: VisaHeld[]; say: Bi; quote: string; url: string; days?: number; only?: string[]; not?: string[] };
const MX_HELD = { quote: "All foreign visitors, regardless of their nationality, traveling to Mexico for tourism, business or in transit to another destination, are exempt from presenting a Mexican visa as long as they have a valid visa issued by any the following countries: Canada, Japan, the United States of America, the United Kingdom or any of the countries comprising the Schengen Area", url: "https://consulmex.sre.gob.mx/toronto/index.php/en/servicesforeigners/visas?id=225" };
const PA_HELD = { days: 30, quote: "a valid visa issued by one of the countries mentioned in Article 1", url: "https://www.embassyofpanama.org/visas-1" };
const DO_HELD = { quote: "Pueden ingresar solo con pasaporte válido y una Tarjeta de Turismo para fines turísticos.", url: "https://servicios360.mirex.gob.do/visas/" };
const BZ_HELD = { days: 30, quote: "Exemption for Belize Entry Visa for visits not exceeding 30 days.", url: "https://immigration.gov.bz/visa/visa-who-qualify/" };
const AL_HELD = { days: 90, not: ["IR"], quote: "Foreign nationals holding a valid multiple-entry visa or valid residence permit, including documents issued in electronic format, by a Member State of the European Union, the United States of America, or the United Kingdom of Great Britain and Northern Ireland.", url: "https://punetejashtme.gov.al/en/regjimi-i-vizave-per-te-huajt/" };
const PE_HELD = { only: ["CN", "IN"], quote: "Holders of a visa, with at least six (6) months of validity, for the United States of America, Canada, the United Kingdom of Great Britain and Northern Ireland, Australia or of a state that belongs to the Schengen area.", url: "https://www.consulado.pe/es/hamburgo/tramite/Paginas/Visas/Issuance-of-Business-Visa.aspx" };
export const HELD_RULES: Record<string, HeldSays[]> = {
  MX: [{ by: ["US", "SCH", "GB", "CA", "JP"], days: 180, ...MX_HELD, say: B("Mexico asks for no visa of its own while your {v} is valid, for visits up to 180 days.", "{v}在有效期内，即可免签入境墨西哥，停留不超过 180 天。") }],
  CR: [{ by: ["US"], say: B("Costa Rica asks for no visa of its own if your United States visa or residence allows several entries and is still valid.", "持允许多次入境且仍在有效期内的美国签证或居留许可，即可免签入境哥斯达黎加。"),
    quote: "Las personas nacionales de los países con requerimiento de visa consular o restringida que cumplan con alguna de las excepciones establecidas a continuación, podrán prescindir de las visas consulares o visas restringidas para ingresar a territorio costarricense", url: "https://migracion.go.cr/visas/" }],
  PA: [{ by: ["US", "GB", "CA", "JP", "AU", "IE"], ...PA_HELD, say: B("Panama asks for no visa of its own while your {v} is valid, for visits up to 30 days. Your passport needs three more months to run.", "{v}在有效期内，即可免签入境巴拿马，停留不超过 30 天。护照有效期须不少于三个月。") },
    { by: ["SCH"], ...PA_HELD, say: B("Panama asks for no visa of its own while a visa from an EU country is valid, for visits up to 30 days. Your passport needs three more months to run.", "欧盟国家签发的签证在有效期内，即可免签入境巴拿马，停留不超过 30 天。护照有效期须不少于三个月。") }],
  DO: [{ by: ["US"], ...DO_HELD, say: B("With a United States visa that allows several entries, or a green card, the Dominican Republic asks only for your passport and its tourist card.", "持多次入境美国签证或绿卡，入境多米尼加只需护照和旅游卡。") },
    { by: ["SCH", "GB", "CA"], ...DO_HELD, say: B("With a {v} that allows several entries, or permanent residence there, the Dominican Republic asks only for your passport and its tourist card.", "持可多次入境的{v}或当地永久居留，入境多米尼加只需护照和旅游卡。") }],
  BZ: [{ by: ["US"], ...BZ_HELD, say: B("Belize asks for no visa for visits up to 30 days if your United States visa allows several entries, or you have a green card.", "持多次入境美国签证或绿卡，可免签入境伯利兹，停留不超过 30 天。") },
    { by: ["SCH", "CA"], ...BZ_HELD, say: B("Belize asks for no visa for visits up to 30 days if your {v} allows several entries.", "持可多次入境的{v}，可免签入境伯利兹，停留不超过 30 天。") }],
  AL: [{ by: ["US"], ...AL_HELD, say: B("Albania asks for no visa if your United States visa allows several entries and you've already used it there, or you have a green card.", "持多次入境且曾在美国使用过的美国签证，或持绿卡，即可免签入境阿尔巴尼亚。") },
    { by: ["GB", "IE"], ...AL_HELD, say: B("Albania asks for no visa if your {v} allows several entries and you've already used it there, or you have a residence permit.", "持可多次入境且已在当地使用过的{v}，或持当地居留许可，即可免签入境阿尔巴尼亚。") },
    { by: ["SCH"], ...AL_HELD, say: B("Albania asks for no visa if your Schengen visa comes from an EU country, allows several entries and has been used there, or you have a residence permit.", "持欧盟国家签发、可多次入境且已使用过的申根签证，或持当地居留许可，即可免签入境阿尔巴尼亚。") }],
  ME: [{ by: ["US", "SCH", "GB", "IE"], days: 30, say: B("Montenegro asks for no visa while your {v} is valid, for visits up to 30 days.", "{v}在有效期内，即可免签入境黑山，停留不超过 30 天。"),
    quote: "Holders of travel documents with a valid Schengen visa, a valid visa from the United States, the United Kingdom of Great Britain and Northern Ireland, or the Republic of Ireland, as well as residence permits from those countries, may enter and stay in, or transit through, the territory of Montenegro for up to 30 days", url: "https://www.gov.me/en/diplomatic-missions/embassies-and-consulates-of-montenegro/united-kingdom-of-great-britain-and-northern-ireland" }],
  RS: [{ by: ["US", "SCH", "GB", "IE"], days: 90, say: B("Serbia asks for no visa while your {v} is valid, for visits up to 90 days in six months.", "{v}在有效期内，即可免签入境塞尔维亚，六个月内停留不超过 90 天。"),
    quote: "On basis of this decision, the above-mentioned categories of foreign nationals may, without prior visa application, enter, transit and stay in the Republic of Serbia up to 90 days during a six-month period, and within validity of said visas", url: "https://www.mfa.gov.rs/en/citizens/travel-serbia/visa-requirements" }],
  GE: [{ by: ["US", "SCH", "GB", "CA", "JP", "AU", "IE"], days: 90, say: B("Georgia asks for no visa while your {v} is valid, for visits up to 90 days in any 180.", "{v}在有效期内，即可免签入境格鲁吉亚，任意 180 天内停留不超过 90 天。"),
    quote: "Aliens holding a visa and/or a residence permit of any country listed in the annex may enter and stay in Georgia without visa for 90 calendar days in any 180-day period.", url: "https://matsne.gov.ge/en/document/view/2867377" }],
  PE: [{ by: ["US"], ...PE_HELD, say: B("Chinese and Indian citizens visit Peru with no visa of its own on a United States visa with at least six more months to run, or a green card.", "中国和印度公民持有效期不少于六个月的美国签证或绿卡，即可免签入境秘鲁。") },
    { by: ["SCH", "GB", "CA", "AU"], ...PE_HELD, say: B("Chinese and Indian citizens visit Peru with no visa of its own on a {v} with at least six more months to run.", "中国和印度公民持有效期不少于六个月的{v}，即可免签入境秘鲁。") }],
};
const covers = (h: HeldSays, from: string) => (!h.only || h.only.includes(from)) && !(h.not ?? []).includes(from);
/** The visas that would do for this trip on this passport, of the ones whose own country isn't where it goes: what is asked before a price. */
export const heldBy = (from: string, to: string): VisaHeld[] => !from || from === to ? [] : HOLDS.filter(v => !VISAS_HELD[v].own.includes(from) && (HELD_RULES[to] ?? []).some(h => h.by.includes(v) && covers(h, from)));
/** What a visa already held does for a trip on this passport, or null: the first of `has` that does, its own country before the rest. */
export const heldSays = (from: string, to: string, has: VisaHeld[] = ["US"]): (HeldSays & { v: VisaHeld }) | null => {
  const v = heldBy(from, to).find(x => has.includes(x)), h = v && HELD_RULES[to].find(x => x.by.includes(v) && covers(x, from));
  return v && h ? { ...h, v, say: B(h.say.en.replace("{v}", VISAS_HELD[v].name.en), h.say.zh.replace("{v}", VISAS_HELD[v].name.zh)) } : null;
};

/** Several of them in one breath: "a US visa or green card, or a Schengen, UK or Canadian visa". */
export const heldNames = (by: VisaHeld[]): Bi => {
  const us = by.includes("US"), rest = by.filter(v => v !== "US"), en = rest.map(v => VISAS_HELD[v].short.en.replace(/ visa$/, "")), zh = rest.map(v => VISAS_HELD[v].short.zh.replace(/签证$/, ""));
  const some = en.length ? `${/^[AI]/.test(en[0]) ? "an" : "a"} ${en.length > 1 ? `${en.slice(0, -1).join(", ")} or ${en[en.length - 1]}` : en[0]} visa` : "";
  return B([us ? "a US visa or green card" : "", some].filter(Boolean).join(", or "), [us ? "美国签证或绿卡" : "", zh.length ? `${zh.join("、")}签证` : ""].filter(Boolean).join("，或"));
};

/** A government's list of who enters without a visa that names everyone it covers: a passport not on it needs one. */
export const FULL = new Set(["eu-visa-exempt", "jp-visa-exempt", "gb-eta", "kr-k-eta"]);

/** Trips that run on a permit, whatever a record calls them: from > to, the permit's name in both languages. */
export const PERMITS: Record<string, Bi> = {
  "CN>HK": B("Exit-Entry Permit for Travelling to and from Hong Kong and Macau", "往来港澳通行证及签注"),
  "CN>MAC": B("Exit-Entry Permit for Travelling to and from Hong Kong and Macau", "往来港澳通行证及签注"),
  "CN>TW": B("Exit-Entry Permit for Travelling to and from Taiwan, and Taiwan's own entry permit", "往来台湾通行证及台湾入境许可"),
  "HK>CN": B("Mainland Travel Permit for Hong Kong and Macao Residents", "港澳居民来往内地通行证（回乡证）"),
  "MAC>CN": B("Mainland Travel Permit for Hong Kong and Macao Residents", "港澳居民来往内地通行证（回乡证）"),
  "TW>CN": B("Mainland Travel Permit for Taiwan Residents", "台湾居民来往大陆通行证（台胞证）"),
};

const KIND: Record<string, Need["k"]> = { a: "arrival", e: "evisa", t: "eta", v: "visa", x: "no", "?": "changed", "0": "free", "-": "free" };
const mac = (c: string) => (c === "MO" ? "MAC" : c);
/** The table's letter for a passport and a place, "." where it has no line for them. */
function letterOf(t: NeedTable, from: string, to: string): string {
  const f = mac(from), d = mac(to), i = t.pass.split(" ").indexOf((t.as ?? PASSPORT_AS)[f] ?? f), row = t.to[d] ?? t.to[(t.place ?? PLACE_AS)[d] ?? ""];
  return i >= 0 && row ? row[i] : ".";
}
/** What the record says for a passport and a place; null where it has no line for them. */
export function needOf(t: NeedTable, from: string, to: string): Need | null {
  if ((t.permit ?? PERMITS)[mac(from) + ">" + mac(to)]) return { k: "permit" };
  const c = letterOf(t, from, to);
  if (t.days[c]) return { k: "free", days: t.days[c] };
  return KIND[c] ? { k: KIND[c] } : null;
}

/** A route as the page's data carries it: `free` nothing to apply for, `auth` an authorization asked for without a visa,
 *  `on` what a passport's need must be for this route to be the one it uses (src/visas/sell.ts visaServes), `full` a
 *  complete list (FULL). */
export type NeedRoute = { id: string; only?: string[]; notFor?: string[]; free?: number; auth?: number; sell?: number; on?: string; full?: number };
export type NeedPlace<R extends NeedRoute = NeedRoute> = { code: string; routes: R[]; advise?: unknown };
/** st: null, the route `r` is this passport's; own, its government's list names this passport; free, arrival, no,
 *  changed, permit, eta: nothing is prepared for a fee, and why; need, a visa is needed and no route here is this
 *  passport's, so Odelia reads the government's rule and prepares it. r0: the route whose page says so. move: free
 *  movement, with no limit of days; none: a list named the passport and it needs no visa. */
export type Answer<R extends NeedRoute = NeedRoute> = { st: null | "own" | "free" | "arrival" | "no" | "changed" | "permit" | "eta" | "need"; r: R | null; r0?: R | null; also?: R | null; days?: number; needs?: string; move?: boolean; none?: boolean };

const same = (list: string[], who: string) => list.includes(who) || (who === "MAC" && list.includes("MO")) || (who === "MO" && list.includes("MAC"));
export const fitsOf = <R extends NeedRoute>(place: NeedPlace<R>, who: string): R[] =>
  place.routes.filter((r) => !(r.notFor && who && same(r.notFor, who)) && (r.only ? (who ? same(r.only, who) : false) : true)).sort((a, b) => Number(!a.only) - Number(!b.only));

const LETTER: Partial<Record<Need["k"], string>> = { visa: "v", evisa: "e", arrival: "a", eta: "t", free: "f" };
/** What a passport is told for a place, before any price: one answer, the same on the page and at the checkout. */
export function answerFor<R extends NeedRoute>(place: NeedPlace<R>, who: string, t: NeedTable): Answer<R> {
  const fits = fitsOf(place, who), paid = fits.filter((x) => !x.free), first = paid[0] ?? fits[0] ?? null;
  if (!who) return { st: null, r: first, also: fits.find((x) => x !== first) ?? null };
  const eea = t.eea ?? EEA, as = t.as ?? PASSPORT_AS;
  if (place.code !== who && eea.includes(place.code) && (eea.includes(who) || (who !== "FO" && eea.includes(as[who] ?? "")))) return { st: "free", move: true, r: null, r0: null };
  let d = needOf(t, who, place.code);
  const own = fits[0]?.only ? fits[0] : null;
  // a list of who may use an e-visa isn't a list of who needs one: where today's record says this passport enters without
  // a visa, or that the rule moved, the two are at odds and it is read first (Russia's e-visa was sold to Chinese
  // travellers, who have entered without one since December 1, 2025)
  // An authorization's list is of who must ask for it (Korea's K-ETA, 2026-12-30: the record calls its 40 "free", meaning no
  // visa): a record of "free" agrees with it
  if (own && !own.free && !(own.auth && d?.k === "free") && (d?.k === "free" || d?.k === "changed")) return place.advise ? { st: null, r: own, also: null } : { st: "changed", r: null, r0: own };
  if (own) return { st: "own", r: own, also: own.free ? null : paid.find((x) => x !== own) ?? null, days: d?.days, none: !!own.free && (!d || d.k === "free" || d.k === "changed") };
  const list = place.routes.find((x) => x.full) ?? null, r0 = list ?? first;
  // a complete list that doesn't name this passport settles what the record can't: a visa. Where the record still says
  // none is needed, the two are at odds and it is read first (a country's own citizens aren't on its list, nor the Irish
  // on the United Kingdom's, which is of authorizations and not of exemptions)
  if (list && place.code !== who) d = d?.k === "free" ? (list.free ? { k: "changed" } : d) : !d || d.k === "changed" || d.k === "eta" ? { k: "visa" } : d;
  if (!d || d.k === "changed") return place.advise ? { st: null, r: first, also: paid[1] ?? null } : { st: "changed", r: null, r0 };
  if (d.k === "no" || d.k === "permit") return { st: d.k, r: null, r0 };
  const mine = paid.filter((x) => (x.on ?? "").includes(LETTER[d.k]!)), r = mine[0] ?? null;
  if (d.k === "free" && !r) return { st: "free", days: d.days, r: null, r0, also: paid.find((x) => x.auth) ?? null };
  if (r && (r.sell || place.advise)) return { st: null, r, also: mine[1] ?? null, needs: d.k === "arrival" ? "arr_too" : r.auth ? "yours_eta" : "yours" };
  if (d.k === "arrival" || d.k === "eta") return { st: d.k, r: null, r0: r ?? r0 };
  return { st: "need", r: null, r0 };
}
/** Whether something is for sale after that answer: a route Odelia prepares, or a visa no route here covers. */
export const sells = (a: Answer): boolean => a.st === "need" || (!!a.r?.sell && (a.st === null || a.st === "own"));
