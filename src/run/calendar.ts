/* The days people do something else on, country by country. Not the public holidays: the days a shop notices. In Mexico the
   fifth of January sells more bread than Christmas; in Poland it is the last Thursday before Lent; an American office empties
   the day before Thanksgiving and every bakery is full. The forecast learns from a store's own history what each of them does
   there (forecast.ts); this only tells it which day is which, and what people there call it.
   A rule is a date (0704), days from Easter (e-47), a weekday of a month (1:3:1 is January's third Monday, 5:-1:1 May's last;
   a Sunday is 7), or a day of the moon's calendar (m8/15) or of the Muslim one (i10/1). Pure (scripts/run-test.ts). */
import { lunar } from "../road/days";
import { B, type Bi } from "../bi";
import { plus, weekday } from "./forecast";

type Rule = [string, string, string];
const XMAS: Rule[] = [["1224", "Christmas Eve", "平安夜"], ["1225", "Christmas Day", "圣诞节"], ["1231", "New Year's Eve", "跨年夜"]], NEW: Rule = ["0101", "New Year's Day", "元旦"], LOVE: Rule = ["0214", "Valentine's Day", "情人节"], MOM: Rule = ["5:2:7", "Mother's Day", "母亲节"];
const EASTER: Rule[] = [["e-2", "Good Friday", "耶稣受难日"], ["e0", "Easter Sunday", "复活节"]], MONDAY: Rule = ["e1", "Easter Monday", "复活节星期一"], LABOR: Rule = ["0501", "May Day", "劳动节"], SAINTS: Rule = ["1101", "All Saints' Day", "诸圣节"], BOXING: Rule = ["1226", "Boxing Day", "节礼日"];
const MOON: Rule[] = [["m12/99", "New Year's Eve, lunar", "除夕"], ["m1/1", "Lunar New Year", "春节"], ["m1/2", "Second day of the New Year", "正月初二"], ["m1/15", "Lantern Festival", "元宵节"], ["m5/5", "Dragon Boat Festival", "端午节"], ["m8/15", "Mid-Autumn Festival", "中秋节"]], EID: Rule[] = [["i10/1", "Eid al-Fitr", "开斋节"], ["i12/10", "Eid al-Adha", "古尔邦节"]];
const DAYS: Record<string, Rule[]> = {
  us: [NEW, ["1:3:1", "Martin Luther King Jr. Day", "马丁·路德·金日"], ["2:2:7", "Super Bowl Sunday", "超级碗星期日"], LOVE, ["2:3:1", "Presidents' Day", "总统日"], ["e0", "Easter Sunday", "复活节"], ["0505", "Cinco de Mayo", "五月五日节"], MOM, ["5:-1:1", "Memorial Day", "阵亡将士纪念日"], ["6:3:7", "Father's Day", "父亲节"], ["0619", "Juneteenth", "六月节"], ["0704", "Independence Day", "独立日"], ["9:1:1", "Labor Day", "劳工节"], ["1031", "Halloween", "万圣节"], ["11:4:4", "Thanksgiving", "感恩节"], ["11:4:4-1", "The day before Thanksgiving", "感恩节前一天"], ["11:4:4+1", "Black Friday", "黑色星期五"], ...XMAS],
  ca: [NEW, LOVE, ["2:3:1", "Family Day", "家庭日"], ...EASTER, MOM, ["5:-1:1<25", "Victoria Day", "维多利亚日"], ["6:3:7", "Father's Day", "父亲节"], ["0701", "Canada Day", "加拿大日"], ["8:1:1", "August long weekend", "八月长周末"], ["9:1:1", "Labour Day", "劳工节"], ["10:2:1", "Thanksgiving", "感恩节"], ["1031", "Halloween", "万圣节"], ...XMAS, BOXING],
  mx: [NEW, ["0105", "The night of the Kings", "三王节前夜"], ["0106", "Three Kings' Day", "三王节"], ["0202", "Candlemas", "圣烛节"], LOVE, ...EASTER, ["0430", "Children's Day", "儿童节"], LABOR, ["0510", "Mother's Day", "母亲节"], ["6:3:7", "Father's Day", "父亲节"], ["0915", "El Grito", "独立日前夜"], ["0916", "Independence Day", "独立日"], ["1101", "Day of the Dead", "亡灵节"], ["1102", "Day of the Dead", "亡灵节"], ["1212", "Our Lady of Guadalupe", "瓜达卢佩圣母节"], ...XMAS],
  gb: [NEW, LOVE, ["e-47", "Pancake Day", "薄饼日"], ["e-21", "Mothering Sunday", "母亲节"], ...EASTER, MONDAY, ["5:1:1", "Early May bank holiday", "五月初银行假日"], ["5:-1:1", "Spring bank holiday", "春季银行假日"], ["6:3:7", "Father's Day", "父亲节"], ["8:-1:1", "August bank holiday", "八月银行假日"], ["1031", "Halloween", "万圣节"], ["1105", "Bonfire Night", "篝火之夜"], ...XMAS, BOXING],
  ie: [NEW, LOVE, ["0317", "Saint Patrick's Day", "圣帕特里克节"], ["e-21", "Mother's Day", "母亲节"], ...EASTER, MONDAY, ["5:1:1", "May bank holiday", "五月银行假日"], ["6:1:1", "June bank holiday", "六月银行假日"], ["8:1:1", "August bank holiday", "八月银行假日"], ["10:-1:1", "October bank holiday", "十月银行假日"], ["1031", "Halloween", "万圣节"], ...XMAS, ["1226", "Saint Stephen's Day", "圣斯蒂芬日"]],
  fr: [NEW, ["1:1:7", "Epiphany, the galette", "主显节（国王饼）"], ["0202", "Chandeleur", "圣蜡节（可丽饼）"], LOVE, ["e-47", "Mardi Gras", "狂欢节"], ["e0", "Easter Sunday", "复活节"], MONDAY, LABOR, ["0508", "Victory Day", "胜利日"], ["e39", "Ascension", "耶稣升天节"], ["e50", "Whit Monday", "圣灵降临节星期一"], ["5:-1:7", "Mother's Day", "母亲节"], ["0714", "Bastille Day", "法国国庆日"], ["0815", "Assumption", "圣母升天节"], SAINTS, ["1111", "Armistice Day", "停战日"], ...XMAS],
  de: [NEW, LOVE, ["e-48", "Rose Monday", "玫瑰星期一"], ...EASTER, MONDAY, LABOR, ["e39", "Ascension", "耶稣升天节"], MOM, ["e50", "Whit Monday", "圣灵降临节星期一"], ["1003", "Unity Day", "德国统一日"], ["1206", "Saint Nicholas", "圣尼古拉节"], ...XMAS, ["1226", "Second Christmas Day", "圣诞节第二天"]],
  it: [NEW, ["0106", "Epiphany", "主显节"], LOVE, ["0308", "Women's Day", "妇女节"], ["0319", "Father's Day", "父亲节"], ["e0", "Easter Sunday", "复活节"], ["e1", "Pasquetta", "复活节星期一"], ["0425", "Liberation Day", "解放日"], LABOR, MOM, ["0602", "Republic Day", "共和国日"], ["0815", "Ferragosto", "八月节"], SAINTS, ["1208", "Immaculate Conception", "圣母无染原罪节"], ...XMAS, ["1226", "Saint Stephen's Day", "圣斯德望节"]],
  es: [NEW, ["0105", "The night of the Kings", "三王节前夜"], ["0106", "Three Kings' Day", "三王节"], LOVE, ["0319", "Saint Joseph, Father's Day", "圣若瑟节（父亲节）"], ...EASTER, LABOR, ["5:1:7", "Mother's Day", "母亲节"], ["0815", "Assumption", "圣母升天节"], ["1012", "National Day", "国庆日"], SAINTS, ["1206", "Constitution Day", "宪法日"], ["1208", "Immaculate Conception", "圣母无染原罪节"], ...XMAS],
  pt: [NEW, LOVE, ["e-47", "Carnival", "狂欢节"], ...EASTER, ["0425", "Freedom Day", "自由日"], LABOR, ["5:1:7", "Mother's Day", "母亲节"], ["0610", "Portugal Day", "葡萄牙日"], ["0815", "Assumption", "圣母升天节"], SAINTS, ...XMAS],
  nl: [NEW, LOVE, ["e0", "Easter Sunday", "复活节"], MONDAY, ["0427", "King's Day", "国王节"], ["e39", "Ascension", "耶稣升天节"], MOM, ["e50", "Whit Monday", "圣灵降临节星期一"], ["1205", "Sinterklaas", "圣尼古拉斯之夜"], ...XMAS, ["1226", "Second Christmas Day", "圣诞节第二天"]],
  pl: [NEW, ["0106", "Epiphany", "主显节"], ["e-52", "Fat Thursday", "油腻星期四"], ["e0", "Easter Sunday", "复活节"], MONDAY, LABOR, ["0503", "Constitution Day", "宪法日"], ["0526", "Mother's Day", "母亲节"], ["e60", "Corpus Christi", "基督圣体节"], ["0815", "Assumption", "圣母升天节"], SAINTS, ["1111", "Independence Day", "独立日"], ...XMAS],
  se: [NEW, ["e-47", "Semla Day", "塞姆拉包日"], ...EASTER, MONDAY, LABOR, ["5:-1:7", "Mother's Day", "母亲节"], ["0606", "National Day", "国庆日"], ["6:3:6-1", "Midsummer's Eve", "仲夏夜"], ["1004", "Cinnamon Bun Day", "肉桂卷日"], ["1213", "Lucia", "露西亚节"], ...XMAS],
  au: [NEW, ["0126", "Australia Day", "澳大利亚日"], LOVE, ...EASTER, MONDAY, ["0425", "Anzac Day", "澳新军团日"], MOM, ["9:1:7", "Father's Day", "父亲节"], ["11:1:2", "Melbourne Cup", "墨尔本杯"], ...XMAS, BOXING],
  nz: [NEW, ["0206", "Waitangi Day", "怀唐伊日"], LOVE, ...EASTER, MONDAY, ["0425", "Anzac Day", "澳新军团日"], MOM, ["6:1:1", "King's Birthday", "国王生日"], ["9:1:7", "Father's Day", "父亲节"], ["10:4:1", "Labour Day", "劳工节"], ...XMAS, BOXING],
  br: [NEW, ["e-48", "Carnival", "狂欢节"], ["e-47", "Carnival", "狂欢节"], ...EASTER, ["0421", "Tiradentes", "蒂拉登特斯日"], LABOR, MOM, ["e60", "Corpus Christi", "基督圣体节"], ["0612", "Lovers' Day", "情人节"], ["0624", "Saint John", "圣约翰节"], ["8:2:7", "Father's Day", "父亲节"], ["0907", "Independence Day", "独立日"], ["1012", "Children's Day", "儿童节"], ["1102", "All Souls' Day", "诸灵节"], ["1115", "Republic Day", "共和国日"], ...XMAS],
  jp: [NEW, ["1:2:1", "Coming of Age Day", "成人节"], ["0203", "Setsubun", "节分"], LOVE, ["0314", "White Day", "白色情人节"], ["0429", "Golden Week begins", "黄金周开始"], ["0503", "Golden Week", "黄金周"], ["0504", "Golden Week", "黄金周"], ["0505", "Children's Day", "儿童节"], MOM, ["7:3:1", "Marine Day", "海之日"], ["0811", "Mountain Day", "山之日"], ["0814", "Obon", "盂兰盆节"], ["0815", "Obon", "盂兰盆节"], ["9:3:1", "Respect for the Aged Day", "敬老日"], ["10:2:1", "Sports Day", "体育日"], ["1031", "Halloween", "万圣节"], ["1103", "Culture Day", "文化日"], ["1123", "Labor Thanksgiving Day", "勤劳感谢日"], ...XMAS],
  kr: [NEW, ["m12/99", "Seollal Eve", "春节前夜"], ["m1/1", "Seollal", "春节"], LOVE, ["0301", "Independence Movement Day", "三一节"], ["0314", "White Day", "白色情人节"], ["0505", "Children's Day", "儿童节"], ["0508", "Parents' Day", "父母节"], ["m4/8", "Buddha's Birthday", "佛诞日"], ["0815", "Liberation Day", "光复节"], ["m8/15", "Chuseok", "中秋节"], ["1003", "National Foundation Day", "开天节"], ["1009", "Hangul Day", "韩文日"], ["1111", "Pepero Day", "巧克力棒节"], ...XMAS],
  cn: [NEW, ...MOON, LOVE, ["0308", "Women's Day", "妇女节"], LABOR, ["0520", "520", "520"], ["0601", "Children's Day", "儿童节"], ["m7/7", "Qixi", "七夕"], ["1001", "National Day", "国庆节"], ["1111", "Singles' Day", "双十一"], ...XMAS],
  tw: [NEW, ...MOON, LOVE, ["0228", "Peace Memorial Day", "和平纪念日"], ["0404", "Children's Day", "儿童节"], LABOR, MOM, ["m7/7", "Qixi", "七夕"], ["0808", "Father's Day", "父亲节"], ["1010", "National Day", "国庆日"], ...XMAS],
  hk: [NEW, ...MOON, LOVE, ...EASTER, MONDAY, MOM, ["0701", "Establishment Day", "回归纪念日"], ["1001", "National Day", "国庆日"], ...XMAS, BOXING],
  sg: [NEW, ...MOON, LOVE, ["e-2", "Good Friday", "耶稣受难日"], LABOR, MOM, ["0809", "National Day", "国庆日"], ...EID, ...XMAS],
  my: [NEW, ...MOON, LABOR, MOM, ["0831", "National Day", "国庆日"], ["0916", "Malaysia Day", "马来西亚日"], ...EID, ...XMAS],
  id: [NEW, ["m1/1", "Lunar New Year", "春节"], ["e-2", "Good Friday", "耶稣受难日"], LABOR, ["0817", "Independence Day", "独立日"], ...EID, ["1222", "Mother's Day", "母亲节"], ...XMAS],
  th: [NEW, LOVE, ["0413", "Songkran", "泼水节"], ["0414", "Songkran", "泼水节"], ["0415", "Songkran", "泼水节"], ["0812", "Mother's Day", "母亲节"], ["1205", "Father's Day", "父亲节"], ["1231", "New Year's Eve", "跨年夜"]],
  vn: [NEW, ["m12/99", "Tet Eve", "除夕"], ["m1/1", "Tet", "春节"], LOVE, ["0308", "Women's Day", "妇女节"], ["0430", "Reunification Day", "统一日"], LABOR, ["m8/15", "Mid-Autumn Festival", "中秋节"], ["0902", "National Day", "国庆日"], ["1020", "Vietnamese Women's Day", "越南妇女节"], ["1120", "Teachers' Day", "教师节"], ...XMAS],
  ph: [NEW, ["m1/1", "Lunar New Year", "春节"], LOVE, ["e-3", "Maundy Thursday", "圣周四"], ...EASTER, LABOR, MOM, ["0612", "Independence Day", "独立日"], ["1101", "All Saints' Day", "诸圣节"], ["1102", "All Souls' Day", "诸灵节"], ["1216", "Simbang Gabi begins", "黎明弥撒开始"], ...XMAS],
  ae: [NEW, ...EID, ["0321", "Mother's Day", "母亲节"], ["1202", "National Day", "国庆日"], ...XMAS], sa: [["0222", "Founding Day", "建国日"], ...EID, ["0321", "Mother's Day", "母亲节"], ["0923", "National Day", "国庆日"]],
  tr: [NEW, LOVE, ["0423", "Children's Day", "儿童节"], LABOR, MOM, ...EID, ["0830", "Victory Day", "胜利日"], ["1029", "Republic Day", "共和国日"], ["1231", "New Year's Eve", "跨年夜"]],
  in: [NEW, LOVE, ["0126", "Republic Day", "共和国日"], MOM, ["0815", "Independence Day", "独立日"], ["1002", "Gandhi Jayanti", "甘地诞辰"], ...EID, ...XMAS],
  za: [NEW, LOVE, ["0321", "Human Rights Day", "人权日"], ["e-2", "Good Friday", "耶稣受难日"], ["e0", "Easter Sunday", "复活节"], ["e1", "Family Day", "家庭日"], ["0427", "Freedom Day", "自由日"], LABOR, MOM, ["0809", "Women's Day", "妇女节"], ["0924", "Heritage Day", "遗产日"], ["1216", "Day of Reconciliation", "和解日"], ...XMAS, ["1226", "Day of Goodwill", "友好日"]],
};
export const COUNTRIES = Object.keys(DAYS);

