/* Every country, so a place is never read as the United States only because the registry holds no forms there.

   Until 2026-12-03 the plan engine knew the 76 countries it had forms for, and anywhere else fell through to the default:
   a restaurant in Reykjavik was planned with an IRS employer number and a state unemployment account (151 countries),
   and a visa question about 138 countries came back "couldn't tell which country". This is the list those readers now
   share. It claims nothing about any country's rules: only its name, as people write it, and its currency.

   Names come from the runtime's own country names (Intl.DisplayNames, the Unicode CLDR: English, Simplified and
   Traditional Chinese), so nothing is typed twice, plus the everyday names CLDR doesn't use ("Ivory Coast",
   "Czech Republic", "DR Congo"). Currency codes are ISO 4217. */

import { WORLD_COUNTRIES } from "../visas/countries.ts";

export type AnyCountry = { code: string; en: string; zh: string; currency: string; names: RegExp };

/** ISO 3166-1 alpha-2, with its ISO 4217 currency. The United States is not here: it is the reader's own default.
 *  The last line is the territories with their own registries, courts and taxes (Jersey, Guernsey, the Isle of Man,
 *  Gibraltar, the British Virgin Islands, the Faroes, Greenland ...): until 2026-12-09 "St Helier, Jersey" and "Road
 *  Town, BVI" were planned as the United States. The United States' own territories (Puerto Rico, Guam) are its places;
 *  France's overseas departments are France, with their own tax rates, and wait for their own reading; St. Martin,
 *  St. Helena and Montserrat are left out while their names are also places elsewhere (Saint-Martin-d'Hères, St. Helena
 *  in Napa, Montserrat by Barcelona). */
const LIST = `AD:EUR AE:AED AF:AFN AG:XCD AI:XCD AL:ALL AM:AMD AO:AOA AR:ARS AT:EUR AU:AUD AW:AWG AZ:AZN BA:BAM BB:BBD BD:BDT BE:EUR BF:XOF BG:EUR BH:BHD BI:BIF BJ:XOF BM:BMD BN:BND BO:BOB BR:BRL BS:BSD BT:BTN BW:BWP BY:BYN BZ:BZD
CA:CAD CD:CDF CF:XAF CG:XAF CH:CHF CI:XOF CL:CLP CM:XAF CN:CNY CO:COP CR:CRC CU:CUP CV:CVE CW:XCG CY:EUR CZ:CZK DE:EUR DJ:DJF DK:DKK DM:XCD DO:DOP DZ:DZD EC:USD EE:EUR EG:EGP ER:ERN ES:EUR ET:ETB FI:EUR FJ:FJD FM:USD FR:EUR
GA:XAF GB:GBP GD:XCD GE:GEL GH:GHS GM:GMD GN:GNF GQ:XAF GR:EUR GT:GTQ GW:XOF GY:GYD HK:HKD HN:HNL HR:EUR HT:HTG HU:HUF ID:IDR IE:EUR IL:ILS IN:INR IQ:IQD IR:IRR IS:ISK IT:EUR JM:JMD JO:JOD JP:JPY KE:KES KG:KGS KH:KHR KI:AUD
KM:KMF KN:XCD KP:KPW KR:KRW KW:KWD KY:KYD KZ:KZT LA:LAK LB:LBP LC:XCD LI:CHF LK:LKR LR:LRD LS:LSL LT:EUR LU:EUR LV:EUR LY:LYD MA:MAD MC:EUR MD:MDL ME:EUR MG:MGA MH:USD MK:MKD ML:XOF MM:MMK MN:MNT MO:MOP MR:MRU MT:EUR MU:MUR
MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN NA:NAD NE:XOF NG:NGN NI:NIO NL:EUR NO:NOK NP:NPR NR:AUD NZ:NZD OM:OMR PA:PAB PE:PEN PG:PGK PH:PHP PK:PKR PL:PLN PS:ILS PT:EUR PW:USD PY:PYG QA:QAR RO:RON RS:RSD RU:RUB RW:RWF SA:SAR
SB:SBD SC:SCR SD:SDG SE:SEK SG:SGD SI:EUR SK:EUR SL:SLE SM:EUR SN:XOF SO:SOS SR:SRD SS:SSP ST:STN SV:USD SY:SYP SZ:SZL TD:XAF TG:XOF TH:THB TJ:TJS TL:USD TM:TMT TN:TND TO:TOP TR:TRY TT:TTD TV:AUD TW:TWD TZ:TZS UA:UAH
UG:UGX UY:UYU UZ:UZS VA:EUR VC:XCD VE:VES VN:VND VU:VUV WS:WST XK:EUR YE:YER ZA:ZAR ZM:ZMW ZW:ZWG
BQ:USD FK:FKP FO:DKK GG:GBP GI:GIP GL:DKK IM:GBP JE:GBP NC:XPF PF:XPF SX:XCG TC:USD VG:USD`.split(/\s+/).map(x => x.split(":") as [string, string]);

