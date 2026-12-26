// An address in Japan, Korea, China or Taiwan written in its own script on one line (docs/AUTONOMY.md item 107,
// 2026-12-25): "東京都渋谷区道玄坂2-1-1", "서울특별시 강남구 테헤란로 152", "上海市浦东新区世纪大道100号". These run from the
// largest place to the street with no commas, so the reader of an address abroad (farRead, src/storeContact.ts), which
// reads the city from the last parts between commas, found none, and the owner's address stayed a fact while the store
// kept its old one. Here the line is cut where its own administrative words end (都道府県, 省, 市, 区, 郡, 县; in Korean
// 특별시, 광역시, 도, 시, 구, 군), largest first, and the rest is the street. Nothing is read from a guess: a line with no such
// word, or whose street has no number, is no address here (null), and the caller treats it as before. Pure.
import { ABROAD_CITIES } from "./allCountries";

export type EastLine = {
  /** the places the line names, largest first ("東京都", "渋谷区") */
  units: string[];
  /** what is left after them: the street and number ("道玄坂2-1-1") */
  street: string;
  /** a country written before them ("日本", "대한민국"), as typed */
  country?: string;
  /** a postal code written before or after ("〒150-0043", "06236") */
  post?: string;
  /** how the line joins its parts again: nothing in Chinese and Japanese, a space in Korean */
  sep: string;
  /** the line as typed, without the country written before it */
  line: string;
};

const HAN = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/;
const HANGUL = /[\uac00-\ud7af]/;
const LAND = /^(日本国?|中国|中华人民共和国|中華人民共和國|台湾|台灣|臺灣|韩国|韓國|大韩民国|大韓民國|대한민국|한국)\s*/;
const POST_FRONT = /^〒?\s*(\d{3}-\d{4}|\d{5,6})\s*/;
const POST_BACK = /\s*〒?\s*(\d{3}-\d{4}|\d{5,6})$/;
// Japan's prefectures by the word each ends in; 京都府 and 北海道 by name, so 京都 is never cut at its 都
const JP_PREF = /^(北海道|東京都|东京都|京都府|大阪府|[^\s\d\p{P}]{2,3}?[県县])/u;
// China's provinces and autonomous regions, and the island's counties' word too
const CN_PROV = /^(内蒙古自治区|內蒙古自治區|广西壮族自治区|廣西壯族自治區|宁夏回族自治区|寧夏回族自治區|新疆维吾尔自治区|新疆維吾爾自治區|西藏自治区|西藏自治區|[^\s\d\p{P}]{2,3}?省)/u;
// a city, a ward, a district or a county: the shortest run of letters that ends in one of these words
const UNIT = /^([^\s\d\p{P}]{1,6}?(?:市|区|區|县|縣|郡))/u;
const KO_UNIT = /^[가-힣]{1,8}(?:특별자치시|특별자치도|특별시|광역시|도|시|구|군)$/;
// the street's number as addresses there write it: 2-1-1, 100号, 1號, 5番地, or a number ending the street (테헤란로 152); never
// a count in a sentence ("上海市有2家店")
const NUMBER = /\d+\s*[-‐－]\s*\d|\d+\s*[号號番]|\d+$/;
const KO_CITY = new Set(Object.keys(ABROAD_CITIES.KR ?? {}).filter(k => HANGUL.test(k)));

/** The line read as an address there, or null. */
export function eastLine(text: string): EastLine | null {
  let s = String(text ?? "").normalize("NFKC").replace(/\s+/g, " ").trim();
  if (!s || /[,，]/.test(s) || !(HAN.test(s) || HANGUL.test(s))) return null;
  let post: string | undefined;
  const front = POST_FRONT.exec(s);
  if (front) { post = front[0].trim(); s = s.slice(front[0].length); }
  const land = LAND.exec(s), country = land?.[1];
  if (land) s = s.slice(land[0].length);
  if (!post) { const f = POST_FRONT.exec(s); if (f) { post = f[0].trim(); s = s.slice(f[0].length); } }
  const back = POST_BACK.exec(s);
  // (a number at the end is the street's, as 152 in 테헤란로 152 is, unless it's written as a postal code is: 〒 or 123-4567)
  if (!post && back && (/〒/.test(back[0]) || /^\d{3}-\d{4}$/.test(back[1]))) { post = back[0].trim(); s = s.slice(0, back.index).trim(); }
  const line = s;
  const units: string[] = [];
  if (HANGUL.test(s)) {
    const words = s.split(" ");
    while (units.length < 3 && words.length > 1 && (KO_UNIT.test(words[0]) || (!units.length && KO_CITY.has(words[0])))) units.push(words.shift()!);
    const street = words.join(" ");
    return units.length && NUMBER.test(street) ? { units, street, sep: " ", line, ...(country ? { country } : {}), ...(post ? { post } : {}) } : null;
  }
  // (a space the owner typed between the places is dropped; one inside the street, before a floor, is kept: 2-1-1 3階)
  let rest = s;
  const top = JP_PREF.exec(rest) ?? CN_PROV.exec(rest);
  if (top && rest.length > top[0].length) { units.push(top[0]); rest = rest.slice(top[0].length).trimStart(); }
  for (let m = UNIT.exec(rest); m && units.length < 4 && rest.length > m[0].length; m = UNIT.exec(rest)) { units.push(m[0]); rest = rest.slice(m[0].length).trimStart(); }
  return units.length && NUMBER.test(rest) ? { units, street: rest, sep: "", line: [...units, rest].join(""), ...(country ? { country } : {}), ...(post ? { post } : {}) } : null;
}

/** The address's parts between commas, an East Asian line among them turned into the order an address abroad is read
 *  in here: the street first, then its places smallest to largest, then the country written before them, with the
 *  postal code beside the largest place (where unPost takes it off). at: where that line's street now is; null for a
 *  line with no part read so. */
export function eastParts(parts: string[]): { parts: string[]; at: number; east: EastLine; index: number } | null {
  const i = parts.findIndex(p => !!eastLine(p));
  if (i < 0 || parts.slice(i + 1).some(p => !!eastLine(p))) return null;
  const e = eastLine(parts[i])!, places = [...e.units].reverse();
  if (e.post) places[places.length - 1] = `${places[places.length - 1]} ${e.post.replace(/^〒\s*/, "")}`;
  return { parts: [...parts.slice(0, i), e.street, ...places, ...(e.country ? [e.country] : []), ...parts.slice(i + 1)], at: i, east: e, index: i };
}