/** Easter Sunday (Meeus, Jones and Butcher). */
export function easter(y: number): string { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return `${y}-${String(Math.floor(n / 31)).padStart(2, "0")}-${String(n % 31 + 1).padStart(2, "0")}`; }
const two = (n: number) => String(n).padStart(2, "0");
/** January's third Monday, May's last one, June's third Saturday less a day; <25: the last one before the 25th. */
function nth(y: number, rule: string): string {
  const m = /^(\d+):(-?\d):(\d)([+-]\d+)?(?:<(\d+))?$/.exec(rule)!, mo = +m[1], k = +m[2], wd = +m[3] - 1; let d: string;
  if (k > 0) { const one = `${y}-${two(mo)}-01`; d = plus(one, (wd - weekday(one) + 7) % 7 + 7 * (k - 1)); } else { const end = m[5] ? `${y}-${two(mo)}-${two(+m[5] - 1)}` : plus(mo === 12 ? `${y + 1}-01-01` : `${y}-${two(mo + 1)}-01`, -1); d = plus(end, -((weekday(end) - wd + 7) % 7)); } return m[4] ? plus(d, +m[4]) : d;
}
let muslim: Intl.DateTimeFormat | null | undefined;
const hijri = (d: string) => { if (muslim === undefined) try { muslim = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", timeZone: "UTC" }); } catch { muslim = null; } if (!muslim) return ""; const p = muslim.formatToParts(new Date(d + "T12:00:00Z")), g = (t: string) => p.find(x => x.type === t)?.value ?? ""; return `${g("month")}/${g("day")}`; };
const kept = new Map<string, Map<string, Bi>>();
function yearOf(iso: string, y: number): Map<string, Bi> {
  const k = iso + y, had = kept.get(k); if (had) return had; const out = new Map<string, Bi>(), put = (d: string, r: Rule) => { if (!out.has(d)) out.set(d, B(r[1], r[2])); }, rules = DAYS[iso] ?? [], e = easter(y);
  for (const r of rules) { if (/^\d{4}$/.test(r[0])) put(`${y}-${r[0].slice(0, 2)}-${r[0].slice(2)}`, r); else if (r[0][0] === "e") put(plus(e, +r[0].slice(1)), r); else if (/^\d+:/.test(r[0])) put(nth(y, r[0]), r); }
  const moon = rules.filter(r => r[0][0] === "m"), crescent = rules.filter(r => r[0][0] === "i"); if (moon.length || crescent.length) for (let d = `${y}-01-01`; d <= `${y}-12-31`; d = plus(d, 1)) {
    if (moon.length && d < `${y}-10-15`) { const l = lunar(d, iso === "kr" ? 9 : 8); if (l && !l.leap) for (const r of moon) { const [mo, da] = r[0].slice(1).split("/").map(Number); if (da === 99 ? lunar(plus(d, 1), iso === "kr" ? 9 : 8)?.month === 1 && lunar(plus(d, 1), iso === "kr" ? 9 : 8)?.day === 1 : l.month === mo && l.day === da) put(d, r); } }
    if (crescent.length) { const h = hijri(d); for (const r of crescent) if (r[0].slice(1) === h) put(d, r); }
  } kept.set(k, out); return out;
}
/** What people in that country call this day, when it is one a shop notices. */
export const dayName = (iso: string, date: string): Bi | undefined => yearOf(iso, +date.slice(0, 4)).get(date);
/** For the forecast: the same name every year, in English. */
export const specialIn = (iso: string) => (date: string) => dayName(iso, date)?.en;
/** The next ones from a day on, soonest first. */
export function coming(iso: string, from: string, n = 3): { date: string; name: Bi }[] { const y = +from.slice(0, 4); return [...yearOf(iso, y), ...yearOf(iso, y + 1)].filter(([d]) => d >= from).sort((a, b) => a[0].localeCompare(b[0])).slice(0, n).map(([date, name]) => ({ date, name })); }