/** The name shown where CLDR's is not the everyday one, and the other names people type. */
const SHOWN: Record<string, string> = { HK: "Hong Kong", MO: "Macau", CD: "DR Congo", CG: "Republic of the Congo", MM: "Myanmar", BA: "Bosnia and Herzegovina", TT: "Trinidad and Tobago", AG: "Antigua and Barbuda",
  XK: "Kosovo", KN: "Saint Kitts and Nevis", LC: "Saint Lucia", VC: "Saint Vincent and the Grenadines", ST: "São Tomé and Príncipe", PS: "Palestine", CI: "Côte d'Ivoire", TR: "Turkey" };
const ALSO: Record<string, string[]> = {
  CD: ["democratic republic of the congo", "democratic republic of congo", "dr congo", "drc", "congo-kinshasa", "kinshasa", "刚果民主共和国", "民主刚果"], CG: ["republic of the congo", "congo-brazzaville", "brazzaville", "刚果共和国"],
  CI: ["ivory coast", "cote d'ivoire", "cote divoire", "科特迪瓦", "象牙海岸"], CZ: ["czech republic", "czechia", "捷克"], TR: ["turkey", "turkiye", "土耳其"], MM: ["myanmar", "burma", "缅甸"], MK: ["north macedonia", "macedonia", "北马其顿", "马其顿"],
  SZ: ["eswatini", "swaziland", "斯威士兰"], CV: ["cape verde", "cabo verde", "佛得角"], TL: ["timor-leste", "east timor", "东帝汶"], PS: ["palestine", "palestinian territories", "west bank", "巴勒斯坦"], VA: ["vatican city", "vatican", "holy see", "梵蒂冈"],
  GB: ["united kingdom", "uk", "u.k.", "great britain", "britain", "england", "scotland", "wales", "northern ireland", "英国"], AE: ["united arab emirates", "uae", "u.a.e.", "dubai", "abu dhabi", "阿联酋", "迪拜"], KR: ["south korea", "republic of korea", "韩国", "南韩"],
  KP: ["north korea", "朝鲜"], RU: ["russia", "russian federation", "俄罗斯"], LA: ["laos", "lao pdr", "老挝"], SY: ["syria", "叙利亚"], IR: ["iran", "伊朗"], BO: ["bolivia", "玻利维亚"], VE: ["venezuela", "委内瑞拉"], TZ: ["tanzania", "坦桑尼亚"],
  MD: ["moldova", "摩尔多瓦"], BN: ["brunei", "文莱"], VN: ["vietnam", "viet nam", "越南"], BA: ["bosnia and herzegovina", "bosnia & herzegovina", "bosnia", "波黑", "波斯尼亚"], TT: ["trinidad and tobago", "trinidad & tobago", "trinidad"],
  AG: ["antigua and barbuda", "antigua & barbuda", "antigua"], KN: ["saint kitts and nevis", "st. kitts and nevis", "st kitts and nevis", "st kitts", "saint kitts"], LC: ["saint lucia", "st. lucia", "st lucia"],
  VC: ["saint vincent and the grenadines", "st. vincent and the grenadines", "st vincent", "saint vincent"], ST: ["sao tome and principe", "sao tome"], FM: ["micronesia", "密克罗尼西亚"], GM: ["gambia", "the gambia", "冈比亚"], BS: ["bahamas", "the bahamas", "巴哈马"],
  VG: ["british virgin islands", "bvi", "b.v.i.", "tortola"], TC: ["turks and caicos", "turks & caicos"], SX: ["sint maarten", "st maarten", "st. maarten", "saint maarten"], PF: ["french polynesia", "tahiti", "大溪地"],
  BQ: ["caribbean netherlands", "bonaire", "sint eustatius"], FO: ["faroe islands", "faroes", "faroe"], FK: ["falkland islands", "falklands"], JE: ["jersey", "bailiwick of jersey"], GG: ["guernsey", "bailiwick of guernsey"],
  HK: ["hong kong", "香港", "kowloon", "九龙", "九龍"], MO: ["macau", "macao", "澳门", "澳門"], TW: ["taiwan", "台湾", "臺灣", "台灣", "taipei", "台北"], CN: ["china", "mainland china", "prc", "中国", "中國", "大陆", "内地"], XK: ["kosovo", "科索沃"],
  // Georgia is also a US state: the country only by its cities, its Chinese name, or said outright
  GE: ["tbilisi", "batumi", "kutaisi", "republic of georgia", "georgia (country)", "格鲁吉亚", "第比利斯"], JO: ["jordan", "amman", "约旦"], LB: ["lebanon", "beirut", "黎巴嫩"], NL: ["netherlands", "the netherlands", "holland", "荷兰"],
  PH: ["philippines", "the philippines", "菲律宾"], DO: ["dominican republic", "多米尼加共和国", "多米尼加"], DM: ["dominica", "多米尼克"], SD: ["sudan", "苏丹"], SS: ["south sudan", "南苏丹"], GN: ["guinea", "几内亚"], GW: ["guinea-bissau", "guinea bissau", "几内亚比绍"],
  GQ: ["equatorial guinea", "赤道几内亚"], PG: ["papua new guinea", "巴布亚新几内亚"], NE: ["niger", "尼日尔"], NG: ["nigeria", "尼日利亚"], IE: ["ireland", "republic of ireland", "爱尔兰"], IN: ["india", "印度"], ID: ["indonesia", "印度尼西亚", "印尼"],
  MX: ["mexico", "墨西哥"], SA: ["saudi arabia", "saudi", "ksa", "沙特阿拉伯", "沙特"], ZA: ["south africa", "南非"], NZ: ["new zealand", "新西兰", "纽西兰"], AU: ["australia", "澳大利亚", "澳洲"], JP: ["japan", "日本"], SG: ["singapore", "新加坡"], MY: ["malaysia", "马来西亚"],
};
/** The names above that are a city, not the country: they place a text in the country, and they are its city. */
const CITY_ALIASES: Record<string, string> = { tbilisi: "Tbilisi", batumi: "Batumi", kutaisi: "Kutaisi", dubai: "Dubai", "abu dhabi": "Abu Dhabi", kinshasa: "Kinshasa", brazzaville: "Brazzaville", taipei: "Taipei", amman: "Amman",
  beirut: "Beirut", kowloon: "Kowloon", "台北": "Taipei", "迪拜": "Dubai", "第比利斯": "Tbilisi", "九龙": "Kowloon", "九龍": "Kowloon",
  // the cities the visa library's list names a country by (src/visas/countries.ts)
  seoul: "Seoul", "首尔": "Seoul", kaohsiung: "Kaohsiung", "高雄": "Kaohsiung", "阿布扎比": "Abu Dhabi" };
