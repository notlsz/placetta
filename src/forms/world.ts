import { B, type Bi } from "../bi";
import type { Level } from "../model";
import type { FormField, Method, Needs, OfficialForm, Segment } from "./registry";
import { KNOWN_TOWNS, STATE_NAME_END, US_STATE_CODES, US_STATE_NAMES, ZH_STATE, losAngelesNames, losAngelesSaid, usLocality } from "./usplace";
import { EUROPE_FORMS } from "./euEntry";
import { MEXICO_FORMS } from "./mexico";

/* Beyond the US forms library: the major cities in China, Europe, the Middle East and the US tier 1, with each
   country's core registrations and each city's own portal. Links are the agencies' official sites. These entries are
   "known": the agent re-reads the agency's page before filing, and for any city not listed it researches the city's
   own requirements live and saves what it learns as a skill. */

import { ABROAD_CITIES, allCountries, anyCountry, cityAlias, cityWhole, countryNamed, isCountryName, provinceOf, regionOf, regionWritten } from "../geo/allCountries";
import { BIG_ALONE, cityAbroadAlone, cityInRegion, codeAbroad, placesNamed, regionsNamed, townThenCode, usPlaceNamed } from "../geo/gazetteer";
import { hoodCities, hoodNames } from "../geo/hoods";
import { CITY_SITES } from "./citySites";
import { nearestName, shown } from "../geo/typos";
export type Country = { code: string; en: string; zh: string; currency: string; names: RegExp };
/** guide: the library holds the city's own local steps, so a plan there counts as covered. page: the city has guide
    pages built from the filings verified for it (national, state and any local ones the library holds) without that
    claim; the pages say so, and a plan there still names whom Odelia confirms the rest with. */
export type City = { code: string; country: string; state?: string; en: string; zh: string; aliases: string[]; guide?: boolean; page?: boolean };

/** Macau as people write it: Macau, Macao, 澳门, 澳門. */
export const MACAU = /\bmaca[uo]\b|澳门|澳門/i;
export const COUNTRIES: Country[] = [
  { code: "US", en: "United States", zh: "美国", currency: "USD", names: /united states|\busa\b|\bu\.s\.|美国/i },
  { code: "CN", en: "China", zh: "中国", currency: "CNY", names: /\bchina\b|\bprc\b|中国|大陆|内地/i },
  { code: "GB", en: "United Kingdom", zh: "英国", currency: "GBP", names: /united kingdom|\buk\b|britain|england|scotland|wales|英国|英格兰/i },
  { code: "FR", en: "France", zh: "法国", currency: "EUR", names: /\bfrance\b|法国/i },
  { code: "DE", en: "Germany", zh: "德国", currency: "EUR", names: /germany|deutschland|德国/i },
  { code: "ES", en: "Spain", zh: "西班牙", currency: "EUR", names: /\bspain\b|españa|西班牙/i },
  { code: "IT", en: "Italy", zh: "意大利", currency: "EUR", names: /\bitaly\b|italia|意大利/i },
  { code: "NL", en: "Netherlands", zh: "荷兰", currency: "EUR", names: /netherlands|holland|荷兰/i },
  { code: "IE", en: "Ireland", zh: "爱尔兰", currency: "EUR", names: /ireland|爱尔兰/i },
  { code: "BE", en: "Belgium", zh: "比利时", currency: "EUR", names: /belgium|比利时/i },
  { code: "PT", en: "Portugal", zh: "葡萄牙", currency: "EUR", names: /portugal|葡萄牙/i },
  { code: "CH", en: "Switzerland", zh: "瑞士", currency: "CHF", names: /switzerland|schweiz|suisse|瑞士/i },
  { code: "AT", en: "Austria", zh: "奥地利", currency: "EUR", names: /austria|österreich|奥地利/i },
  { code: "SE", en: "Sweden", zh: "瑞典", currency: "SEK", names: /sweden|sverige|瑞典/i },
  { code: "DK", en: "Denmark", zh: "丹麦", currency: "DKK", names: /denmark|danmark|丹麦/i },
  { code: "NO", en: "Norway", zh: "挪威", currency: "NOK", names: /norway|norge|挪威/i },
  { code: "FI", en: "Finland", zh: "芬兰", currency: "EUR", names: /finland|suomi|芬兰/i },
  { code: "PL", en: "Poland", zh: "波兰", currency: "PLN", names: /poland|polska|波兰/i },
  { code: "CZ", en: "Czechia", zh: "捷克", currency: "CZK", names: /czech|捷克/i },
  { code: "HU", en: "Hungary", zh: "匈牙利", currency: "HUF", names: /hungary|匈牙利/i },
  { code: "GR", en: "Greece", zh: "希腊", currency: "EUR", names: /greece|希腊/i },
  { code: "AE", en: "United Arab Emirates", zh: "阿联酋", currency: "AED", names: /united arab emirates|\buae\b|emirates|阿联酋/i },
  { code: "SA", en: "Saudi Arabia", zh: "沙特阿拉伯", currency: "SAR", names: /saudi|ksa|沙特/i },
  { code: "QA", en: "Qatar", zh: "卡塔尔", currency: "QAR", names: /qatar|卡塔尔/i },
  { code: "KW", en: "Kuwait", zh: "科威特", currency: "KWD", names: /kuwait|科威特/i },
  { code: "BH", en: "Bahrain", zh: "巴林", currency: "BHD", names: /bahrain|巴林/i },
  { code: "OM", en: "Oman", zh: "阿曼", currency: "OMR", names: /\boman\b|阿曼/i },
  { code: "TR", en: "Türkiye", zh: "土耳其", currency: "TRY", names: /turkey|türkiye|turkiye|土耳其/i },
  { code: "EG", en: "Egypt", zh: "埃及", currency: "EGP", names: /egypt|埃及/i },
  { code: "JO", en: "Jordan", zh: "约旦", currency: "JOD", names: /jordan|约旦/i },
  { code: "IL", en: "Israel", zh: "以色列", currency: "ILS", names: /israel|以色列/i },
  // "New Mexico" (新墨西哥州) is a US state, not Mexico
  // Canada is "CA", like California: kept apart by currency (CAD), as Germany and Delaware are (src/forms/intl.ts)
  { code: "CA", en: "Canada", zh: "加拿大", currency: "CAD", names: /\bcanada\b|加拿大/i },
  // added in the coverage audit of 2026-10-22 (src/forms/intl.ts). Colombia's "CO", Morocco's "MA" and Indonesia's "ID"
  // are also US state codes: kept apart by currency, as Canada and California are
  { code: "BR", en: "Brazil", zh: "巴西", currency: "BRL", names: /\bbrazil\b|\bbrasil\b|巴西/i },
  { code: "CL", en: "Chile", zh: "智利", currency: "CLP", names: /\bchile\b|智利/i },
  { code: "CO", en: "Colombia", zh: "哥伦比亚", currency: "COP", names: /\bcolombia\b|哥伦比亚/i },
  { code: "AR", en: "Argentina", zh: "阿根廷", currency: "ARS", names: /\bargentina\b|阿根廷/i },
  { code: "PE", en: "Peru", zh: "秘鲁", currency: "PEN", names: /\bper[uú](?![a-z0-9_])|秘鲁/i },
  { code: "SG", en: "Singapore", zh: "新加坡", currency: "SGD", names: /\bsingapore\b|新加坡/i },
  { code: "MY", en: "Malaysia", zh: "马来西亚", currency: "MYR", names: /\bmalaysia\b|马来西亚/i },
  { code: "TH", en: "Thailand", zh: "泰国", currency: "THB", names: /\bthailand\b|泰国/i },
  { code: "VN", en: "Vietnam", zh: "越南", currency: "VND", names: /\bviet ?nam\b|越南/i },
  { code: "ID", en: "Indonesia", zh: "印度尼西亚", currency: "IDR", names: /\bindonesia\b|印度尼西亚|印尼/i },
  { code: "PH", en: "Philippines", zh: "菲律宾", currency: "PHP", names: /\bphilippines\b|菲律宾/i },
  { code: "NG", en: "Nigeria", zh: "尼日利亚", currency: "NGN", names: /\bnigeria\b|尼日利亚/i },
  { code: "KE", en: "Kenya", zh: "肯尼亚", currency: "KES", names: /\bkenya\b|肯尼亚/i },
  { code: "ZA", en: "South Africa", zh: "南非", currency: "ZAR", names: /south africa|南非/i },
  { code: "MA", en: "Morocco", zh: "摩洛哥", currency: "MAD", names: /\bmorocco\b|\bmaroc\b|摩洛哥/i },
  // added for the expansion cities of 2026-10-23 (src/forms/expansion.ts): neither code is a US state's
  { code: "HK", en: "Hong Kong", zh: "中国香港", currency: "HKD", names: /\bhong kong\b|香港/i },
  // Macau (src/forms/macau.ts, 2026-12-03). Its ISO code is MO, which is Missouri's here, so its code is the three-letter
  // one: a shop in Macau was planned with Missouri's sales tax license until then.
  { code: "MAC", en: "Macau", zh: "中国澳门", currency: "MOP", names: MACAU },
  { code: "AU", en: "Australia", zh: "澳大利亚", currency: "AUD", names: /\baustralia\b|澳大利亚|澳洲/i },
  { code: "NZ", en: "New Zealand", zh: "新西兰", currency: "NZD", names: /new zealand|新西兰|纽西兰/i },
  { code: "JP", en: "Japan", zh: "日本", currency: "JPY", names: /\bjapan\b|日本/i },
  { code: "MX", en: "Mexico", zh: "墨西哥", currency: "MXN", names: /(?<!new )\bmexico\b|(?<!新)墨西哥|\bcdmx\b|quintana roo|nuevo leon|\bjalisco\b/i },
];

/** The EU's member states among the registry's countries: the EU-wide rules (src/forms/europe.ts, where "EU") apply in each. */
export const EU_MEMBERS = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"];

const c = (code: string, country: string, en: string, zh: string, aliases: string[], guide = true, state?: string): City => ({ code, country, en, zh, aliases, guide, ...(state ? { state } : {}) });

