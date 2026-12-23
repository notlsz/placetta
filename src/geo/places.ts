import type { Bi } from "../model";

/* Where a place is, from its address alone: Placetta keeps a store's address as the owner wrote it, with no
   coordinates. The map (src/WorldMap.tsx) needs a point, so this is a small gazetteer: the cities Placetta's customers
   open in (docs/growth/MARKETS.md), each US state, and each country. A city is found first, then a US state, then a
   country; an address none of them match isn't drawn, and the map says how many aren't. City-level is as fine as it
   gets: two stores in one city share a point and show as one marker with a count. Coordinates are city centres to two
   decimals, which is closer than a world map can show. */

export type Point = { lat: number; lng: number; cc: string; city?: string };

/** ISO 3166-1: alpha-2, the numeric id world-atlas uses, and the name in English and Chinese. */
export const COUNTRIES: Record<string, { num: string; name: Bi }> = {
  US: { num: "840", name: { en: "United States", zh: "美国" } }, CA: { num: "124", name: { en: "Canada", zh: "加拿大" } },
  MX: { num: "484", name: { en: "Mexico", zh: "墨西哥" } }, BR: { num: "076", name: { en: "Brazil", zh: "巴西" } },
  AR: { num: "032", name: { en: "Argentina", zh: "阿根廷" } }, CL: { num: "152", name: { en: "Chile", zh: "智利" } },
  CO: { num: "170", name: { en: "Colombia", zh: "哥伦比亚" } }, PE: { num: "604", name: { en: "Peru", zh: "秘鲁" } },
  GB: { num: "826", name: { en: "United Kingdom", zh: "英国" } }, FR: { num: "250", name: { en: "France", zh: "法国" } },
  ES: { num: "724", name: { en: "Spain", zh: "西班牙" } }, DE: { num: "276", name: { en: "Germany", zh: "德国" } },
  IT: { num: "380", name: { en: "Italy", zh: "意大利" } }, NL: { num: "528", name: { en: "Netherlands", zh: "荷兰" } },
  AE: { num: "784", name: { en: "United Arab Emirates", zh: "阿联酋" } }, SA: { num: "682", name: { en: "Saudi Arabia", zh: "沙特阿拉伯" } },
  SG: { num: "702", name: { en: "Singapore", zh: "新加坡" } }, MY: { num: "458", name: { en: "Malaysia", zh: "马来西亚" } },
  CN: { num: "156", name: { en: "China", zh: "中国" } }, HK: { num: "344", name: { en: "Hong Kong", zh: "香港" } },
  MO: { num: "446", name: { en: "Macau", zh: "澳门" } }, TW: { num: "158", name: { en: "Taiwan", zh: "台湾" } },
  JP: { num: "392", name: { en: "Japan", zh: "日本" } }, KR: { num: "410", name: { en: "South Korea", zh: "韩国" } },
  AU: { num: "036", name: { en: "Australia", zh: "澳大利亚" } }, TH: { num: "764", name: { en: "Thailand", zh: "泰国" } },
  ID: { num: "360", name: { en: "Indonesia", zh: "印度尼西亚" } }, VN: { num: "704", name: { en: "Vietnam", zh: "越南" } },
  PH: { num: "608", name: { en: "Philippines", zh: "菲律宾" } }, IN: { num: "356", name: { en: "India", zh: "印度" } },
  // named by the world layers (src/geo/world.ts)
  CU: { num: "192", name: { en: "Cuba", zh: "古巴" } }, IR: { num: "364", name: { en: "Iran", zh: "伊朗" } },
  KP: { num: "408", name: { en: "North Korea", zh: "朝鲜" } },
};