/** First-level regions people write in place of the country: they place a text in the country and are not its name
 *  (isCountryName stays false for them). Dec 5, the jurisdiction sweep: "London, Ontario" was read as England and
 *  "Hamilton, ON" as a US address, and "Newcastle, New South Wales" took England's "wales". Victoria is left out: it is
 *  also a city in British Columbia and the Seychelles. */
const REGIONS: Record<string, string[]> = {
  CA: ["ontario", "quebec", "british columbia", "alberta", "manitoba", "saskatchewan", "nova scotia", "new brunswick", "newfoundland", "newfoundland and labrador", "prince edward island", "yukon", "northwest territories", "nunavut",
    "安大略", "魁北克", "不列颠哥伦比亚", "卑诗", "阿尔伯塔", "曼尼托巴", "萨斯喀彻温", "新斯科舍", "新不伦瑞克", "纽芬兰", "爱德华王子岛", "育空", "努纳武特"],
  AU: ["new south wales", "queensland", "tasmania", "western australia", "south australia", "northern territory", "australian capital territory", "新南威尔士", "昆士兰", "塔斯马尼亚"],
};
/** A Canadian province's postal code, as the last part of an address ("Hamilton, ON", "Victoria, BC V8W 1P6"). NL, PE
 *  and NT are left out: they are also the Netherlands', Peru's and Australia's Northern Territory's. */