export const CITIES: City[] = [
  /* Mexico (first: Mexico City's Roma and Juárez neighborhoods aren't Rome or Ciudad Juárez). Each city's state is its
     code ("NLE" Nuevo León, "JAL" Jalisco, "ROO" Quintana Roo), for the state's own steps (src/forms/mexico.ts). */
  c("MX-CMX", "MX", "Mexico City", "墨西哥城", ["mexico city", "ciudad de mexico", "cdmx", "墨西哥城", "polanco", "roma norte", "colonia roma", "condesa", "coyoacan", "cuauhtemoc, cdmx", "miguel hidalgo, cdmx"]),
  c("MX-MTY", "MX", "Monterrey", "蒙特雷", ["monterrey", "蒙特雷"], true, "NLE"),
  c("MX-GDL", "MX", "Guadalajara", "瓜达拉哈拉", ["guadalajara", "瓜达拉哈拉"], true, "JAL"),
  c("MX-CUN", "MX", "Cancún", "坎昆", ["cancun", "坎昆", "benito juarez, quintana roo"], true, "ROO"),
  // added in the other nations' pass of 2026-10-27 (src/forms/nations.ts), each with its state's ISO code: "BCN" Baja
  // California, "QUE" Querétaro, "PUE" Puebla, "MEX" the Estado de México
  c("MX-SPG", "MX", "San Pedro Garza García", "圣佩德罗加尔萨加西亚", ["san pedro garza garcia", "san pedro garza garcía", "san pedro, nuevo leon", "san pedro, n.l.", "圣佩德罗加尔萨加西亚"], true, "NLE"),
  c("MX-ZAP", "MX", "Zapopan", "萨波潘", ["zapopan", "萨波潘"], true, "JAL"),
  c("MX-TIJ", "MX", "Tijuana", "蒂华纳", ["tijuana", "蒂华纳"], true, "BCN"),
  c("MX-QRO", "MX", "Querétaro", "克雷塔罗", ["santiago de queretaro", "queretaro, qro", "queretaro, mexico", "queretaro", "克雷塔罗"], true, "QUE"),
  c("MX-PUE", "MX", "Puebla", "普埃布拉", ["heroica puebla de zaragoza", "puebla, pue", "puebla, mexico", "puebla de zaragoza", "普埃布拉"], true, "PUE"),
  c("MX-TLC", "MX", "Toluca", "托卢卡", ["toluca", "托卢卡"], false, "MEX"),

  /* Canada: each city's province is its state code ("CA-ON" Ontario, "CA-BC" British Columbia), for the province's own steps */
  // the City of Toronto holds the cities it took in on 1998-01-01 (Scarborough, North York, Etobicoke, East York, York);
  // Markham, Vaughan and Richmond Hill are cities of their own in York Region, with their own licences (until
  // 2026-12-10 "Markham, ON" took the City of Toronto's eating establishment licence and building permit)
  c("CA-TOR", "CA", "Toronto", "多伦多", ["toronto", "多伦多", "scarborough, on", "north york", "etobicoke", "east york, on"], true, "CA-ON"),
  c("CA-VAN", "CA", "Vancouver", "温哥华", ["vancouver, bc", "vancouver, british columbia", "vancouver", "温哥华"], true, "CA-BC"),
  // Québec and Montréal, added in the finishing pass of 2026-10-22 (src/forms/finish.ts)
  c("CA-MTL", "CA", "Montréal", "蒙特利尔", ["montreal", "montréal", "蒙特利尔", "montreal, qc", "montreal, quebec"], true, "CA-QC"),

  /* South America, Southeast Asia and Africa (src/forms/intl.ts): the national steps apply; Kuala Lumpur's and Nairobi's
     own licence is in the library, the others' local steps are researched live */
  c("BR-SAO", "BR", "São Paulo", "圣保罗", ["sao paulo, brazil", "sao paulo, sp", "são paulo", "sao paulo", "圣保罗"], false),
  c("CL-SCL", "CL", "Santiago", "圣地亚哥（智利）", ["santiago, chile", "santiago de chile", "智利圣地亚哥"], false),
  c("CO-BOG", "CO", "Bogotá", "波哥大", ["bogota", "波哥大"], false),
  c("AR-BUE", "AR", "Buenos Aires", "布宜诺斯艾利斯", ["buenos aires", "caba", "布宜诺斯艾利斯"], false),
  c("PE-LIM", "PE", "Lima", "利马", ["lima, peru", "lima, perú", "miraflores, lima", "利马"], false),
  c("SG-SIN", "SG", "Singapore", "新加坡", ["singapore", "新加坡"], true),
  c("MY-KUL", "MY", "Kuala Lumpur", "吉隆坡", ["kuala lumpur", "吉隆坡", "bukit bintang"], true),
  c("TH-BKK", "TH", "Bangkok", "曼谷", ["bangkok", "曼谷"], false),
  c("VN-SGN", "VN", "Ho Chi Minh City", "胡志明市", ["ho chi minh", "saigon", "sai gon", "胡志明"], false),
  c("ID-JKT", "ID", "Jakarta", "雅加达", ["jakarta", "雅加达"], false),
  c("PH-MNL", "PH", "Manila", "马尼拉", ["manila", "makati", "马尼拉"], false),
  c("NG-LOS", "NG", "Lagos", "拉各斯", ["lagos, nigeria", "ikeja", "victoria island, lagos", "lekki", "拉各斯"], false),
  c("KE-NBO", "KE", "Nairobi", "内罗毕", ["nairobi", "内罗毕"], true),
  /* Hong Kong and Australia (src/forms/expansion.ts): each Australian city's state is its code ("AU-NSW", "AU-VIC") */
  c("HK-HKG", "HK", "Hong Kong", "香港", ["hong kong", "香港", "kowloon", "九龙", "tsim sha tsui", "尖沙咀", "causeway bay", "铜锣湾"]),
  c("MAC-MAC", "MAC", "Macau", "澳门", ["macau", "macao", "澳门", "澳門", "taipa", "氹仔", "cotai", "路氹", "coloane", "路环", "路環"], false),
  c("AU-SYD", "AU", "Sydney", "悉尼", ["sydney, nsw", "sydney, new south wales", "sydney, australia", "sydney nsw", "sydney", "悉尼"], true, "AU-NSW"),
  c("AU-MEL", "AU", "Melbourne", "墨尔本", ["melbourne, vic", "melbourne, victoria", "melbourne, australia", "melbourne vic", "melbourne", "墨尔本"], true, "AU-VIC"),
  c("NZ-AKL", "NZ", "Auckland", "奥克兰", ["auckland", "奥克兰"]),
  c("JP-TYO", "JP", "Tokyo", "东京", ["tokyo", "東京", "东京", "shinjuku", "新宿", "shibuya", "涩谷", "ginza", "银座"]),
  c("ZA-JNB", "ZA", "Johannesburg", "约翰内斯堡", ["johannesburg", "sandton", "约翰内斯堡"], false),
  c("MA-CAS", "MA", "Casablanca", "卡萨布兰卡", ["casablanca", "卡萨布兰卡"], false),

  /* China: the guide cities, then the cities where the national steps apply and the agent researches the local ones */
  c("CN-BJ", "CN", "Beijing", "北京", ["beijing", "北京", "chaoyang", "朝阳区", "haidian", "海淀", "dongcheng", "东城", "xicheng", "西城", "sanlitun", "三里屯", "wangfujing", "王府井"]),
  c("CN-SH", "CN", "Shanghai", "上海", ["shanghai", "上海", "pudong", "浦东", "jing'an", "jingan", "静安", "huangpu", "黄浦", "xuhui", "徐汇", "minhang", "闵行", "changning", "长宁"]),
  c("CN-SZ", "CN", "Shenzhen", "深圳", ["shenzhen", "深圳", "nanshan", "南山", "futian", "福田", "luohu", "罗湖", "bao'an", "baoan", "宝安", "longgang", "龙岗", "qianhai", "前海"]),
  c("CN-GZ", "CN", "Guangzhou", "广州", ["guangzhou", "广州", "tianhe", "天河", "yuexiu", "越秀", "haizhu", "海珠", "panyu", "番禺", "baiyun", "白云"]),
  c("CN-HZ", "CN", "Hangzhou", "杭州", ["hangzhou", "杭州", "xihu", "西湖区", "binjiang", "滨江", "yuhang", "余杭", "shangcheng", "上城"]),
  c("CN-CD", "CN", "Chengdu", "成都", ["chengdu", "成都", "jinjiang", "锦江", "wuhou", "武侯", "gaoxin", "高新区", "chunxi", "春熙路"]),
  c("CN-CQ", "CN", "Chongqing", "重庆", ["chongqing", "重庆", "yuzhong", "渝中", "jiangbei", "江北", "jiefangbei", "解放碑"]),
  c("CN-WH", "CN", "Wuhan", "武汉", ["wuhan", "武汉", "wuchang", "武昌", "hankou", "汉口", "jianghan", "江汉"]),
  c("CN-NJ", "CN", "Nanjing", "南京", ["nanjing", "南京", "xinjiekou", "新街口", "gulou", "鼓楼区", "jianye", "建邺"]),
  c("CN-SU", "CN", "Suzhou", "苏州", ["suzhou", "苏州", "gusu", "姑苏", "sip", "工业园区", "kunshan", "昆山"]),
  c("CN-TJ", "CN", "Tianjin", "天津", ["tianjin", "天津", "heping", "和平区", "binhai", "滨海"]),
  c("CN-XA", "CN", "Xi'an", "西安", ["xi'an", "xian", "西安", "yanta", "雁塔", "beilin", "碑林"]),
  ...([["Xiamen", "厦门"], ["Qingdao", "青岛"], ["Dalian", "大连"], ["Changsha", "长沙"], ["Zhengzhou", "郑州"], ["Shenyang", "沈阳"], ["Hefei", "合肥"], ["Fuzhou", "福州"],
    ["Kunming", "昆明"], ["Ningbo", "宁波"], ["Dongguan", "东莞"], ["Foshan", "佛山"], ["Jinan", "济南"], ["Harbin", "哈尔滨"], ["Changchun", "长春"], ["Nanning", "南宁"],
    ["Guiyang", "贵阳"], ["Nanchang", "南昌"], ["Shijiazhuang", "石家庄"], ["Taiyuan", "太原"], ["Wuxi", "无锡"], ["Zhuhai", "珠海"], ["Sanya", "三亚"], ["Haikou", "海口"],
    ["Urumqi", "乌鲁木齐"], ["Lanzhou", "兰州"], ["Hohhot", "呼和浩特"], ["Wenzhou", "温州"], ["Yiwu", "义乌"], ["Quanzhou", "泉州"]] as const)
    .map(([en, zh]) => c("CN-" + en.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6), "CN", en, zh, [en.toLowerCase(), zh], false)),

  /* Europe */
  c("GB-LON", "GB", "London", "伦敦", ["london", "伦敦", "westminster", "camden", "soho", "chinatown london", "kensington", "shoreditch", "canary wharf", "southwark", "hackney"]),
  c("GB-MAN", "GB", "Manchester", "曼彻斯特", ["manchester", "曼彻斯特"]),
  c("FR-PAR", "FR", "Paris", "巴黎", ["paris", "巴黎", "le marais", "belleville", "la défense", "la defense"]),
  c("DE-BER", "DE", "Berlin", "柏林", ["berlin", "柏林", "mitte", "kreuzberg", "charlottenburg", "prenzlauer berg"]),
  c("DE-MUC", "DE", "Munich", "慕尼黑", ["munich", "münchen", "muenchen", "慕尼黑"]),
  c("DE-HAM", "DE", "Hamburg", "汉堡", ["hamburg", "汉堡市"]),
  c("DE-FRA", "DE", "Frankfurt", "法兰克福", ["frankfurt", "法兰克福"]),
  c("ES-MAD", "ES", "Madrid", "马德里", ["madrid", "马德里"]),
  c("ES-BCN", "ES", "Barcelona", "巴塞罗那", ["barcelona", "巴塞罗那"]),
  c("IT-MIL", "IT", "Milan", "米兰", ["milan", "milano", "米兰"]),
  c("IT-ROM", "IT", "Rome", "罗马", ["rome", "roma", "罗马"]),
  c("NL-AMS", "NL", "Amsterdam", "阿姆斯特丹", ["amsterdam", "阿姆斯特丹"]),
  c("NL-RTM", "NL", "Rotterdam", "鹿特丹", ["rotterdam", "鹿特丹"]),
  c("IE-DUB", "IE", "Dublin", "都柏林", ["dublin", "都柏林"]),
  c("BE-BRU", "BE", "Brussels", "布鲁塞尔", ["brussels", "bruxelles", "brussel", "布鲁塞尔"]),
  c("PT-LIS", "PT", "Lisbon", "里斯本", ["lisbon", "lisboa", "里斯本"]),
  c("CH-ZRH", "CH", "Zurich", "苏黎世", ["zurich", "zürich", "苏黎世"], true, "CH-ZH"),
  c("AT-VIE", "AT", "Vienna", "维也纳", ["vienna", "wien", "维也纳"]),
  c("SE-STO", "SE", "Stockholm", "斯德哥尔摩", ["stockholm", "斯德哥尔摩"]),
  c("DK-CPH", "DK", "Copenhagen", "哥本哈根", ["copenhagen", "københavn", "哥本哈根"]),
  c("PL-WAW", "PL", "Warsaw", "华沙", ["warsaw", "warszawa", "华沙"]),
  c("NO-OSL", "NO", "Oslo", "奥斯陆", ["oslo", "奥斯陆"]),
  c("FI-HEL", "FI", "Helsinki", "赫尔辛基", ["helsinki", "赫尔辛基"]),
  // the largest commercial city beside each capital, added 2026-10-21 with the national steps (src/forms/europe.ts)
  c("IE-ORK", "IE", "Cork", "科克", ["cork, ireland", "cork city", "科克"]),
  c("CH-BRN", "CH", "Bern", "伯尔尼", ["bern", "berne", "伯尔尼"], true, "CH-BE"),
  c("AT-GRZ", "AT", "Graz", "格拉茨", ["graz", "格拉茨"]),
  c("SE-GOT", "SE", "Gothenburg", "哥德堡", ["gothenburg", "goteborg", "哥德堡"]),
  c("DK-AAR", "DK", "Aarhus", "奥胡斯", ["aarhus", "århus", "奥胡斯"]),
  c("NO-BGO", "NO", "Bergen", "卑尔根", ["bergen, norway", "bergen", "卑尔根"]),
  // Lyon, a guide city since the other nations' pass of 2026-10-27 (src/forms/nations.ts), with its own building step
  c("FR-LYON", "FR", "Lyon", "里昂", ["lyon", "里昂"]),
  ...([["GB", "Birmingham", "伯明翰"], ["GB", "Edinburgh", "爱丁堡"], ["GB", "Glasgow", "格拉斯哥"], ["GB", "Liverpool", "利物浦"], ["FR", "Marseille", "马赛"],
    ["FR", "Nice, France", "尼斯"], ["DE", "Cologne", "科隆"], ["DE", "Stuttgart", "斯图加特"], ["DE", "Düsseldorf", "杜塞尔多夫"], ["ES", "Valencia", "瓦伦西亚"], ["ES", "Seville", "塞维利亚"],
    ["IT", "Naples", "那不勒斯"], ["IT", "Turin", "都灵"], ["IT", "Florence", "佛罗伦萨"], ["IT", "Venice, Italy", "威尼斯"], ["NL", "The Hague", "海牙"], ["NL", "Utrecht", "乌得勒支"],
    ["BE", "Antwerp", "安特卫普"], ["PT", "Porto", "波尔图"], ["CH", "Geneva", "日内瓦"], ["CZ", "Prague", "布拉格"], ["HU", "Budapest", "布达佩斯"], ["GR", "Athens", "雅典"],
    ["PL", "Kraków", "克拉科夫"]] as const)
    .map(([k, en, zh]) => c(k + "-" + en.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6), k, en.replace(/, .*/, ""), zh, [en.toLowerCase(), zh], false)),

  /* Middle East */
  c("AE-DXB", "AE", "Dubai", "迪拜", ["dubai", "迪拜", "deira", "jumeirah", "business bay", "dubai marina", "downtown dubai", "al barsha", "jebel ali", "dragon mart"]),
  c("AE-AUH", "AE", "Abu Dhabi", "阿布扎比", ["abu dhabi", "阿布扎比", "al reem", "khalifa city", "mussafah"]),
  c("AE-SHJ", "AE", "Sharjah", "沙迦", ["sharjah", "沙迦"]),
  c("SA-RUH", "SA", "Riyadh", "利雅得", ["riyadh", "利雅得", "olaya", "al malqa"]),
  c("SA-JED", "SA", "Jeddah", "吉达", ["jeddah", "jidda", "吉达"]),
  c("SA-DMM", "SA", "Dammam", "达曼", ["dammam", "达曼", "khobar", "al khobar", "胡拜尔"]),
  c("QA-DOH", "QA", "Doha", "多哈", ["doha", "多哈", "lusail", "west bay"]),
  c("KW-KWI", "KW", "Kuwait City", "科威特城", ["kuwait city", "科威特城"]),
  c("BH-MAN", "BH", "Manama", "麦纳麦", ["manama", "麦纳麦"]),
  c("OM-MCT", "OM", "Muscat", "马斯喀特", ["muscat", "马斯喀特"]),
  c("TR-IST", "TR", "Istanbul", "伊斯坦布尔", ["istanbul", "伊斯坦布尔", "beyoğlu", "kadıköy", "şişli"]),
  c("TR-ANK", "TR", "Ankara", "安卡拉", ["ankara", "安卡拉"]),
  c("EG-CAI", "EG", "Cairo", "开罗", ["cairo", "开罗", "new cairo", "giza"]),
  c("JO-AMM", "JO", "Amman", "安曼", ["amman", "安曼"]),
  c("IL-TLV", "IL", "Tel Aviv", "特拉维夫", ["tel aviv", "特拉维夫"]),
  ...([["AE", "Ajman", "阿治曼"], ["AE", "Ras Al Khaimah", "哈伊马角"], ["AE", "Al Ain", "艾因"], ["SA", "Medina", "麦地那"], ["SA", "Mecca", "麦加"],
    ["TR", "Izmir", "伊兹密尔"], ["TR", "Antalya", "安塔利亚"], ["EG", "Alexandria", "亚历山大"], ["IL", "Haifa", "海法"], ["IL", "Jerusalem", "耶路撒冷"]] as const)
    .map(([k, en, zh]) => c(k + "-" + en.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6), k, en, zh, [en.toLowerCase(), zh], false)),

  /* US tier 1 beyond New York, Los Angeles and Houston (their forms are in the main library) */
  c("SF", "US", "San Francisco", "旧金山", ["san francisco", "旧金山", "三藩市", "sf", "soma", "mission district"], true, "CA"),
  c("SJ", "US", "San Jose", "圣何塞", ["san jose", "圣何塞", "圣荷西"], true, "CA"),
  c("CHI", "US", "Chicago", "芝加哥", ["chicago", "芝加哥", "chinatown chicago", "the loop", "wicker park"], true, "IL"),
  c("SEA", "US", "Seattle", "西雅图", ["seattle", "西雅图", "capitol hill", "international district"], true, "WA"),
  // Cambridge and Miami Beach are their own cities, with their own licenses: not Boston's or Miami's
  c("BOS", "US", "Boston", "波士顿", ["boston", "波士顿", "back bay"], true, "MA"),
  c("MIA", "US", "Miami", "迈阿密", ["miami", "迈阿密", "brickell", "wynwood"], true, "FL"),
  c("DAL", "US", "Dallas", "达拉斯", ["dallas", "达拉斯"], true, "TX"),
  c("AUS", "US", "Austin", "奥斯汀", ["austin", "奥斯汀"], true, "TX"),
  c("DC", "US", "Washington, DC", "华盛顿特区", ["washington, dc", "washington dc", "d.c.", "华盛顿特区"], true, "DC"),
  // Duluth (Gwinnett County) and Henderson are their own cities: not Atlanta's or Las Vegas's (added below)
  c("ATL", "US", "Atlanta", "亚特兰大", ["atlanta", "亚特兰大"], true, "GA"),
  c("PHL", "US", "Philadelphia", "费城", ["philadelphia", "philly", "费城"], true, "PA"),
  c("LV", "US", "Las Vegas", "拉斯维加斯", ["las vegas", "拉斯维加斯"], true, "NV"),
  c("SAT", "US", "San Antonio", "圣安东尼奥", ["san antonio", "圣安东尼奥"], true, "TX"),
  c("TPA", "US", "Tampa", "坦帕", ["tampa", "坦帕", "ybor city"], true, "FL"),
  c("SDG", "US", "San Diego", "圣地亚哥", ["san diego", "圣地亚哥", "圣迭戈", "convoy street", "kearny mesa"], true, "CA"),
  c("IRV", "US", "Irvine", "尔湾", ["irvine", "尔湾"], true, "CA"),
  c("ORL", "US", "Orlando", "奥兰多", ["orlando", "奥兰多"], true, "FL"),
  c("FTW", "US", "Fort Worth", "沃斯堡", ["fort worth", "沃斯堡", "沃思堡"], true, "TX"),
  c("PHX", "US", "Phoenix", "凤凰城", ["phoenix", "凤凰城", "菲尼克斯"], true, "AZ"),
  // added 2026-10-17 with their own sourced steps in local-us.ts. A name that is also another US city's or a common
  // street's (Fairfax Ave in Los Angeles, Plano Rd in Dallas, Oakland Ave) matches only with its state.
  c("OAK", "US", "Oakland", "奥克兰", ["oakland, ca", "oakland, california", "oakland ca", "加州奥克兰", "奥克兰"], true, "CA"),
  c("SAC", "US", "Sacramento", "萨克拉门托", ["sacramento", "萨克拉门托", "沙加缅度"], true, "CA"),
  c("PDX", "US", "Portland", "波特兰", ["portland, or", "portland, oregon", "portland or", "俄勒冈州波特兰", "波特兰"], true, "OR"),
  c("PLA", "US", "Plano", "普莱诺", ["plano, tx", "plano, texas", "plano tx", "普莱诺"], true, "TX"),
  c("ARL", "US", "Arlington", "阿灵顿", ["arlington, va", "arlington, virginia", "arlington va", "arlington county", "阿灵顿"], true, "VA"),
  c("FFX", "US", "Fairfax County", "费尔法克斯县", ["fairfax, va", "fairfax, virginia", "fairfax va", "fairfax county", "annandale, va", "chantilly, va", "centreville, va", "tysons", "mclean, va", "费尔法克斯"], true, "VA"),
  c("EDI", "US", "Edison", "爱迪生", ["edison, nj", "edison, new jersey", "edison nj", "爱迪生市"], true, "NJ"),
  c("JC", "US", "Jersey City", "泽西市", ["jersey city", "泽西市"], true, "NJ"),
  c("DEN", "US", "Denver", "丹佛", ["denver", "丹佛"], true, "CO"),
  c("MSP", "US", "Minneapolis", "明尼阿波利斯", ["minneapolis", "明尼阿波利斯"], true, "MN"),
  c("CMH", "US", "Columbus", "哥伦布", ["columbus, oh", "columbus, ohio", "columbus oh", "俄亥俄州哥伦布", "哥伦布"], true, "OH"),
  // added in the growth run of 2026-11-16 with the national and state steps until local ones are sourced: Pittsburgh
  // (YangGuoFu Malatang's first Pittsburgh store in Squirrel Hill, Nov 2026; Zara's first Pittsburgh store at Ross Park
  // Mall) and Sioux Falls (South Dakota's first Raising Cane's, Nov 17, 2026; Early Bird's 10th location)
  c("US-PIT", "US", "Pittsburgh", "匹兹堡", ["pittsburgh", "匹兹堡"], false, "PA"),
  c("US-FSD", "US", "Sioux Falls", "苏福尔斯", ["sioux falls", "苏福尔斯"], false, "SD"),
  // added 2026-10-18 (the target markets of src/forms/markets.ts among them) with their own sourced steps in beachhead.ts; false where the library has only some of the city's
  // steps, so the plan names whom Odelia confirms the rest with. Names shared with another US city match only with
  // their state; a full address is also read by its city (src/forms/usplace.ts).
  c("FRE", "US", "Fremont", "弗里蒙特", ["fremont, ca", "fremont, california", "弗里蒙特", "费利蒙"], false, "CA"),
  c("CUP", "US", "Cupertino", "库比蒂诺", ["cupertino", "库比蒂诺", "库珀蒂诺", "苹果城"], true, "CA"),
  c("MIL", "US", "Milpitas", "米尔皮塔斯", ["milpitas", "米尔皮塔斯", "苗必达"], true, "CA"),
  c("DLY", "US", "Daly City", "戴利城", ["daly city", "戴利城"], true, "CA"),
  // Palo Alto (read 2026-12-06, beachhead.ts); East Palo Alto is its own city in San Mateo County, named here so its
  // longer name wins and it never takes Palo Alto's steps
  c("PAL", "US", "Palo Alto", "帕洛阿尔托", ["palo alto", "帕洛阿尔托", "帕罗奥图"], true, "CA"),
  c("EPA", "US", "East Palo Alto", "东帕洛阿尔托", ["east palo alto", "东帕洛阿尔托", "东帕罗奥图"], false, "CA"),
  c("ARC", "US", "Arcadia", "阿凯迪亚", ["arcadia, ca", "arcadia, california", "阿凯迪亚", "阿卡迪亚"], true, "CA"),
  c("ALH", "US", "Alhambra", "阿罕布拉", ["alhambra, ca", "alhambra, california", "阿罕布拉"], true, "CA"),
  c("TOR", "US", "Torrance", "托伦斯", ["torrance", "托伦斯"], false, "CA"),
  c("GLN", "US", "Glendale", "格伦代尔", ["glendale, ca", "glendale, california", "glendale ca", "加州格伦代尔", "格伦代尔"], false, "CA"),
  c("SGB", "US", "San Gabriel", "圣盖博", ["san gabriel", "圣盖博", "圣盖布瑞"], false, "CA"),
  c("SMO", "US", "San Mateo", "圣马特奥", ["san mateo, ca", "san mateo, california", "san mateo ca", "圣马特奥市"], false, "CA"),
  c("FTL", "US", "Fort Lee", "李堡", ["fort lee, nj", "fort lee, new jersey", "李堡"], true, "NJ"),
  c("SUG", "US", "Sugar Land", "糖城", ["sugar land", "sugarland, tx", "糖城"], false, "TX"),
  c("DUL", "US", "Duluth", "德卢斯", ["duluth, ga", "duluth, georgia", "德卢斯"], false, "GA"),
  c("HEN", "US", "Henderson", "亨德森", ["henderson, nv", "henderson, nevada", "亨德森"], false, "NV"),
  c("BEL", "US", "Bellevue", "贝尔维尤", ["bellevue, wa", "bellevue, washington", "贝尔维尤"], true, "WA"),
  // added in the growth run of 2026-11-09 with the national and state steps until local ones are sourced: Kansas City
  // (Two Hands Hospitality into the West Bottoms, Flower Child into the metro; Kansas City, Kansas is its own city, so
  // only the Missouri names match) and Indianapolis (Birdcall's five-unit deal, Hawaiian Bros)
  c("US-KCMO", "US", "Kansas City", "堪萨斯城", ["kansas city, mo", "kansas city, missouri", "kansas city mo", "kcmo", "密苏里州堪萨斯城"], false, "MO"),
  c("US-INDY", "US", "Indianapolis", "印第安纳波利斯", ["indianapolis", "印第安纳波利斯", "印第安纳波利斯市"], false, "IN"),
  c("QCY", "US", "Quincy", "昆西", ["quincy, ma", "quincy, massachusetts", "昆西"], false, "MA"),
  c("ROC", "US", "Rockville", "罗克维尔", ["rockville, md", "rockville, maryland", "rockville md", "罗克维尔", "洛克维尔"], true, "MD"),
  ...([["Detroit", "底特律", "MI"], ["Charlotte", "夏洛特", "NC"], ["Nashville", "纳什维尔", "TN"], ["Salt Lake City", "盐湖城", "UT"], ["Albuquerque", "阿尔伯克基", "NM"]] as const)
    .map(([en, zh, st]) => c("US-" + en.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6), "US", en, zh, [en.toLowerCase(), zh], false, st)),
  // added in the growth run of 2026-11-30 with the national and state steps until local ones are sourced: St. Louis
  // (Toastique's first Missouri cafe, downtown at 100 N. Broadway, Nov 21, 2026) and Louisville (Barrio Burrito Bar's
  // first Kentucky restaurant, Nov 2026; Saraga International Grocery's first Kentucky store, Sep 2026). Both match
  // only with their state: East St. Louis is in Illinois, and Colorado and Ohio have a Louisville too.
  c("US-STL", "US", "St. Louis", "圣路易斯", ["st. louis, mo", "st louis, mo", "saint louis, mo", "st. louis, missouri", "st louis, missouri", "saint louis, missouri", "密苏里州圣路易斯"], false, "MO"),
  c("US-SDF", "US", "Louisville", "路易斯维尔", ["louisville, ky", "louisville, kentucky", "louisville ky", "肯塔基州路易斯维尔"], false, "KY"),
];