type City = [name: string, cc: string, lat: number, lng: number, also?: string];
/* name, country, latitude, longitude, other spellings (a | between them; Chinese names included) */
const CITIES: City[] = [
  ["New York", "US", 40.71, -74.01, "nyc|manhattan|brooklyn|queens|bronx|staten island|flushing|纽约|法拉盛"],
  ["Los Angeles", "US", 34.05, -118.24, "洛杉矶"], ["San Francisco", "US", 37.77, -122.42, "旧金山"],
  ["San Jose", "US", 37.34, -121.89, "san josé|圣何塞"], ["Fremont", "US", 37.55, -121.99, "弗里蒙特"],
  ["Oakland", "US", 37.80, -122.27, "奥克兰港|port of oakland"], ["Sacramento", "US", 38.58, -121.49], ["Irvine", "US", 33.68, -117.83, "尔湾"],
  ["San Diego", "US", 32.72, -117.16, "圣地亚哥"], ["Long Beach", "US", 33.77, -118.19, "长滩"], ["Houston", "US", 29.76, -95.37, "休斯敦"],
  ["Dallas", "US", 32.78, -96.80, "达拉斯"], ["Austin", "US", 30.27, -97.74], ["Seattle", "US", 47.61, -122.33, "西雅图"],
  ["Portland", "US", 45.52, -122.68], ["Chicago", "US", 41.88, -87.63, "芝加哥"], ["Boston", "US", 42.36, -71.06, "波士顿"],
  ["Philadelphia", "US", 39.95, -75.17], ["Washington", "US", 38.91, -77.04, "washington, dc|华盛顿"], ["Atlanta", "US", 33.75, -84.39, "亚特兰大"],
  ["Miami", "US", 25.76, -80.19, "迈阿密"], ["Orlando", "US", 28.54, -81.38], ["Las Vegas", "US", 36.17, -115.14, "拉斯维加斯"],
  ["Phoenix", "US", 33.45, -112.07], ["Denver", "US", 39.74, -104.99], ["Honolulu", "US", 21.31, -157.86, "檀香山"],
  ["Toronto", "CA", 43.65, -79.38, "多伦多"], ["Vancouver", "CA", 49.28, -123.12, "温哥华"], ["Montreal", "CA", 45.50, -73.57, "montréal|蒙特利尔"],
  ["Mexico City", "MX", 19.43, -99.13, "ciudad de méxico|cdmx|墨西哥城"], ["São Paulo", "BR", -23.55, -46.63, "sao paulo|圣保罗"],
  ["Rio de Janeiro", "BR", -22.91, -43.17, "里约"], ["Buenos Aires", "AR", -34.60, -58.38, "布宜诺斯艾利斯"], ["Santiago", "CL", -33.45, -70.67, "圣地亚哥（智利）"],
  ["Bogotá", "CO", 4.71, -74.07, "bogota|波哥大"], ["Lima", "PE", -12.05, -77.04, "利马"],
  ["London", "GB", 51.51, -0.13, "伦敦"], ["Manchester", "GB", 53.48, -2.24], ["Paris", "FR", 48.86, 2.35, "巴黎"],
  ["Madrid", "ES", 40.42, -3.70, "马德里"], ["Barcelona", "ES", 41.39, 2.17, "巴塞罗那"], ["Berlin", "DE", 52.52, 13.40, "柏林"],
  ["Munich", "DE", 48.14, 11.58, "münchen|慕尼黑"], ["Frankfurt", "DE", 50.11, 8.68, "法兰克福"], ["Milan", "IT", 45.46, 9.19, "milano|米兰"],
  ["Rome", "IT", 41.90, 12.50, "roma|罗马"], ["Amsterdam", "NL", 52.37, 4.90, "阿姆斯特丹"],
  ["Dubai", "AE", 25.20, 55.27, "迪拜"], ["Abu Dhabi", "AE", 24.45, 54.38, "阿布扎比"], ["Riyadh", "SA", 24.71, 46.68, "利雅得"],
  ["Singapore", "SG", 1.35, 103.82, "新加坡"], ["Kuala Lumpur", "MY", 3.14, 101.69, "吉隆坡"],
  ["Hong Kong", "HK", 22.32, 114.17, "香港|kowloon|九龙"], ["Macau", "MO", 22.20, 113.54, "macao|澳门|澳門"],
  ["Shenzhen", "CN", 22.54, 114.06, "深圳"], ["Guangzhou", "CN", 23.13, 113.26, "广州|廣州"], ["Dongguan", "CN", 23.02, 113.75, "东莞"],
  ["Shanghai", "CN", 31.23, 121.47, "上海"], ["Beijing", "CN", 39.90, 116.41, "北京"], ["Hangzhou", "CN", 30.27, 120.16, "杭州"],
  ["Yiwu", "CN", 29.31, 120.08, "义乌"], ["Wuhan", "CN", 30.59, 114.31, "武汉|武漢"], ["Chengdu", "CN", 30.57, 104.07, "成都"],
  ["Xiamen", "CN", 24.48, 118.09, "厦门|廈門"], ["Fuzhou", "CN", 26.07, 119.30, "福州"],
  ["Taipei", "TW", 25.03, 121.57, "台北|臺北"], ["Taichung", "TW", 24.15, 120.67, "台中|臺中"], ["Kaohsiung", "TW", 22.63, 120.30, "高雄"],
  ["Tokyo", "JP", 35.68, 139.69, "东京|東京"], ["Osaka", "JP", 34.69, 135.50, "大阪"], ["Seoul", "KR", 37.57, 126.98, "首尔|首爾"],
  ["Sydney", "AU", -33.87, 151.21, "悉尼"], ["Melbourne", "AU", -37.81, 144.96, "墨尔本"], ["Bangkok", "TH", 13.76, 100.50, "曼谷"],
  ["Jakarta", "ID", -6.21, 106.85, "雅加达"], ["Ho Chi Minh City", "VN", 10.82, 106.63, "saigon|胡志明市"], ["Manila", "PH", 14.60, 120.98, "马尼拉"],
  ["Mumbai", "IN", 19.08, 72.88, "孟买"], ["Delhi", "IN", 28.61, 77.21, "new delhi|德里"],
];