const PROVINCE_CODE = /^(on|bc|qc|ab|mb|sk|ns|nb|yt|nu)\.?(\s+[a-z]\d[a-z]\s?\d[a-z]\d)?$/i;
/** The country a part of an address is a region of, by its name or (Canada's) postal code: "Ontario", "BC", 昆士兰. */
export function regionOf(part: string): AnyCountry | undefined {
  const t = plain(part ?? "").trim();
  if (PROVINCE_CODE.test(t)) return anyCountry("CA");
  const code = Object.keys(REGIONS).find(k => REGIONS[k].includes(t));
  return code ? anyCountry(code) : undefined;
}
/** The city a name stands for when it is one of a country's city names here ("Tbilisi", 台北); undefined otherwise. */
export const cityAlias = (name: string): string | undefined => CITY_ALIASES[plain(name ?? "").trim()];
/** The city names in a text, longest first (for a Chinese place written without spaces: 台湾台北). */
export const cityAliasIn = (text: string): string | undefined => { const t = plain(text ?? ""); const k = Object.keys(CITY_ALIASES).sort((a, b) => b.length - a.length).find(n => /[a-z]/.test(n) ? new RegExp(`(?<![a-z])${esc(n)}(?![a-z])`).test(t) : t.includes(n)); return k ? CITY_ALIASES[k] : undefined; };
/** A text that is a country's name and nothing else ("Iceland", "the Netherlands", "Côte d'Ivoire", 冰岛). */
export const isCountryName = (text: string): boolean => { const t = plain(text ?? "").replace(/&/g, "and").replace(/\s*\(.*\)\s*$/, "").replace(/^the\s+/, "").trim(); const b = build(); return !!t && !CITY_ALIASES[t] && !b.regions.has(t) && b.names.some(([n]) => n === t || n === "the " + t); };
/** Names that are only ever the country when said with these: a bare "Georgia" is the US state. */
const NOT_BARE = new Set(["georgia"]);

const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’‘]/g, "'").toLowerCase();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const dn = (locale: string) => { try { return new Intl.DisplayNames([locale], { type: "region" }); } catch { return null; } };