/* The cities with guide pages though the library doesn't hold every local step (City.page, 2026-12-01). Each has at
   least three filings verified at the source that apply there. Left out on purpose: Edinburgh and Glasgow (the UK
   steps here are England's: planning and fire law differ in Scotland), The Hague and Utrecht (the Dutch municipal
   steps are written for Amsterdam and Rotterdam), Mecca and Medina (foreign ownership there has rules of its own). */
const PAGE_CODES = new Set([
  // China: the national steps, filed with each city's own market regulation, tax and fire offices
  "CN-XIAMEN", "CN-QINGDA", "CN-DALIAN", "CN-CHANGS", "CN-ZHENGZ", "CN-SHENYA", "CN-HEFEI", "CN-FUZHOU", "CN-KUNMIN", "CN-NINGBO", "CN-DONGGU", "CN-FOSHAN", "CN-JINAN", "CN-HARBIN", "CN-CHANGC",
  "CN-NANNIN", "CN-GUIYAN", "CN-NANCHA", "CN-SHIJIA", "CN-TAIYUA", "CN-WUXI", "CN-ZHUHAI", "CN-SANYA", "CN-HAIKOU", "CN-URUMQI", "CN-LANZHO", "CN-HOHHOT", "CN-WENZHO", "CN-YIWU", "CN-QUANZH",
  // Europe: the national steps and the ones each council, mairie or comune runs under national rules
  "GB-BIRMIN", "GB-LIVERP", "FR-MARSEI", "FR-NICEFR", "IT-NAPLES", "IT-TURIN", "IT-FLOREN", "IT-VENICE", "DE-COLOGN", "DE-STUTTG", "DE-DSSELD", "ES-VALENC", "ES-SEVILL", "BE-ANTWER", "PT-PORTO", "PL-KRAKW",
  // Mexico and Turkey: the federal steps, and the state's where the library has them
  "MX-TLC", "TR-IZMIR",
  // United States: federal and state steps, with the city's or county's own where src/forms/beachhead.ts has them
  "FRE", "TOR", "GLN", "SGB", "SMO", "SUG", "DUL", "HEN", "QCY", "US-SALTLA", "US-DETROI", "US-NASHVI", "US-CHARLO",
]);
for (const x of CITIES) if (!x.guide && PAGE_CODES.has(x.code)) x.page = true;