/* Each US state's centre, for an address with a state and no city this file knows */
const STATES: Record<string, [number, number]> = {
  AL: [32.8, -86.8], AK: [64.0, -152.0], AZ: [34.2, -111.7], AR: [34.9, -92.4], CA: [37.2, -119.4], CO: [39.0, -105.5], CT: [41.6, -72.7], DE: [39.0, -75.5],
  FL: [28.6, -82.4], GA: [32.7, -83.4], HI: [20.3, -156.4], ID: [44.4, -114.6], IL: [40.0, -89.2], IN: [39.9, -86.3], IA: [42.1, -93.5], KS: [38.5, -98.4],
  KY: [37.5, -85.3], LA: [31.1, -92.0], ME: [45.4, -69.2], MD: [39.0, -76.8], MA: [42.3, -71.8], MI: [44.3, -85.4], MN: [46.3, -94.3], MS: [32.7, -89.7],
  MO: [38.4, -92.5], MT: [47.0, -109.6], NE: [41.5, -99.8], NV: [39.3, -116.6], NH: [43.7, -71.6], NJ: [40.2, -74.7], NM: [34.4, -106.1], NY: [42.9, -75.5],
  NC: [35.6, -79.4], ND: [47.5, -100.5], OH: [40.3, -82.8], OK: [35.6, -97.5], OR: [43.9, -120.6], PA: [40.9, -77.8], RI: [41.7, -71.6], SC: [33.9, -80.9],
  SD: [44.4, -100.2], TN: [35.9, -86.4], TX: [31.5, -99.3], UT: [39.3, -111.7], VT: [44.1, -72.7], VA: [37.5, -78.9], WA: [47.4, -120.5], WV: [38.6, -80.6],
  WI: [44.6, -89.9], WY: [43.0, -107.6], DC: [38.9, -77.0],
};

