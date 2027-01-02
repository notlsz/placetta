/* What kind of day a day is, for choosing the one a store opens on.

   First what anyone can check: it comes after the permits are due in, it is a weekend, it isn't a public holiday most of
   the country spends at home. Then, in the languages of people who look a day up before they open a shop, what their own
   calendar says of it:
     Chinese    the lunar date, and which of the twelve days it is (建除十二神, one for each pairing of the day's branch with
                the month's). 开, 成 and 满 are the ones a shop opens on; and the animal the day is against
     Japanese   the six days (六曜), from the month and day of the old calendar. 大安 is the one
     Korean     the days with no spirits about (손 없는 날): the 9th, 10th, 19th, 20th, 29th and 30th of the lunar month
   It is worked out here, not looked up, and said as tradition, never as a promise. Pure (scripts/road-test.ts holds it to
   days whose names are known). */

const DAY = 864e5, noon = (iso: string) => Date.parse(iso + "T12:00:00Z"), add = (iso: string, n: number) => new Date(noon(iso) + n * DAY).toISOString().slice(0, 10), mod = (a: number, n: number) => ((a % n) + n) % n;
/** Days since 2000-01-01, which was the 55th of the sixty (戊午). */
const since = (iso: string) => Math.round((noon(iso) - Date.parse("2000-01-01T12:00:00Z")) / DAY);
const STEM = "甲乙丙丁戊己庚辛壬癸", BRANCH = "子丑寅卯辰巳午未申酉戌亥", ANIMAL = "鼠牛虎兔龙蛇马羊猴鸡狗猪", OFFICER = "建除满平定执破危成收开闭";
/** The day's place in the sixty: 甲子 is 0. */
export const sixty = (iso: string) => mod(since(iso) + 54, 60);
export const ganzhi = (iso: string) => { const n = sixty(iso); return STEM[n % 10] + BRANCH[n % 12]; };

/** The sun's longitude, in degrees, good to about a hundredth of one: the solar months begin at every thirtieth from 315. */
function sun(ms: number): number { const n = ms / DAY + 2440587.5 - 2451545, r = Math.PI / 180, g = (357.528 + .9856003 * n) * r; return mod(280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g), 360); }
/** The branch of the solar month a day is in, as it stands when the day ends in China: 寅 from the beginning of spring. */
export const monthBranch = (iso: string) => mod(2 + Math.floor(mod(sun(Date.parse(iso + "T16:00:00Z")) + 45, 360) / 30), 12);
/** Which of the twelve days it is. */
export const officer = (iso: string) => OFFICER[mod(sixty(iso) % 12 - monthBranch(iso), 12)];
/** The animal a day is against. */
export const against = (iso: string) => ANIMAL[mod(sixty(iso) % 12 + 6, 12)];

/* The old calendar, worked out from the moon and the sun. A browser has one of its own (Intl, "chinese"), but it puts the new
   moon of 6 February 2027, which falls four minutes before midnight in Beijing, on the 7th, and with it the New Year. */