/** US states beyond NY, CA and TX, by name and postal code. */
export const STATES: { code: string; en: string; zh: string; names: RegExp }[] = [
  { code: "IL", en: "Illinois", zh: "伊利诺伊州", names: /illinois|,\s*il\b|伊利诺伊/i },
  { code: "WA", en: "Washington", zh: "华盛顿州", names: /washington state|,\s*wa\b|华盛顿州/i },
  { code: "MA", en: "Massachusetts", zh: "马萨诸塞州", names: /massachusetts|,\s*ma\b|麻省|马萨诸塞/i },
  { code: "FL", en: "Florida", zh: "佛罗里达州", names: /florida|,\s*fl\b|佛罗里达|佛州/i },
  { code: "DC", en: "District of Columbia", zh: "华盛顿特区", names: /district of columbia|,\s*dc\b|华盛顿特区/i },
  { code: "GA", en: "Georgia", zh: "佐治亚州", names: /georgia(?!n)|,\s*ga\b|佐治亚/i },
  { code: "PA", en: "Pennsylvania", zh: "宾夕法尼亚州", names: /pennsylvania|,\s*pa\b|宾州|宾夕法尼亚/i },
  { code: "NV", en: "Nevada", zh: "内华达州", names: /nevada|,\s*nv\b|内华达/i },
  { code: "AZ", en: "Arizona", zh: "亚利桑那州", names: /arizona|,\s*az\b|亚利桑那/i },
  { code: "NJ", en: "New Jersey", zh: "新泽西州", names: /new jersey|,\s*nj\b|新泽西/i },
  { code: "VA", en: "Virginia", zh: "弗吉尼亚州", names: /(?<!west )virginia|,\s*va\b|(?<!西)弗吉尼亚/i },
  { code: "CO", en: "Colorado", zh: "科罗拉多州", names: /colorado|,\s*co\.?\s*(\d{5}(-\d{4})?\s*)?$|科罗拉多/i },
  { code: "MN", en: "Minnesota", zh: "明尼苏达州", names: /minnesota|,\s*mn\b|明尼苏达/i },
  { code: "OH", en: "Ohio", zh: "俄亥俄州", names: /\bohio\b|,\s*oh\b|俄亥俄/i },
  // the target markets' states (src/forms/markets.ts) the registry had no forms for until 2026-10-18
  { code: "MD", en: "Maryland", zh: "马里兰州", names: /maryland|,\s*md\b|马里兰/i },
  // "Hawaiian BBQ, Houston" and "Hawaiian Gardens, CA" aren't in Hawaii (until 2026-12-09 both got Hawaii's steps)
  { code: "HI", en: "Hawaii", zh: "夏威夷州", names: /hawaii(?!an)|hawai'i|,\s*hi\b|夏威夷/i },
  { code: "UT", en: "Utah", zh: "犹他州", names: /\butah\b|,\s*ut\b|犹他/i },
  // ", or" and ", co" are ordinary words too, so only at the end of the address (or before the ZIP)
  { code: "OR", en: "Oregon", zh: "俄勒冈州", names: /oregon|,\s*or\.?\s*(\d{5}(-\d{4})?\s*)?$|俄勒冈/i },
  // every other state, by its name alone ("a shop in Kentucky", "Louisville Kentucky", "Kentucky, USA"): until 2026-12-09
  // only the states above were read that way, and the rest only as the last part after a comma ("Lexington, Kentucky"),
  // so "Kentucky" was planned with none of Kentucky's steps. Their postal codes are read at the end only (US_STATE_CODE,
  // src/forms/usplace.ts): ", in", ", me", ", ok" and ", de" are words too. A city named for a state is its own place
  // ("Kansas City" is mostly Missouri, "Michigan City" Indiana, "Missouri City" Texas, "Arkansas City" Kansas), and Maine
  // in "Maine-et-Loire" is France's. Louisiana's steps are filed as "LOU" (src/forms/registry.ts, placesOf).
  { code: "AL", en: "Alabama", zh: "阿拉巴马州", names: /\balabama\b|阿拉巴马/i },
  { code: "AK", en: "Alaska", zh: "阿拉斯加州", names: /\balaska\b|阿拉斯加/i },
  { code: "AR", en: "Arkansas", zh: "阿肯色州", names: /\barkansas\b(?! city)|阿肯色/i },
  { code: "CT", en: "Connecticut", zh: "康涅狄格州", names: /\bconnecticut\b|康涅狄格/i },
  { code: "DE", en: "Delaware", zh: "特拉华州", names: /\bdelaware\b|特拉华/i },
  { code: "ID", en: "Idaho", zh: "爱达荷州", names: /\bidaho\b|爱达荷/i },
  { code: "IN", en: "Indiana", zh: "印第安纳州", names: /\bindiana\b|印第安纳/i },
  { code: "IA", en: "Iowa", zh: "艾奥瓦州", names: /\biowa\b|艾奥瓦|爱荷华/i },
  { code: "KS", en: "Kansas", zh: "堪萨斯州", names: /\bkansas\b(?! city)|堪萨斯(?!城)/i },
  { code: "KY", en: "Kentucky", zh: "肯塔基州", names: /\bkentucky\b|肯塔基/i },
  { code: "LOU", en: "Louisiana", zh: "路易斯安那州", names: /\blouisiana\b|路易斯安那/i },
  { code: "ME", en: "Maine", zh: "缅因州", names: /\bmaine\b(?!-et-)|缅因/i },
  { code: "MI", en: "Michigan", zh: "密歇根州", names: /\bmichigan\b(?! city)|密歇根|密西根/i },
  { code: "MS", en: "Mississippi", zh: "密西西比州", names: /\bmississippi\b|密西西比/i },
  { code: "MO", en: "Missouri", zh: "密苏里州", names: /\bmissouri\b(?! city)|密苏里/i },
  { code: "MT", en: "Montana", zh: "蒙大拿州", names: /\bmontana\b|蒙大拿/i },
  { code: "NE", en: "Nebraska", zh: "内布拉斯加州", names: /\bnebraska\b|内布拉斯加/i },
  { code: "NH", en: "New Hampshire", zh: "新罕布什尔州", names: /\bnew hampshire\b|新罕布什尔/i },
  { code: "NM", en: "New Mexico", zh: "新墨西哥州", names: /\bnew mexico\b|新墨西哥/i },
  { code: "NC", en: "North Carolina", zh: "北卡罗来纳州", names: /\bnorth carolina\b|北卡罗来纳|北卡罗莱纳/i },
  { code: "ND", en: "North Dakota", zh: "北达科他州", names: /\bnorth dakota\b|北达科他/i },
  { code: "OK", en: "Oklahoma", zh: "俄克拉荷马州", names: /\boklahoma\b|俄克拉荷马/i },
  { code: "RI", en: "Rhode Island", zh: "罗德岛州", names: /\brhode island\b|罗德岛/i },
  { code: "SC", en: "South Carolina", zh: "南卡罗来纳州", names: /\bsouth carolina\b|南卡罗来纳|南卡罗莱纳/i },
  { code: "SD", en: "South Dakota", zh: "南达科他州", names: /\bsouth dakota\b|南达科他/i },
  { code: "TN", en: "Tennessee", zh: "田纳西州", names: /\btennessee\b|田纳西/i },
  { code: "VT", en: "Vermont", zh: "佛蒙特州", names: /\bvermont\b|佛蒙特/i },
  { code: "WV", en: "West Virginia", zh: "西弗吉尼亚州", names: /\bwest virginia\b|西弗吉尼亚/i },
  { code: "WI", en: "Wisconsin", zh: "威斯康星州", names: /\bwisconsin\b|威斯康星|威斯康辛/i },
  { code: "WY", en: "Wyoming", zh: "怀俄明州", names: /\bwyoming\b|怀俄明/i },
];

/* ------------------------------------------------------------------ the steps */

type T = readonly [string, string];
const b = (t: T): Bi => B(t[0], t[1]);
const ALL: Segment[] = ["restaurant", "retail", "seller", "warehouse"];
const STORES: Segment[] = ["restaurant", "retail"];
const F = (id: string, line: string, en: string, zh: string): FormField => ({ id, line, label: B(en, zh) });

function W(o: {
  id: string; where: string; level: Level; segs?: Segment[]; needs?: Needs; method: Method; order: number; form: string;
  title: T; agency: T; how: T; url: string; info?: string; fee?: number | null; cur: string; feeNote?: T; takes?: T; renews?: T;
  fields?: FormField[]; foreign?: T;
}): OfficialForm {
  return {
    id: o.id, form: o.form, title: b(o.title), agency: b(o.agency), level: o.level, where: o.where, segments: o.segs ?? ALL, ...(o.needs ? { needs: o.needs } : {}),
    method: o.method, how: b(o.how), url: o.url, info: o.info ?? o.url, fee: o.fee === undefined ? null : o.fee, currency: o.cur,
    ...(o.feeNote ? { feeNote: b(o.feeNote) } : {}), ...(o.takes ? { takes: b(o.takes) } : {}), ...(o.renews ? { renews: b(o.renews) } : {}),
    fields: o.fields ?? [], ...(o.foreign ? { foreign: b(o.foreign) } : {}), checked: "known", order: o.order,
  };
}

const CN_REG_FIELDS = [
  F("name", "名称", "Company name (with the city and industry)", "企业名称（含行政区划与行业）"),
  F("addr", "住所", "Registered address (lease or property certificate)", "住所（租赁合同或产权证明）"),
  F("scope", "经营范围", "Business scope", "经营范围"),
  F("capital", "注册资本", "Registered capital and how it is paid in", "注册资本及出资方式"),
  F("legal_rep", "法定代表人", "Legal representative", "法定代表人"),
  F("holders", "股东", "Shareholders and their contributions", "股东及出资情况"),
  F("officers", "董监高", "Directors, supervisor and manager", "董事、监事、经理"),
  F("contact", "联络员", "Company liaison and finance contact", "联络员与财务负责人"),
];

export const WORLD_FORMS: OfficialForm[] = [
  /* ------------------------------- China ------------------------------- */
  W({ id: "cn-business-license", where: "CN", level: "federal", method: "online", order: 10, cur: "CNY", fee: 0,
    form: "企业设立登记（营业执照）", title: ["Company registration and business license", "企业设立登记与营业执照"],
    agency: ["Local Administration for Market Regulation (under SAMR)", "当地市场监督管理局（国家市场监督管理总局主管）"],
    how: ["Filed online on the city's one-stop business portal, which also registers tax, social insurance and the company seal in the same application.", "在所在城市的企业开办一网通办平台在线申请，同一次申请同时完成税务、社保登记和公章刻制。"],
    url: "https://www.samr.gov.cn", takes: ["Usually 1 to 3 business days once the documents are complete.", "材料齐全后通常 1 至 3 个工作日。"],
    fields: CN_REG_FIELDS,
    foreign: ["A foreign-invested company registers with the same bureau. The foreign investment information report is sent through the same registration, and the foreign shareholder's documents need notarization and legalization or an apostille.", "外商投资企业同样在市场监管部门登记，外商投资信息报告随登记一并报送；境外股东的主体文件需公证认证或办理海牙认证。"] }),
  W({ id: "cn-tax", where: "CN", level: "federal", method: "online", order: 25, cur: "CNY", fee: 0,
    form: "新办纳税人涉税事项（电子税务局）", title: ["Tax setup and invoicing (new taxpayer)", "新办纳税人涉税事项与发票申领"],
    agency: ["State Taxation Administration", "国家税务总局"],
    how: ["After the license, confirm the tax details, choose the taxpayer type and apply for digital invoices on the province's electronic tax bureau.", "领取执照后，在所在省份电子税务局确认涉税信息、选择纳税人类型并申领数电发票。"],
    url: "https://www.chinatax.gov.cn", takes: ["Usually the same day online.", "网上办理通常当天完成。"] }),
  W({ id: "cn-social", where: "CN", level: "federal", needs: { employees: true }, method: "online", order: 28, cur: "CNY", fee: 0,
    form: "单位社会保险登记与员工参保", title: ["Employer social insurance and housing fund", "单位社保登记与住房公积金开户"],
    agency: ["Human Resources and Social Security Bureau; Housing Provident Fund Center", "人力资源和社会保障局；住房公积金管理中心"],
    how: ["Employer registration comes with the business license. Enroll each employee within 30 days of hiring and open the housing fund account.", "单位社保登记随营业执照一并办理。员工入职 30 日内办理参保，并开设公积金账户。"],
    url: "https://www.mohrss.gov.cn" }),
  W({ id: "cn-customs", where: "CN", level: "federal", segs: ["seller", "warehouse", "retail"], needs: { imports: true }, method: "online", order: 35, cur: "CNY", fee: 0,
    form: "进出口货物收发货人备案", title: ["Customs registration for importers and exporters", "海关进出口货物收发货人备案"],
    agency: ["General Administration of Customs", "海关总署"],
    how: ["Filed online through the China International Trade Single Window. The separate foreign trade operator filing was abolished in 2022.", "通过中国国际贸易单一窗口在线办理。对外贸易经营者备案已于 2022 年取消。"],
    url: "https://www.singlewindow.cn", info: "https://www.customs.gov.cn" }),
  W({ id: "cn-food-license", where: "CN", level: "city", segs: ["restaurant", "seller", "warehouse", "retail"], needs: { food: true }, method: "online", order: 60, cur: "CNY", fee: 0,
    form: "食品经营许可证", title: ["Food business license", "食品经营许可证"],
    agency: ["Local Administration for Market Regulation", "当地市场监督管理局"],
    how: ["Applied for online after the business license, with the floor plan, equipment list and food safety manager. Selling only prepackaged food needs a filing instead of a license.", "取得营业执照后在线申请，需提交平面布局图、设备设施清单和食品安全管理人员信息。仅销售预包装食品的办理备案即可。"],
    url: "https://www.samr.gov.cn", renews: ["Valid for 5 years.", "有效期 5 年。"],
    fields: [F("premises", "经营场所", "Business premises and floor plan", "经营场所及布局图"), F("items", "经营项目", "What is sold or made", "经营项目"), F("equipment", "设备", "Equipment and facilities", "设备设施"), F("safety_mgr", "管理人员", "Food safety manager", "食品安全管理人员")] }),
  W({ id: "cn-fire", where: "CN", level: "city", segs: STORES, method: "online", order: 70, cur: "CNY", fee: 0,
    form: "公众聚集场所投入使用、营业前消防安全检查", title: ["Fire safety check before opening", "公众聚集场所营业前消防安全检查"],
    agency: ["Fire and Rescue Department", "消防救援机构"],
    // 2026-12-03: this said "shops and restaurants open to the public". The law on the cited page (Fire Protection Law,
    // art. 73) says who: "公众聚集场所，是指宾馆、饭店、商场、集贸市场、客运车站候车室、客运码头候船厅、民用机场航站楼、体育场馆、会堂以及公共娱乐场所等。"
    how: ["Required of public gathering places, which the law lists as hotels, restaurants, shopping malls, markets, stations, stadiums, halls and entertainment venues. They apply before opening by signing a commitment that the place meets the fire rules; the fire department may inspect afterwards. A small shop that is none of these isn't on the list: Odelia confirms with the local fire department.", "法律要求“公众聚集场所”办理，即宾馆、饭店、商场、集贸市场、车站候车室、体育场馆、会堂及公共娱乐场所等。营业前以告知承诺方式申请，承诺场所符合消防要求，消防部门事后抽查。不属于上述场所的小型门店不在此列，Odelia 会向当地消防部门核实。"],
    url: "https://www.119.gov.cn" }),
  ...([
    ["CN-BJ", "Beijing", "北京", "https://ect.scjgj.beijing.gov.cn", "Beijing e-Window (e窗通)", "北京市企业服务 e 窗通"],
    ["CN-SH", "Shanghai", "上海", "https://yct.sh.gov.cn", "Shanghai One-Window business portal (一窗通)", "上海市企业登记在线（一窗通）"],
    ["CN-SZ", "Shenzhen", "深圳", "https://amr.sz.gov.cn", "Shenzhen Administration for Market Regulation", "深圳市市场监督管理局"],
    ["CN-GZ", "Guangzhou", "广州", "https://www.gdzwfw.gov.cn", "Guangdong Government Services (广东政务服务网)", "广东政务服务网"],
    ["CN-HZ", "Hangzhou", "杭州", "https://www.zjzwfw.gov.cn", "Zhejiang Government Services (浙里办)", "浙江政务服务网（浙里办）"],
    ["CN-CD", "Chengdu", "成都", "https://www.sczwfw.gov.cn", "Sichuan Government Services (天府通办)", "四川政务服务网（天府通办）"],
    ["CN-CQ", "Chongqing", "重庆", "https://zwykb.cq.gov.cn", "Chongqing Government Services (渝快办)", "重庆市政务服务（渝快办）"],
    ["CN-WH", "Wuhan", "武汉", "https://zwfw.hubei.gov.cn", "Hubei Government Services", "湖北政务服务网"],
    ["CN-NJ", "Nanjing", "南京", "https://www.jszwfw.gov.cn", "Jiangsu Government Services", "江苏政务服务网"],
    ["CN-SU", "Suzhou", "苏州", "https://www.jszwfw.gov.cn", "Jiangsu Government Services", "江苏政务服务网"],
    ["CN-TJ", "Tianjin", "天津", "https://zwfw.tj.gov.cn", "Tianjin Government Services", "天津网上办事大厅"],
    ["CN-XA", "Xi'an", "西安", "https://zwfw.shaanxi.gov.cn", "Shaanxi Government Services", "陕西政务服务网"],
  ] as const).map(([where, en, zh, url, aen, azh]) => W({ id: "cn-open-" + where.slice(3).toLowerCase(), where, level: "city", method: "portal", order: 12, cur: "CNY", fee: 0,
    form: `${zh}企业开办一网通办`, title: [`Open the business on ${en}'s one-stop portal`, `在${zh}企业开办平台一网通办`], agency: [aen, azh],
    how: [`${en}'s portal takes the company registration, seal, tax, social insurance and invoices in one online application, and is where the food business license is applied for.`, `${zh}的平台一次在线申请即可办理企业登记、刻章、税务、社保和发票，食品经营许可证也在此申请。`], url })),

  /* the UK, the EU's own rules and the European countries a brand enters first: src/forms/europe.ts */
  ...EUROPE_FORMS,
  /* Mexico: src/forms/mexico.ts */
  ...MEXICO_FORMS,

  /* ------------------------------- the rest of Europe: the core national steps ------------------------------- */
  ...([
    ["se-verksamt", "SE", "Company registration (Verksamt)", "公司注册（Verksamt）", "Bolagsverket and Skatteverket", "瑞典公司注册局与税务局", "https://www.verksamt.se", "Register the company and for tax, VAT and as an employer in one place.", "在同一平台注册公司并登记税务、增值税和雇主身份。"],
    ["dk-virk", "DK", "Company registration (Virk)", "公司注册（Virk）", "Danish Business Authority", "丹麦商业管理局", "https://virk.dk", "Register the company and its CVR number, VAT and employer status online.", "在线注册公司、CVR 编号、增值税和雇主身份。"],
    ["no-brreg", "NO", "Business registration (Altinn)", "企业登记（Altinn）", "Brønnøysund Register Centre", "挪威布朗尼松登记中心", "https://www.brreg.no", "Register the business and VAT through the coordinated register notice.", "通过协调登记表在线登记企业和增值税。"],
    ["fi-ytj", "FI", "Business registration (YTJ)", "企业登记（YTJ）", "Finnish Patent and Registration Office and Tax Administration", "芬兰专利注册局与税务局", "https://www.ytj.fi", "One start-up notification registers the company, VAT and employer status.", "一份开业通知即可登记公司、增值税和雇主身份。"],
    ["pl-biznes", "PL", "Business registration (biznes.gov.pl)", "企业登记（biznes.gov.pl）", "Ministry of Development", "波兰发展部", "https://www.biznes.gov.pl", "Register the company in the court register and for tax and social insurance online.", "在线办理法院登记、税务和社保登记。"],
  ] as const).map(([id, where, ten, tzh, aen, azh, url, hen, hzh]) => W({ id, where, level: "federal", method: "online", order: 10, cur: COUNTRIES.find(x => x.code === where)!.currency,
    form: ten, title: [ten, tzh], agency: [aen, azh], how: [hen, hzh], url })),

  /* ------------------------------- Middle East ------------------------------- */
  W({ id: "ae-dxb-licence", where: "AE-DXB", level: "city", method: "online", order: 10, cur: "AED",
    form: "Mainland trade licence", title: ["Dubai trade licence", "迪拜营业执照"], agency: ["Dubai Department of Economy and Tourism", "迪拜经济与旅游局"],
    how: ["Reserve the trade name, get initial approval, then issue the licence online through Invest in Dubai. Free zones license through their own authority instead.", "通过 Invest in Dubai 在线预留商号、取得初步批准后签发执照。自贸区企业改由各自贸区管理局发照。"],
    url: "https://invest.dubai.ae", info: "https://www.dubaidet.gov.ae", feeNote: ["Depends on the activity and the premises.", "视经营范围和场所而定。"], renews: ["Every year.", "每年续期。"],
    fields: [F("trade_name", "Trade name", "Trade name", "商号"), F("activity", "Activity", "Business activities", "经营范围"), F("legal_form", "Legal form", "Legal form", "法律形式"), F("partners", "Partners", "Owners and shares", "股东及股份"), F("manager", "Manager", "Manager", "经理"), F("premises", "Premises", "Premises (Ejari tenancy contract)", "经营场所（Ejari 租约）")] }),
  W({ id: "ae-auh-licence", where: "AE-AUH", level: "city", method: "online", order: 10, cur: "AED",
    form: "Economic licence (TAMM)", title: ["Abu Dhabi economic licence", "阿布扎比经营执照"], agency: ["Abu Dhabi Department of Economic Development", "阿布扎比经济发展局"],
    how: ["Applied for online on TAMM, the Abu Dhabi government services platform.", "在阿布扎比政府服务平台 TAMM 在线申请。"], url: "https://www.tamm.abudhabi", info: "https://www.added.gov.ae", renews: ["Every year.", "每年续期。"] }),
  W({ id: "ae-shj-licence", where: "AE-SHJ", level: "city", method: "online", order: 10, cur: "AED",
    form: "Trade licence", title: ["Sharjah trade licence", "沙迦营业执照"], agency: ["Sharjah Economic Development Department", "沙迦经济发展局"],
    how: ["Applied for online with the Sharjah economic department.", "向沙迦经济发展局在线申请。"], url: "https://www.sedd.ae", renews: ["Every year.", "每年续期。"] }),
  W({ id: "ae-tax", where: "AE", level: "federal", method: "online", order: 25, cur: "AED", fee: 0,
    form: "Corporate tax and VAT registration (EmaraTax)", title: ["Corporate tax and VAT registration", "企业所得税与增值税登记"], agency: ["Federal Tax Authority", "阿联酋联邦税务局"],
    how: ["Every company registers for corporate tax on EmaraTax. VAT registration is required once taxable supplies pass AED 375,000 a year.", "所有公司须在 EmaraTax 登记企业所得税。年应税供应额超过 37.5 万迪拉姆时必须登记增值税。"],
    url: "https://eservices.tax.gov.ae", info: "https://tax.gov.ae" }),
  W({ id: "ae-dxb-food", where: "AE-DXB", level: "city", segs: ["restaurant", "retail", "warehouse"], needs: { food: true }, method: "online", order: 60, cur: "AED",
    form: "Food establishment approval", title: ["Food establishment approval", "食品场所审批"], agency: ["Dubai Municipality, Food Safety", "迪拜市政局食品安全部"],
    how: ["Food businesses get the municipality's layout approval and inspection before the licence is activated.", "食品企业须先取得市政局布局审批并通过检查，执照才能生效。"], url: "https://www.dm.gov.ae" }),
  W({ id: "ae-dxb-customs", where: "AE-DXB", level: "city", segs: ["seller", "warehouse", "retail"], needs: { imports: true }, method: "online", order: 35, cur: "AED",
    form: "Client registration (customs code)", title: ["Customs client registration", "海关客户登记"], agency: ["Dubai Customs", "迪拜海关"],
    how: ["Importers register with Dubai Customs to get a customs code before clearing goods.", "进口商清关前须在迪拜海关登记取得海关编码。"], url: "https://www.dubaicustoms.gov.ae" }),
  W({ id: "ae-mohre", where: "AE", level: "federal", needs: { employees: true }, method: "online", order: 28, cur: "AED",
    form: "Establishment registration", title: ["Employer registration and work permits", "雇主登记与工作许可"], agency: ["Ministry of Human Resources and Emiratisation", "阿联酋人力资源与本土化部"],
    how: ["Register the establishment, then apply for each employee's work permit.", "先登记企业，再为每位员工申请工作许可。"], url: "https://www.mohre.gov.ae" }),
  W({ id: "sa-misa", where: "SA", level: "federal", needs: { foreignEntity: true }, method: "online", order: 8, cur: "SAR",
    form: "Investment license", title: ["Foreign investment license", "外商投资许可证"], agency: ["Ministry of Investment (MISA)", "沙特投资部（MISA）"],
    how: ["A foreign-owned business gets the investment license before the commercial registration.", "外资企业须在商业登记前取得投资许可证。"], url: "https://misa.gov.sa", renews: ["Renewed with the commercial registration.", "随商业登记一并续期。"] }),
  W({ id: "sa-cr", where: "SA", level: "federal", method: "online", order: 10, cur: "SAR",
    form: "Commercial Registration", title: ["Commercial registration", "商业登记"], agency: ["Ministry of Commerce, Saudi Business Center", "沙特商务部，沙特商业中心"],
    how: ["Registered online through the Saudi Business Center.", "通过沙特商业中心在线办理。"], url: "https://business.sa", info: "https://mc.gov.sa" }),
  W({ id: "sa-balady", where: "SA", level: "city", segs: ["restaurant", "retail", "warehouse"], method: "online", order: 55, cur: "SAR",
    form: "Commercial activity license (Balady)", title: ["Municipal license", "市政营业许可"], agency: ["Ministry of Municipal and Rural Affairs and Housing (Balady)", "沙特市政与住房部（Balady）"],
    how: ["Every shop, restaurant and warehouse gets the municipal license for its premises online.", "所有门店、餐厅和仓库须为经营场所在线申请市政许可。"], url: "https://balady.gov.sa", renews: ["Every year.", "每年续期。"] }),
  W({ id: "sa-zatca", where: "SA", level: "federal", method: "online", order: 25, cur: "SAR", fee: 0,
    form: "Tax, VAT and Zakat registration", title: ["Tax, VAT and zakat registration", "税务、增值税与天课登记"], agency: ["Zakat, Tax and Customs Authority (ZATCA)", "沙特天课税务海关总局（ZATCA）"],
    how: ["Register for zakat or income tax, and for VAT once taxable supplies pass SAR 375,000 a year. E-invoicing applies.", "登记天课或所得税；年应税供应额超过 37.5 万里亚尔须登记增值税，并适用电子发票。"], url: "https://zatca.gov.sa" }),
  W({ id: "sa-gosi", where: "SA", level: "federal", needs: { employees: true }, method: "online", order: 28, cur: "SAR", fee: 0,
    form: "Employer registration", title: ["Social insurance employer registration", "社会保险雇主登记"], agency: ["General Organization for Social Insurance", "沙特社会保险总局"],
    how: ["Register as an employer and enroll each employee.", "登记为雇主并为每位员工参保。"], url: "https://www.gosi.gov.sa" }),
  W({ id: "sa-civil-defense", where: "SA", level: "city", segs: ["restaurant", "retail", "warehouse"], method: "online", order: 65, cur: "SAR",
    form: "Safety license (Salamah)", title: ["Civil Defense safety license", "民防安全许可"], agency: ["General Directorate of Civil Defense", "沙特民防总局"],
    how: ["Premises open to the public and warehouses get the safety license online.", "对公众开放的场所和仓库须在线申请安全许可。"], url: "https://998.gov.sa" }),
  W({ id: "sa-sfda", where: "SA", level: "federal", segs: ["seller", "warehouse"], needs: { food: true }, method: "online", order: 45, cur: "SAR",
    form: "Establishment and product registration", title: ["Food importer registration", "食品进口商登记"], agency: ["Saudi Food and Drug Authority", "沙特食品药品管理局"],
    how: ["Food importers and warehouses register the establishment and products with SFDA.", "食品进口商和仓库须向 SFDA 登记场所和产品。"], url: "https://www.sfda.gov.sa" }),
  ...([
    ["qa-moci", "QA", 10, "Commercial registration", "商业登记", "Ministry of Commerce and Industry", "卡塔尔工商部", "https://www.moci.gov.qa", "Register the company and get the commercial registration.", "注册公司并取得商业登记。"],
    ["qa-tax", "QA", 25, "Tax registration (Dhareeba)", "税务登记（Dhareeba）", "General Tax Authority", "卡塔尔税务总局", "https://dhareeba.gov.qa", "Register for tax on the Dhareeba portal.", "在 Dhareeba 平台登记税务。"],
    ["qa-trade-licence", "QA", 55, "Municipal trade licence", "市政营业执照", "Ministry of Municipality", "卡塔尔市政部", "https://www.mm.gov.qa", "The premises get a municipal trade licence.", "经营场所须取得市政营业执照。"],
    ["kw-moci", "KW", 10, "Commercial license", "商业执照", "Ministry of Commerce and Industry", "科威特工商部", "https://www.moci.gov.kw", "Register the company and get the commercial license.", "注册公司并取得商业执照。"],
    ["kw-kdipa", "KW", 8, "Foreign investment license", "外商投资许可", "Kuwait Direct Investment Promotion Authority", "科威特直接投资促进局", "https://kdipa.gov.kw", "A fully foreign-owned company applies for the investment license first.", "外商独资公司须先申请投资许可。"],
    ["bh-sijilat", "BH", 10, "Commercial registration (Sijilat)", "商业登记（Sijilat）", "Ministry of Industry and Commerce", "巴林工商部", "https://www.sijilat.bh", "Register the company and its activities online.", "在线注册公司及经营范围。"],
    ["om-business", "OM", 10, "Commercial registration (Oman Business Platform)", "商业登记（阿曼商业平台）", "Ministry of Commerce, Industry and Investment Promotion", "阿曼商工投资促进部", "https://www.business.gov.om", "Register the company and get municipal and other approvals online.", "在线注册公司并办理市政等审批。"],
    ["tr-mersis", "TR", 10, "Company registration (MERSIS)", "公司注册（MERSIS）", "Ministry of Trade, Central Registry", "土耳其贸易部中央登记系统", "https://mersis.gtb.gov.tr", "Prepare the articles in MERSIS, then register with the trade registry.", "在 MERSIS 拟定章程后向商业登记处注册。"],
    ["tr-gib", "TR", 25, "Tax registration", "税务登记", "Revenue Administration (GİB)", "土耳其税务局（GİB）", "https://www.gib.gov.tr", "The tax office records the company and issues the tax number.", "税务局登记公司并发放税号。"],
    ["eg-gafi", "EG", 10, "Company establishment", "公司设立", "General Authority for Investment and Free Zones (GAFI)", "埃及投资与自由区总局（GAFI）", "https://www.gafi.gov.eg", "Companies are established through GAFI's investor service centers.", "通过 GAFI 投资者服务中心设立公司。"],
    ["jo-ccd", "JO", 10, "Company registration", "公司注册", "Companies Control Department", "约旦公司管理局", "https://www.ccd.gov.jo", "Register the company with the Companies Control Department.", "向约旦公司管理局注册公司。"],
    ["tr-ist-ruhsat", "TR-IST", 55, "Business opening and operating license", "营业许可证", "Istanbul district municipality", "伊斯坦布尔区市政府", "https://www.turkiye.gov.tr", "Shops and restaurants get the opening license from their district municipality, many through e-Devlet.", "门店和餐厅须向所在区市政府申请营业许可，多数可通过 e-Devlet 办理。"],
  ] as const).map(([id, where, order, ten, tzh, aen, azh, url, hen, hzh]) => W({ id, where, level: where.includes("-") || id.endsWith("licence") ? "city" : "federal", method: "online", order,
    cur: COUNTRIES.find(x => x.code === where.slice(0, 2))!.currency, ...(id === "kw-kdipa" ? { needs: { foreignEntity: true } } : {}),
    ...(id.endsWith("licence") || id.endsWith("ruhsat") ? { segs: STORES } : {}), form: ten, title: [ten, tzh], agency: [aen, azh], how: [hen, hzh], url })),

  /* ------------------------------- US tier 1 states and cities ------------------------------- */
  // Boston's and Atlanta's city and county steps (and the Massachusetts and Georgia food manager rules) are full,
  // sourced entries in local-us.ts, as are (since 2026-10-17) the state tax and the city and county food steps for
  // Illinois and Chicago, Washington and Seattle, Florida and Miami, DC, Pennsylvania and Philadelphia, and Nevada and
  // Las Vegas. The company formations below stay here.
  ...([
    ["il-sos", "IL", "state", 20, 150, "Articles of Organization (Form LLC-5.5)", "LLC formation", "LLC 设立", "Illinois Secretary of State", "伊利诺伊州州务卿", "https://www.ilsos.gov", "Form the LLC online, or register a company formed in another state to do business in Illinois.", "在线设立 LLC，或为外州公司办理在伊利诺伊州经营的登记。", true],
    ["wa-sos", "WA", "state", 20, null, "Certificate of Formation", "LLC formation", "LLC 设立", "Washington Secretary of State, Corporations", "华盛顿州州务卿公司处", "https://ccfs.sos.wa.gov", "Form the company or register a foreign company online.", "在线设立公司或办理外州公司登记。", true],
    ["ma-sos", "MA", "state", 20, 500, "Certificate of Organization", "LLC formation", "LLC 设立", "Secretary of the Commonwealth, Corporations Division", "马萨诸塞州州务卿公司处", "https://www.sec.state.ma.us", "Form the LLC or register a foreign company online.", "在线设立 LLC 或办理外州公司登记。", true],
    ["ma-tax", "MA", "state", 30, 0, "MassTaxConnect registration", "Sales tax registration", "销售税登记", "Massachusetts Department of Revenue", "马萨诸塞州税务局", "https://mtc.dor.state.ma.us", "Register for sales tax and withholding before trading.", "开业前登记销售税和预扣税。", false],
    ["fl-sunbiz", "FL", "state", 20, 125, "Articles of Organization", "LLC formation", "LLC 设立", "Florida Division of Corporations (Sunbiz)", "佛罗里达州公司处（Sunbiz）", "https://dos.fl.gov/sunbiz/", "Form the LLC or register a foreign company online.", "在线设立 LLC 或办理外州公司登记。", true],
    ["dc-dlcp", "DC", "city", 20, null, "Basic Business License", "Corporate registration and basic business license", "公司登记与基本营业执照", "DC Department of Licensing and Consumer Protection", "华盛顿特区许可与消费者保护局", "https://dlcp.dc.gov", "Register the company, then get the basic business license for the activity.", "先登记公司，再按经营范围申请基本营业执照。", false],
    ["ga-sos", "GA", "state", 20, null, "Articles of Organization (eCorp)", "LLC formation", "LLC 设立", "Georgia Secretary of State, Corporations", "佐治亚州州务卿公司处", "https://ecorp.sos.ga.gov", "Form the LLC or register a foreign company online.", "在线设立 LLC 或办理外州公司登记。", true],
    ["ga-tax", "GA", "state", 30, 0, "Georgia Tax Center registration", "Sales tax registration", "销售税登记", "Georgia Department of Revenue", "佐治亚州税务局", "https://gtc.dor.ga.gov", "Register for sales and withholding tax online.", "在线登记销售税和预扣税。", false],
    ["pa-dos", "PA", "state", 20, 125, "Certificate of Organization", "LLC formation", "LLC 设立", "Pennsylvania Department of State", "宾夕法尼亚州州务厅", "https://file.dos.pa.gov", "Form the LLC or register a foreign company online.", "在线设立 LLC 或办理外州公司登记。", true],
    ["nv-silverflume", "NV", "state", 20, null, "Articles of Organization and State Business License", "LLC formation and state business license", "LLC 设立与州营业执照", "Nevada Secretary of State (SilverFlume)", "内华达州州务卿（SilverFlume）", "https://www.nvsilverflume.gov", "Form the company and get the state business license together online.", "在线同时设立公司并取得州营业执照。", true],
    ["co-sos", "CO", "state", 20, null, "Articles of Organization", "LLC formation", "LLC 设立", "Colorado Secretary of State", "科罗拉多州州务卿", "https://www.coloradosos.gov", "Form the LLC online with the Secretary of State, or register a company formed elsewhere.", "通过州务卿网站在线设立 LLC，或为外地公司办理登记。", true],
    ["nj-formation", "NJ", "state", 20, null, "Public Records Filing for New Business Entity", "Business formation and tax registration", "企业设立与税务登记", "NJ Division of Revenue and Enterprise Services", "新泽西州税收与企业服务处", "https://www.nj.gov/treasury/revenue/", "Form or register the company, then register for state taxes.", "设立或登记公司后登记州税务。", true],
  ] as const).map(([id, where, level, order, fee, form, ten, tzh, aen, azh, url, hen, hzh, formation]) => W({ id, where, level: level as Level, method: "online", order, fee, cur: "USD",
    ...(formation ? { needs: { newEntity: true } } : {}), ...(/food|dbpr/.test(id) ? { segs: ["restaurant"] as Segment[], needs: { food: true } } : {}),
    // a DC restaurant's basic business license is the Food Services license (dc-food in local-us.ts)
    ...(id === "dc-dlcp" ? { segs: ["retail", "seller", "warehouse"] as Segment[] } : {}),
    form, title: [ten, tzh], agency: [aen, azh], how: [hen, hzh], url,
    ...(formation ? { foreign: ["A company formed in another state or abroad registers as a foreign entity instead.", "在外州或境外成立的公司改为办理外地公司登记。"] as T } : {}) })),
];

/* ------------------------------------------------------------------ where it is */

/** state: the US state the place says it is in, by its postal code ("Columbus, Georgia", "Plano, TX", "a shop in
 *  Kentucky"; Louisiana is "LA" here and "LOU" in the codes).
 *  town: when no city is read, the town of its own the place names whose name holds another place's ("Miami Beach",
 *  "Hawaiian Gardens"): its English name, state and the names it goes by (src/forms/world.ts, holding). */
export type Place = { codes: string[]; country?: Country; city?: City; known: boolean; town?: { en: string; state: string; names: string[] }; state?: string };
const HAS = new Map<string, RegExp | null>();
const has = (text: string, alias: string) => { let re = HAS.get(alias); if (re === undefined) { re = /[a-z]/.test(alias) ? new RegExp(`(^|[^a-z])${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i") : null; HAS.set(alias, re); } return re ? re.test(text) : text.includes(alias); };

/** The countries, states and cities in a place, as the codes the steps use. known: a city with its own local steps. */
/** Accents dropped, so "San José" and "Querétaro" match the library's "san jose" and "queretaro" (Chinese is unchanged). */
/** A place with its accents removed, and the letters that don't decompose folded too (ı, ø, ł, ß, æ), so "Kadıköy" and "kadikoy" read alike. */
// NFC at the end puts Korean (and Japanese kana with their marks) back together after NFD took them apart
export const unaccent = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[øØ]/g, "o").replace(/[łŁ]/g, "l").replace(/ß/g, "ss").replace(/[æÆ]/g, "ae").normalize("NFC");
const US_STATE_CODE = /,\s*(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\.?(\s+\d{5}(-\d{4})?)?\s*$/;
const PLAIN = new Map<City, string[]>();
const plainAliases = (x: City) => { let a = PLAIN.get(x); if (!a) { a = x.aliases.map(y => unaccent(y.toLowerCase())); PLAIN.set(x, a); } return a; };
/** A name taken out of a place, so a city's name inside it no longer reads ("miami beach, fl" → " , fl"). */
const DROP = new Map<string, RegExp>();
export const drop = (text: string, name: string) => {
  if (!/[a-z]/.test(name)) return text.split(name).join(" ");
  let re = DROP.get(name); if (!re) { re = new RegExp(`(^|[^a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=[^a-z]|$)`, "gi"); DROP.set(name, re); }
  return text.replace(re, "$1 ");
};
/** The US towns of their own whose names hold a listed city's, by the city, longest first: "Miami Beach", "North Miami"
 *  and seven more Miami-Dade cities hold "Miami", "South San Francisco" holds "San Francisco", "North Las Vegas" holds
 *  "Las Vegas", "West Sacramento" holds "Sacramento"; abroad, "North Bergen" (New Jersey) holds Bergen and
 *  "Florence-Firestone" (Los Angeles County) Florence. Each is its own place, so it is that town and none of the bigger
 *  city's steps apply. Until 2026-12-09 "Miami Beach, FL" was given the City of
 *  Miami's certificate of use and business tax receipt, "South San Francisco, CA" San Francisco's business
 *  registration, "Chicago Heights, IL" Chicago's business license and "West Sacramento, CA" Sacramento's business tax.
 *  Read from the town list (src/forms/usplace.ts), so a town added there is never read as its neighbor. A neighborhood
 *  inside the city ("South Boston", "East Austin") isn't a town of its own and still reads as the city. */
type Town = (typeof KNOWN_TOWNS)[number];
/** The runs of a name another name could be, word by word ("north miami beach": "north miami", "miami", "miami beach"
 *  and the rest; every run of a Chinese name's characters). */
const runs = (n: string): string[] => {
  const out: string[] = [], letter = (c: string) => c >= "a" && c <= "z";
  if (!/[a-z]/.test(n)) { for (let i = 0; i < n.length; i++) for (let j = i + 1; j <= n.length; j++) out.push(n.slice(i, j)); return out; }
  const starts = [0], ends = [n.length];
  for (let i = 1; i < n.length; i++) { if (!letter(n[i - 1]) && letter(n[i])) starts.push(i); if (letter(n[i - 1]) && !letter(n[i])) ends.push(i); }
  for (const a of starts) for (const b of ends) if (b > a) out.push(n.slice(a, b));
  return out;
};
const longest = (t: Town) => Math.max(...t.names.map(n => n.length));
/** Every listed city with the towns inside its name, built once from the town list by each town name's runs (not by
 *  testing every town against every city, which took 36 ms on the first place read). */
let INSIDE: Map<City, Town[]> | undefined;
const insideAll = () => {
  if (INSIDE) return INSIDE;
  const byAlias = new Map<string, City[]>(), m = new Map<City, Town[]>();
  for (const x of CITIES) if (x.country !== "US" || x.state) for (const a of plainAliases(x)) byAlias.set(a, [...(byAlias.get(a) ?? []), x]);
  for (const k of KNOWN_TOWNS) for (const n of k.names) for (const r of runs(n)) if (r !== n) for (const x of byAlias.get(r) ?? []) {
    const own = plainAliases(x), l = m.get(x) ?? [];
    if ((x.country !== "US" || k.state === x.state) && k.en !== x.en.toLowerCase() && !k.names.some(y => own.includes(y)) && has(n, r) && !l.includes(k)) m.set(x, [...l, k]);
  }
  for (const [x, l] of m) m.set(x, [...l].sort((a, b) => longest(b) - longest(a)));
  return INSIDE = m;
};
const NONE: Town[] = [];
const insideOf = (x: City): Town[] => insideAll().get(x) ?? NONE;
/** One test for whether a place names any of the towns at all: most name none, and are read the plain way. */
const anyNamed = (towns: Town[]) => {
  const latin = [...new Set(towns.flatMap(t => t.names).filter(n => /[a-z]/.test(n)))].sort((a, b) => b.length - a.length), zh = towns.flatMap(t => t.names).filter(n => !/[a-z]/.test(n));
  const re = latin.length ? new RegExp(`(^|[^a-z])(${latin.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})([^a-z]|$)`, "i") : undefined;
  return (text: string) => !!re?.test(text) || zh.some(n => text.includes(n));
};
let INSIDE_NAMED: ((text: string) => boolean) | undefined;
const insideNamed = (text: string) => (INSIDE_NAMED ??= anyNamed([...new Set([...insideAll().values()].flat())]))(text);
/** New York City's, Los Angeles's ("LA") and Houston's own words, which the registry reads for their steps (placesOf). */
const MAIN_CITY_WORDS = /\b(new york|manhattan|brooklyn|queens|bronx|staten island|flushing|astoria|long island city|elmhurst|los angeles|la|houston)\b/;
/** Those cities themselves, in their own states: Houston, Texas is Houston. */
const MAIN_SELF: Record<string, string> = { "new york": "NY", manhattan: "NY", brooklyn: "NY", queens: "NY", bronx: "NY", "staten island": "NY", flushing: "NY", astoria: "NY", "long island city": "NY", elmhurst: "NY", "los angeles": "CA", houston: "TX" };
/** The towns of their own whose names hold another place's: a listed city's (insideOf), another state's ("Hawaiian
 *  Gardens" holds Hawaii, "Virginia Gardens" Virginia), New York City's, Los Angeles's or Houston's ("Manhattan Beach",
 *  "West New York", "La Puente", "La Mesa") or another country's ("West Jordan", "Mount Lebanon"), longest first. Until 2026-12-09 Hawaiian Gardens, CA was given Hawaii's LLC, general excise tax
 *  and unemployment account beside California's, and Manhattan Beach, CA New York's LLC and New York City's certificate
 *  of occupancy. */
let HOLDING: Town[] | undefined, HELD_NAMED: ((text: string) => boolean) | undefined;
/** A name that holds a country's without being it ("West Jordan", "Mount Lebanon"; "San Marino" and "New Brunswick" are
 *  a country's and a province's own names, so they stay theirs). */
const holdsCountry = (n: string) => { const k = countryNamed(n), hit = k && k.code !== "US" ? k.names.exec(n)?.[0]?.trim() ?? "" : ""; return !!hit && hit !== n && !regionOf(n); };
const holding = () => HOLDING ??= KNOWN_TOWNS.filter(t => t.names.some(n => (MAIN_CITY_WORDS.test(n) && MAIN_SELF[n] !== t.state) || STATES.some(s => s.code !== (t.state === "LA" ? "LOU" : t.state) && s.names.test(n)) || holdsCountry(n))
  || [...insideAll().values()].some(l => l.includes(t))).sort((a, b) => longest(b) - longest(a));
const heldNamed = (text: string) => (HELD_NAMED ??= anyNamed(holding()))(text);
/** Towns of their own abroad whose names hold a listed city's: each has its own council and its own licences, so none of
 *  the bigger city's steps apply. Until 2026-12-09 (bug hunt) the Miami Beach fix above read towns out only in the US:
 *  North Vancouver and West Vancouver (their own district and city councils, cnv.org, dnv.org, westvancouver.ca) took
 *  the City of Vancouver's business licence, North Sydney (its own council, northsydney.nsw.gov.au) the City of
 *  Sydney's food notification and Frankfurt (Oder) (Brandenburg, frankfurt-oder.de) Frankfurt am Main's building office.
 *  state: the province or state the town is in, for its own steps. A district inside the city ("North York", "Hamburg-
 *  Harburg", "North Shore, Auckland") isn't a town of its own and still reads as the city. */
export const TOWNS_ABROAD: { en: string; country: string; state?: string; names: string[] }[] = [
  { en: "North Vancouver", country: "CA", state: "CA-BC", names: ["north vancouver", "北温哥华", "北温"] },
  { en: "West Vancouver", country: "CA", state: "CA-BC", names: ["west vancouver", "西温哥华"] },
  { en: "North Sydney", country: "AU", state: "AU-NSW", names: ["north sydney", "北悉尼"] },
  { en: "Frankfurt (Oder)", country: "DE", names: ["frankfurt (oder)", "frankfurt an der oder", "frankfurt/oder", "frankfurt / oder", "frankfurt oder", "奥得河畔法兰克福"] },
];
const ABROAD_NAMED = anyNamed(TOWNS_ABROAD.map(t => ({ en: t.en, state: t.country, names: t.names })));
/** A US territory named last, or first in Chinese (an address there runs from the largest place down): Puerto Rico,
 *  the US Virgin Islands, Guam, the Northern Mariana Islands, American Samoa, or their postal codes. A business named
 *  for one ("Guam Grill, Houston, TX", "波多黎各餐厅, 纽约") is where its address says. */
const US_TERRITORY = /(^|[^a-z])(puerto rico|u\.?\s?s\.?\s+virgin islands|usvi|guam|northern mariana islands|cnmi|american samoa)\.?(\s+\d{5}(-\d{4})?)?(\s*,?\s*(usa|u\.s\.a?\.?|united states( of america)?))?\s*$|,\s*(pr|vi|gu|mp|as)\.?(\s+\d{5}(-\d{4})?)?\s*$|^\s*(美国)?(波多黎各|关岛|美属维尔京群岛|北马里亚纳群岛|美属萨摩亚)/i;
export const usTerritory = (place: string) => US_TERRITORY.test(unaccent(place));
/** Georgia the country, which shares its name with a US state: by its cities, its Chinese name, or said outright. */
const GEORGIA_THE_COUNTRY = /\btbilisi\b|\bbatumi\b|\bkutaisi\b|republic of georgia|georgia \(country\)|格鲁吉亚|第比利斯/i;
/** A country the registry has no forms for, as the registry names countries. Its code never joins the place's codes
 *  as a US state's would: ABROAD marks it (Indiana is "IN", and so is India). */
const ELSEWHERE = new Map<string, Country>();
function elsewhere(w: string): Country | undefined {
  const c = countryNamed(w);
  if (!c || c.code === "US") return undefined;
  const held = COUNTRIES.find(x => x.code === c.code || (c.code === "MO" && x.code === "MAC"));
  if (held) return held;
  let k = ELSEWHERE.get(c.code);
  if (!k) { k = { code: c.code, en: c.en, zh: c.zh, currency: c.currency, names: c.names }; ELSEWHERE.set(c.code, k); }
  return k;
}
/** The US towns and cities the lists typed by hand know, by every name: a name of theirs is never read as a place abroad
 *  by the database alone. */
let US_LISTED: Set<string> | undefined;
const usListed = () => US_LISTED ??= new Set([...KNOWN_TOWNS.flatMap(t => t.names), ...Object.keys(CITY_SITES).map(k => k.split("|")[0]), ...CITIES.filter(c => c.country === "US").flatMap(c => c.aliases)].map(n => unaccent(n.toLowerCase())));
/** A US place in the database of 50,000 people or more by that name (Westminster, California and Colorado). */
const bigUsPlace = (name: string) => placesNamed(name).some(x => x.country === "US" && x.pop >= 50);
/** Any country by its ISO code: a held one, else the registry's way of naming one it holds no forms for. */
function countryByCode(code: string): Country | undefined {
  const held = COUNTRIES.find(x => x.code === code || (code === "MO" && x.code === "MAC"));
  if (held) return held;
  const c = anyCountry(code);
  if (!c || c.code === "US") return undefined;
  let k = ELSEWHERE.get(c.code);
  if (!k) { k = { code: c.code, en: c.en, zh: c.zh, currency: c.currency, names: c.names }; ELSEWHERE.set(c.code, k); }
  return k;
}
/** A town and its state's code written with no comma between ("Shreveport LA", "a bakery in Lafayette LA 70501") get
 *  the comma, so the code is read as the state's: until 2026-12-09 neither was read as Louisiana. Only a place that the
 *  places database has in that state (src/geo/gazetteer.ts, townThenCode); anything else is left as written. */
function commaBeforeCode(text: string): string {
  if (/[,，]\s*[a-z]{2}\.?(\s+\d{5}(-\d{4})?)?\s*$/i.test(text)) return text;
  const t = townThenCode(text);
  if (!t || t.at < 0) return text;
  const end = t.at + t.town.length;
  return `${text.slice(0, end)},${text.slice(end)}`;
}
/** The city abroad that a place names when no list typed by hand knows it and nothing else in the place says where it
 *  is: a city followed by its own province ("Nagpur, Maharashtra"), or a big city that no US place shares a name with
 *  ("Ulsan", "a restaurant in Nagpur"). From the open places database (src/geo/gazetteer.ts); undefined otherwise. */
function placeAbroadAlone(w: string): string | undefined {
  const parts = w.split(/[,，]/).map(p => p.trim()).filter(Boolean);
  // a name a US town on the lists typed by hand goes by waits for its country ("Riga", "Cheltenham")
  const tail = (p: string) => { const t = p.replace(/^.*\b(?:in|at|near)\s+/i, "").trim(); return usListed().has(t) ? "" : t; };
  for (let i = 0; i + 1 < parts.length; i++) { const r = cityInRegion(tail(parts[i]), parts[i + 1]); if (r) return r.country; }
  for (let i = parts.length - 1; i >= 0; i--) { const c = cityAbroadAlone(tail(parts[i])); if (c) return c.country; }
  // a province or a city that is a province of its own ("Hai Phong", "Gyeonggi-do"), when only one country has a division
  // of that name and no US place or state goes by it
  for (let i = parts.length - 1; i >= 0; i--) {
    const t = tail(parts[i]), ks = new Set(regionsNamed(t).map(r => r.country));
    // (a city of that name smaller than BIG_ALONE, as Riga and Kumamoto are, waits for its country: see cityAbroadAlone)
    const k = [...ks][0];
    if (ks.size === 1 && k !== "US" && t.length >= 4 && !usPlaceNamed(t) && !STATES.some(x => x.names.test(t)) && !placesNamed(t).some(x => x.country === k && x.pop < BIG_ALONE)) return k;
  }
  return undefined;
}
/** The country a place names, read from its last part back ("Calle Venezuela 12, Valencia, Spain" is in Spain): any
 *  country's name or region first, the longest name winning ("New South Wales" is Australia's, not England's "Wales"),
 *  then a held country's own words (Mexico's states). A province's code counts only as a part of its own ("Hamilton,
 *  ON"), never as a word inside one. undefined when no part names a country other than the United States. */
function namedIn(text: string): Country | undefined {
  const parts = text.split(/[,，]/).map(s => s.trim()).filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i--) {
    const r = parts.length > 1 && i > 0 ? regionOf(parts[i]) : undefined;
    const k = elsewhere(parts[i]) ?? (r ? elsewhere(r.en) : undefined) ?? COUNTRIES.find(x => x.code !== "US" && x.names.test(parts[i]));
    if (k) return k;
  }
  return undefined;
}
/** Any of the states above, in one test: most places name none, and are read without testing each. */
const ANY_STATE = new RegExp(STATES.map(s => `(?:${s.names.source})`).join("|"), "i");
const STATE_WORDS = Object.keys(US_STATE_NAMES).sort((a, b) => b.length - a.length).join("|");
/** A street, square or road named for a state ("Calle Colorado 12", "Avenida Florida 500", "Via Nevada 3", "Avenue du
 *  Maine", "Michigan Ave", "Pennsylvania Avenue"): the state isn't where the business is. */
const STATE_STREET = new RegExp(`(^|[^a-z])((calle|avenida|avda|av|rua|via|viale|corso|rue|avenue|boulevard|blvd|bd|paseo|carrera|plaza|praca|piazza|jalan|strasse)\\.?\\s+((de|del|de la|du|da|do|di|della)\\s+)?(${STATE_WORDS})|(${STATE_WORDS})\\s+(street|st|avenue|ave|av|road|rd|boulevard|blvd|drive|dr|lane|ln|way|place|pl|court|ct|terrace|ter|parkway|pkwy|highway|hwy|square|sq|trail|trl|circle|cir|turnpike|tpke|pike|expressway|expy))(?=[^a-z]|$)`, "gi");
const STATE_ANY = new RegExp(`(^|[^a-z])(${STATE_WORDS})([^a-z]|$)`, "i");
/** The text of a place in which a US state's name says where it is: the parts after the last that names another country
 *  ("Florida, Uruguay", "Virginia Water, Surrey, UK" and "Calle Florida, Buenos Aires, Argentina" are abroad; "Jamaica, New
 *  York" and "Mexico, Missouri" name the state after the country), with any street named for a state read out ("Calle
 *  Colorado 12, Mexico City", "Michigan Ave, Chicago"). Until 2026-12-09 each of these took the state's steps, and the
 *  first three were planned in the United States. A part that is itself a state's name ("Georgia", "New Mexico") is the
 *  state, not a country. */
const statePlace = (local: string) => {
  if (!STATE_ANY.test(local)) return local;
  const parts = local.split(/[,，]/);
  let i = parts.length - 1;
  for (; i > 0; i--) {
    const p = parts[i].trim().toLowerCase().replace(/\s*\d{5}(-\d{4})?$/, "");
    if (!p || STATE_ANY.test(p) || US_STATE_CODES.has(p.toUpperCase())) continue;
    const k = countryNamed(p);
    if (k && k.code !== "US") break;
  }
  return (i > 0 ? "," + parts.slice(i + 1).join(",") : local).replace(STATE_STREET, "$1 ");
};
/** A state named last with no comma before it, alone or after the town ("Kentucky", "a shop in Kentucky", "Louisville
 *  Kentucky", "Columbus Georgia USA"), as its postal code. Washington alone is the city as often as the state. */
const STATE_TAIL = new RegExp(`(^|[^a-z])(${STATE_WORDS})\\.?\\s*(\\d{5}(-\\d{4})?)?(\\s*,?\\s*(usa|u\\.s\\.a?\\.?|united states( of america)?))?\\s*$`, "i");
const tailState = (text: string) => { const n = STATE_TAIL.exec(text)?.[2]?.toLowerCase(); return n && n !== "washington" ? US_STATE_NAMES[n] : undefined; };
/** Where a place stands in a text, and where a place's name only names a business there. A place's name inside a
 *  business's name says what the business serves, not where it is: "China Garden, Los Angeles", "Chicago pizza shop in
 *  Houston", "Texas BBQ restaurant in Los Angeles", 在洛杉矶开台湾奶茶店 and 在纽约开北京烤鸭店 are in Los Angeles, Houston
 *  and New York. Until 2026-12-09 (bug hunt) each was read where its name pointed: Odelia told the owner of a China
 *  Garden restaurant in Brooklyn to ask China's licensing authority, answered a Chicago pizza shop in Houston with
 *  Chicago's business license, gave a Texas BBQ restaurant in Los Angeles Texas's steps beside California's, and sent a
 *  Taiwanese milk tea shop in Los Angeles to Taiwan's authority.
 *  A place stands where the text ends on it: its last parts, each a place's name alone ("…, Los Angeles", "…, Houston,
 *  TX", "…, Valencia, Spain"), or "in", "at" or "near" one at the end ("… in Brooklyn"); in Chinese, a place after 在
 *  (在洛杉矶开), a part of its own (…，洛杉矶), or else the place a text starts with (洛杉矶台湾奶茶店). Any other part, or
 *  the words before "in", that names a place the standing one can't be in (a country, a state or a city elsewhere) is
 *  blanked out, its length kept, and so is that name in Chinese. A place that can be there stays ("Downtown Los Angeles,
 *  CA", "Shanghai Pudong, China"), and so does a part that is a place's name alone ("Brooklyn, New York", "Jamaica,
 *  Queens"); two standing places that can't both be (我在纽约，想在上海开店) blank nothing. Read by worldPlaces, placesOf
 *  (src/forms/registry.ts), stateOf (src/plan/preview.ts) and the start line (src/plan/line.ts). */
type At = { country: string; state?: string; city?: string };
/** China said alone holds Hong Kong, Macau and Taiwan written beside it (中国香港, "Taipei, Taiwan, China"). */
const inCN = (a: At, b: At) => a.country === "CN" && !a.state && !a.city && ["HK", "MO", "TW"].includes(b.country);
const fits = (a: At, b: At) => a.country === b.country ? (!a.state || !b.state || a.state === b.state) && (!a.city || !b.city || a.city === b.city) : inCN(a, b) || inCN(b, a);
const fitsAny = (as: At[], bs: At[]) => as.some(a => bs.some(b => fits(a, b)));
/** The more exact of two readings of one place that agree: "Los Angeles" in California, "Valencia" in Spain. */
const narrow = (as: At[], bs: At[]) => { const out: At[] = []; for (const a of as) for (const b of bs) if (fits(a, b)) out.push(inCN(a, b) ? b : inCN(b, a) ? a : { country: a.country, state: a.state ?? b.state, city: a.city ?? b.city }); return out; };
const NYC_WORDS = ["new york", "new york city", "nyc", "manhattan", "brooklyn", "queens", "bronx", "the bronx", "staten island", "flushing", "astoria", "long island city", "elmhurst", "纽约", "纽约市", "法拉盛", "曼哈顿", "皇后区", "布鲁克林"];
const US_WORDS = ["usa", "u.s.", "u.s.a.", "u.s.a", "us", "united states", "united states of america", "america", "美国", "美國"];
const cc = (code: string) => code === "MAC" ? "MO" : code === "LOU" ? "LA" : code;
let NAMED: Map<string, At[]> | undefined, LATIN_LONGEST = 0, ZH_NAMED: string[] | undefined;
const named = () => {
  if (NAMED) return NAMED;
  const m = new Map<string, At[]>();
  const add = (n: string, a: At) => { const k = n.toLowerCase().trim(); if (!k) return; const l = m.get(k) ?? []; if (!l.some(x => x.country === a.country && x.state === a.state && x.city === a.city)) l.push(a); m.set(k, l); };
  for (const t of KNOWN_TOWNS) for (const n of t.names) add(n, { country: "US", state: t.state, city: t.en.toLowerCase() });
  // a city by its own names too, and by an alias's town without its state ("kansas city, mo" is "kansas city" in Missouri)
  for (const x of CITIES) {
    const at: At = x.country === "US" ? { country: "US", state: x.state, city: x.en.toLowerCase() } : { country: cc(x.country), city: x.en.toLowerCase() };
    for (const a of [x.en, x.zh, ...plainAliases(x)]) { const n = unaccent(a.toLowerCase()).trim(); add(n, at); if (n.includes(",")) add(n.split(",")[0].trim(), at); }
  }
  for (const n of NYC_WORDS) add(n, { country: "US", state: "NY", city: "new york" });
  for (const [n, code] of [...Object.entries(US_STATE_NAMES), ...Object.entries(ZH_STATE)]) add(n, { country: "US", state: code });
  for (const n of US_WORDS) if (!/^us$/.test(n)) add(n, { country: "US" });
  // a country's Chinese names, which have no word to end on (its Latin names are read by countryNamed)
  for (const k of allCountries()) for (const n of k.names.source.split("|")) if (/^[㐀-鿿]+$/.test(n)) add(n, { country: cc(k.code) });
  ZH_NAMED = [...m.keys()].filter(k => /^[㐀-鿿][㐀-鿿（）]*$/.test(k)).sort((a, b) => b.length - a.length);
  return NAMED = m;
};
/** All the Latin names above in one pattern, built the first time a text has a business's part to read. */
/** The Latin names in a text, leftmost and longest first, each between letters it isn't part of: a lookup of each stretch
 *  from a word's start to a word's end, which a regular expression of every name took a third of a millisecond to do. */
function latinNames(text: string): string[] {
  const m = named(), out: string[] = [], letter = (c: string | undefined) => c !== undefined && c >= "a" && c <= "z";
  if (!LATIN_LONGEST) for (const k of m.keys()) if (/[a-z]/.test(k)) LATIN_LONGEST = Math.max(LATIN_LONGEST, k.length);
  for (let i = 0; i < text.length;) {
    let hit = 0;
    if (!letter(text[i - 1]) && text[i] !== " ") for (let j = Math.min(text.length, i + LATIN_LONGEST); j > i; j--) {
      if (letter(text[j])) continue;
      const k = text.slice(i, j);
      if (/[a-z]/.test(k) && m.has(k)) { hit = j; break; }
    }
    if (hit) { out.push(text.slice(i, hit)); i = hit; } else i++;
  }
  return out;
}
/** What a Latin part names when it is a place's name and nothing else ("Los Angeles", "TX 77002", "Spain", "Ontario",
 *  "Flushing NY"), else undefined. */
const ALONE = new Map<string, At[] | undefined>();
/** What one part of a place names on its own, or nothing when it isn't a place by itself: a part is read once. */
function aloneAt(part: string): At[] | undefined {
  if (ALONE.has(part)) return ALONE.get(part);
  if (ALONE.size > 5000) ALONE.clear();
  const at = readAlone(part);
  ALONE.set(part, at);
  return at;
}
function readAlone(part: string): At[] | undefined {
  const s = part.replace(/[.!?。？！]+$/, "").replace(/\s+\d{5}(-\d{4})?$/, "").replace(/^the\s+/, "").trim();
  if (!s) return undefined;
  if (/^[a-z]{2}$/.test(s) && US_STATE_CODES.has(s.toUpperCase())) return [{ country: "US", state: s.toUpperCase() }];
  if (/^(usa|u\.s\.a?\.?|united states( of america)?)$/.test(s)) return [{ country: "US" }];
  const out = [...(named().get(s) ?? [])];
  if (isCountryName(s)) { const k = countryNamed(s); if (k) out.push({ country: cc(k.code) }); }
  const r = regionOf(s); if (r) out.push({ country: cc(r.code) });
  const c = cityAlias(s); if (c) { const k = countryNamed(s); if (k) out.push({ country: cc(k.code), city: c.toLowerCase() }); }
  if (out.length) return out;
  // a town and its state with no comma between ("Flushing NY", "Houston Texas")
  const m = /^(.+?)\s+([a-z]{2}|[a-z]+(?: [a-z]+)?)$/.exec(s), st = m ? (m[2].length === 2 ? (US_STATE_CODES.has(m[2].toUpperCase()) ? m[2].toUpperCase() : undefined) : US_STATE_NAMES[m[2]]) : undefined;
  const town = m && st ? named().get(m[1]) : undefined;
  const both = town ? narrow(town, [{ country: "US", state: st }]) : [];
  return both.length ? both : undefined;
}
/** Every place a Latin text names: a country, a state, a town or city at home or abroad. */
function latinAt(text: string): At[][] {
  const out: At[][] = [];
  for (const n of latinNames(text)) out.push(named().get(n)!);
  const k = countryNamed(text); if (k) out.push([{ country: cc(k.code) }]);
  return out;
}
const blankOut = (s: string, from: number, to: number) => s.slice(0, from) + " ".repeat(to - from) + s.slice(to);
// 市, 省 or 区 between names, or a name with its country in brackets (圣地亚哥（智利）)
const ZH_ADMIN_GAP = /^[\s市省州县縣区區（）()]*$/;
export function businessNamesOut(text: string): string {
  if (!text) return text;
  // one place is read many times over (a plan reads it for every step), and placesOf hands worldPlaces what this returned
  const seen = OUT_SEEN.get(text);
  if (seen !== undefined) return seen;
  if (OUT_SEEN.size > 5000) OUT_SEEN.clear();
  const out = namesOut(text);
  OUT_SEEN.set(text, out); OUT_SEEN.set(out, out);
  return out;
}
const OUT_SEEN = new Map<string, string>();
function namesOut(text: string): string {
  const low = text.toLowerCase();
  if (low.length !== text.length) return text;
  if (/[㐀-鿿]/.test(low)) return zhNamesOut(text);
  // the parts, each with where it starts
  const parts: { at: number; s: string }[] = [];
  { let at = 0; for (const p of low.split(/[,;，]/)) { parts.push({ at, s: p }); at += p.length + 1; } }
  let i = parts.length - 1, stand: At[] | undefined;
  // a question that ends on its verb: "What permits does China Garden, Los Angeles need?"
  const asked = /^\s*(.*?\S)\s+(?:need|needs|require|requires)\s*[?.!]*\s*$/.exec(parts[i].s), last = asked ? aloneAt(asked[1]) : undefined;
  if (last && i > 0) { stand = last; i--; }
  for (; i >= 0; i--) {
    const a = aloneAt(parts[i].s.trim());
    if (!a) break;
    const next = stand ? narrow(a, stand) : a;
    if (!next.length) break;
    stand = next;
  }
  const ranges: [number, number][] = [];
  if (i >= 0 && !aloneAt(parts[i].s.trim())) {
    // "… in Brooklyn": the words before "in" are the business
    // A town Odelia doesn't know stays ("Shanghai noodle shop in Dayton, OH" is in Dayton), and a place after "in" that the
    // last part doesn't hold leaves the line as it is ("Bakery in Macau, MO" is Macau's code, "Restaurant in Shanghai, WV")
    const m = /^(.*?\S)\s+(?:in|at|near|en|em|à)\s+([^\s].*?)[.!?]*\s*$/.exec(parts[i].s), a = m ? aloneAt(m[2]) : undefined;
    const next = a ? (stand ? narrow(a, stand) : a) : [];
    if (a && !next.length) return text;
    if (m && (next.length || stand)) { if (next.length) stand = next; ranges.push([parts[i].at, parts[i].at + parts[i].s.indexOf(m[1]) + m[1].length]); }
    // the part right before a province or state abroad is the town it is in, not a business's name: "Richmond Hill, ON"
    // was blanked as a business named for Richmond, so it read as nowhere (until 2026-12-10)
    else if (stand && !(i === parts.length - 2 && regionOf(parts[i + 1].s.trim()) && !isCountryName(parts[i + 1].s.trim()))) ranges.push([parts[i].at, parts[i].at + parts[i].s.length]);
  }
  if (!stand) return text;
  for (let j = 0; j < i; j++) if (!aloneAt(parts[j].s.trim())) ranges.push([parts[j].at, parts[j].at + parts[j].s.length]);
  let out = text;
  for (const [from, to] of ranges) if (latinAt(low.slice(from, to)).some(a => !fitsAny(a, stand!))) out = blankOut(out, from, to);
  return out;
}
/** The same in Chinese, where a place's name has no word to end on: each name is blanked on its own. */
function zhNamesOut(text: string): string {
  named();
  const taken = new Uint8Array(text.length), occ: { i: number; n: string; at: At[] }[] = [];
  for (const n of ZH_NAMED!) for (let j = text.indexOf(n); j >= 0; j = text.indexOf(n, j + 1)) {
    if (taken.subarray(j, j + n.length).some(x => x)) continue;
    taken.fill(1, j, j + n.length); occ.push({ i: j, n, at: NAMED!.get(n)! });
  }
  if (occ.length < 2) return text;
  occ.sort((a, b) => a.i - b.i);
  // runs of names that read as one place (美国加州洛杉矶, 日本大阪, 上海浦东): side by side, or with 市, 省 or 区 between
  const runs: { from: number; to: number; at: At[]; occ: typeof occ }[] = [];
  for (const o of occ) {
    const r = runs[runs.length - 1], gap = r && ZH_ADMIN_GAP.test(text.slice(r.to, o.i));
    const joined = gap ? narrow(o.at, r.at) : [];
    // a town after its county's or its area's city, as an address is written, big to small, with nothing after it
    // (洛杉矶县阿罕布拉, 洛杉矶阿罕布拉: Alhambra in Los Angeles County) is where the place is. Until 2026-12-09 the town
    // was read as a business's name and blanked, so the address took the City of Los Angeles's steps and not Alhambra's
    const inArea = gap && !joined.length && ZH_ADMIN_GAP.test(text.slice(o.i + o.n.length))
      ? o.at.filter(a => a.country === "US" && !!a.state && r.at.some(b => b.country === "US" && b.state === a.state)) : [];
    if (r && (joined.length || inArea.length)) { r.to = o.i + o.n.length; r.at = joined.length ? joined : inArea; r.occ.push(o); }
    else runs.push({ from: o.i, to: o.i + o.n.length, at: o.at, occ: [o] });
  }
  if (runs.length < 2) return text;
  const parts = text.split(/[,，;；]/), last = parts[parts.length - 1], lastAt = text.length - last.length;
  const ownPart = (r: (typeof runs)[number]) => r.from >= lastAt && parts.length > 1 && ZH_ADMIN_GAP.test(text.slice(lastAt, r.from) + text.slice(r.to));
  const lastWord = (r: (typeof runs)[number]) => /\s/.test(text.slice(0, r.from)) && ZH_ADMIN_GAP.test(text.slice(r.to)) && /\s$/.test(text.slice(0, r.from));
  let standing = runs.filter(r => /[在于於到]$/.test(text.slice(0, r.from)) || ownPart(r) || lastWord(r));
  if (!standing.length && /^\s*$/.test(text.slice(0, runs[0].from))) standing = [runs[0]];
  if (!standing.length) return text;
  let stand = standing[0].at;
  for (const r of standing.slice(1)) { stand = narrow(r.at, stand); if (!stand.length) return text; }
  let out = text;
  for (const r of runs) if (!standing.includes(r)) for (const o of r.occ) if (!fitsAny(o.at, stand)) out = blankOut(out, o.i, o.i + o.n.length);
  return out;
}
/** The countries the registry holds no forms for, by code: their codes can be a US state's. */
export const notHeld = (code: string) => !COUNTRIES.some(x => x.code === code);
/** The provinces and states abroad the registry has steps for, by the codes its cities and towns carry ("CA-ON",
 *  "AU-NSW"): a province named in a place adds its code only when the registry holds it. A city or town in a new region
 *  brings the region in. */
const REGION_CODES = new Set([...CITIES.map(x => x.state), ...TOWNS_ABROAD.map(x => x.state)].filter((x): x is string => !!x && x.includes("-")));
/** The codes a country's provinces or states go by in an address, where that country's own code is also a US state's. */
const PROVINCE_CODES: Record<string, string[]> = {
  CA: ["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"],
  DE: ["BB", "BE", "BW", "BY", "HB", "HE", "HH", "MV", "NI", "NW", "RP", "SH", "SL", "SN", "ST", "TH"],
  IN: ["AP", "AS", "BR", "CG", "DL", "GJ", "HP", "HR", "JH", "JK", "KA", "KL", "MH", "OR", "PB", "RJ", "TG", "TS", "UK", "UP", "WB"],
};
/** Every name a part of a place is checked against for a slip of the finger beyond the database's own: countries, US
 *  states and the US towns the lists typed by hand know (src/geo/typos.ts). */
let TYPO_NAMES: string[] | undefined;
let LISTED: Set<string> | undefined;
/** The cities and towns abroad, and the Los Angeles names, the lists here know by name and alias ("frankfurt", "north vancouver"): a name the
 *  database files under a longer one (Frankfurt am Main) is still a name as written, never a slip for a US town. */
const listedAbroad = () => LISTED ??= new Set([...CITIES.flatMap(c => [c.en, ...c.aliases]), ...TOWNS_ABROAD.flatMap(t => [t.en, ...t.names]), ...Object.values(ABROAD_CITIES).flatMap(o => Object.keys(o)), ...losAngelesNames()].filter(n => /^[\x00-\x7f]+$/.test(n)).map(n => unaccent(n.toLowerCase()).trim()));
const typoNames = () => TYPO_NAMES ??= [...allCountries().map(c => c.en), ...Object.keys(US_STATE_NAMES), ...usListed(), ...listedAbroad(), ...hoodNames().filter(n => /^[\x00-\x7f]+$/.test(n))];
const STREET_WORD = /\b(st|street|ave|avenue|rd|road|blvd|boulevard|dr|drive|way|ln|lane|pl|place|ct|court|pkwy|hwy|suite|ste|unit|floor|fl|apt|room|tower|building|bldg|po|box)\b|[#\d]/i;
/** Whether a part of a place already names something as written: a place or division in the database, a country, a US
 *  state by name or code, or a town the lists know. */
const namesSomething = (p: string) => {
  const l = unaccent(p.toLowerCase()).trim();
  return /^[a-z]{2}$/.test(l) || placesNamed(l).length > 0 || regionsNamed(l).length > 0 || isCountryName(l) || l in US_STATE_NAMES || usListed().has(l) || listedAbroad().has(l) || !!cityAlias(l) || hoodCities(l).length > 0;
};
const TYPOS = new Map<string, Typos>();
export type Typos = { text: string; fixes: { from: string; to: string; close?: string }[] };
/** A place with each part that names nothing as written read as the name it was most likely meant to be, the way a
 *  phone's keyboard reads a key next to the one meant: "Toronot, ON" → "Toronto, ON", "Flushng, NY" → "Flushing, NY",
 *  "Mumbia, India" → "Mumbai, India", "San Jose, Califronia" → "San Jose, California". Only the last three parts between
 *  commas, only a part (or the words after "in", "at" or "near" in it) of at most three words, and never a street, a
 *  number or a part in other letters. A town that agrees with the state or country written after it is the likelier one.
 *  Until 2026-12-14 one wrong letter lost the city, and the plan asked "Which city?" again. */
export function placeTypos(place: string): Typos {
  const hit = TYPOS.get(place);
  if (hit) return hit;
  const parts = place.split(/([,，])/), fixes: Typos["fixes"] = [];
  const idx = parts.map((_, i) => i).filter(i => i % 2 === 0);
  const last = parts[idx[idx.length - 1]]?.trim() ?? "", lastL = unaccent(last.toLowerCase()).replace(/\s+\d.*$/, "");
  const state = /^[a-z]{2}$/.test(lastL) && US_STATE_CODES.has(lastL.toUpperCase()) ? lastL.toUpperCase() : US_STATE_NAMES[lastL];
  const country = !state && idx.length > 1 ? countryNamed(last)?.code : undefined;
  const fits = (key: string) => placesNamed(key).some(x => state ? x.country === "US" && x.region === state : !!country && x.country === country);
  // what the parts after a part say the place is: the US state or the country written last, else what the rest reads as
  // ("Seoul", "Vancouver, BC"). A part before them is a neighbourhood or a town there, so it is read again only as a name
  // there. Until 2026-12-14 "Tribeca, NY" was read as Trinec (Czechia), "Gangnam, Seoul" as Gannan (China), "Gastown,
  // Vancouver, BC" as Gaston and "Leslieville, Toronto, ON" as Lewisville: neighbourhoods the database doesn't hold
  const within = (i: number): { country: string; state?: string } | undefined => {
    if (state) return { country: "US", state };
    if (country) return { country };
    // a US state named after it ("Tribeca, New York, USA"), or the US itself, which reads as no country
    for (const j of idx.filter(j => j > i)) {
      const l = unaccent(parts[j].toLowerCase()).trim().replace(/\s+\d.*$/, "");
      if (US_STATE_NAMES[l]) return { country: "US", state: US_STATE_NAMES[l] };
      if (/^(usa|u\.?s\.?(a\.?)?|united states( of america)?|america|美国)$/.test(l)) return { country: "US" };
    }
    const rest = parts.slice(i + 1).join("").replace(/^\s*[,，]\s*/, "").trim();
    if (!rest) return undefined;
    const w = worldPlaces(rest);
    return w.country ? { country: w.country.code } : w.state ? { country: "US", state: w.state } : undefined;
  };
  const agrees = (at: { country: string; state?: string }) => (key: string): boolean => {
    if (placesNamed(key).some(x => x.country === at.country && (!at.state || x.region === at.state))) return true;
    if (regionsNamed(key).some(r => r.country === at.country)) return true;
    if (at.country === "US" && !at.state && key in US_STATE_NAMES) return true;
    if (isCountryName(key)) return countryNamed(key)?.code === at.country;
    // a town the lists typed by hand know in that state ("flushing", which the database holds only in Michigan)
    if (at.country === "US" && MAIN_SELF[key] && (!at.state || MAIN_SELF[key] === at.state)) return true;
    if (at.country === "US" && KNOWN_TOWNS.some(t => (!at.state || t.state === at.state) && t.names.some(n => unaccent(n.toLowerCase()) === key))) return true;
    // a neighbourhood of a city there (src/geo/hoods.ts): "Tribeka, NY" is Tribeca, as "Tribeca" is New York's
    if (hoodCities(key).some(c => c.country === at.country && (!at.state || c.state === at.state))) return true;
    // a name only the lists typed by hand know ("koreatown"): what it reads as on its own
    if (placesNamed(key).length || regionsNamed(key).length) return false;
    const w = worldPlaces(shown(key));
    return w.country ? w.country.code === at.country : !!w.state && at.country === "US" && (!at.state || w.state === at.state);
  };
  for (const i of idx.slice(-3)) {
    const part = parts[i];
    if (!part.trim() || STREET_WORD.test(part) || /[^\x00-\x7f]/.test(unaccent(part))) continue;
    const m = /^(.*\b(?:in|at|near)\s+)(.+)$/i.exec(part), lead = m ? m[1] : part.match(/^\s*/)![0], word = (m ? m[2] : part).trim();
    // a town and its state's code with no comma between ("Columbus GA") is read whole elsewhere (townThenCode)
    if (word.split(/\s+/).length > 3 || /\s([a-z]\.?){2}$/i.test(word) || namesSomething(word)) continue;
    const lastPart = i === idx[idx.length - 1], at = lastPart ? undefined : within(i);
    const near = nearestName(word, typoNames(), lastPart ? undefined : at ? agrees(at) : fits);
    if (!near || (at && !agrees(at)(near.key))) continue;
    const to = shown(near.key);
    fixes.push({ from: word, to, ...(near.close && (!at || agrees(at)(near.close)) ? { close: shown(near.close) } : {}) });
    parts[i] = `${lead}${to}${part.slice(part.lastIndexOf(word) + word.length)}`;
  }
  const out = { text: fixes.length ? parts.join("") : place, fixes };
  if (TYPOS.size > 500) TYPOS.clear();
  TYPOS.set(place, out);
  return out;
}

/** "Malta, MT", "Panama, PA", "Colombia, CO": a country named whole and then its own two-letter code, with no ZIP, is
 *  that country, even where the code is also a US state's (Malta, Montana, is a town of 2,000). The visa reader already
 *  read it so (src/visas/index.ts, ownCodeCountry); until 2026-12-14 the plan put it in the state. */
function ownCodeCountry(w: string): Country | undefined {
  const parts = w.split(",").map(x => x.trim()).filter(Boolean);
  if (parts.length !== 2 || /\d/.test(parts[1]) || !/^[a-z]{2}\.?$/i.test(parts[1])) return undefined;
  const code = parts[1].replace(/\.$/, "").toUpperCase(), k = isCountryName(parts[0]) ? countryNamed(parts[0]) : undefined;
  if (!k || !(k.code === code || (k.code === "MAC" && code === "MO"))) return undefined;
  return COUNTRIES.find(x => x.code === k.code) ?? countryByCode(k.code);
}

/** What a place was read as, said back for a yes or a change, and whether the reading can stand without one:
 *  - sure: nothing was guessed (no slip read again, no second reading as likely);
 *  - text: the place as it is read (with any slip read again), to keep;
 *  - label: the reading in words, where the text alone would mislead ("Malta" for "Malta, MT");
 *  - alt: the next likeliest reading, one tap away ("Malta, MT": Malta, the country, or Malta, Montana).
 *  Nothing is asked of the person unless sure is false, and the guess holds if they never answer. */
export function placeGuess(place: string): { text: string; sure: boolean; label?: string; alt?: { text: string; label: string }; fixed?: string } {
  const t = placeTypos(place), where = t.text;
  const own = ownCodeCountry(unaccent(where.trim()));
  if (own) {
    const town = where.split(",")[0].trim(), st = Object.entries(US_STATE_NAMES).find(([, c]) => c === where.split(",")[1].trim().replace(/\.$/, "").toUpperCase())?.[0];
    return { text: where, sure: false, label: own.en, ...(st ? { alt: { text: `${town}, ${shown(st)}`, label: `${town}, ${shown(st)}` } } : {}) };
  }
  if (!t.fixes.length) return { text: where, sure: true };
  const f = t.fixes[t.fixes.length - 1];
  return { text: where, sure: false, fixed: f.from, ...(f.close ? { alt: { text: where.replace(f.to, f.close), label: f.close } } : {}) };
}

export function worldPlaces(place: string): Place {
  place = placeTypos(place).text;
  {
    const own = ownCodeCountry(unaccent(place.trim()));
    if (own) return worldPlaces(place.split(",")[0]);
  }
  // a place's name inside a business's name isn't where it is ("China Garden, Los Angeles": businessNamesOut above), and
  // "Hollywood, LA" is Los Angeles, not Louisiana (src/forms/usplace.ts, losAngelesSaid)
  const where = businessNamesOut(unaccent(commaBeforeCode(losAngelesSaid(place))));
  // a city abroad whose Chinese name is read only as the whole place (src/geo/allCountries.ts, cityWhole), typed alone,
  // with 市 or after its country, is that city in its country. Until 2026-12-10 札幌, 汉堡 and 霍巴特 typed into the place
  // box were planned as the United States, and 利马索尔 (Limassol, Cyprus) as Lima, Peru (利马 inside it)
  const whole = /[^\x00-\x7f]/.test(where) ? cityWhole(where.trim()) : undefined, wk = whole ? anyCountry(whole.code) : undefined;
  if (whole && wk) return worldPlaces(`${whole.en}, ${wk.en}`);
  // a US territory is in the US and in no state, so no listed city or state of the same name is the place. Until
  // 2026-12-09 "Charlotte Amalie, USVI" was planned as Charlotte, North Carolina, and "Florida, Puerto Rico" (a town
  // there) in Florida. The registry holds nothing for a territory yet: the federal steps alone.
  if (US_TERRITORY.test(where)) return { codes: [], known: false };
  // a city's name is read from the place, not the street line ("2140 Dallas Pkwy, Plano, TX" is Plano), and so is a
  // state's: "100 E Colorado Blvd, Pasadena, CA" isn't in Colorado (until 2026-12-06 it picked up Colorado's steps)
  const local = usLocality(where), w = local.toLowerCase();
  // an address that names a US state is in the US, so a city abroad that shares its name (Alexandria, VA) doesn't match
  // (any state's postal code after a comma counts: "Florence-Firestone, CA" is in Los Angeles County, not Italy, and
  // "West Jordan, UT" is in Utah, not Jordan)
  // "Macau, MO" is Macau: MO is its own code, and no US state's city carries its name
  // "Toronto, CA" is Toronto, Canada: a city abroad named before its own country's two-letter code, where no US city
  // carries the name, is not read as the US state with that code (California here). Until 2026-12-04 it was.
  const parts = w.split(",").map(s => s.trim()), named = parts.length >= 2 ? parts[parts.length - 2] : "";
  const lastSt = /^([a-z]{2})(\s+\d{5}(-\d{4})?)?$/.exec(parts[parts.length - 1] ?? "")?.[1]?.toUpperCase();
  // The city can stand further back, with a province between it and the country's code: "Toronto, ON, CA", "Montréal,
  // QC, CA", "Toronto, Ontario, CA" and "Berlin, BE, DE" are Canada and Germany. And a part right before the code that is
  // a two-letter code of no US state ("Kingston, ON, CA", "Halifax, NS, CA") isn't a US address, which names a state's
  // code there. Until 2026-12-09 (bug hunt) each was planned in California or Delaware.
  const abroadCode = !!lastSt && lastSt !== "US" && COUNTRIES.some(x => x.code === lastSt);
  // A big city abroad that no US town shares a name with (src/geo/allCountries.ts) counts too: "Mumbai, IN" and
  // "Bengaluru, KA, IN" were planned in Indiana.
  const cityAbroad = (n: string) => !!n && !!lastSt && (CITIES.some(x => x.country === lastSt && x.country !== "US" && plainAliases(x).includes(n))
    || Object.prototype.hasOwnProperty.call(ABROAD_CITIES[lastSt] ?? {}, n))
    && !CITIES.some(x => x.country === "US" && (x.en.toLowerCase() === n || plainAliases(x).includes(n)));
  // only a province's own code: "SF, CA" is San Francisco
  const regionBefore = parts.length >= 3 && (PROVINCE_CODES[lastSt ?? ""] ?? []).includes(named.toUpperCase()) && !US_STATE_CODES.has(named.toUpperCase());
  // and every code that is both a country's and a US state's is weighed whole by the open places database (src/geo/
  // gazetteer.ts, codeAbroad): each part before it as a division or a city of that country, against a US place in that
  // state. "Fes, MA", "Vientiane, LA", "Nagpur, IN" and "Jaipur, RJ, IN" were planned in Massachusetts, Louisiana and
  // Indiana until 2026-12-09, because no list typed by hand had them.
  const usPlace = (n: string, st: string) => CITIES.some(x => x.country === "US" && x.state === st && plainAliases(x).includes(n)) || KNOWN_TOWNS.some(t => t.state === st && t.names.includes(n));
  const gazCode = lastSt ? codeAbroad(parts, usPlace) : undefined;
  const abroadByCode = !!lastSt && (!!gazCode || parts.slice(0, -1).some(cityAbroad) || (abroadCode && regionBefore));
  // and a state of the country the place ends in, before that country's name: "Perth, WA, Australia" is in Western
  // Australia, not Washington (until 2026-12-10 it was planned in the US)
  const endCountry = parts.length >= 3 && isCountryName(parts[parts.length - 1]) ? countryNamed(parts[parts.length - 1]) : undefined;
  const stateAbroad = !!endCountry && endCountry.code !== "US" && !!provinceOf(named, endCountry.code)?.startsWith(`${endCountry.code}-`);
  // and so does any state written out at the end: "Jamaica, New York 11432" is in Queens, not Jamaica the country
  // (a street named for a state, or a state's name before another country's, isn't the state: statePlace above)
  const stLocal = statePlace(local);
  const usState = MACAU.test(where) || GEORGIA_THE_COUNTRY.test(where) || abroadByCode || stateAbroad ? false : ANY_STATE.test(stLocal) || US_STATE_CODE.test(where) || STATE_NAME_END.test(where) || /,\s*(ca|tx|ny)\.?(\s+\d{5}(-\d{4})?)?\s*$/i.test(local) || /\b(california|texas)\b/i.test(stLocal);
  // a full US address names its city second to last ("…, Arcadia, CA 91007"): that city first, then any alias
  // the state the place says it is in: a city of the same name in another state isn't it ("Phoenix, OR", "Miami, OK" and
  // "Austin, MN" aren't Phoenix, Miami or Austin; until 2026-12-06 they took Arizona's, Florida's and Texas's steps)
  // A state written out counts as much as its code: until 2026-12-09 "Columbus, Georgia" was planned as Columbus, Ohio,
  // "Arlington, Texas" as Arlington, Virginia and "Henderson, Kentucky" as Henderson, Nevada; and so does one named last
  // with no comma ("Louisville Kentucky", "a shop in Kentucky")
  const saidSt = usState ? (lastSt && US_STATE_CODES.has(lastSt) ? lastSt : US_STATE_NAMES[STATE_NAME_END.exec(where)?.[1]?.toLowerCase() ?? ""] ?? tailState(stLocal)) : undefined;
  const inSaidState = (x: City) => !saidSt || x.country !== "US" || !x.state || x.state === saidSt;
  // where two cities share a name (Guadalajara in Mexico and in Spain), the one whose country the place names wins
  // A city's names are compared the way the place is read: accents off. (Until 2026-12-01 "Düsseldorf", "Kraków",
  // "München" and "Århus" matched nothing and were planned as US addresses.) Where one name sits inside another
  // (柏林 in 都柏林, 尼斯 in 威尼斯), the longest name that matches wins; ties keep the list's order.
  // a town of its own whose name holds the city's is read out first ("Miami Beach" isn't Miami: KNOWN_TOWNS above)
  const townIn = insideNamed(w), abroadIn = !usState && ABROAD_NAMED(w);
  // a province or state named in Chinese is read out before a city's name inside it is: until 2026-12-10 昆士兰州布里斯班
  // (Brisbane, Queensland) was planned in Lanzhou, China (兰州 in 昆士兰州), with China's business licence and taxes
  const zr = usState ? undefined : regionWritten(w);
  const reach = (x: City) => {
    let v = zr ? drop(w, zr.said) : w; if (townIn) for (const t of insideOf(x)) if (!saidSt || t.state === saidSt) for (const nm of [...t.names].sort((a, b) => b.length - a.length)) v = drop(v, nm);
    if (abroadIn && x.country !== "US") for (const t of TOWNS_ABROAD) if (t.country === x.country) for (const nm of [...t.names].sort((a, b) => b.length - a.length)) v = drop(v, nm);
    let n = 0; for (const a of plainAliases(x)) if (a.length > n && has(v, a)) n = a.length; return n;
  };
  // a city abroad matched only by one of its parts' names that is also a US town ("Westminster" for London) isn't it,
  // unless the place names the city or its country too: until 2026-12-09 "Hanoi Pho in Westminster" was planned in London
  const onlyUsName = (x: City) => {
    if (x.country === "US" || usState) return false;
    const said = plainAliases(x).filter(a => has(w, a));
    // (the name alone is still the city: "Westminster" by itself is London's, as every name a city goes by is)
    return said.length > 0 && said.every(a => a !== unaccent(x.en.toLowerCase()) && a !== w.trim() && /[a-z]/.test(a) && bigUsPlace(a)) && !namedIn(w);
  };
  const hits = CITIES.filter(x => (!usState || x.country === "US") && !onlyUsName(x)).map(x => [x, reach(x)] as const).filter(h => h[1] > 0).sort((a, b) => b[1] - a[1]).map(h => h[0]);
  // a country the place names beside the city's own name, read from its end, wins over a city of that name elsewhere.
  // Dec 5, the jurisdiction sweep: "San José, Costa Rica" was planned as San Jose, California (a California seller's
  // permit, the City of San José's business tax), "Valencia, Venezuela" as Spain and "London, Ontario" as England.
  // 中国香港 and "Macau, China" keep their region: the region named beside the country is the place.
  // what a place says from the city's own part on: a country named in a part before it is a street or a place in the
  // city ("Plaza Mexico, Madrid", "Calle Argentina, Madrid", "Avenida Brasil, Lisboa", "Canada Water, London"; until
  // 2026-12-09 each was planned in that country), unless the part is the country's name alone ("Venezuela, Valencia")
  const fromCity = (x: City) => {
    const parts = w.split(/[,，]/), at = parts.findIndex(p => plainAliases(x).some(a => has(p, a)));
    return at > 0 ? [...parts.slice(0, at).filter(p => isCountryName(p)), ...parts.slice(at)].join(",") : w;
  };
  const away = (x: City) => {
    if (usState) return false;
    let rest = fromCity(x);
    // the city's name leaves a part behind, so a province's code after it is still a part of its own: until 2026-12-09
    // (bug hunt) "London, ON" was planned in England, "Paris, ON" in France and "Sydney, NS" in New South Wales
    for (const a of plainAliases(x)) if (has(rest, a)) rest = rest.split(a).join(" \u0001 ");
    const k = namedIn(rest);
    return !!k && k.code !== x.country && !(k.code === "MO" && x.country === "MAC") && !(k.code === "CN" && ["HK", "MAC", "TW"].includes(x.country));
  };
  let city: City | undefined = (named ? CITIES.find(x => x.country === "US" && x.en.toLowerCase() === named && (!saidSt || x.state === saidSt) && !away(x)) : undefined)
    ?? hits.find(x => x.country !== "US" && COUNTRIES.find(k => k.code === x.country)!.names.test(w) && !away(x)) ?? hits.find(x => !away(x) && inSaidState(x));
  // a city's name inside another country's (罗马 in 罗马尼亚, 尼日尔's 尼日 ... ) is that country, not the city: the same
  // rule as 柏林 in 都柏林, between the list of cities and the list of every country
  if (city && city.country !== "US" && !usState) {
    const own = fromCity(city), said = countryNamed(own), hit = said ? said.names.exec(own)?.[0] ?? "" : "";
    if (said && said.code !== city.country && !(said.code === "MO" && city.country === "MAC") && plainAliases(city).some(a => has(own, a) && hit.includes(a) && hit.length > a.length)) city = undefined;
  }
  // a country the registry holds forms for, else any country at all (src/geo/allCountries.ts): a place abroad is never
  // read as the United States because the registry has nothing there. Until 2026-12-03 it was, in 151 countries.
  // With no city read, the town of its own that the place names whose name holds another place's ("a cafe in Miami
  // Beach", 迈阿密海滩, "Hawaiian Gardens", "West Jordan"): its state, and its county in placesOf. Its own name is read out
  // before the country is: until 2026-12-09 "a business in West Jordan" (Utah) was planned in Jordan.
  const held = city || !heldNamed(w) ? undefined : holding().find(t => (!saidSt || t.state === saidSt) && t.names.some(n => has(w, n)));
  const cw = held ? held.names.reduce((v, n) => drop(v, n), w) : w;
  const country0 = COUNTRIES.find(x => x.code === city?.country) ?? (usState ? undefined : (gazCode ? countryByCode(gazCode) : undefined) ?? namedIn(cw) ?? COUNTRIES.find(x => x.code !== "US" && x.names.test(cw)) ?? elsewhere(cw));
  // with no city read, a town abroad (TOWNS_ABROAD) is in its own country, unless the place names another one
  const abroad = city || !abroadIn ? undefined : TOWNS_ABROAD.find(t => (!country0 || country0.code === t.country) && t.names.some(n => has(w, n)));
  // and with nothing else read, a city abroad that only the open places database knows (placeAbroadAlone above). Until
  // 2026-12-09 "Ulsan", "Nagpur" and "Saskatoon" alone were read as US addresses.
  const alone = country0 || abroad || city || held || usState ? undefined : placeAbroadAlone(cw);
  const country = country0 ?? (abroad ? COUNTRIES.find(x => x.code === abroad.country) ?? elsewhere(abroad.en) : undefined) ?? (alone ? countryByCode(alone) : undefined);
  const town = country && country.code !== "US" ? undefined : held;
  // a state's name inside a town's ("Hawaiian Gardens", "Virginia, MN", "Nevada City, CA") isn't that state: where the
  // place says its state, no other state's name counts, and the town's own name is read out first
  const stateText = town ? town.names.reduce((v, n) => drop(v, n), stLocal.toLowerCase()) : stLocal;
  const codes: string[] = [];
  // a country with nothing in the registry adds no code: "IN" would be Indiana's, "GA" Georgia's, "MD" Maryland's
  if (country && !notHeld(country.code)) codes.push(country.code);
  if (country && EU_MEMBERS.includes(country.code)) codes.push("EU");
  if (city?.state) codes.push(city.state);
  if (abroad?.state && country?.code === abroad.country && !codes.includes(abroad.state)) codes.push(abroad.state);
  // a province or state abroad that the place names as a part of its own ("Ottawa, ON", "Laval, Québec", "Burnaby, BC
  // V5H 4N2", "Newcastle, NSW") is that region's, for its own steps (src/forms/intl.ts, finish.ts), where the city
  // brings none. Until 2026-12-10 only a listed city or town brought its province, so a restaurant in Ottawa, Laval or
  // Burnaby got none of Ontario's, Quebec's or British Columbia's steps (the workplace insurance, the sales tax, the
  // enterprise registration, the food handler).
  if (country && !city?.state && !(abroad?.state && country.code === abroad.country)) {
    // and one named in Chinese before its city ("安大略省渥太华", "卑诗省本拿比")
    const r = w.split(/[,，]/).map(x => provinceOf(x, countryNamed(w)?.code)).find(x => x?.startsWith(`${country.code}-`)) ?? (zr?.code.startsWith(`${country.code}-`) ? zr.code : undefined);
    if (r && REGION_CODES.has(r) && !codes.includes(r)) codes.push(r);
  }
  if (ANY_STATE.test(stateText) && !stateAbroad) for (const s of STATES) if ((!saidSt || s.code === (saidSt === "LA" ? "LOU" : saidSt)) && s.names.test(stateText) && !codes.includes(s.code) && !(s.code === "MO" && country?.code === "MAC")) codes.push(s.code);
  if (town && !codes.includes(town.state)) codes.push(town.state);
  if (city) codes.push(city.code);
  return { codes, country, city, known: !!city?.guide, ...(town ? { town: { en: town.en, state: town.state, names: town.names } } : {}), ...(saidSt && !(country && country.code !== "US") ? { state: saidSt } : {}) };
}
