// How a government's page may name the holders of one passport: a ministry's table of 190 countries has one row that answers a
// traveler, and "visa", "fee" and "days" are on all of them. Asked for Pakistan's rule in Türkiye she read the general page
// and never found the row (2026-12-24). The country's name comes from the runtime in the languages those pages are in; the
// words below are the ones a name doesn't lead to by its first letters (China, Chinese; Spain, Spanish), in English and, for
// the passports asked about most, in the big languages. They only find a line to read: none of them is ever shown.
const LANGS = ["en", "fr", "es", "pt", "de", "it", "nl", "tr", "ru", "uk", "ar", "fa", "he", "zh-Hans", "zh-Hant", "ja", "ko", "vi", "id", "th", "pl", "cs", "hu", "ro", "el", "sv", "fi", "hi", "bn", "ur", "ka", "hy", "az", "sw", "sq", "sr", "bg", "hr", "am", "lv", "lt"];
const PEOPLE: Record<string, string> = {
  AE: "Emirati|UAE|émirien", AF: "Afghan", BA: "Bosnian|Bosnia", BF: "Burkinabe", BJ: "Beninese|béninois", BW: "Motswana|Batswana", CD: "Congolese|DRC|RDC|congolais", CG: "Congolese|Congo|congolais", CH: "Swiss|suisse|suizo|Schweizer", CI: "Ivorian|Ivory Coast|ivoirien",
  CL: "Chilean|chileno|chilien", CN: "Chinese|PRC|chinois|chinoise|chino|chinos|chinês|chineses|cinese|cinesi|chinesisch|китайск|Китая|КНР|الصينية|الصينيين|Çinli", CU: "Cuban|cubano|cubain", CV: "Cape Verdean|Cape Verde|Cap-Vert", CY: "Cypriot|chypriote", CZ: "Czech", DK: "Danish|danois|danés",
  EG: "Egyptian|égyptien|egipcio|المصرية|المصريين", ES: "Spanish|Spaniard|español|espagnol|espanhol", FI: "Finnish", FJ: "Fijian", FR: "French|français|francés|francês|francese|französisch", GA: "Gabonese|gabonais",
  GB: "British|Briton|Britons|UK|U.K.|Great Britain|britannique|británico|britânico|britannico|britisch|британск|البريطانية", GH: "Ghanaian|ghanéen|ghanés", GR: "Greek|grec|griego|grego", HK: "Hongkong|HKSAR|Hong Kong SAR", HT: "Haitian|haïtien|haitiano", IE: "Irish",
  IN: "Indian|indien|indienne|indiano|indisch|индийск|Индии|الهندية|الهنود", IQ: "Iraqi|irakien|iraquí|العراقية", IR: "Iranian|iranien|iraní|الإيرانية", IT: "Italian|italien|italiano", JP: "Japanese|japonais|japonés|japonês|japanisch", KE: "Kenyan|kényan|keniano", KG: "Kyrgyz", KP: "North Korean|DPRK",
  KR: "Korean|South Korean|Republic of Korea|ROK|coréen|coreano|韩国|韓国|대한민국", KZ: "Kazakh", LA: "Lao|Laotian|Lao PDR", LK: "Sri Lankan|sri-lankais", LS: "Basotho|Mosotho", LY: "Libyan|libyen|libio", MA: "marocain|marroquí", MAC: "Macao|Macanese|澳门|澳門", MG: "Malagasy|malgache", ML: "Malian|malien",
  MM: "Burmese|Burma|birman", MT: "Maltese", NE: "Nigerien|nigérien", NL: "Dutch|néerlandais|neerlandés|holandés|niederländisch", NO: "Norwegian|norvégien|noruego", NP: "Nepali|Nepalese|népalais", NR: "Nauruan", OM: "Omani", PE: "Peruvian|peruano|péruvien", PH: "Filipino|Filipinos|Philippine",
  PL: "Polish|polonais|polaco|polnisch", PW: "Palauan", QA: "Qatari", RU: "russe|ruso|rusa|russo", SA: "Saudi|saoudien|saudí|السعودية", SD: "Sudanese|soudanais|sudanés|السودانية", SE: "Swedish|suédois|sueco|schwedisch", SL: "Sierra Leonean", SS: "South Sudanese", SY: "Syrian|syrien|sirio|السورية", SZ: "Swazi|Swaziland",
  TD: "Chadian|tchadien", TG: "Togolese|togolais", TH: "Thai|thaïlandais|tailandés", TJ: "Tajik|tadjik", TL: "Timorese|East Timor", TM: "Turkmen", TO: "Tongan", TR: "Turkish|Turkey|turc|turco|türkisch|التركية", TT: "Trinidadian", TW: "台湾|台灣|臺灣",
  US: "American|Americans|USA|U.S.|U.S.A.|estadounidense|estadounidenses|norteamericano|americano|americanos|américain|américains|EE.UU.|EUA|США|американск|amerikanisch|米国|アメリカ|الأمريكية|الأمريكيين|ABD", UZ: "Uzbek", VA: "Vatican|Holy See", VN: "Viet Nam", WS: "Samoan", YE: "Yemeni|yéménite", ZA: "sud-africain|sudafricano",
};
const seen = new Map<string, string>();
/** Every way to look for one passport's people on a page, as one thing to find (read.ts groupsOf: spellings with a | between
 *  them, the English name first). `code` as /visas has it: MAC for Macau. */