const R = Math.PI / 180;
/** The moment of a new moon, in milliseconds: number 0 is the first of 2000. Meeus, Astronomical Algorithms, chapter 49. */
function newMoon(k: number): number {
  const T = k / 1236.85, E = 1 - .002516 * T - .0000074 * T * T, M = (2.5534 + 29.1053567 * k - .0000014 * T * T) * R, m = (201.5643 + 385.81693528 * k + .0107582 * T * T + .00001238 * T ** 3) * R, F = (160.7108 + 390.67050284 * k - .0016118 * T * T - .00000227 * T ** 3) * R, O = (124.7746 - 1.56375588 * k + .0020672 * T * T) * R, S = Math.sin;
  let d = 2451550.09766 + 29.530588861 * k + .00015437 * T * T - .00000015 * T ** 3 - .4072 * S(m) + .17241 * E * S(M) + .01608 * S(2 * m) + .01039 * S(2 * F) + .00739 * E * S(m - M) - .00514 * E * S(m + M) + .00208 * E * E * S(2 * M) - .00111 * S(m - 2 * F) - .00057 * S(m + 2 * F) + .00056 * E * S(2 * m + M) - .00042 * S(3 * m) + .00042 * E * S(M + 2 * F) + .00038 * E * S(M - 2 * F) - .00024 * E * S(2 * m - M) - .00017 * S(O) - .00007 * S(m + 2 * M) + .00004 * S(2 * m - 2 * F) + .00004 * S(3 * M) + .00003 * S(m + M - 2 * F) + .00003 * S(2 * m + 2 * F) - .00003 * S(m + M + 2 * F) + .00003 * S(m - M + 2 * F) - .00002 * S(m - M - 2 * F) - .00002 * S(3 * m + M) + .00002 * S(4 * m);
  for (const [a, b, c] of [[299.77, .107408, 325], [251.88, .016321, 165], [251.83, 26.651886, 164], [349.42, 36.412478, 126], [84.66, 18.206239, 110], [141.74, 53.303771, 62], [207.14, 2.453732, 60], [154.84, 7.30686, 56], [34.52, 27.261239, 47], [207.19, .121824, 42], [291.34, 1.844379, 40], [161.72, 24.198154, 37], [239.56, 25.513099, 35], [331.55, 3.592518, 23]]) d += c * 1e-6 * S((a + b * k) * R);
  return (d - 2440587.5) * DAY - 70_000;   // and the earth's clock runs about 70 seconds behind the sky's
}
const MOON = 29.530588861, local = (ms: number, tz: number) => Math.floor((ms + tz * 36e5) / DAY), start = (day: number, tz: number) => day * DAY - tz * 36e5;
/** The day, in this zone, of the new moon that begins the month holding this day. */
function monthOf(day: number, tz: number): { k: number; from: number } { let k = Math.round((start(day, tz) / DAY + 2440587.5 - 2451550.1) / MOON) + 1; while (local(newMoon(k), tz) > day) k--; return { k, from: local(newMoon(k), tz) }; }
/** The day the sun turns back north at the end of a year, in this zone. */
function solstice(y: number, tz: number): number { let d = local(Date.UTC(y, 11, 19), tz); while (sun(start(d + 1, tz)) < 270 || sun(start(d + 1, tz)) > 300) d++; return d; }
const kept = new Map<string, { month: number; day: number; leap: boolean } | null>();
/** The date in the old calendar, as it is counted in China (8), Korea or Japan (9 hours ahead of Greenwich). */
export function lunar(iso: string, tz = 8): { month: number; day: number; leap: boolean } | null {
  const key = iso + tz; if (kept.has(key)) return kept.get(key)!; const day = Math.round(Date.parse(iso + "T00:00:00Z") / DAY); if (!Number.isFinite(day)) return null;
  let y = Number(iso.slice(0, 4)), a = monthOf(solstice(y, tz), tz); if (a.from > day) { y--; a = monthOf(solstice(y, tz), tz); } const b = monthOf(solstice(y + 1, tz), tz), months = b.k - a.k, here = monthOf(day, tz), term = (k: number) => Math.floor(sun(start(local(newMoon(k), tz), tz)) / 30);
  // thirteen months between two solstices: the first that holds no middle term repeats the number before it
  let leap = -1; if (months === 13) for (let i = 1; i < 13; i++) if (term(a.k + i) === term(a.k + i + 1)) { leap = i; break; }
  const i = here.k - a.k, n = leap > 0 && i >= leap ? i - 1 : i, out = { month: mod(10 + n, 12) + 1, day: day - here.from + 1, leap: i === leap }; kept.set(key, out); return out;
}
const MONTHS = ["正", "二", "三", "四", "五", "六", "七", "八", "九", "十", "冬", "腊"], TEN = "一二三四五六七八九十";
/** 农历冬月廿三 */
export function lunarSay(iso: string): string { const l = lunar(iso); if (!l) return ""; const d = l.day; return `农历${l.leap ? "闰" : ""}${MONTHS[l.month - 1]}月${d <= 10 ? "初" + TEN[d - 1] : d < 20 ? "十" + TEN[d - 11] : d === 20 ? "二十" : d < 30 ? "廿" + TEN[d - 21] : "三十"}`; }
/** The six days, from the old calendar's month and day. */
export const rokuyo = (iso: string) => { const l = lunar(iso, 9); return l ? ["大安", "赤口", "先勝", "友引", "先負", "仏滅"][(l.month + l.day) % 6] : ""; };
/** A day with no spirits about. */
export const quiet = (iso: string) => { const l = lunar(iso, 9); return !!l && (l.day % 10 === 9 || l.day % 10 === 0); };

const nth = (y: number, m: number, dow: number, n: number) => { const first = new Date(Date.UTC(y, m - 1, 1, 12)).getUTCDay(); return `${y}-${String(m).padStart(2, "0")}-${String(1 + mod(dow - first, 7) + (n - 1) * 7).padStart(2, "0")}`; };
/** The days the United States spends at home. */
export const holiday = (iso: string) => { const y = Number(iso.slice(0, 4)), md = iso.slice(5); return ["01-01", "07-04", "12-24", "12-25", "12-31"].includes(md) || iso === nth(y, 11, 4, 4); };
const dow = (iso: string) => new Date(noon(iso)).getUTCDay();

export type Good = { day: string; /** the date in the reader's own old calendar; empty where there is no such custom */ old: string; /** what that calendar says of the day, in their words */ say: string; best: boolean };
/** Days to open on, soonest first: weekends after the permits are due in, with the ones the reader's calendar likes before the
 *  rest. lang: what they speak (zh, zh-Hant, ja, ko, anything else). */
export function goodDays(after: string, lang: string, n = 3): Good[] {
  const l = lang.toLowerCase(), rate = (d: string): { old: string; say: string; best: boolean; bad?: boolean } => {
    if (l.startsWith("zh")) { const o = officer(d); return { old: lunarSay(d).replace(/^农历/, ""), say: `${o}日`, best: "开成满".includes(o), bad: "破闭".includes(o) }; }
    if (l.startsWith("ja")) { const r = rokuyo(d); return { old: "", say: r, best: r === "大安", bad: r === "仏滅" }; } if (l.startsWith("ko")) { const q = quiet(d); return { old: "", say: q ? "손 없는 날" : "", best: q }; } return { old: "", say: "", best: true };
  };
  const out: (Good & { bad?: boolean })[] = []; for (let i = 1; i < 92; i++) { const d = add(after, i), w = dow(d); if ((w !== 6 && w !== 0) || holiday(d)) continue; out.push({ day: d, ...rate(d) }); }
  const plain = !/^(zh|ja|ko)/.test(l), list = plain ? out.filter(x => dow(x.day) === 6) : out.filter(x => !x.bad); return [...list.filter(x => x.best), ...list.filter(x => !x.best)].slice(0, n).sort((a, b) => a.day.localeCompare(b.day)).map(({ day, old, say, best }) => ({ day, old, say, best }));
}