/** Each US state's name, for Where you stand's state rows (src/standing.ts) */
export const US_STATE: Record<string, Bi> = Object.fromEntries(([
  ["AL", "Alabama", "阿拉巴马州"], ["AK", "Alaska", "阿拉斯加州"], ["AZ", "Arizona", "亚利桑那州"], ["AR", "Arkansas", "阿肯色州"], ["CA", "California", "加利福尼亚州"],
  ["CO", "Colorado", "科罗拉多州"], ["CT", "Connecticut", "康涅狄格州"], ["DE", "Delaware", "特拉华州"], ["DC", "District of Columbia", "哥伦比亚特区"], ["FL", "Florida", "佛罗里达州"],
  ["GA", "Georgia", "佐治亚州"], ["HI", "Hawaii", "夏威夷州"], ["ID", "Idaho", "爱达荷州"], ["IL", "Illinois", "伊利诺伊州"], ["IN", "Indiana", "印第安纳州"],
  ["IA", "Iowa", "艾奥瓦州"], ["KS", "Kansas", "堪萨斯州"], ["KY", "Kentucky", "肯塔基州"], ["LA", "Louisiana", "路易斯安那州"], ["ME", "Maine", "缅因州"],
  ["MD", "Maryland", "马里兰州"], ["MA", "Massachusetts", "马萨诸塞州"], ["MI", "Michigan", "密歇根州"], ["MN", "Minnesota", "明尼苏达州"], ["MS", "Mississippi", "密西西比州"],
  ["MO", "Missouri", "密苏里州"], ["MT", "Montana", "蒙大拿州"], ["NE", "Nebraska", "内布拉斯加州"], ["NV", "Nevada", "内华达州"], ["NH", "New Hampshire", "新罕布什尔州"],
  ["NJ", "New Jersey", "新泽西州"], ["NM", "New Mexico", "新墨西哥州"], ["NY", "New York", "纽约州"], ["NC", "North Carolina", "北卡罗来纳州"], ["ND", "North Dakota", "北达科他州"],
  ["OH", "Ohio", "俄亥俄州"], ["OK", "Oklahoma", "俄克拉何马州"], ["OR", "Oregon", "俄勒冈州"], ["PA", "Pennsylvania", "宾夕法尼亚州"], ["RI", "Rhode Island", "罗得岛州"],
  ["SC", "South Carolina", "南卡罗来纳州"], ["SD", "South Dakota", "南达科他州"], ["TN", "Tennessee", "田纳西州"], ["TX", "Texas", "得克萨斯州"], ["UT", "Utah", "犹他州"],
  ["VT", "Vermont", "佛蒙特州"], ["VA", "Virginia", "弗吉尼亚州"], ["WA", "Washington", "华盛顿州"], ["WV", "West Virginia", "西弗吉尼亚州"], ["WI", "Wisconsin", "威斯康星州"],
  ["WY", "Wyoming", "怀俄明州"],
] as const).map(([c, en, zh]) => [c, { en, zh }]));
/** The US state an address names after its city ("…, Houston, TX 77056"), or "". */
export const usStateOf = (address: string) => {
  const c = /,\s*([A-Za-z]{2})\b(?:\s+\d{5}(?:-\d{4})?)?\s*(?:,\s*(?:USA?|United States)\s*)?$/i.exec(address.trim().replace(/\s*\([^)]*\)$/, ""))?.[1].toUpperCase() ?? "";
  return US_STATE[c] ? c : "";
};

const norm = (s: string) => s.toLowerCase().normalize("NFKC");
/* every spelling of every city, longest first, so "new york" wins over "york" and "san jose" over "jose" */
const SPELLINGS = CITIES.flatMap(c => [c[0], ...(c[4]?.split("|") ?? [])].map(n => ({ n: norm(n), c }))).sort((a, b) => b.n.length - a.n.length);
const isWord = (text: string, at: number, len: number) => !/[a-z]/.test(text[at - 1] ?? " ") && !/[a-z]/.test(text[at + len] ?? " ");

/** Every city of this file a text names, by its English name ("Mexico City" for "CDMX" or 墨西哥城), each once.
 *  Accents off and Traditional characters read as Simplified by the caller where it matters (memory recall folds
 *  first). A Latin name must stand as a word of its own. */
export function citiesIn(text: string | undefined | null): string[] {
  let a = norm(text ?? "").normalize("NFD").replace(/([a-z])[\u0300-\u036f]+/g, "$1").normalize("NFC");
  const out: string[] = [];
  for (const { n, c } of SPELLINGS_PLAIN) {
    const at = a.indexOf(n);
    if (at < 0 || !(/[\u0080-\uffff]/.test(n) || isWord(a, at, n.length))) continue;
    if (!out.includes(c[0])) out.push(c[0]);
    // a longer name holds a shorter one ("new york" holds "york"): blank it out before the shorter ones are tried
    a = a.slice(0, at) + " ".repeat(n.length) + a.slice(at + n.length);
  }
  return out;
}
const SPELLINGS_PLAIN = SPELLINGS.map(x => ({ n: x.n.normalize("NFD").replace(/([a-z])[\u0300-\u036f]+/g, "$1").normalize("NFC"), c: x.c }));

/** A city of the table in the reader's language: in Chinese, its first spelling in Chinese characters (纽约 for New York,
 *  香港 for Hong Kong); as written when the table has none, or for a city it doesn't hold. Dec 9: the map's store markers
 *  said "New York" on the Chinese page. */
export function cityName(city: string, zh: boolean): string {
  if (!zh) return city;
  const also = CITIES.find(c => c[0] === city)?.[4];
  return also?.split("|").find(x => /[\u3400-\u9fff]/.test(x)) ?? city;
}