export function nationals(code: string, name: string): string {
  if (!seen.has(code)) {
    const iso = code === "MAC" ? "MO" : code, said = LANGS.flatMap((l) => { try { const x = new Intl.DisplayNames([l], { type: "region" }).of(iso); return x && x !== iso ? [x.replace(/\s*[(（].*$/, "").trim()] : []; } catch { return []; } });
    seen.set(code, [...new Set([name, ...said, ...(PEOPLE[code] ?? "").split("|")].filter((x) => x.length > 1))].join("|"));
  }
  return seen.get(code)!;
}

/** A place whose entry rules another government sets or publishes, and the names of that government's own sites, so a page of
 *  France's foreign ministry speaks for Réunion. Only for a traveler's question (research "check"); a business there opens
 *  under rules of its own. */
export const UNDER: Record<string, [string, string[]]> = {
  ...Object.fromEntries(["CX", "CC", "NF", "HM"].map((c) => [c, ["AU", ["gov.au"]]])),
  ...Object.fromEntries(["GF", "GP", "MQ", "RE", "YT", "PM", "BL", "MF", "WF", "TF", "PF", "NC"].map((c) => [c, ["FR", ["gouv.fr", "service-public.fr"]]])),
  ...Object.fromEntries(["AW", "BQ", "CW", "SX"].map((c) => [c, ["NL", ["netherlandsworldwide.nl", "nederlandwereldwijd.nl", "government.nl", "rijksdienstcn.com"]]])),
  ...Object.fromEntries(["IO", "GS", "PN"].map((c) => [c, ["GB", ["gov.uk"]]])),
  ...Object.fromEntries(["SJ", "BV"].map((c) => [c, ["NO", ["udi.no", "sysselmesteren.no", "regjeringen.no", "norway.no"]]])),
  TK: ["NZ", ["govt.nz", "tokelau.org.nz"]],
  ...Object.fromEntries(["AS", "UM", "GU", "MP"].map((c) => [c, ["US", ["as.gov", "americansamoa.gov", "cbp.gov", "dhs.gov", "state.gov", "fws.gov", "doi.gov"]]])),
} as Record<string, [string, string[]]>;

/** Where a government lists every nationality on one page, or in two: looked at first, since the row for one passport is what a
 *  traveler asks for. Every host names itself a government's. Written from memory on 2026-12-24: one that has moved costs a
 *  look and nothing else, and nothing is kept that isn't on the page. */
export const LISTS: Record<string, string[]> = {
  AE: ["https://u.ae/en/information-and-services/visa-and-emirates-id/do-you-need-an-entry-permit-or-a-visa-to-enter-the-uae"],
  AL: ["https://punetejashtme.gov.al/en/regjimi-i-vizave-per-te-huajt/"],
  AR: ["https://cancilleria.gob.ar/es/servicios/visas/regimen-de-visas"],
  AZ: ["https://evisa.gov.az/en/countries"],
  GE: ["https://geoconsul.gov.ge/HtmlPage/Html/View?id=956&lang=Eng"],
  ID: ["https://www.imigrasi.go.id/wna/daftar-negara-voa-bvk-calling-visa"],
  IN: ["https://indianvisaonline.gov.in/evisa/tvoa.html"],
  ME: ["https://www.gov.me/en/article/visa-regime"],
  MX: ["https://www.inm.gob.mx/gobmx/word/index.php/paises-requieren-visa-para-mexico/", "https://www.inm.gob.mx/gobmx/word/index.php/paises-no-requieren-visa-para-mexico/"],
  MY: ["https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/"],
  PH: ["https://dfa.gov.ph/list-of-countries-for-21-day-visa"],
  RS: ["https://www.mfa.gov.rs/en/citizens/travel-serbia/visa-regime"],
  SG: ["https://www.ica.gov.sg/enter-transit-depart/entering-singapore/visa_requirements"],
  TR: ["https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa"],
  UA: ["https://mfa.gov.ua/en/consular-affairs/entry-and-stay-foreigners-ukraine/visa-requirements-for-foreigners"],
  ZA: ["https://www.dha.gov.za/index.php/immigration-services/exempt-countries"],
};