let built: { all: AnyCountry[]; names: [string, AnyCountry, RegExp | null][]; regions: Set<string>; extra: [AnyCountry, RegExp][]; any: RegExp } | null = null;
function build() {
  if (built) return built;
  const en = dn("en"), hans = dn("zh-Hans"), hant = dn("zh-Hant");
  const all: AnyCountry[] = [], names: [string, AnyCountry, RegExp | null][] = [];
  const extra: [AnyCountry, RegExp][] = [];
  for (const [code, currency] of LIST) {
    const iso = code === "XK" ? undefined : code;
    const cldr = (d: Intl.DisplayNames | null) => { try { return (iso && d?.of(iso)) || ""; } catch { return ""; } };
    const e = cldr(en), zs = cldr(hans), zt = cldr(hant);
    // "Hong Kong SAR China" and "中国香港特别行政区" are the region's formal names: the everyday one is shown
    const shown = SHOWN[code] ?? (e.replace(/\s*\(.*\)$/, "").replace(/ & /g, " and ").replace(/^St\. /, "Saint ") || code);
    const zh = (ALSO[code] ?? []).find(a => /[㐀-鿿]/.test(a)) ?? (zs || shown);
    const set = new Set<string>([shown, e, e.replace(/\s*\(.*\)$/, ""), e.replace(/ & /g, " and "), zs, zt, ...(ALSO[code] ?? [])].map(plain).filter(x => x && x !== plain(code) && !NOT_BARE.has(x)));
    const latin = [...set].filter(x => /[a-z]/.test(x)).sort((a, b) => b.length - a.length), cjk = [...set].filter(x => !/[a-z]/.test(x)).sort((a, b) => b.length - a.length);
    // the visa library's own way of writing this country (src/visas/countries.ts, typed by hand the same afternoon:
    // "Seoul", 刚果金, and what a name must not sit inside, 印度洋, 阿曼达): taken in whole, so the two never disagree
    const theirs = WORLD_COUNTRIES.find(x => x.code === code || (code === "MO" && x.code === "MAC"))?.names.source;
    // its regions place a text in it, read longest first with the names: "new south wales" before England's "wales"
    const regions = (REGIONS[code] ?? []).map(plain), rl = regions.filter(x => /[a-z]/.test(x)).sort((a, b) => b.length - a.length), rc = regions.filter(x => !/[a-z]/.test(x));
    const c: AnyCountry = { code, en: shown, zh, currency,
      names: new RegExp([theirs ?? "", latin.length || rl.length ? `(?<![a-z])(?:${[...latin, ...rl].sort((a, b) => b.length - a.length).map(esc).join("|")})(?![a-z])` : "", ...[...cjk, ...rc].map(esc)].filter(Boolean).join("|") || "(?!)", "i") };
    all.push(c);
    for (const n of [...set, ...regions]) names.push([n, c, /[a-z]/.test(n) ? new RegExp(`(?<![a-z])${esc(n)}(?![a-z])`) : null]);
    if (theirs) extra.push([c, new RegExp(theirs, "i")]);
  }
  // the longest name first: "papua new guinea" before "guinea", "south sudan" before "sudan", 多米尼加共和国 before 多米尼加
  names.sort((a, b) => b[0].length - a[0].length);
  // one test for "names any country at all", so a US address costs one match
  const any = new RegExp(all.map(c => c.names.source).join("|"), "i");
  return (built = { all, names, regions: new Set(Object.values(REGIONS).flat().map(plain)), extra, any });
}

/** Every country but the United States. */
export const allCountries = (): AnyCountry[] => build().all;
export const anyCountry = (code: string): AnyCountry | undefined => build().all.find(c => c.code === code);
/** Names that hold a country's and are somewhere else: New Mexico is a US state, Inner Mongolia a region of China, the
 *  Indian Ocean an ocean, American Samoa a US territory (not Samoa), and New Jersey's own names hold Jersey's (Jersey
 *  City, the Jersey Shore, North and South Jersey). Taken out before a text is read for a country, here and by the visa
 *  reader (src/visas/index.ts). */
export const HOLDS_A_COUNTRY = /new mexico|新墨西哥|inner mongolia|内蒙古|indian ocean|印度洋|american samoa|美属萨摩亚|new jersey|jersey (city|shore|village)|(north|south|central) jersey/gi;
/** The country a text names, by the longest name in it ("Papua New Guinea" is not Guinea; 印度尼西亚 is not 印度).
 *  A Latin name is a whole word; a text is read with its accents off. undefined when it names none. */
export function countryNamed(text: string): AnyCountry | undefined {
  const t = plain(text ?? "").replace(HOLDS_A_COUNTRY, " ");
  if (!t.trim()) return undefined;
  const b = build();
  if (!b.any.test(t)) return undefined;
  // the longest name wins; a name only the visa library's pattern knows ("Seoul") comes after
  for (const [n, c, re] of b.names) if (re ? re.test(t) : t.includes(n)) {
    // 中国香港, "Macau, China": the region named beside the country is the place
    if (c.code === "CN") { const region = b.all.find(x => (x.code === "HK" || x.code === "MO" || x.code === "TW") && x.names.test(t)); if (region) return region; }
    return c;
  }
  for (const [c, re] of b.extra) if (re.test(t)) return c;
  return undefined;
}