/** The ways this table spells the city an address is in ("Tokyo", 东京, 東京 for "Shibuya, Tokyo, Japan"): the city must be
 *  a whole part of the address, so "10 Paris Street, London" is London, or stand in it in Chinese or Japanese characters.
 *  New York's row holds its boroughs, which are told apart in src/geo/storePlace.ts, so it is left to that. */
export function spellingsOf(address: string): string[] {
  const parts = norm(address).split(/[,，、]/).map(x => x.replace(/[\s\d-]+$/, "").trim());
  return CITIES.filter(c => c[0] !== "New York").map(c => [c[0], ...(c[4]?.split("|") ?? [])].map(norm))
    .filter(ns => ns.some(n => (/[\u3400-\u9fff]/.test(n) ? norm(address).includes(n) : parts.includes(n)))).flat();
}

/** The point an address stands at: its city, else its US state, else its country; null when none is recognised. */
export function locate(address: string | undefined | null): Point | null {
  const a = norm(address ?? "");
  if (!a.trim()) return null;
  for (const { n, c } of SPELLINGS) {
    const at = a.indexOf(n);
    // a Latin name must stand as a word of its own ("lima" isn't in "climate"); a Chinese name can sit anywhere
    if (at >= 0 && (/[\u0080-\uffff]/.test(n) || isWord(a, at, n.length))) return { lat: c[2], lng: c[3], cc: c[1], city: c[0] };
  }
  const st = /,\s*([A-Za-z]{2})\b(?:\s+\d{5})?(?:\s*\(|\s*,|\s*$)/.exec(address ?? "");
  const code = st?.[1].toUpperCase();
  if (code && STATES[code]) return { lat: STATES[code][0], lng: STATES[code][1], cc: "US" };
  for (const [cc, c] of Object.entries(COUNTRIES)) {
    const en = norm(c.name.en), at = a.indexOf(en);
    if ((at >= 0 && isWord(a, at, en.length)) || a.includes(c.name.zh)) { const p = CENTRES[cc]; if (p) return { lat: p[0], lng: p[1], cc }; }
  }
  return null;
}

/* a country's centre, for an address that names only the country */
const CENTRES: Record<string, [number, number]> = {
  US: [39.5, -98.4], CA: [56.1, -106.3], MX: [23.6, -102.5], BR: [-10.8, -52.9], AR: [-34.0, -64.0], CL: [-33.5, -70.7], CO: [4.6, -74.1], PE: [-9.2, -75.0],
  GB: [54.0, -2.0], FR: [46.6, 2.4], ES: [40.2, -3.6], DE: [51.1, 10.4], IT: [42.8, 12.6], NL: [52.2, 5.3], AE: [24.3, 54.3], SA: [24.0, 45.0], SG: [1.35, 103.82],
  MY: [4.2, 102.0], CN: [35.0, 103.8], HK: [22.32, 114.17], MO: [22.2, 113.54], TW: [23.7, 121.0], JP: [36.2, 138.3], KR: [36.5, 127.9], AU: [-25.3, 133.8],
  TH: [15.1, 101.0], ID: [-2.5, 118.0], VN: [16.0, 107.8], PH: [12.9, 121.8], IN: [22.0, 79.0], CU: [21.5, -79.0], IR: [32.4, 53.7], KP: [40.3, 127.4],
};

/** The box a country's map opens on: [west, south, east, north]. Only where the country's outline would mislead: the US
 *  with Alaska and Hawaii, France with its overseas departments, and the places too small for a world outline. */
export const BOX: Record<string, [number, number, number, number]> = {
  US: [-125, 24, -66, 50], FR: [-5.5, 41, 10, 51.5], HK: [113.6, 21.9, 114.7, 22.8], MO: [113.2, 21.9, 113.9, 22.5], SG: [103.3, 1.0, 104.3, 1.7],
  NL: [3.2, 50.7, 7.3, 53.6], ES: [-9.6, 35.8, 4.4, 43.9], CL: [-76, -56, -66, -17], GB: [-8.3, 49.8, 2, 59],
};

/** Places at one point become one marker: stores in the same city share it, with a count. */
export function cluster<T extends { at: Point }>(items: T[]): { at: Point; items: T[] }[] {
  const by = new Map<string, { at: Point; items: T[] }>();
  for (const it of items) {
    const k = `${it.at.lat.toFixed(2)},${it.at.lng.toFixed(2)}`;
    const g = by.get(k); if (g) g.items.push(it); else by.set(k, { at: it.at, items: [it] });
  }
  return [...by.values()];
}
