// An approved date or phone number, written the way an agency's field asks for it. A form abroad wants 27.03.1990 or
// 27031990 where the customer approved 1990-03-27; a US form splits a date into Month, Day and Year boxes, or a phone
// number into Area code, Prefix and Suffix; Hong Kong prints +852 before its box. Each of those is the same approved
// date or number, so it may go in, but only into a field that asks for it in that form: the field's label, name, id or
// hint must say which part it is or which order its date takes. Nothing is reworded or guessed: a date whose day and
// month could swap goes in only where the field says the order; a number without its country code goes in only where
// the field or the page holds that code. Pure functions, tested without a browser (test/derive.test.ts,
// test/heldout.test.ts).
import type { Payload } from "./types.ts";

/** What the guard reads of a field: the page reader's control (page.ts), or a recorded one. */
export type FieldText = { label: string; name?: string; id?: string; type?: string; tag?: string; hint?: string; max?: number; options?: string[]; selector?: string };
export type Part = "date" | "day" | "month" | "year" | "tel" | "tel_cc" | "tel_area" | "tel_local" | "tel_prefix" | "tel_line" | NamePart | AddrPart | "num" | "id" | "id_1" | "id_2" | "id_3" | "id_4" | "country" | "yesno" | "choice" | "web" | "position";
export type NamePart = "name_given" | "name_given_middle" | "name_middle" | "name_initial" | "name_family" | "name_family_suffix" | "name_family2" | "name_suffix" | "name_last_first" | "name_whole" | "name_position";
export type Derived = { label: string; field: string; part: Part };

// ---------------------------------------------------------------- dates

export type Ymd = { y: number; m: number; d: number };
const EN_MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const monthNo = (w: string) => {
  const x = w.toLowerCase().replace(/\.$/, "");
  const i = EN_MONTHS.findIndex((m) => m === x || (x.length >= 3 && m.startsWith(x)) || (x === "sept" && m === "september"));
  return i >= 0 ? i + 1 : 0;
};
function ymd(y: number, m: number, d: number): Ymd | null {
  if (y < 1800 || y > 2200 || m < 1 || m > 12 || d < 1) return null;
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? { y, m, d } : null;
}

/** An approved value that is one date, read the one way it can be read; null for anything else, and for a date such as
 *  03/04/2026 whose day and month could be either. */
export function dateOf(value: string): Ymd | null {
  const s = value.trim();
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) return ymd(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/))) return ymd(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/))) return monthNo(m[1]) ? ymd(+m[3], monthNo(m[1]), +m[2]) : null;
  if ((m = s.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/))) return monthNo(m[2]) ? ymd(+m[3], monthNo(m[2]), +m[1]) : null;
  if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) {
    const a = +m[1], b = +m[2], y = +m[3];
    if (a === b) return ymd(y, a, a);
    if (a > 12 && b <= 12) return ymd(y, b, a);
    if (b > 12 && a <= 12) return ymd(y, a, b);
  }
  return null;
}

export type DateOrder = "mdy" | "dmy";
const SAYS_MDY = /(?<![\p{L}])mm?\s*[\/.\-]\s*dd?(?![\p{L}])|month\s*[\/,]\s*day|月\s*[\/／]\s*日/iu, SAYS_DMY = /(?<![\p{L}])(dd?|jj?|tt?|gg?)\s*[\/.\-]\s*mm?(?![\p{L}])|day\s*[\/,]\s*month|日\s*[\/／]\s*月/iu;
/** Which comes first in an approved date whose own numbers don't say (03/08/2025), the month or the day: what the line it
 *  was approved in says ("Date of birth (mm/dd/yyyy)", "出生日期（月/日/年）"), else how the agency it goes to reads it. Null:
 *  nobody can tell, and it goes in no box for one part of a date. Until 2026-12-23 every such date was refused there,
 *  whatever the line said: one approved date in three, on every form with a box each for the month, day and year. */
export function dateOrder(f: { label: { en: string; zh?: string }; order?: DateOrder | null }, site?: string): DateOrder | null {
  if (f.order) return f.order;
  const says = `${f.label.en} ${f.label.zh ?? ""}`, m = SAYS_MDY.test(says), d = SAYS_DMY.test(says);
  return m !== d ? (m ? "mdy" : "dmy") : siteCountry(site) === "US" || US_HOSTS.test(site ?? "") ? "mdy" : null;
}
/** Hosts that only carry US agencies' forms, under names that don't say so. */
const US_HOSTS = /^https?:\/\/([a-z0-9-]+\.)*(accela\.com|citizenserve\.com|mygovernmentonline\.org|tylerhost\.net|tylerportico\.com|viewpointcloud\.com|permiteyes\.us)([:\/]|$)/i;
/** An approved line's date, read in its order when its numbers leave two. */
export function dateIn(f: { label: { en: string; zh?: string }; value: string; order?: DateOrder | null }, site?: string): Ymd | null {
  const t = dateOf(f.value); if (t) return t;
  const m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(f.value.trim()), o = m ? dateOrder(f, site) : null;
  return m && o ? (o === "mdy" ? ymd(+m[3], +m[1], +m[2]) : ymd(+m[3], +m[2], +m[1])) : null;
}

const pad = (n: number) => String(n).padStart(2, "0");
/** An English month's name, in full or as the three letters forms print ("Sept" is not one). */
const monthName = (m: number, form: "long" | "short") => { const n = EN_MONTHS[m - 1]; const w = form === "short" ? n.slice(0, 3) : n; return w[0].toUpperCase() + w.slice(1); };
/** A day and month that read the same either way round (27/03 can only be the 27th; 05/05 is the same both ways). */
const oneReading = (t: Ymd) => t.d > 12 || t.d === t.m;

// Japan's eras, for a field printed 令和 年 月 日 (the National Tax Agency's forms): the year within the era.
const ERAS: { name: string; from: Ymd }[] = [
  { name: "令和", from: { y: 2019, m: 5, d: 1 } }, { name: "平成", from: { y: 1989, m: 1, d: 8 } }, { name: "昭和", from: { y: 1926, m: 12, d: 25 } },
];
const before = (a: Ymd, b: Ymd) => a.y !== b.y ? a.y < b.y : a.m !== b.m ? a.m < b.m : a.d < b.d;
/** The year of this date in the era the field names, or null when the field names none or the date isn't in it. */
function eraYear(t: Ymd, text: string): number | null {
  const at = ERAS.findIndex((e) => text.includes(e.name));
  if (at < 0) return null;
  const e = ERAS[at], next = ERAS[at - 1];
  if (before(t, e.from) || (next && !before(t, next.from))) return null;
  return t.y - e.from.y + 1;
}

// The words for a date's parts, in the languages agency forms use. Tokens are whole words of the field's label, name,
// id and hint, lower-cased, so "Days open per week" or "Preferred inspection day" never reads as a date's day.
const DAY = new Set(["day", "loron", "dd", "jour", "jj", "dia", "día", "tag", "tt", "giorno", "gg", "dag", "dzień", "dzien", "den", "день", "дд", "日", "일", "gün", "nap", "hari", "ngày", "päivä", "pp", "يوم", "اليوم", "יום", "روز"]);
const MONTH = new Set(["month", "fulan", "mm", "mois", "mes", "mês", "monat", "mese", "maand", "månad", "miesiąc", "miesiac", "měsíc", "месяц", "мм", "月", "월", "ay", "hó", "bulan", "tháng", "kuukausi", "kk", "شهر", "الشهر", "חודש", "ماه"]);
const YEAR = new Set(["year", "tinan", "yyyy", "yy", "année", "annee", "ano", "año", "jahr", "jjjj", "anno", "jaar", "år", "rok", "rrrr", "год", "гггг", "年", "년", "yıl", "év", "tahun", "năm", "vuosi", "vvvv", "aaaa", "åååå", "سنة", "السنة", "سنه", "שנה", "שנת", "سال"]);
/** Words that only name a date's day when they stand in a date's order ("Число, месяц, год"): "число" alone is "number". */
const ORDER_DAY = new Set(["число"]);
/** A field about a date: its words say so. */
const DATE_WORD = /date|datum|fecha|loron moris|\bdata\b|dob|birth|born|naissance|nacimiento|nascimento|nascita|geburt|urodzenia|рожд|дата|日期|年月日|生年月日|생년월일|날짜|tarih|tanggal|ngày|päivämäärä|syntym|fr\.o\.m|från|t\.o\.m|desde|since|commenc|started|effective|n[ée]\(?e?\)?\s+le\b|geboren|nacid[oa]|nat[oa] il|born on|تاريخ|تاریخ|ميلاد|تولد|תאריך|לידה/i;

// Words that name a period, not a date's part: "Fiscal year end date" is a whole date, as are "Fecha de inicio del año
// fiscal", "Day care license start date" and "Tag expiration date". The part word goes; the rest of the label stays.
const YEAR_BEFORE = new Set(["fiscal", "financial", "tax", "taxable", "accounting", "calendar", "school", "academic", "reporting", "income", "budget", "assessment", "plan", "policy", "license", "licence", "mali", "üzleti", "финансовый", "отчетный", "отчётный", "налоговый", "учебный", "календарный"]);
const YEAR_AFTER = new Set(["fiscal", "fiscale", "contable", "contábil", "contabil", "escolar", "lectivo", "letivo", "scolaire", "civil", "civile", "gravable", "tributario", "tributário", "finanziario", "podatkowy", "obrotowy", "szkolny", "kalendarzowy", "pajak", "buku", "anggaran", "ajaran", "tài", "học", "المالية", "مالية", "مالی", "مالي", "המס", "מס", "כספים", "הכספים", "לימודים"]);
const END = new Set(["end", "ending", "ended"]);
const DAY_AFTER = new Set(["moris", "care", "camp", "spa", "center", "centre", "nursery", "school", "program", "programme", "trip", "labor", "labour", "shelter", "habilitation", "use", "treatment", "הולדת", "تولد"]);
const TAG_AFTER = new Set(["expiration", "expiry", "expires", "expire", "exp", "expiring", "number", "no", "num", "nbr", "renewal", "registration", "plate", "id", "type", "sticker", "issue", "issued", "color", "colour", "decal", "capacity"]);
const TAG_BEFORE = new Set(["license", "licence", "vehicle", "plate", "dog", "cat", "pet", "rabies", "name", "price", "asset", "registration", "temporary", "temp", "ear", "livestock", "animal", "boat", "trailer"]);
function periodless(ws: string[]): string[] {
  return ws.filter((w, i) => {
    const prev = ws[i - 1], next = ws[i + 1];
    if (YEAR.has(w) && (YEAR_BEFORE.has(prev) || YEAR_AFTER.has(next) || END.has(next) || (prev === "of" && END.has(ws[i - 2])))) return false;
    if (MONTH.has(w) && END.has(next)) return false;
    if (DAY.has(w) && w !== "tag" && DAY_AFTER.has(next)) return false;
    if (w === "tag" && (TAG_AFTER.has(next) || TAG_BEFORE.has(prev))) return false;
    return true;
  });
}

const words = (s: string) => s.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** A field's words with any period's part word taken out ("fiscal year", "year end", "day care", "tag number"). */
const dateWords = (s: string) => periodless(words(s));
/** A box's name in the page's code, read for words only a person wrote. Most of what stands there is the site's own
 *  machinery, and it was read as English: every box on an Accela portal is "ctl00_PlaceHolderMain_…", so its "holder" made
 *  each name box somebody else's, on hundreds of US city and county permit sites; and "q12y" was twelve years (the gym's
 *  portals, 2026-12-23). What frameworks put in front goes, and so does a letter or two with a number. */
const MACHINE = /(?:^|(?<=[_\-:.$]))(?:ctl\d+|(?:content)?place_?holder\w*?(?=[_$]|$)|main_?content|cph\w*?(?=[_$]|$)|wt\d+|wt(?:main)?content|j_idt?\d+|cdk|mat|mdc|mui|rc|ant|el|frm|form\d*|aspnetform|headlessui|react-select|combobox-(?:input|button|label))(?=[_\-:.$]|$)/gi;
const plainKept = new Map<string, string>();
export function plainName(raw: string | undefined): string {
  if (!raw) return "";
  const had = plainKept.get(raw); if (had !== undefined) return had;
  const out = raw.replace(MACHINE, "").split(/[_\-:.$[\]]+/).filter((t) => t && !(/^[a-z]{0,2}\d+[a-z]{0,2}$/i.test(t) && !/^(dd|mm|yy|dt)\d+$/i.test(t))).join("_");
  if (plainKept.size > 5000) plainKept.clear();
  plainKept.set(raw, out);
  return out;
}
const said = (c: FieldText) => [c.label, plainName(c.name), plainName(c.id), c.hint].filter(Boolean).join(" ");
/** The label without what's in brackets: "Day (1 or 2 digits)" is "Day". */
const bare = (label: string) => label.replace(/\([^)]*\)/g, " ").replace(/[:：*]/g, " ").trim();

type DatePart = "day" | "month" | "year";
const kindOf = (w: string): DatePart | null => (DAY.has(w) ? "day" : MONTH.has(w) ? "month" : YEAR.has(w) ? "year" : null);

/** A box for one part of a date: its words name exactly one part, and it is either just that part ("Day", "Month (1 or 2
 *  digits)", "令和 年") or a date's part by its other words ("memorable-date-day", "Birth year"). */
export function datePart(c: FieldText): DatePart | null {
  if (c.type === "date") return null;
  // its own words first; the hint only for a box whose own words name no part ("Enter 1 or 2 digits for the day")
  const own0 = dateWords([c.label, plainName(c.name), plainName(c.id)].filter(Boolean).join(" "));
  const all = own0.some(kindOf) ? own0 : dateWords(said(c));
  const kinds = new Set(all.map(kindOf).filter((k): k is DatePart => !!k));
  if (kinds.size !== 1) return null;
  const [k] = kinds;
  const own = dateWords(bare(c.label)).filter((w) => !ERAS.some((e) => e.name === w));
  const initial = { day: "d", month: "m", year: "y" }[k];
  // "Day/Date", "اليوم/التاريخ" (SFDA's visit form): the weekday and the date, never the day's number alone
  const ts = c.label.toLowerCase().match(/[\p{L}\p{N}]+|\//gu) ?? [];
  if (ts.some((w, i) => ts[i + 1] === "/" && ((kindOf(w) && DATE_WORD.test(ts[i + 2] ?? "")) || (DATE_WORD.test(w) && kindOf(ts[i + 2] ?? ""))))) return null;
  const justThePart = own.length > 0 && own.length <= 2 && own.every((w) => kindOf(w) === k || /^\d+$/.test(w) || w === initial);
  const ofADate = DATE_WORD.test(said(c)) && all.some((w) => kindOf(w) === k);
  return justThePart || ofADate ? k : null;
}

/** How a whole date is to be written in this field: "iso" for a browser's date box; the order and separators its words
 *  give (DD/MM/YYYY, JJ/MM/AAAA, TT.MM.JJJJ, DDMMAAAA, dzień – miesiąc – rok, 日 DD 月 MM 年 YYYY); "free" for a field
 *  about a date that says no order; null for a field that isn't about a date. */
export type DateFormat = "iso" | "free" | { order: DatePart[]; sep: string | null; pad: boolean; year: 2 | 4; era?: string; month?: "short" | "long"; caps?: boolean };
// a group's letters, the part it names, and whether it's full: a 4-digit year, a 2-digit day or month
const FMT_GROUP: [RegExp, DatePart, boolean][] = [
  [/^(yyyy|ccyy|aaaa|jjjj|гггг|rrrr|åååå|vvvv)$/, "year", true], [/^(yy|aa|rr|гг)$/, "year", false],   // never jj: French JJ is the day
  [/^(dd|jj|tt|gg|дд|pp)$/, "day", true], [/^d$/, "day", false],
  [/^(mm|мм|kk)$/, "month", true], [/^m$/, "month", false],
];
const groupOf = (g: string) => FMT_GROUP.find(([re]) => re.test(g.toLowerCase()));

/** A format written in letters: three groups with one separator, or run together (DDMMAAAA, YYYYMMDD, CCYYMMDD, YYMMDD),
 *  or a box guide with a letter per box ("D D M M Y Y Y Y": eight digits, no separators). */
function letterFormat(text0: string): DateFormat | null {
  const text = text0.replace(/(?<![\p{L}])\p{L}(?: \p{L}){5,7}(?![\p{L}])/gu, (g) => g.replace(/ /g, ""));
  // a separator may have spaces round it ("DD / MM / YYYY" on Montserrat's loan form)
  for (const m of text.matchAll(/(?<![\p{L}])([\p{L}]{1,4})( ?[/.\-] ?|\s)([\p{L}]{1,4})\2([\p{L}]{1,4})(?![\p{L}])/gu)) {
    const gs = [m[1], m[3], m[4]].map(groupOf);
    if (gs.some((g) => !g) || new Set(gs.map((g) => g![1])).size !== 3) continue;
    const y = gs.find((g) => g![1] === "year")!;
    return { order: gs.map((g) => g![1]), sep: m[2], pad: gs.filter((g) => g![1] !== "year").every((g) => g![2]), year: y[2] ? 4 : 2 };
  }
  for (const m of text.matchAll(/(?<![\p{L}])([\p{L}]{6}|[\p{L}]{8})(?![\p{L}])/gu)) {
    const s = m[1];
    for (const cut of s.length === 8 ? [[4, 2, 2], [2, 2, 4], [2, 4, 2]] : [[2, 2, 2]]) {
      const parts = [s.slice(0, cut[0]), s.slice(cut[0], cut[0] + cut[1]), s.slice(cut[0] + cut[1])];
      const gs = parts.map(groupOf);
      // run together, a day and a month are always two digits
      if (gs.some((g) => !g || (g[1] !== "year" && !g[2])) || new Set(gs.map((g) => g![1])).size !== 3) continue;
      return { order: gs.map((g) => g![1]), sep: "", pad: true, year: gs.find((g) => g![1] === "year")![2] ? 4 : 2 };
    }
  }
  // two groups, for a box that takes a month with its day or its year ("Fiscal year end (MM/DD)", "Expiry (MM/YY)")
  for (const m of text.matchAll(/(?<![\p{L}/.\-])([\p{L}]{1,4})([/.\-])([\p{L}]{1,4})(?![\p{L}]|[/.\-]\p{L})/gu)) {
    const gs = [m[1], m[3]].map(groupOf);
    if (gs.some((g) => !g) || gs[0]![1] === gs[1]![1] || !gs.some((g) => g![1] === "month")) continue;
    const y = gs.find((g) => g![1] === "year");
    return { order: gs.map((g) => g![1]), sep: m[2], pad: gs.filter((g) => g![1] !== "year").every((g) => g![2]), year: !y || y[2] ? 4 : 2 };
  }
  return null;
}

/** A format shown by an example date that reads one way: "(ex. 01 Jan 2018)", "e.g. March 5, 2026", "z. B. 31.12.2025". */
function exampleFormat(text: string): DateFormat | null {
  let m: RegExpMatchArray | null;
  if ((m = text.match(/(?<!\d)(\d{1,2})([\s.\-/]+)([A-Za-z]{3,9})\.?([\s.\-/,]+)(\d{4}|\d{2})(?!\d)/)) && monthNo(m[3])) {
    return { order: ["day", "month", "year"], sep: m[2] === m[4] ? m[2] : " ", pad: m[1].length === 2, year: m[5].length === 4 ? 4 : 2, month: m[3].length <= 4 ? "short" : "long", caps: m[3] === m[3].toUpperCase() };
  }
  if ((m = text.match(/(?<![A-Za-z])([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})(?!\d)/)) && monthNo(m[1])) {
    return { order: ["month", "day", "year"], sep: " ", pad: m[2].length === 2, year: 4, month: m[1].length <= 4 ? "short" : "long", caps: m[1] === m[1].toUpperCase() };
  }
  if ((m = text.match(/(?<!\d)(\d{1,4})([./\-])(\d{1,2})\2(\d{1,4})(?!\d)/))) {
    const [a, b, c] = [m[1], m[3], m[4]];
    const sep = m[2];
    if (a.length === 4 && +b <= 12) return { order: ["year", "month", "day"], sep, pad: b.length === 2, year: 4 };
    if (c.length === 4 && +a > 12 && +b <= 12) return { order: ["day", "month", "year"], sep, pad: b.length === 2, year: 4 };
    if (c.length === 4 && +b > 12 && +a <= 12) return { order: ["month", "day", "year"], sep, pad: a.length === 2, year: 4 };
  }
  return null;
}

/** A format given in words, in order: "(dzień – miesiąc – rok)", "(Число, месяц, год)", "日 DD 月 MM 年 YYYY". */
const JOIN = new Set(["and", "y", "e", "et", "und", "en", "i", "och", "og", "и", "ve", "és", "dan", "và", "ja", "&", "/"]);
function wordFormat(text: string): DateFormat | null {
  const order: DatePart[] = [];
  const ws = dateWords(text);
  for (const w of ws) {
    const k = kindOf(w) ?? (ORDER_DAY.has(w) ? "day" : null);
    if (k && !order.includes(k)) order.push(k);
  }
  if (order.length === 3) return { order, sep: null, pad: false, year: 4 };
  // two parts only where they're joined as one ("Month and day of fiscal year end", "mes y día"), one of them the month
  if (order.length !== 2 || !order.includes("month")) return null;
  const ts = periodless(text.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().match(/[\p{L}\p{N}]+|[/&]/gu) ?? []);
  const at = ts.findIndex((w, i) => kindOf(w) && JOIN.has(ts[i + 1]) && kindOf(ts[i + 2]) && kindOf(ts[i + 2]) !== kindOf(w));
  return at < 0 ? null : { order: [kindOf(ts[at])!, kindOf(ts[at + 2])!], sep: null, pad: false, year: 4 };
}

export function dateFormat(c: FieldText): DateFormat | null {
  if (c.type === "date") return "iso";
  if (c.tag === "select" || datePart(c)) return null;
  const text = [c.label, c.hint].filter(Boolean).join(" ");
  const era = ERAS.find((e) => text.includes(e.name))?.name;
  const f = letterFormat(text) ?? wordFormat(text) ?? exampleFormat(text);
  if (f && typeof f === "object") return era ? { ...f, era } : f;
  return DATE_WORD.test(said(c)) ? "free" : null;
}

/** The ways this date may be typed into a field of this format. */
// the countries that write the month first: the United States and its territories, the Philippines, and the three
// Pacific states in free association with the US. Canada writes all three orders; every other country the day first
const MONTH_FIRST = new Set(["US", "PR", "GU", "VI", "AS", "MP", "UM", "PH", "FM", "MH", "PW"]);
/** The order a form's country writes a date's day and month in, where its site says which country: null where not said. */
export function numericOrder(site?: string): "dmy" | "mdy" | null {
  const k = siteCountry(site);
  return !k || k === "CA" ? null : MONTH_FIRST.has(k) ? "mdy" : "dmy";
}
type NumFormat = Exclude<DateFormat, "iso" | "free">;
/** The whole dates the form's other boxes print a format for, day and month in numbers, the year not first: a box
 *  that names none takes its dates in their order ("a) Date of incorporation:" on the Virgin Islands' trade licence
 *  form, below "Date of Birth: (Month/Day/Year)"), before the order the site's country writes. */
function pageFormats(c: FieldText, page: FieldText[]): NumFormat[] {
  const out: NumFormat[] = [];
  for (const b of page) {
    if (b === c || b.tag === "select") continue;
    const f = dateFormat(b);
    if (typeof f !== "object" || !f || f.era || f.month) continue;
    if (f.order.length !== 3 || f.order[0] === "year") continue;
    out.push(f);
  }
  return out;
}
const orderOf = (f: NumFormat): "dmy" | "mdy" => (f.order.indexOf("day") < f.order.indexOf("month") ? "dmy" : "mdy");
// the months by name in the languages forms most often write a date in words, and how each writes the date
const MONTHS_IN: Record<string, string[]> = {
  fr: "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" "),
  es: "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "),
  pt: "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),
  it: "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(" "),
  de: "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(" "),
  nl: "januari februari maart april mei juni juli augustus september oktober november december".split(" "),
};
const DATE_IN: Record<string, (d: number, m: string, y: number) => string[]> = {
  fr: (d, m, y) => [`${d === 1 ? "1er" : d} ${m} ${y}`, `${d} ${m} ${y}`],
  es: (d, m, y) => [`${d} de ${m} de ${y}`, `${d} ${m} ${y}`],
  pt: (d, m, y) => [`${d} de ${m} de ${y}`, `${d} ${m} ${y}`],
  it: (d, m, y) => [`${d} ${m} ${y}`],
  de: (d, m, y) => [`${d}. ${m} ${y}`],
  nl: (d, m, y) => [`${d} ${m} ${y}`],
};
export function dateRenderings(t: Ymd, f: DateFormat, text = "", order: "dmy" | "mdy" | null = null, langs: string[] = []): string[] {
  const iso = `${t.y}-${pad(t.m)}-${pad(t.d)}`;
  if (f === "iso") return [iso];
  const num = (k: DatePart, padded: boolean, year: 2 | 4) => k === "year" ? (year === 2 ? String(t.y).slice(2) : String(t.y)) : padded ? pad(t[k === "day" ? "d" : "m"]) : String(t[k === "day" ? "d" : "m"]);
  if (f === "free") {
    const out = [iso, `${t.y}/${pad(t.m)}/${pad(t.d)}`, `${t.y}年${t.m}月${t.d}日`];
    for (const name of [monthName(t.m, "long"), monthName(t.m, "short")]) out.push(`${name} ${t.d}, ${t.y}`, `${t.d} ${name} ${t.y}`, `${pad(t.d)} ${name} ${t.y}`);
    // and in words in the form's own language ("17 avril 2019" on Haiti's tax form)
    for (const l of langs) { const name = MONTHS_IN[l]?.[t.m - 1]; if (name) out.push(...DATE_IN[l](t.d, name, t.y)); }
    // without a stated order, numbers only where they read one way, and in the order the form's country writes them
    // (a Ugandan or Papua New Guinean form never gets 11/23/1986, a US one never 23/11/1986)
    if (oneReading(t)) for (const sep of ["/", ".", "-"]) for (const p of [true, false]) {
      if (order !== "mdy") out.push([num("day", p, 4), num("month", p, 4), String(t.y)].join(sep));
      if (order !== "dmy") out.push([num("month", p, 4), num("day", p, 4), String(t.y)].join(sep));
    }
    return [...new Set(out)];
  }
  if (f.era) {
    const ey = eraYear(t, f.era);
    if (ey === null) return [];
    return [...new Set([`${f.era}${ey}年${t.m}月${t.d}日`, `${ey}年${t.m}月${t.d}日`, `${f.era}${ey}年${pad(t.m)}月${pad(t.d)}日`])];
  }
  const seps = f.sep === null ? ["/", ".", "-", " "] : f.sep.trim() && f.sep !== f.sep.trim() ? [f.sep, f.sep.trim()] : [f.sep];
  const pads = f.sep === null || !f.pad ? [true, false] : [true];
  const out: string[] = [];
  const part = (k: DatePart, p: boolean) => {
    if (k !== "month" || !f.month) return num(k, p, f.year);
    const name = monthName(t.m, f.month);
    return f.caps ? name.toUpperCase() : name;
  };
  for (const sep of seps) for (const p of pads) out.push(f.order.map((k) => part(k, p)).join(sep));
  if (f.month && f.order[0] === "month") out.push(`${part("month", true)} ${num("day", f.pad, 4)}, ${num("year", true, f.year)}`);
  if (/[年月日]/.test(text) && f.order.join() === "year,month,day") out.push(`${t.y}年${t.m}月${t.d}日`);
  return [...new Set(out)];
}

// The calendar a date box writes. An approved date is Gregorian; a box that names another calendar (a Hijri date, a
// Hebrew date) takes none of its renderings, and neither does a box whose script and site leave the calendar open: a
// Saudi form's Arabic box that doesn't say ميلادي (Gregorian), or a Persian-script box on a site that isn't Iran's
// (Urdu writes Gregorian dates in the same letters; Afghanistan's offices have used both Hijri calendars).
const GREGORIAN = /gregorian|ميلادي|ميلادى|میلادی|לועזי|גרגוריאני/i;
const SOLAR = /شمسی|شمسي|خورشیدی|خورشيدي|ه\.\s?ش|jalali|shamsi|solar hijri|persian calendar/i;
const OTHER_CALENDAR = /هجري|هجرى|هجری|هـ|hijri|hijrah|islamic|umm al.?qura|أم القرى|ام القرى|قمري|قمری|עברי(?!ת)|hebrew (?:calendar|date)|lunar/i;
const PERSIAN_LETTERS = /[\u067E\u0686\u0698\u06AF\u06A9\u06CC]/;
const ARABIC_LETTERS = /[\u0600-\u06FF]/;
/** Persian's words for a date's parts, written in letters Arabic shares. */
const PERSIAN_PARTS = /(?<![\p{L}])(?:روز|ماه|سال)(?![\p{L}])/u;
/** An approved date that comes round each year: a fiscal year's end or start, an accounting reference date. */
const YEARLY = /year[- ]?end|fiscal|financial year|accounting (?:reference|year|period)|tax year|reference date|ejercicio|cierre|exercice|cl[ôo]ture|gesch[äa]ftsjahr|wirtschaftsjahr|esercizio|boekjaar|r[äa]kenskaps[åa]r|regnskabs[åa]r|regnskaps[åa]r|tilikau|exerc[íi]cio|rok obrotowy|rok podatkowy|年度|決算|会计年度|會計年度|회계연도|السنة المالية|سال مالی|שנת כספים|anniversary/i;
// which date a box asks for: a birth, a company's founding, a start of business, a registration, an issue, an expiry, an
// end, a signature. Where the box and the approved date both say, they must say the same one: a planned opening never
// goes in "Date of incorporation", nor a director's birthday in "Date of establishment", nor a company's incorporation
// in a branch's local "Date immatriculation RCS".
const DATE_KINDS: [string, RegExp][] = [
  ["birth", /(?<![\p{L}])(birth\p{L}*|born|loron moris|dob|d\.o\.b\.?|naissance|n[ée]\(?e?\)?\s+le|nacimiento|nacid[oa]|nascimento|nascita|nat[oa] il|geburt\p{L}*|geboren|geboorte\p{L}*|urodzeni\p{L}*|narozen\p{L}*|narodeni\p{L}*|sz[üu]let[ée]s\p{L}*|na[șşs]ter\p{L}*|do[ğg]um|lahir|f[öo]delse\p{L}*|f[øo]dsel\p{L}*|syntym\p{L}*|ro[đd]enj\p{L}*|naixement)(?![\p{L}])|рожд\p{L}*|народж\p{L}*|γέννησ\p{L}*|出生|生年月日|生日|생년월일|출생|ميلاد|تولد|לידה/iu],
  ["founded", /(?<![\p{L}])(incorporat\p{L}*|incorporaci[óo]n|incorpora[çc][ãa]o|incorporazione|creaci[óo]n|cria[çc][ãa]o|fundaci[óo]n|funda[çc][ãa]o|fondazione|fondation|establish\p{L}*|formation|formed|found(ed|ing|ation)|constitu\p{L}*|cr[ée]ation|gr[üu]ndung\p{L}*|gegr[üu]ndet|costituzione|oprichting\p{L}*|opgericht|za[łl]o[żz]eni\p{L}*|zalo[žz]en\p{L}*|alap[íi]t[áa]s\p{L}*|[îi]nfiin[țţ]\p{L}*|kurulu[şs]\p{L}*|perustami\p{L}*|stiftelse\p{L}*|bildande|pendirian)(?![\p{L}])|设立|設立|成立|創立|설립|تأسيس|הקמה|учрежд\p{L}*|σύστασ\p{L}*/iu],
  ["start", /(?<![\p{L}])(mise en (exploitation|service|activit[ée])|puesta en (marcha|funcionamiento)|entrada em (funcionamento|atividade)|commenc\p{L}*|[àa] compter d[ue]|[àa] partir d[ue]|a partir del?|start\p{L}*|begin\p{L}*|began|beginning|opening|open(ed|s)?|operation(s|al)?|launch\p{L}*|inicio|comienzo|apertura|d[ée]but|beginn|aufnahme|er[öo]ffnung|inizio|avvio|in[íi]cio|abertura|aanvang|rozpocz[ęe]ci\p{L}*|zah[áa]jen\p{L}*|kezd\p{L}*|[îi]nceper\p{L}*|ba[şs]lang[ıi][çc]|aloitta\p{L}*|p[åa]begyn\p{L}*|b[öo]rja\p{L}*|p[åa]b[öo]rja\p{L}*|begynn\p{L}*|oppstart\p{L}*|uppstart\p{L}*|igangs[æa]tt\p{L}*|mulai)(?![\p{L}])|开始|開始|开业|開業|営業開始|시작|개업|بدء|افتتاح|התחלה|начал\p{L}*|έναρξ\p{L}*/iu],
  // a date still to come ("Later – probably in", "Date prévisionnelle", "Proposed date"): never the day the company was
  // formed or someone was born, which have passed (CIPO Dominica's Form 21 took the incorporation month in it)
  ["planned", /(?<![\p{L}])(planned|proposed|intended|expected(?!\s+format)|anticipated|probabl\p{L}*|estimated|pr[ée]visionnel\p{L}*|pr[ée]vu\p{L}*|previst[oa]s?|voraussichtlich\p{L}*|geplant\p{L}*|beoogd\p{L}*|verwacht\p{L}*|uppskattningsvis|ber[äa]knad\p{L}*|planerad\p{L}*|forventet|planlagt|planlagd)(?![\p{L}])/iu],
  // the period a return or a permit covers ("Period From" on Kiribati's VAT return, "НАЛОГОВЫЙ ПЕРИОД"): no founding
  // day or birthday
  ["period", /(?<![\p{L}])(periods? (from|to|covered)|(tax|taxable|reporting|return|assessment) periods?|period covered|p[ée]riode d'imposition|periodo (impositivo|fiscal|de declaraci[óo]n)|besteuerungszeitraum|meldezeitraum|tijdvak|verokausi)(?![\p{L}])|налогов\p{L}* период\p{L}*|отчетн\p{L}* период\p{L}*|الفترة الضريبية/iu],
  // the day the form is handed in, or the day an earlier application was ("Date of submission:" on South Sudan's
  // dealer licence, "DATA DO 1º PEDIDO" under a priority claim on Angola's trademark form): no approved date is either
  ["filing", /(?<![\p{L}])(date (of|de) (the )?(submission|application|filing|request|lodg(e)?ment|demande|soumission|d[ée]p[ôo]t)|(submission|application|filing|request|lodg(e)?ment) date|date de (la )?(demande|soumission|requ[êe]te|d[ée]claration)|date du (d[ée]p[ôo]t|premier d[ée]p[ôo]t)|fecha de (la )?(solicitud|presentaci[óo]n)|data d[ao] (pedido|requerimento|apresenta[çc][ãa]o|submiss[ãa]o|solicita[çc][ãa]o)|data do 1\s*[ºo°]\s*pedido|first application|premi[èe]re demande|primera solicitud|antragsdatum|datum (des antrags|der antragstellung|der einreichung)|datum (van )?(de )?(aanvraag|indiening))(?![\p{L}])|дата (подачи|заполнения)|تاريخ (تقديم|الطلب)/iu],
  // the day of one event a permit is for ("pour la soirée du" on Réunion's late-opening request): no approved date
  ["event", /(?<![\p{L}])(pour la soir[ée]e du|la soir[ée]e du|(evening|night) of|date of (the )?event|event date|date de la manifestation|fecha del evento|datum der veranstaltung)(?![\p{L}])/iu],
  ["registration", /(?<![\p{L}])(regist\p{L}*|immatricul\p{L}*|inscri\p{L}*|eintragung|iscrizione|inschrijving|registo|rejestracj\p{L}*|z[áa]pis\p{L}*|bejegyz[ée]s\p{L}*|[îi]nregistr\p{L}*|tescil\p{L}*|rekister\p{L}*|registrering\p{L}*|pendaftaran)(?![\p{L}])|登记|登記|註冊|注册|登録|등록|تسجيل|רישום|регистрац\p{L}*|εγγραφ\p{L}*/iu],
  ["issue", /(?<![\p{L}])(issu\p{L}*|d[ée]livr\p{L}*|expedici[oó]n|emisi[oó]n|ausstellung\p{L}*|rilascio|emiss[ãa]o|afgifte|wydani\p{L}*|vyd[áa]n[íi]|kiad[áa]s\p{L}*|eliber[ăa]r\p{L}*|veril\p{L}*)(?![\p{L}])|签发|簽發|発行|발급|إصدار|הנפקה|выдач\p{L}*|έκδοσ\p{L}*/iu],
  ["expiry", /(?<![\p{L}])(expir\p{L}*|valid (until|to|thru|through)|ablauf\p{L}*|vencimiento|caducidad|scadenza|validade|g[üu]ltig bis|fin de validit[ée]|vervaldatum|wa[żz]no[śs][ćc]\p{L}*|platnost\p{L}*|lej[áa]rat\p{L}*)(?![\p{L}])|到期|有效期|満了|만료|انتهاء|תוקף|срок действия/iu],
  ["end", /(?<![\p{L}])(cessation|ceas\p{L}*|closing|closure|clos(ed|ure)|terminat\p{L}*|dissol\p{L}*|cese|cessazione|beëindig\p{L}*|einstellung|fermeture|cierre|encerramento)(?![\p{L}])|停业|停業|廃業|폐업|توقف/iu],
  // the day a company's books close each year, which is no founding or opening day
  ["yearend", /(?<![\p{L}])((financial|fiscal|accounting|tax|business) year[-\s]?end\p{L}*|year[-\s]?end|accounting reference date|balance sheet date|end of (the )?(financial|fiscal|accounting) (year|period)|fin de l'exercice|cl[ôo]ture (de l'exercice|des comptes|de l'ann[ée]e)|cierre del? (ejercicio|a[ñn]o fiscal)|gesch[äa]ftsjahres?ende|ende des gesch[äa]ftsjahres|wirtschaftsjahr\p{L}*|chiusura dell'esercizio|einde (van het )?boekjaar|boekjaar\p{L}*|encerramento do exerc[íi]cio|bokslut\p{L}*|regnskaps[åa]r\p{L}*|r[äa]kenskaps[åa]r\p{L}*|tilikau\p{L}*|rok obrotowy|roku obrotowego)(?![\p{L}])|决算|決算|결산|会计年度|會計年度|事業年度/iu],
  ["signature", /(?<![\p{L}])(sign(ed|ature|ing)?|today'?s?|unterschrift|unterzeichn\p{L}*|fait le|signé|firmado|assinado|ondertekend|podpis\p{L}*)(?![\p{L}])|签署|簽署|署名|서명|توقيع|חתימה|подпис\p{L}*/iu],
];
// a business registered where it starts takes its start or founding date in "Date of registration" (CEIDG's "Data
// rejestracji", GST's "Date of Registration"); a company from another country has yet to register there, so neither its
// incorporation at home nor its planned opening goes in the local registry's date ("Date immatriculation RCS" in Nouméa)
const DATE_ALSO: Record<string, string[]> = { registration: ["start", "founded"] };
const dateKinds = (s: string) => new Set(DATE_KINDS.filter(([, re]) => re.test(s)).map(([k]) => k));
/** Whether an approved date's label and this box name different dates: a birth, a founding, a start, a registration. */
function dateMisfits(label: string, c: FieldText, p?: Payload, site?: string): boolean {
  if (!label) return false;
  const box = [c.label, c.hint].filter(Boolean).join(" ") || said(c);
  const x = dateKinds(box), y = dateKinds(label);
  if (x.size && y.size && ![...x].some((k) => y.has(k) || (DATE_ALSO[k] ?? []).some((j) => y.has(j)))) return true;
  return x.has("registration") && !x.has("founded") && !x.has("start") && !y.has("registration") && abroad(p, site);
}
/** Whether the approved company was formed in another country than the form's. */
function abroad(p?: Payload, site?: string): boolean {
  const k = siteCountry(site);
  if (!k || !p) return false;
  const home = (p.fields ?? []).flatMap((g) => { const x = countryValueOf(g.value, g.label.en); return x && countryKind(g.label.en) === "entity" ? [x] : []; });
  return home.length > 0 && !home.includes(k);
}
type Calendar = "gregorian" | "persian";
function calendarOf(c: FieldText, site?: string): Calendar | null {
  const text = said(c);
  if (GREGORIAN.test(text)) return "gregorian";
  if (SOLAR.test(text)) return "persian";
  if (OTHER_CALENDAR.test(text)) return null;
  if (!ARABIC_LETTERS.test(text)) return "gregorian";
  const country = siteCountry(site);
  if (country === "IR") return "persian";
  if (country === "SA" || country === "AF") return null;
  return PERSIAN_LETTERS.test(text) || PERSIAN_PARTS.test(text) ? (country ? "gregorian" : null) : "gregorian";
}
// Iran's Solar Hijri date, from the runtime's Persian calendar, for the years whose new year (1 Farvardin) was checked
// against the March equinox at Tehran's noon: 1395 to 1409 (20 March 2016 to 20 March 2031). Outside them, none.
const SOLAR_YEARS: [number, number] = [1395, 1409];
function solarHijri(t: Ymd): Ymd | null {
  let parts: Intl.DateTimeFormatPart[];
  try { parts = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" }).formatToParts(new Date(Date.UTC(t.y, t.m - 1, t.d))); } catch { return null; }
  const get = (k: string) => Number(parts.find((p) => p.type === k)?.value);
  const y = get("year"), m = get("month"), d = get("day");
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d) || y < SOLAR_YEARS[0] || y > SOLAR_YEARS[1]) return null;
  return { y, m, d };
}
/** A Solar Hijri date as an Iranian form writes it: year first, by number, never with a Gregorian month's name. */
function solarRenderings(t: Ymd, f: DateFormat): string[] {
  if (f === "free") return [`${t.y}/${pad(t.m)}/${pad(t.d)}`, `${t.y}/${t.m}/${t.d}`];
  return typeof f === "object" && !f.month && !f.era ? dateRenderings(t, f) : [];
}

/** The ways one part of this date may be typed or chosen. A month also by its name, in the languages agency lists use. */
const LOCALES = ["en", "fr", "es", "pt", "de", "it", "nl", "pl", "ru", "sv", "da", "nb", "fi", "tr", "cs", "hu", "id", "vi", "zh", "ja", "ko"];
function monthNames(m: number): string[] {
  const at = new Date(Date.UTC(2000, m - 1, 1));
  const out: string[] = [];
  for (const l of LOCALES) for (const month of ["long", "short"] as const) {
    try { out.push(new Intl.DateTimeFormat(l, { month, timeZone: "UTC" }).format(at)); } catch { /* a runtime without that locale */ }
  }
  return out;
}
export function partRenderings(t: Ymd, part: DatePart, c: FieldText): string[] {
  const text = said(c);
  // typed into a box of its own, two digits, as every form's own check takes it; as it is where the form's example is
  // ("For example: 4 28 1986") and in a list, where the option's own words decide
  const two2 = (n: number) => (c.tag === "select" || /(?<!\d)[1-9] [0-3]?\d \d{4}(?!\d)/.test(text) ? [String(n), pad(n)] : [pad(n), String(n)]);
  if (part === "day") return two2(t.d);
  if (part === "month") return [...two2(t.m), ...monthNames(t.m)];
  const ey = eraYear(t, text);
  if (ERAS.some((e) => text.includes(e.name))) return ey === null ? [] : [String(ey)];
  const two = words(text).includes("yy") && !words(text).includes("yyyy") || c.max === 2;
  return two ? [String(t.y).slice(2)] : [String(t.y)];
}

// ---------------------------------------------------------------- phone numbers

export type Tel = { cc?: string; national: string; groups: string[]; written: string; nanp: boolean };
const PHONE_FIELD = /phone|\btel\b|tel[eé]fono|telef[oóô]nic|t[ée]l[ée]phone|telefoon|telefon|telephone|mobile|\bmobil\b|festnetz|landline|\bland line\b|\bcell|celular|m[óo]vil|handy|\bfax\b|telefax|\bgsm\b|contact (tele)?(phone )?(number|no\b)|телефон|電話|电话|手机|手機|携帯|전화|휴대폰|传真|傳真|ファクス|ファックス|팩스|ponsel|điện thoại|puhelin/i;
// which line a number is: a mobile, an office's, a home's, a fixed line (an office's or a home's) or a fax. A number
// approved as one kind goes only in a box that asks for that kind or doesn't say: IR742's "Mobile" never takes an
// office's number, nor a "Fax" a phone; a "Festnetz" or "Téléphone fixe" takes a home's number or an office's. A box
// that names two kinds ("fixed-line / mobile") says neither, nor does a kind in brackets ("(Mobil-)Telefonnummer", a
// phone or a mobile) or an example in its hint ("（携帯 090－…）"); a home box may take a mobile.
const MOBILE_LINE = /(?<![\p{L}])(mobil(es?)?|mobil(e|t)?telefon\p{L}*|mobilnummer|cell(ular)?|cell ?phones?|handy\p{L}*|m[óo]vil(es)?|celular(es)?|cellulare|portable|gsm|mobiel\p{L}*|matkapuhelin\p{L}*|kom[óo]rk\p{L}*|мобильн\p{L}*|ponsel|di động)(?![\p{L}])|手机|手機|携帯|휴대/giu;
const OFFICE_LINE = /(?<![\p{L}])(office|offices|work|b[üu]ro\p{L}*|bureau|oficina|ufficio|kantoor)(?![\p{L}])|办公|辦公|사무실/giu;
const FIXED_LINE = /(?<![\p{L}])(landline|land line|fixed[- ]?line|fixe|festnetz\p{L}*|fijo|fisso|vaste lijn|lankapuhelin)(?![\p{L}])|座机|座機|固定電話|固定电话|유선/giu;
const HOME_LINE = /(?<![\p{L}])(home|residence|residential|privat|private|domicile|domicilio|casa|thuis|koti)(?![\p{L}])|住宅|自宅|家庭|자택|집/giu;
const FAX_LINE = /(?<![\p{L}])(fax|telefax|faks|facsimile)(?![\p{L}])|传真|傳真|ファクス|ファックス|팩스/giu;
const LINES = [["mobile", MOBILE_LINE], ["office", OFFICE_LINE], ["fixed", FIXED_LINE], ["home", HOME_LINE], ["fax", FAX_LINE]] as const;
type Line = (typeof LINES)[number][0];
// A word for a line names the line only where it stands first (after a number, a possessive, a word like "your" or
// "main", or a country's name: "Singapore Mobile Number", "Director's mobile") or right after the word for the phone or
// its number ("Teléfono de casa"), and is followed by nothing, by such a word or by another kind ("Home/Mobile"). In
// "Funeral home telephone", "Mobile food vendor phone" or "Teléfono de la casa matriz" it says what the business is.
const LINE_ANCHOR = /^(phones?|telephones?|tel|t[ée]l[ée]phones?|tel[eé]fonos?|telefones?|telefon\p{L}*|telefoon\p{L}*|puhelin\p{L}*|numbers?|nos?|nr|n[º°o]|num[ée]ros?|n[úu]meros?|nummer|numero|lines?|contacts?|телефон\p{L}*)$/iu;
const LINE_LINK = /^(de|du|des|da|do|di|del|della|of|the|la|le|el|for|in|at|en|im|f[üu]r)$/iu;
const LINE_LEAD = /^(your|my|a|primary|secondary|alternate|alternative|other|additional|main|daytime|day|evening|night|personal|direct|preferred|business|company|registered|head|branch|principal|local|international|overseas|current|new|his|her|their|its|votre|su|ihre?)$/iu;
const isLineWord = (w: string) => LINES.some(([, r]) => new RegExp(`^(?:${r.source})$`, "iu").test(w));
function namesLine(s: string, at: number, len: number): boolean {
  const word = s.slice(at, at + len);
  if (!/\p{Script=Latin}|\p{Script=Cyrillic}/u.test(word)) return true;
  const before = s.slice(0, at), after = s.slice(at + len);
  const gap = after.match(/^[^\p{L}\p{N}]*([\p{L}\p{N}'’]+)/u);
  const next = gap?.[1];
  // a slash ends the label's part: "Landline/ Namba ya Simu ya Mezani" goes on in another language
  if (next && !/[/|]/.test(gap![0]) && !LINE_ANCHOR.test(next) && !LINE_LINK.test(next) && !isLineWord(next)) return false;
  const prev = [...before.matchAll(/[\p{L}\p{N}'’]+/gu)].map((m) => m[0]);
  if (!prev.length) return true;
  const p = prev[prev.length - 1];
  if (LINE_ANCHOR.test(p) || LINE_LINK.test(p) || LINE_LEAD.test(p) || isLineWord(p) || /['’]s$|s['’]$|^\d/u.test(p)) return true;
  for (let n = 1; n <= Math.min(3, prev.length); n++) if (countryCodeOf(prev.slice(-n).join(" "))) return true;
  return false;
}
function lineOf(s: string): Line | null {
  const k = LINES.filter(([, r]) => [...s.matchAll(r)].some((m) => namesLine(s, m.index!, m[0].length))).map(([k]) => k);
  return k.length === 1 ? k[0] : null;
}
// a phone a company has, by its approved label ("Business phone") or a box's words ("Business telephone", "Company phone", Palau's "Bus. Tel:")
const BUSINESS_OWN = /(?<![\p{L}])(business|company|corporate|firm|enterprise|entreprise|empresa|soci[ée]t[ée]|firma|bedrijf|unternehmen|official|bus\.)(?![\p{L}])/iu;
/** Whether an approved phone is someone else's than the box asks for: the company's in a box that names a person or
 *  stands among a person's own boxes (a passport, a birth, "Natural person's ..."), a person's in one for the company's
 *  line or an office's, or among the company's own boxes where the company's phone is approved too. */
// where a person lives, which no company has: Montserrat's loan form asks the applicant's "Residential Address" just
// before "Phone Number"
const HOME_ADDRESS = /(?<![\p{L}])(residential|home|private|personal) address(?![\p{L}])|(?<![\p{L}])(adresse (personnelle|du domicile|priv[ée]e)|domicilio particular|direcci[óo]n particular|morada|resid[êe]ncia|wohnanschrift|privatadresse|woonadres)(?![\p{L}])/iu;
// the person who signs or fills in the form: "Phone Number of Person signing:", "Email address of signatory"
const SIGNER_WORDS = /(?<![\p{L}])(person (signing|completing|making|submitting)|signator(y|ies)|signer|signataire|firmante|signat[áa]rio|unterzeichner\p{L}*|ondertekenaar|natural person|personne physique|persona f[íi]sica)(?![\p{L}])/iu;
function phoneOwnerMisfits(label: string, c: FieldText, page: FieldText[], p?: Payload): boolean {
  const mine = countryKind(label) ?? (BUSINESS_OWN.test(label) ? "entity" : null);
  const own = bare(c.label) || said(c);
  const box = countryKind(own) ?? (BUSINESS_OWN.test(own) || lineOf(own) === "office" ? "entity" : SIGNER_WORDS.test(own) ? "person" : null);
  if (mine && box) return mine !== box;
  if (mine === "entity" && !box) {
    const at = indexIn(c, page);
    const near = at < 0 ? "" : [...page.slice(Math.max(0, at - 3), at), ...page.slice(at + 1, at + 4)].map(said).join(" \n ");
    if ((PERSON_KIND.test(near) || HOME_ADDRESS.test(near)) && !entityNear(near)) return true;
  }
  // a person's phone in a box that follows the company's own ("Téléphone n°" after "Forme juridique"), where the
  // company's own phone is approved too; the boxes after it may start the next part ("Name of FDI undertaking")
  if (mine !== "person" || box) return false;
  return companyBlock(c, page) && (p?.fields ?? []).some((x) => x.label.en !== label && PHONE_FIELD.test(x.label.en) && BUSINESS_OWN.test(x.label.en) && !!telOf(x.value));
}
/** Whether a box stands among the company's own boxes: the three before it name the company's things and none of a
 *  person's, or the nearest one before it that says whose names the company's ("Telephone" right after "Name of parent
 *  Company" and "Place of registration", though "(age)" is the applicant's a box further up, on Laos's form for a
 *  representative office). */
function companyBlock(c: FieldText, page: FieldText[]): boolean {
  const at = indexIn(c, page);
  if (at < 0) return false;
  const before = page.slice(Math.max(0, at - 3), at).map(said).join(" \n ");
  if (entityNear(before) && !PERSON_NEAR.test(before)) return true;
  for (let i = at - 1; i >= Math.max(0, at - 3); i--) {
    const s = said(page[i]), e = entityNear(s), person = PERSON_NEAR.test(s) || PERSON_ROLE.test(s) || SIGNER_WORDS.test(s) || CONTACT_PERSON.test(s);
    if (e !== person) return e;
  }
  return false;
}
/** Whether a box stands among a person's own boxes: the nearest box before it (up to three back) that says whose names a
 *  person's things or role ("Nom et Prénom(s)", "Fondé du Pouvoir") and none of the company's. A contact person's
 *  block says nothing: a company's own email often goes there. */
function personBlock(c: FieldText, page: FieldText[]): boolean {
  const at = indexIn(c, page);
  for (let i = at - 1; i >= Math.max(0, at - 3); i--) {
    const s = said(page[i]);
    if (CONTACT_PERSON.test(s)) return false;
    const e = entityNear(s), person = PERSON_NEAR.test(s) || PERSON_ROLE.test(s) || SIGNER_WORDS.test(s);
    if (e !== person) return person;
  }
  return false;
}
// words that head the part of a form an individual applicant fills, and the part a company fills
const INDIVIDUAL_HEAD = /(?<![\p{L}])((si )?vous [êe]tes une? personne physique|si le (demandeur|requ[ée]rant) est une personne physique|if (you are|the applicant is) an individual|for (an )?individual applicants?|si (usted )?es (una )?persona f[íi]sica|si el solicitante es (una )?persona f[íi]sica|se (o requerente|voc[êe]) (for|[ée]) (uma )?pessoa (f[íi]sica|singular)|wenn (sie|der antragsteller) eine nat[üu]rliche person (sind|ist))(?![\p{L}])/iu;
const COMPANY_HEAD = /(?<![\p{L}])((si )?vous [êe]tes une? personne morale|si le (demandeur|requ[ée]rant) est une personne morale|if (you are|the applicant is) an? (company|legal (person|entity)|organi[sz]ation)|for (company|corporate|business) applicants?|si (usted )?es (una )?persona jur[íi]dica|si el solicitante es (una )?persona jur[íi]dica|se (o requerente|voc[êe]) (for|[ée]) (uma )?pessoa (jur[íi]dica|coletiva)|wenn (sie|der antragsteller) eine juristische person (sind|ist))(?![\p{L}])/iu;
/** Whether a box is in the part of a form for an applicant who is an individual: such a heading stands up to eight boxes
 *  before it, with none for a company's part between. */
function individualPart(c: FieldText, page: FieldText[]): boolean {
  const at = indexIn(c, page);
  for (let i = at - 1; i >= Math.max(0, at - 8); i--) {
    const s = said(page[i]);
    if (COMPANY_HEAD.test(s)) return false;
    if (INDIVIDUAL_HEAD.test(s)) return true;
  }
  return false;
}
/** Whether no approved value goes in this box: it is in the part for an applicant who is an individual, where a company
 *  applies ("Vous êtes un personne physique :" over "Date et lieu de naissance:" on Martinique's sea-front permit; blind
 *  world set 8). */
export const othersPart = (p: Payload, c?: FieldText, page?: FieldText[]) => !!c && companyApplies(p) && individualPart(c, page ?? [c]);
/** Whether the approved values are a company's: it has a country, date or number of incorporation or registration. */
const companyApplies = (p?: Payload) => (p?.fields ?? []).some((x) => /(?<![\p{L}])(incorporat\p{L}*|company (number|registration)|registered office)(?![\p{L}])/iu.test(x.label.en) && !!x.value.trim());
/** A bare date box with a signature beside it: the day the form is signed. */
function signingDate(c: FieldText, page: FieldText[]): boolean {
  const own = bare(c.label).replace(/[\s\p{P}\d]+/gu, " ").trim();
  if (!own || !DATE_WORD.test(own) || own.split(" ").length > 2 || /^(radio|checkbox)$/i.test(c.type ?? "")) return false;
  if (BORN_TIE.test(own) || WHEN_ASK.test(own) || START_WHEN.test(own)) return false;
  const at = indexIn(c, page);
  return at >= 0 && [...page.slice(Math.max(0, at - 2), at), ...page.slice(at + 1, at + 3)].some((x) => SIGN_BOX.test(said(x)) && !DATE_WORD.test(said(x)));
}
// someone who acts for the business but is not it nor one of its own: an agent for service, an accountant, an auditor
const THIRD_PARTY = /(?<![\p{L}])((registered|resident|statutory|process|local) agents?|agents? for service|accountants?|auditors?|bookkeepers?|attorneys?|lawyers?|solicitors?|notar(y|ies)|notaires?|notarios?|comptables?|commissaires? aux comptes|expert-comptable|contadores?|auditores?|revisor\p{L}*|wirtschaftspr[üu]fer\p{L}*|steuerberater\p{L}*|accountant\p{L}*|local representatives?|repr[ée]sentants? loca(l|ux)|representantes? loca(l|les))(?![\p{L}])|الممثل المحلي|الوكيل المحلي|المحاسب|مراجع الحسابات/iu;
// the words that head a block of boxes: "Local representative's details", "بيانات الممثل المحلي", "Angaben zum Vertreter"
const DETAILS_HEAD = /(?<![\p{L}])(details|particulars|information|données|renseignements|coordonn[ée]es|datos|dados|angaben|gegevens)(?![\p{L}])|بيانات|معلومات|сведения|данные|відомості/iu;
/** Whether a box is in a block headed by words for a third party, within five boxes before it with no other heading
 *  between ("بيانات الممثل المحلي" over "اسم الشركة", "العنوان", "الهاتف الأرضي" on Syria's form for a foreign maker):
 *  the company's own name, address and phone are not that party's. */
function thirdPartyBlock(c: FieldText, page: FieldText[]): boolean {
  const at = indexIn(c, page);
  for (let i = at - 1; i >= Math.max(0, at - 5); i--) {
    const s = said(page[i]);
    if (DETAILS_HEAD.test(s)) return THIRD_PARTY.test(s);
  }
  return false;
}
// a box that names the language or script it is written in ("اسم المنشأة باللغة العربية", "Name in Chinese", "Nom en
// arabe", "英文名称"): a value in another script never goes in it
const SCRIPT_BOX: [string, RegExp][] = [
  ["Arabic", /(?<![\p{L}])(in arabic|arabic name|en arabe|en [áa]rabe|auf arabisch)(?![\p{L}])|(باللغة )?العربية|بالعربي/iu],
  ["Han", /(?<![\p{L}])(in chinese|chinese name|en chinois|en chino)(?![\p{L}])|中文|汉字|漢字/iu],
  ["Cyrillic", /(?<![\p{L}])(in (russian|cyrillic)|en russe|en ruso)(?![\p{L}])|на русском|кириллиц\p{L}*/iu],
  ["Greek", /(?<![\p{L}])(in greek|en grec)(?![\p{L}])|στα ελληνικά|ελληνικοί χαρακτήρες/iu],
  ["Hebrew", /(?<![\p{L}])(in hebrew|en h[ée]breu)(?![\p{L}])|בעברית/iu],
  ["Latin", /(?<![\p{L}])(in english|english name|in latin (letters|characters|script)|en anglais|en ingl[ée]s|auf englisch|en caract[èe]res latins)(?![\p{L}])|(باللغة )?الإنجليزية|(باللغة )?الانجليزية|بالإنجليزي|英文|英語|영문|на английском|латиниц\p{L}*/iu],
];
const SCRIPT_RE: Record<string, RegExp> = { Arabic: /\p{Script=Arabic}/u, Han: /\p{Script=Han}/u, Cyrillic: /\p{Script=Cyrillic}/u, Greek: /\p{Script=Greek}/u, Hebrew: /\p{Script=Hebrew}/u, Latin: /\p{Script=Latin}/u };
/** Whether a typed-in box names the script it asks for and the value has letters of none it names. */
function scriptMisfits(v: string, c: FieldText): boolean {
  if (c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? "") || !/\p{L}/u.test(v)) return false;
  const named = SCRIPT_BOX.filter(([, r]) => r.test(ownWords(c))).map(([k]) => k);
  return named.length > 0 && !named.some((k) => SCRIPT_RE[k].test(v));
}
/** A box for a third party's name: by its own words, or a bare "Name" right under words that name one. */
function thirdPartyBox(c: FieldText, page: FieldText[]): boolean {
  const own = bare(c.label) || said(c);
  if (!NAME_LABEL.test(own) && !NAME_WORDS.test(own)) return false;
  if (THIRD_PARTY.test(own)) return true;
  if (own.replace(NAME_LABEL, " ").replace(/[\s\p{P}\d]+/gu, "") !== "") return false;
  const at = indexIn(c, page);
  return at > 0 && THIRD_PARTY.test(said(page[at - 1])) && !NAME_LABEL.test(bare(page[at - 1].label).replace(THIRD_PARTY, " ").replace(/name of (the )?/giu, " "));
}
/** Whether an approved phone is someone else's, or another line than the box asks for, as approved: a mobile in a plain
 *  "Telephone" beside a box for the mobile, and a phone that names no line in a box for the mobile where a mobile is
 *  approved too. */
function phoneMisfits(label: string, c: FieldText, page: FieldText[], p?: Payload): boolean {
  if (phoneOwnerMisfits(label, c, page, p)) return true;
  const own = bare(c.label) || said(c);
  if (!lineOf(label) && lineOf(own) === "mobile" && (p?.fields ?? []).some((x) => x.label.en !== label && PHONE_FIELD.test(x.label.en) && lineOf(x.label.en) === "mobile" && !!telOf(x.value))) return true;
  return lineOf(label) === "mobile" && !lineOf(own) && page.some((x) => x !== c && PHONE_FIELD.test(said(x)) && lineOf(bare(x.label)) === "mobile");
}
// a box that names a phone beside a fax ("Phone/Fax", "Tel. / Fax") takes a phone too
const FAX_WORD = new RegExp(FAX_LINE.source, "iu");
const PHONE_WORD = /(?<![\p{L}])(phones?|tel|t[ée]l[ée]phones?|tel[eé]fonos?|telefon\p{L}*|telefoon|mobile|cell)(?![\p{L}])/iu;
/** Whether a fax box names a phone too, in any of the words a phone box is read by ("电话/传真", "전화/팩스", "Celular/Fax",
 *  "Landline/Fax", "Contact number/Fax", "Ph/Fax"): the fax's own words taken out, what is left still names a phone (bug
 *  hunt, Dec 7: 36034b4f6 read only English, French, Spanish, German and Dutch words for a phone beside a fax). */
function phoneBesideFax(l: string): boolean {
  return PHONE_WORD.test(l) || PHONE_FIELD.test(l.replace(FAX_LINE, " ")) || /(?<![\p{L}])ph(?![\p{L}])/iu.test(l);
}
/** Whether a number approved under this label is for another kind of line than the box asks for. */
export function lineClash(label: string, c: FieldText): boolean {
  const a = lineOf(label), b = lineOf(bare(c.label));
  // a box for a fax takes a number approved as a fax, never a phone that says no line ("Business phone")
  if (a !== "fax" && FAX_WORD.test(bare(c.label)) && !phoneBesideFax(bare(c.label))) return true;
  if (!a || !b || a === b) return false;
  // a home box may take a mobile; a fixed line is an office's or a home's
  if (a === "mobile" && b === "home") return false;
  if ((a === "fixed" && (b === "office" || b === "home")) || (b === "fixed" && (a === "office" || a === "home"))) return false;
  return true;
}
/** An approved value that is one phone number: digits and the usual marks only, 7 to 15 digits, its country code only
 *  where it's written with a + and set apart ("+55 11 ...", "+1 (415) ..."). A field labelled as a phone is the only
 *  source: an ID or a ZIP is never read as a number to split. */
export function telOf(value: string): Tel | null {
  const s = value.trim();
  if (!/^[+\d\s().\-/]+$/.test(s) || dateOf(s)) return null;
  const digits = s.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  let cc: string | undefined, rest = s;
  const m = s.match(/^\+\s*(\d{1,3})(?:[\s.\-/]+|\s*(?=\())(.*)$/);
  if (m) { cc = m[1]; rest = m[2]; }
  else if (/^\+1\d{10}$/.test(s.replace(/[\s().\-]/g, ""))) { cc = "1"; rest = s.replace(/^\+\s*1/, ""); }
  else if (s.startsWith("+")) return null;
  rest = rest.replace(/^\(0\)\s*/, "").trim();
  const groups = rest.split(/\D+/).filter(Boolean);
  const national = groups.join("");
  if (national.length < 6) return null;
  const nanp = (cc === "1" || (!cc && (groups.map((g) => g.length).join() === "3,3,4" || /^\(\d{3}\)/.test(rest)))) && /^[2-9]\d{2}[2-9]\d{6}$/.test(national);
  return { cc, national, groups, written: rest, nanp };
}

/** The area code, where the number shows one: a US or Canadian number's first three digits, or a short first group set
 *  apart after the country code (Brazil's 11, Mexico's 55, Moscow's 495). Hong Kong's 2345 6789 has none. */
function areaOf(t: Tel): { area: string; local: string; localWritten: string } | null {
  if (t.nanp) return { area: t.national.slice(0, 3), local: t.national.slice(3), localWritten: `${t.national.slice(3, 6)}-${t.national.slice(6)}` };
  if (!t.cc || t.groups.length < 2 || t.groups[0].length > 3) return null;
  const at = t.written.indexOf(t.groups[0]) + t.groups[0].length;
  return { area: t.groups[0], local: t.groups.slice(1).join(""), localWritten: t.written.slice(at).replace(/^[\s.\-)/]+/, "").trim() };
}

const CC = /country ?(dial(l?ing)? )?code|dial(l?ing)? code|c[oó]digo (de|do) pa[ií]s|prefijo (del? )?pa[ií]s|prefijo internacional|indicativo (del? )?pa[ií]s|prefixo (do )?pa[ií]s|prefisso (del )?paese|code (du )?pays|indicatif (pays|international|t[ée]l[ée]phonique)|l[äa]ndervorwahl|landesvorwahl|prefisso internazionale|landcode|landnummer|landskod|maan tunnus|国家代码|国际区号|国番号|код страны|국가번호|kod kraju|ülke kodu/i;
const AREA = /area ?code|\bstd( code)?\b|\bddd\b|\blada\b|c[oó]digo de [aá]rea|prefijo|vorwahl|prefisso|indicatif r[ée]gional|netnummer|riktnummer|suuntanumero|区号|區號|市外局番|код города|지역번호|kierunkowy|alan kodu/i;
const PREFIX = /\bprefix\b|\bexchange\b|first (three|3)|middle (three|3)/i;
const LINE = /\bsuffix\b|line number|last (four|4)/i;
/** The rest of a number, in the box after its area code: "numero", "Número", "Nummer", "No." */
const REST = /^(the )?(phone |tel[eé]fono |telefon )?(number|numero|número|numéro|nummer|nr\.?|no\.?|n[º°]|номер|号码|號碼|番号|번호)$/i;
/** "Phone (include area code)", "Telefon mit Vorwahl": the whole number, area code and all. */
const INCL = /(incl\w*|with|inkl\w*|mit|con|com|avec|plus)\.?\s+(the\s+|local\s+|der\s+|il\s+|el\s+|o\s+|le\s+)?(area|vorwahl|prefisso|prefijo|ddd|lada|c[oó]digo|indicatif)/i;
/** What a box says of itself: its label without what's in brackets, its name and id (a hint says how, not what). */
const ownSaid = (c: FieldText) => [bare(c.label), plainName(c.name), plainName(c.id)].filter(Boolean).join(" ");

type TelPart = "tel" | "tel_cc" | "tel_area" | "tel_local" | "tel_prefix" | "tel_line";
const indexIn = (c: FieldText, page: FieldText[]) => { const i = page.indexOf(c); return i >= 0 ? i : page.findIndex((x) => !!c.selector && x.selector === c.selector); };
const phoneish = (c: FieldText) => PHONE_FIELD.test(said(c)) || c.type === "tel";
const areaBox = (c: FieldText) => AREA.test(ownSaid(c)) && !CC.test(ownSaid(c)) && !INCL.test(said(c));

/** Which part of a phone number this field takes, or null when it isn't a phone field. Prefix and Suffix are a phone's
 *  only on a phone line (beside an Area code box, or with phone in their words): on a name line they are Mr. and Jr. */
export function telPart(c: FieldText, page: FieldText[] = [c]): TelPart | null {
  const s = ownSaid(c), at = indexIn(c, page);
  if (CC.test(s)) return "tel_cc";
  if (areaBox(c)) return "tel_area";
  const prev = at > 0 ? page[at - 1] : null, prev2 = at > 1 ? page[at - 2] : null;
  // "Code: ..... Phone number: ....." on one line: a box that says only Code, right before a phone box
  const next = at >= 0 && at + 1 < page.length ? page[at + 1] : null;
  if (/^code$/i.test(bare(c.label)) && !!next && phoneish(next) && !CC.test(ownSaid(next))) return "tel_area";
  const onPhoneLine = phoneish(c) || (!!prev && areaBox(prev)) || (!!prev2 && areaBox(prev2) && !!prev && PREFIX.test(said(prev)));
  if (PREFIX.test(s) && onPhoneLine) return "tel_prefix";
  if (LINE.test(s) && onPhoneLine) return "tel_line";
  const areaBefore = !!prev && (areaBox(prev) || (/^code$/i.test(bare(prev.label)) && phoneish(c)));
  if (REST.test(bare(c.label)) && areaBefore) return "tel_local";
  // three boxes on one phone line sized 3, 3 and 4 (a US form that labels them all "Phone")
  if (phoneish(c) && at >= 0 && c.max) {
    let a = at; while (a > 0 && phoneish(page[a - 1]) && page[a - 1].max) a--;
    const run = page.slice(a, a + 3);
    if (run.length === 3 && run.map((x) => x.max).join() === "3,3,4" && run.every(phoneish)) return (["tel_area", "tel_prefix", "tel_line"] as const)[at - a] ?? null;
  }
  if (!phoneish(c)) return null;
  return page.some((x) => x !== c && areaBox(x)) || areaBefore ? "tel_local" : "tel";
}

/** A mask in the field's hint ("999-999-9999", "(___) ___-____", "XXX XXX XXXX"), with as many places as the number has
 *  digits: the number written into it. */
function masked(national: string, hint = ""): string | null {
  const m = hint.match(/[(]?[9X#0_]{2,}(?:[\s\-.)(]+[9X#0_]{1,})+/);
  if (!m || (m[0].match(/[9X#0_]/g) ?? []).length !== national.length) return null;
  let i = 0;
  return m[0].replace(/[9X#0_]/g, () => national[i++]);
}

/** The countries that dial each country code, for the codes a form's own site can be read as (siteCountry). */
const NANP = "US CA AG AI AS BB BM BS DM DO GD GU JM KN KY LC MP MS PR SX TC TT VC VG VI";
const CALLING: Record<string, string> = {
  1: NANP, 7: "RU KZ", 20: "EG", 27: "ZA", 30: "GR", 31: "NL", 32: "BE", 33: "FR", 34: "ES", 36: "HU", 39: "IT VA", 40: "RO",
  41: "CH", 43: "AT", 44: "GB GG JE IM", 45: "DK", 46: "SE", 47: "NO", 48: "PL", 49: "DE", 51: "PE", 52: "MX", 53: "CU",
  54: "AR", 55: "BR", 56: "CL", 57: "CO", 58: "VE", 60: "MY", 61: "AU", 62: "ID", 63: "PH", 64: "NZ", 65: "SG", 66: "TH",
  81: "JP", 82: "KR", 84: "VN", 86: "CN", 90: "TR", 91: "IN", 92: "PK", 94: "LK", 212: "MA", 213: "DZ", 216: "TN",
  221: "SN", 233: "GH", 234: "NG", 251: "ET", 254: "KE", 255: "TZ", 256: "UG", 260: "ZM", 263: "ZW", 351: "PT", 352: "LU",
  353: "IE", 354: "IS", 356: "MT", 357: "CY", 358: "FI", 359: "BG", 370: "LT", 371: "LV", 372: "EE", 380: "UA", 381: "RS",
  385: "HR", 386: "SI", 420: "CZ", 421: "SK", 852: "HK", 853: "MO", 880: "BD", 886: "TW", 961: "LB", 962: "JO", 965: "KW",
  966: "SA", 971: "AE", 972: "IL", 974: "QA", 977: "NP",
};
/** Where a call within the country starts with a 0 that the country code drops ("+44 20 ..." is 020 ... at home, and a
 *  number without it is cut short there). Italy keeps its 0 after the code, and Spain, Portugal, Greece, Norway and
 *  Denmark have none, so they are not here. India's and China's mobiles are dialled at home without it. */
const TRUNK_0 = new Set("GB IE DE AT CH FR BE NL SE FI AU NZ JP KR CN TW IN ZA TR IL MY TH ID PH VN".split(" "));
const MOBILE_NO_0: Record<string, RegExp> = { IN: /^[6-9]\d{9}$/, CN: /^1\d{10}$/ };
/** "Phone (with country code)", "in international format": the box asks for the code, wherever the form is. */
const WITH_CC = new RegExp(`(incl\\w*|with|inkl\\w*|mit|con|com|avec)\\.?\\s+(the\\s+|your\\s+|l'|el\\s+|o\\s+|der\\s+|le\\s+|il\\s+)?(${CC.source}|country|international|l[äa]nder|pa[ií]s|pays|indicatif)|international (format|number)|country code\\s*(\\+|and|&)\\s*area|\\+\\s?country|\\+\\s?\\(?cc\\)?`, "i");
/** A box for a number abroad: "Telephone (country of origin)", "Overseas phone", "Téléphone à l'étranger". */
const AWAY = /\b(foreign|abroad|overseas|outside|non-?resident|country of (origin|residence)|home country)\b|(in|of|within) (the |its |their |your )?(home |own |origin )?country\b|[ée]tranger|extranjero|exterior|ausland|estero|buitenland/i;
/** The one country a box's own words name ("Singapore Mobile Number", "Phone number (in Vietnam)"), or null. */
function countryNamedIn(text: string): string | null {
  const words = text.split(/[\s(),/:;–-]+/).filter(Boolean), found = new Set<string>();
  for (let i = 0; i < words.length; i++) for (let n = 1; n <= 4 && i + n <= words.length; n++) {
    const w = words.slice(i, i + n).join(" ");
    // a name as a name: capitalised, and never "us" or "in" as plain words
    if (!/^\p{Lu}/u.test(w) || /^(us|in)$/i.test(w) && w !== "US") continue;
    const k = countryCodeOf(w);
    if (k) found.add(k);
  }
  return found.size === 1 ? [...found][0] : null;
}
/** A country code printed alone in a box's words, as the code its number takes: "(+91)", "Mobile +55". */
const printedCode = (text: string) => text.match(/\(\s*\+\s?(\d{1,3})\s*\)|(?:^|\s)\+\s?(\d{1,3})\s*$/)?.slice(1).find(Boolean) ?? null;
/** A number written as dialled at home in a box's example or mask: "03-XXXX-XXXX", "e.g. 020 1234 5678". */
const HOME_EXAMPLE = /(^|[^\d+])0\d{1,4}\s*[-－‐.)\s]/;

/** The ways this number may be typed into a field that takes this part. On a form of the number's own country (its
 *  site's domain, read by siteCountry) the number goes in as it is dialled there, unless the box asks for the code. */
export function telRenderings(t: Tel, part: TelPart, c: FieldText, page: FieldText[] = [c], site?: string): string[] {
  const s = said(c);
  const area = areaOf(t);
  // whose number this box takes: the country its words name, else its site's, and none where it is for a number abroad
  const cc0 = t.cc ?? (t.nanp ? "1" : undefined);
  const of = cc0 ? (CALLING[cc0] ?? "").split(" ").filter(Boolean) : [];
  const away = AWAY.test(s), named = countryNamedIn(s), siteK = siteCountry(site), printed = printedCode(s);
  const homeK = away ? null : named ?? siteK;
  if (of.length) {
    if (printed && printed !== cc0) return [];
    if (named && !away && !of.includes(named)) return [];
    if (away && (named ?? siteK) && of.includes((named ?? siteK)!)) return [];
  }
  const ccBox = (x: FieldText) => CC.test(said(x)) && !WITH_CC.test(said(x));
  // a phone line's parts on a form of one country, with no country-code box: that country's numbers only
  if (part !== "tel" && part !== "tel_cc" && of.length && homeK && !of.includes(homeK) && !page.some((x) => x !== c && ccBox(x))) return [];
  const atHome = !!homeK && of.includes(homeK) && TRUNK_0.has(homeK);
  if (part === "tel_cc") return t.cc ? [`+${t.cc}`, t.cc] : [];
  if (part === "tel_area") return area ? [atHome && !area.area.startsWith("0") ? `0${area.area}` : area.area] : [];
  if (part === "tel_prefix") return t.nanp ? [t.national.slice(3, 6)] : [];
  if (part === "tel_line") return t.nanp ? [t.national.slice(6)] : [];
  if (part === "tel_local") return area ? [...new Set([area.local, area.localWritten])] : [];
  // the whole number: without its country code only where the field or the page holds it (a "+852" printed before the
  // box, a country-code dropdown) or the number never had one; with it, written as one string. On a form of its own
  // country it goes in as dialled there, unless the box asks for the code.
  const ccHere = !!t.cc && (new RegExp(`(^|[^\\d])\\+\\s?${t.cc}(?!\\d)`).test(s) || page.some((x) => x !== c && ccBox(x)));
  const withCc = WITH_CC.test(s);
  const home = !!t.cc && !ccHere && !withCc && !!homeK && of.includes(homeK);
  const out: string[] = [];
  if (home && TRUNK_0.has(homeK!) && !t.national.startsWith("0") && !MOBILE_NO_0[homeK!]?.test(t.national)) out.push(`0${t.national}`, `0${t.written}`);
  else if (!t.cc || ccHere || home) {
    out.push(t.national, t.written);
    if (t.nanp) { const n = t.national; out.push(`${n.slice(0, 3)}-${n.slice(3, 6)}-${n.slice(6)}`, `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}`, `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6)}`, `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`); }
    const mk = masked(t.national, c.hint);
    if (mk) out.push(mk);
  }
  // a box whose example is written as dialled at home takes the number that way only
  if (home && HOME_EXAMPLE.test(c.hint ?? "") && !/\+/.test(s)) return [...new Set(out)];
  if (cc0 && !ccHere) out.push(`+${cc0}${t.national}`, `+${cc0} ${t.national}`, ...(withCc ? [`${cc0}${t.national}`] : []));
  return [...new Set(out)];
}


// ---------------------------------------------------------------- names

// A person's approved name ("Jimmy Liu", "Robert J. Miller") split into the boxes a form asks for: first or given names,
// middle name or initial, last, family or surname, suffix; or written "Miller, Robert J." where one box asks for the last
// name first. Only where the split is certain: two words, or two with a middle initial between them, or a name written
// "Liu, Jimmy". A name with more words ("Ana María Torres Ruiz") could split several ways, and a two-word name whose first
// word is a common family name in a family-first culture ("Wang Fang") could be either order: both are the owner's to say.

/** Whole words in any script: \b only knows ASCII letters, so "imię" or "姓" would never match it. */
const W = (src: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${src})(?![\\p{L}\\p{N}])`, "iu");

/** An approved field that holds one person's name: its label names a person's role, never a business, place or title. */
const PERSON_FIELD = W("owners?|applicants?|agents?|contacts?|directors?|officers?|managers?|members?|partners?|president|secretary|treasurer|principals?|proprietors?|organi[sz]ers?|incorporators?|signers?|signatory|registrants?|representatives?|individuals?|person|employees?|preparers?|responsible|beneficial|(full|your|print(ed)?|type or print|first and last|signer'?s?) name");
const NOT_PERSON_FIELD = W("business|company|entity|llc|corporation|corp|firm|organi[sz]ation|trade|dba|doing business|establishment|facility|agency|supplier|vendor|store|shop|restaurant|brand|employer|bank|school|product|project|street|city|cities|town|county|state|country|province|region|address|place|location|domain|alternate|previous|former|fictitious|assumed|account|file|document|e-?mail|user|login|website|title|position|role|occupation|nationality|citizenship|language|signature|relationship|type|status|industry|activity|description|purpose|phone|number|id|date|(?<!full )legal name");
export const personField = (label: string) => PERSON_FIELD.test(label) && !NOT_PERSON_FIELD.test(label);

// Common family names of cultures that write the family name first (Chinese, Korean, Vietnamese, Japanese, Hungarian):
// a two-word name that starts with one may be in either order.
const FAMILY_FIRST = new Set(("wang li zhang liu chen yang huang zhao wu zhou xu sun ma zhu hu guo he gao lin luo zheng liang xie song tang han feng deng cao peng zeng xiao tian dong yuan pan cai jiang yu du ye cheng wei su lu ding ren shen yao cui zhong tan fan jin shi liao jia xia fu fang bai zou meng xiong qin qiu yin xue yan duan lei hou long tao gu mao hao gong shao wan qian dai mo kong xiang kang ou ouyang situ " +
  "chan wong cheung lau leung ng ho lam tsang yeung lai kwok chow tse mak fung yip lo kwan choi chu so siu lui law chiu tsui tung yau poon au tam ko hui chung tong szeto chang tsai hsu hsieh kuo hung tseng chou yeh chuang chiang kao shih " +
  "kim lee park choi jung jeong cho yoon yun jang lim im oh seo shin kwon hwang ahn an yoo hong jeon jun go moon mun son bae baek paek heo huh nam noh roh ha kwak sung " +
  "nguyen tran le pham hoang huynh phan vu vo dang bui do ngo duong ly truong dinh mai trinh " +
  "sato suzuki takahashi tanaka watanabe ito yamamoto nakamura kobayashi kato yoshida yamada sasaki yamaguchi matsumoto inoue kimura hayashi shimizu yamazaki mori abe ikeda hashimoto yamashita ishikawa nakajima maeda fujita ogawa goto okada hasegawa murakami kondo ishii saito sakamoto endo aoki fujii nishimura fukuda ota miura fujiwara okamoto matsuda nakagawa " +
  "nagy kovacs toth szabo horvath varga kiss molnar nemeth farkas balogh papp takacs juhasz lakatos meszaros olah racz fekete").split(" "));
const fold = (w: string) => w.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** What a person's name is made of, read the one way it can be read; null for a business, a longer name, or one whose
 *  order isn't certain. */
export type Name = { given: string; middle?: string; family: string; suffix?: string };
// a word of a name starts with a capital ("Jimmy", "O'Brien", "Marie-Claire"); "front desk" is no one's name
const NAME_WORD = /^\p{Lu}[\p{L}'’\-]*\.?$/u;
const ROLE_WORD = W("owner|president|ceo|cfo|coo|cto|member|manager|director|partner|secretary|treasurer|officer|agent|principal|title|mr|mrs|ms|miss|mx|dr|prof|sir|madam|dame|lord|esq|md|phd");
const INITIAL = /^\p{L}\.?$/u;
const SUFFIX = /^(jr|sr|ii|iii|iv)\.?$/i;
const BUSINESS_WORD = W("llc|l\\.l\\.c|inc|incorporated|corp|corporation|company|co|ltd|limited|lp|llp|pllc|pc|p\\.c|gmbh|ag|sa|s\\.a|bv|nv|pty|plc|srl|sl|sas|kk|services?|systems?|group|holdings?|trust|bank|association|foundation|partners|enterprises?|solutions|agency|agents|registered|international|associates|and|&");
const CJK = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+$/u;
export function nameOf(value: string): Name | null {
  const s = value.trim().replace(/\s+/g, " ");
  if (!s || /[\d@/]/.test(s) || BUSINESS_WORD.test(s) || ROLE_WORD.test(s)) return null;
  // CJK script is written family name first: "刘 吉米", "田中 健二"
  const cjk = s.split(" ");
  if (cjk.length === 2 && cjk.every((w) => CJK.test(w))) return { family: cjk[0], given: cjk[1] };
  let suffix: string | undefined;
  let rest = s;
  // "Robert Miller Jr." or "Miller, Robert, Jr.": a suffix after a name of at least two words
  const sm = rest.match(/^(.*?),?\s+((?:jr|sr|ii|iii|iv)\.?)$/i);
  if (sm && /[\s,]/.test(sm[1].trim())) { suffix = sm[2]; rest = sm[1].trim(); }
  // "Liu, Jimmy" or "Miller, Robert J.": the family name is said
  const comma = rest.split(",").map((x) => x.trim());
  if (comma.length === 2) {
    const fam = comma[0].split(" "), giv = comma[1].split(" ");
    // one family word before the comma: "Jimmy Liu, Owner" is a name and a title, not "Owner Jimmy Liu"
    if (fam.length !== 1 || !NAME_WORD.test(fam[0]) || INITIAL.test(fam[0]) || !giv.every((w) => NAME_WORD.test(w)) || INITIAL.test(giv[0])) return null;
    if (giv.length === 1) return { given: giv[0], family: comma[0], suffix };
    if (giv.length === 2 && INITIAL.test(giv[1])) return { given: giv[0], middle: giv[1], family: comma[0], suffix };
    return null;
  }
  if (comma.length > 2) return null;
  const t = rest.split(" ");
  if (!t.every((w) => NAME_WORD.test(w)) || t.some((w) => SUFFIX.test(w)) || INITIAL.test(t[0]) || INITIAL.test(t[t.length - 1])) return null;
  if (FAMILY_FIRST.has(fold(t[0]).replace(/\.$/, ""))) return null;
  if (t.length === 2) return { given: t[0], family: t[1], suffix };
  if (t.length === 3 && INITIAL.test(t[1])) return { given: t[0], middle: t[1], family: t[2], suffix };
  return null;
}

/** Boxes for someone else's name, or for a name other than today's legal one: nothing of the approved name goes there. */
const NAME_NOT = W("father|mother|fathers|mothers|padre|madre|pai|mãe|mae|ojca|matki|vater|mutter|père|mère|pere|mere|parents?|spouse|husband|wife|cónyuge|conyuge|conjoint|ehename|maiden|birth name|geburtsname|rodowe|former|previous|prior|other|also known|aka|alias|nickname|preferred|antérieurs?|anterieurs?|anterior|anteriores|nascimento|nacimiento|patronymic|отчество|furigana|フリガナ|ふりがな|カナ|kana|responsável|responsavel|guardian|child|children|emergency|reference|witness|beneficiary|business|company|entity|trade|street|user|account|bank|file|domain|city|town|country|place|signature");
// One box for a whole name, in the many languages that ask for its two parts by name: the family-name words, the given-
// name words and the words that join them ("Prezime i ime", "Příjmení a jméno", "Efternamn och förnamn", "Soyadı ve
// adı"). The family name first asks for the surname first; with a comma between them ("Nazwisko, imię", "Familienname,
// Vorname", "Pavardė, vardas") it asks for "Surname, Given names", as "Nom, prénom" does; the given name first asks for
// it first ("Nome e sobrenome", "Vārds, uzvārds"). A patronymic spelled out ("Фамилия, имя, отчество", "Прізвище, ім'я,
// по батькові") is the ФИО's order, surname first.
const FAMILY_WORDS = "familienname|nachname|nom de famille|sobrenome|apelidos?|apellidos?|achternaam|efternamn|efternavn|etternavn|sukunimi|pavard[ėe]|uzv[āa]rds|perekonnanimi|prezime|презиме|p[řr][íi]jmen[íi]|priezvisko|priimek|soyad[ıi]?|vezet[ée]kn[ée]v|numele|nume de familie|nume|прізвище|прозвішча|фамилия|cognome|nazwisko|mbiemri|επώνυμο|surname|last name|family name";
const GIVEN_WORDS = "vornamen?|pr[ée]noms?|nomes?|nombres?|voornamen|voornaam|förnamn|fornavn|etunim(i|et)|vard(as|ai)|v[āa]rd[si]|eesnim(i|ed)|ime|име|jm[ée]no|meno|ad[ıi]|ut[óo]n[ée]v|prenumele|prenume|ім.я|імя|имя|imiona|imię|imie|emri|όνομα|first names?|given names?|forenames?";
const NAME_JOIN = "und|et|e|en|och|og|ja|i|a|in|ve|[ée]s|[șş]i|та|і|и|y|ir|un|και|dhe|and|&";
const PATRONYMIC_SPELLED = "фамилия,?\\s*имя,?\\s*(и\\s*)?отчество|прізвище,?\\s*ім.я,?\\s*(та\\s*)?по\\s*батькові";
const FAMILY_THEN_GIVEN = `(${FAMILY_WORDS})\\s+(${NAME_JOIN})\\s+(${GIVEN_WORDS})|vezet[ée]k-?\\s*[ée]s\\s+ut[óo]n[ée]v|soyad[ıi]?\\s+ad[ıi]|họ,?\\s*(và\\s+)?tên|${PATRONYMIC_SPELLED}|піб|п\\.\\s?і\\.\\s?б\\.?`;
const GIVEN_THEN_FAMILY = `(${GIVEN_WORDS})\\s*,?\\s*((${NAME_JOIN})\\s+)?(${FAMILY_WORDS})|tên\\s+(và\\s+)?họ`;
const LAST_FIRST = new RegExp(`(last|family|sur)\\s*(name)?\\s*[,/]\\s*(first|given)|apellidos?\\s*,\\s*nombres?|\\bnom\\s*,\\s*pr[ée]nom|nachname\\s*,\\s*vorname|(?<![\\p{L}])(${FAMILY_WORDS}|name)\\s*,\\s*(${GIVEN_WORDS})(?![\\p{L}])(?!\\s*,?\\s*(и\\s+|та\\s+)?(отчество|по\\s*батькові))`, "iu");
// the patronymic spelled out in a box for the whole name is not a box for the patronymic alone (NAME_NOT)
const PATRONYMIC_WHOLE = new RegExp(PATRONYMIC_SPELLED, "giu");
const unPatronymic = (s: string) => s.replace(PATRONYMIC_WHOLE, " фио ");
const GIVEN = W("first name|first names|firstname|fname|first nm|given name|given names|givenname|forename|forenames|fore name|christian name|christian names|prénom|prénoms|prenom|prenoms|vorname|vornamen|voornaam|voornamen|nombre de pila|nome próprio|nomes próprios|nome proprio|pierwsze imię|pierwsze imie|imię|imie|имя|förnamn|fornavn|etunimi|prenume|keresztn[ée]v|ut[óo]n[ée]v|k[řr]estn[íi] jm[ée]no|krstno ime|eesnimi|eesnimed|etunimet|vardas|vardai|imiona|名");
const MIDDLE = W("middle|middle names?|mname|middlename|中间名|中間名");
// a second given name is a middle name, though it says "given name" ("Drugie imię", "Segundo nombre")
const SECOND_GIVEN = W("segundo nombre|second given name|second first name|second forename|drugie imię|drugie imie|deuxième prénom|deuxieme prenom|zweiter vorname|secondo nome");
// one box for both: "Given and middle names", "First & middle name"
const GIVEN_MIDDLE = W("(first|given|fore|christian)( names?)? ?(and|&|or|/)? ?middle( names?)?");
const INITIAL_BOX = W("middle initial|middle init|middleinitial|mid init");
// one box for the whole name, however its words run: no part of the name goes in alone ("Imię i nazwisko" is not the surname)
const WHOLE_NAME = W(`full name|print(ed)? name|name \\(?print(ed)?\\)?|name in (block )?(capitals|letters|print)|nom en (lettres )?majuscules|name (and|&) surname|first and last names?|first name and last name|name and surname|surname and (first|given|fore) ?names?|(last|family) name and (first|given) names?|imię i nazwisko|imie i nazwisko|nome e cognome|cognome e nome|nombre y apellidos?|apellidos y nombres?|apellidos nombres?|nom et prénoms?|nom et prenoms?|prénoms? et nom|prenoms? et nom|nom prénoms?|vor und nachname|vorname und nachname|vorname und name|name und vorname|nachname und vorname|nome completo|nombre completo|nom complet|vollständiger name|姓名|氏名|성명|фио|фамилия имя|имя фамилия|naam en voornamen|voornamen en achternaam|nom i (els )?cognoms|nom i cognom|noms? et prénoms?|noms? et prenoms?|nazwisko i imię|nazwisko i imie|nome e apelidos?|first names? and surnames?|ime i prezime|име и презиме|ime in priimek|jm[ée]no a p[řr][íi]jmen[íi]|meno a priezvisko|nume [șş]i prenume|numele [șş]i prenumele|ad[ıi]? ?soyad[ıi]?|vezet[ée]k- ?[ée]s ut[óo]n[ée]v|emri dhe mbiemri|ονοματεπώνυμο|прізвище,? ім.я|ім.я та прізвище|nume(le)? complet|${FAMILY_THEN_GIVEN}|${GIVEN_THEN_FAMILY}`);
const SUFFIX_BOX = W("suffix|sfx|namesuffix|generation");
const FAMILY2 = W("2º apellido|2o apellido|2 apellido|segundo apellido|apellido materno|second surname|second family name|maternal surname|apelido materno");
const FAMILY = W("last name|last names|lastname|lname|last nm|surname|surnames|sur name|family name|family names|familyname|nom de famille|nachname|familienname|apellidos?|cognome|sobrenome|apelidos?|nazwisko|фамилия|efternamn|etternavn|sukunimi|achternaam|prezime|презиме|priimek|p[řr][íi]jmen[íi]|priezvisko|vezet[ée]kn[ée]v|nume de familie|soyad[ıi]?|прізвище|pavard[ėe]|uzv[āa]rds|perekonnanimi|mbiemri|επώνυμο|cognoms?|abizena|apelyido|姓|성|氏");

/** The box's own words, without numbering ("3. Prénom(s)" is "prénom") or what's in brackets. */
const nameWords = (c: FieldText) => {
  const w = words([bare(c.label), plainName(c.name), plainName(c.id)].filter(Boolean).join(" "));
  while (w.length > 1 && /^(\d+|[a-z])$/.test(w[0])) w.shift();
  return w.join(" ");
};

type Box = NamePart | "ambiguous" | null;
function boxOf(c: FieldText): Box {
  const own = unPatronymic(nameWords(c));
  if (!own || NAME_NOT.test(own)) return null;
  // "Name of Applicant" with the hint "Full legal name (Surname, First, Middle)" asks for the last name first too
  if (LAST_FIRST.test(c.label) || (c.hint && LAST_FIRST.test(c.hint) && !NAME_NOT.test(c.hint))) return "name_last_first";
  // "Name: (Last)" and "Name: (First, Middle)" on the Virgin Islands' trade licence form: the part is in the brackets
  const inner = /^(names?|nom|noms|nombres?|nomes?|naam)$/.test(own) ? c.label?.match(/\(([^()]{1,40})\)/)?.[1] : undefined;
  if (inner) { const b = boxOf({ ...c, label: inner, hint: "", name: "", id: "" }); if (b && b !== "ambiguous") return b; }
  if (WHOLE_NAME.test(own)) return null;
  if (SECOND_GIVEN.test(own)) return "name_middle";
  const given = GIVEN.test(own) || own === "first";
  if (GIVEN_MIDDLE.test(own) || (given && MIDDLE.test(own))) return "name_given_middle";
  if (INITIAL_BOX.test(own) || /^(mi|m i)$/.test(own)) return "name_initial";
  if (MIDDLE.test(own)) return "name_middle";
  if (SUFFIX_BOX.test(own)) return "name_suffix";
  if (FAMILY2.test(own)) return "name_family2";
  if (FAMILY.test(own) || own === "last") return "name_family";
  if (given) return "name_given";
  // "Nombre", "Nome", "Name", "Nom", "名", "이름", "명": a part only beside the box for the other part
  if (/^(nombres?|nomes?|name|nom|noms|이름|명)$/.test(own)) return "ambiguous";
  return null;
}

/** Which part of a name this box asks for, read from its own words (and, for a word such as "Nom" or "Name", from the
 *  boxes beside it: "Nom" next to "Prénom" is the family name, "Nombre" next to "Apellido" the given one). */
export function namePart(c: FieldText, page: FieldText[] = [c]): NamePart | null {
  if (c.tag === "select" || c.type === "date") return null;
  const b = boxOf(c);
  // "Suffix" is a name's (Jr.) only on a name line; on a phone line it is the last four digits
  if (b === "name_suffix") return page.some((x) => x !== c && ["name_given", "name_family", "name_given_middle"].includes(boxOf(x) ?? "")) ? b : null;
  if (b !== "ambiguous") return b;
  const own = nameWords(c);
  const others = page.filter((x) => x !== c).map((x) => ({ own: nameWords(x), box: boxOf(x) }));
  if (/^(nombres?|nomes?|이름|명)$/.test(own)) return others.some((o) => o.box === "name_family") ? "name_given" : null;
  if (own === "name") return others.some((o) => /vornamen?/.test(o.own)) ? "name_family" : null;
  return others.some((o) => /pr[ée]noms?/.test(o.own)) ? "name_family" : null;
}

/** The ways this name's part may be typed into a box that asks for it, each with the part it covers. */
function nameRenderings(n: Name, part: NamePart, c: FieldText, page: FieldText[]): { value: string; part: NamePart }[] {
  const beside = (p: NamePart) => page.some((x) => x !== c && namePart(x, page) === p);
  const noDot = (s: string) => s.replace(/\.$/, "");
  const out: { value: string; part: NamePart }[] = [];
  const add = (value: string, p: NamePart = part) => out.push({ value, part: p });
  switch (part) {
    case "name_given":
      add(n.given);
      // no box for the middle initial on this form: the given names may carry it ("Robert J.")
      if (n.middle && !beside("name_middle") && !beside("name_initial") && !beside("name_given_middle")) { add(`${n.given} ${n.middle}`, "name_given_middle"); add(`${n.given} ${noDot(n.middle)}`, "name_given_middle"); }
      break;
    case "name_given_middle":
      if (n.middle) { add(`${n.given} ${n.middle}`); add(`${n.given} ${noDot(n.middle)}`); } else add(n.given, "name_given");
      break;
    case "name_middle": if (n.middle) { add(n.middle); add(noDot(n.middle)); } break;
    case "name_initial": if (n.middle) { add(noDot(n.middle)[0]); add(`${noDot(n.middle)[0]}.`); } break;
    case "name_family":
      if (n.suffix && !beside("name_suffix")) add(`${n.family} ${n.suffix}`, "name_family_suffix");
      else add(n.family);
      break;
    case "name_suffix": if (n.suffix) { add(n.suffix); add(noDot(n.suffix)); } break;
    case "name_last_first":
      if (n.suffix) break;
      if (n.middle) { add(`${n.family}, ${n.given} ${n.middle}`); add(`${n.family}, ${n.given} ${noDot(n.middle)}`); } else add(`${n.family}, ${n.given}`);
      break;
  }
  // in capitals where a form asks for them ("LIU"): the guard compares without case, so that is the same name
  return out;
}

// ---- a name approved in parts
// A form that asks for given names and a family name apart ("Director's given names: Ana Luísa", "Director's family name:
// Ferreira Costa") approves each part whole: neither is split again, and neither alone goes in a box for another part or
// for the whole name. A box for the whole name ("Full name", "Names (first name and surname)", "Nom i cognoms", or "Name of
// Applicant" with the hint "Surname, First, Middle") takes the parts joined in the order its words give: given names
// first unless they say the family name comes first, and "Ferreira Costa, Ana Luísa" where they ask for it with a comma.
// Only one person's parts are joined: the labels must say the same thing once the part's words are taken out ("Director's
// given names" and "Director's family name"; "First name" and "Last name"), and that person must have one given and one
// family name approved. A name in Chinese, Japanese or Korean script is not joined: how its parts run is the owner's.

export type NameOf = "given" | "middle" | "family";
/** The part of a name an approved field's label names, or null where it names the whole name or none. */
export function labelNamePart(label: string): NameOf | null {
  const t = label.trim();
  if (!t || WHOLE_NAME.test(t) || LAST_FIRST.test(t) || FAMILY2.test(t) || NAME_NOT.test(t)) return null;
  if (SECOND_GIVEN.test(t) || INITIAL_BOX.test(t)) return "middle";
  if (GIVEN_MIDDLE.test(t)) return "given";
  const given = GIVEN.test(t), family = FAMILY.test(t), middle = MIDDLE.test(t);
  if (Number(given) + Number(family) + Number(middle) !== 1) return null;
  return given ? "given" : family ? "family" : "middle";
}
const PART_WORDS = new RegExp([GIVEN, FAMILY, MIDDLE, SECOND_GIVEN, INITIAL_BOX, GIVEN_MIDDLE].map((r) => r.source).join("|"), "giu");
/** Whose name a part's label is about: its words without the part's ("Director's given names" → "directors"). */
const ownerOf = (label: string) => words(label.replace(PART_WORDS, " ")).filter((w) => !/^(s|names?)$/.test(w)).join(" ");
const PART_VALUE = /^[\p{L}][\p{L}\p{M}'’.\- ]*$/u;
const CJK_ANY = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

export type Composed = { label: string; fields: string[]; given: string; middle?: string; family: string };
/** Each person whose name is approved in parts, with the parts joined: one given and one family name (and at most one
 *  middle name) whose labels name the same person. */
export function composedNames(p: Payload): Composed[] {
  const by = new Map<string, { given: { label: string; value: string }[]; middle: { label: string; value: string }[]; family: { label: string; value: string }[] }>();
  for (const f of p.fields ?? []) {
    const part = labelNamePart(f.label.en), v = f.value.trim().replace(/\s+/g, " ");
    if (!part || !v) continue;
    const k = ownerOf(f.label.en), e = by.get(k) ?? { given: [], middle: [], family: [] };
    e[part].push({ label: f.label.en, value: v });
    by.set(k, e);
  }
  const out: Composed[] = [];
  for (const e of by.values()) {
    if (e.given.length !== 1 || e.family.length !== 1 || e.middle.length > 1) continue;
    const parts = [e.given[0], ...e.middle, e.family[0]];
    if (!parts.every((x) => PART_VALUE.test(x.value) && !CJK_ANY.test(x.value) && !BUSINESS_WORD.test(x.value))) continue;
    out.push({ label: parts.map((x) => x.label).join(" + "), fields: parts.map((x) => x.label), given: e.given[0].value, middle: e.middle[0]?.value, family: e.family[0].value });
  }
  return out;
}

/** The order a box for a person's whole name asks for, from its words, the words in its brackets and its hint; null for any
 *  other box, and for a box for someone else's name or a name other than today's. */
const FAMILY_FIRST_WHOLE = W(`surname and (first|given|fore) ?names?|(last|family) name and (first|given) names?|cognome e nome|apellidos y nombres?|apellidos nombres?|noms? et prénoms?|noms? et prenoms?|nom prénoms?|nom prenoms?|name und vorname|nachname und vorname|nazwisko i imię|nazwisko i imie|фио|ф\\.\\s?и\\.\\s?о\\.?|т\\.\\s?а\\.\\s?ә\\.?|фамилия,?\\s+(собственное\\s+)?имя|прозвішча,?\\s+(уласнае\\s+)?імя|овог,?\\s+нэр|naam en voornamen|${FAMILY_THEN_GIVEN}|姓名|氏名|성명`);
// a declaration's blank for the person who makes it: "I, ____ I.D. Card No ____", "I, the undersigned", "Je soussigné(e)",
// "Yo,", "Ich,", "Io sottoscritto/a", "Eu,"; only a person declares, by their whole name
const DECLARANT = /^\s*(i|je|yo|ich|io|eu|ik|jeg|jag)\s*,\s*$|^\s*(i|je|yo|ich|io|eu|ik|jeg|jag)\s*,\s*[._…⋯\s]{3,},|^\s*i\s*,?\s*the\s+undersigned\b|^\s*je\s*,?\s*soussign\p{L}*|^\s*io\s*,?\s*sottoscritt\p{L}*|^\s*yo\s*,?\s*(el|la)?\s*(\/\s*la\s*)?suscrit\p{L}*|^\s*ich\s*,?\s*(der|die)?\s*(\/\s*die\s*)?unterzeichne\p{L}*/iu;
const declarantBox = (c: FieldText) => DECLARANT.test(c.label.replace(/[:：*]/g, " ").trim());
// a patronymic, with what the form says of it in brackets ("отчество (при наличии)")
const PATRONYMIC = /(?<![\p{L}])(отчеств[оа]|по[- ]батькові|імя па бацьку|patronymic( name)?)(\s*\([^)]*\))?/giu;
export function wholeNameBox(c: FieldText): "given_first" | "family_first" | "last_first" | null {
  if (c.tag === "select" || c.type === "date" || /^(radio|checkbox)$/i.test(c.type ?? "")) return null;
  const label = unPatronymic(c.label.replace(/[:：*]/g, " ")), hint = unPatronymic(c.hint ?? "");
  // a patronymic asked after the surname and given names, where there is one ("Фамилия, собственное имя, отчество (если
  // таковое имеется)"), is part of the whole name: a name without one is the whole of it (blind world set 8, Belarus)
  const whole = (t: string) => FAMILY_FIRST_WHOLE.test(t) ? t.replace(PATRONYMIC, " ") : t;
  if (NAME_NOT.test(whole(label)) || NAME_NOT.test(whole(hint))) return null;
  const own = [label, plainName(c.name), plainName(c.id)].filter(Boolean).join(" ");
  // a declarant writes their whole name in the order the line asks for it ("JE SOUSSIGNE (NOM ET PRENOM)": the French
  // order, surname first), and given names first where it asks for none
  if (declarantBox(c)) return FAMILY_FIRST_WHOLE.test(own) ? "family_first" : "given_first";
  if (LAST_FIRST.test(label) || LAST_FIRST.test(hint)) return "last_first";
  if (FAMILY_FIRST_WHOLE.test(own)) return "family_first";
  if (WHOLE_NAME.test(own)) return "given_first";
  // the label names no part ("Titular o representant legal", "Name of Applicant") and its hint asks for the whole name
  if (!namePart(c) && (FAMILY_FIRST_WHOLE.test(hint) || WHOLE_NAME.test(hint))) return FAMILY_FIRST_WHOLE.test(hint) ? "family_first" : "given_first";
  return null;
}

// a box that names a business, not a person
const NAMES_BUSINESS = /(?<![\p{L}])(business|company|entity|trade|trading|firm|enterprise|undertaking)(?![\p{L}])/iu;
// a person a business has ("enterprise owner", "company's director", "propriétaire de l'entreprise")
const BUSINESS_PERSON = /(?<![\p{L}])(owners?|proprietors?|directors?|managers?|partners?|shareholders?|applicants?|propri[ée]taires?|titulaires?|titular|propietari[oa]s?|inhaber\p{L}*|eigent[üu]mer\p{L}*)(?![\p{L}])/iu;
// a whole name that says nothing of its parts or their order, which a company's name may also answer
const COMPLETE_ONLY = W("full name|nome completo|nombre completo|nom complet|vollständiger name");
// a signature block's boxes after the signer's name: their signature, and the position they sign in
const SIGN_BOX = /(?<![\p{L}])(signature|signed|signatur\p{L}*|assinatura|handtekening|unterschrift|podpis|подпись|підпис)(?![\p{L}])|توقيع/iu;
const POSITION_BOX = /(?<![\p{L}])(position|job title|title|capacity|designation|role|qualit[ée]|fonctions?|cargo|carica|funktion|functie|stanowisko|fun[çc][ãa]o|должность|посада)(?![\p{L}])|الصفة|المنصب|المسمى الوظيفي/iu;
/** Whether a name box that names no part and no business is a signer's, by the boxes after it: a position and a
 *  signature ("Applicant's name", "Position", "Signature", "Date" on Ethiopia's registration form). A person signs. */
function signerBox(c: FieldText, page: FieldText[]): boolean {
  const at = indexIn(c, page);
  const own = bare(c.label) || said(c);
  if (at < 0 || !NAME_LABEL.test(own) || namePart(c, page) || NAMES_BUSINESS.test(own) || ENTITY_KIND.test(own)) return false;
  const after = page.slice(at + 1, at + 4).map(said);
  return after.some((x) => SIGN_BOX.test(x)) && after.some((x) => POSITION_BOX.test(x) && !NAME_LABEL.test(x));
}
/** The ways a name approved in parts is written whole in this box: both orders where its words give both, as a
 *  label in two languages may ("Nom et Prénom / Name & surname"). */
function composedRenderings(n: Composed, c: FieldText, page?: FieldText[]): string[] {
  const order = wholeNameBox(c) ?? (page && signerBox(c, page) ? "given_first" : null) ?? (personByRole(c, page ?? [c]) ? "given_first" : null);
  const own = [c.label, plainName(c.name), plainName(c.id)].filter(Boolean).join(" ");
  // a business's whole name ("Full Name of Enterprise") is no person's, unless it names the person's role in it
  if (!order || (NAMES_BUSINESS.test(own) && !PERSON_ROLE.test(own) && !BUSINESS_PERSON.test(own))) return [];
  // nor is another person's: a box for a shareholder's or a secretary's name takes no director's parts
  if (!sameRole(ownWords(c), ownerOf(n.fields[0]))) return [];
  const given = [n.given, n.middle].filter(Boolean).join(" ");
  const out = [order === "last_first" ? `${n.family}, ${given}` : order === "family_first" ? `${n.family} ${given}` : `${given} ${n.family}`];
  if (order === "family_first" && WHOLE_NAME.test(own.replace(new RegExp(FAMILY_FIRST_WHOLE.source, "giu"), " "))) out.push(`${given} ${n.family}`);
  return out;
}

/** What a recorded step that typed a name approved in parts types now (run.ts replay), or null: the name whole, or the
 *  name with the position it is signed in. */
export function composedValue(p: Payload, field: string, part: Part, c: FieldText, page?: FieldText[], site?: string): string | null {
  if (part === "name_position") return namePositions(p, c, page ?? [c], site).find((x) => x.label === field)?.values[0] ?? null;
  if (part !== "name_whole") return null;
  const n = composedNames(p).find((x) => x.label === field);
  return n ? composedRenderings(n, c, page)[0] ?? null : null;
}

/** The approved fields a value was typed for: the parts of a name typed whole (with the position, where it was typed
 *  after it), else the field itself. */
export const composedFields = (p: Payload, field: string) =>
  composedNames(p).find((x) => x.label === field)?.fields ?? namePositionFields(p).find((x) => x.label === field)?.fields ?? [field];

// A box that asks for a person's name and then the position they sign in ("le nom et prénom, la qualité du
// signataire", "Printed name and title"): the position word comes after the name's, so a "Title and full name" box, whose
// title is Mr or Ms, is not one.
function namePositionBox(c: FieldText): boolean {
  if (c.tag === "select" || /^(radio|checkbox|date)$/i.test(c.type ?? "")) return false;
  const own = bare(c.label) || said(c);
  const n = own.search(NAME_LABEL), q = own.search(POSITION_BOX);
  return n >= 0 && q > n && !NAMES_BUSINESS.test(own);
}
const HONORIFIC = /^(mr|mrs|ms|miss|mx|dr|prof|sir|dame|m|mme|mlle|sr|sra|srta|herr|frau)\.?$/i;
/** Each name approved in parts with the one approved position of the same person ("Director's position"). */
function namePositionFields(p: Payload): { label: string; fields: string[]; n: Composed; position: string }[] {
  return composedNames(p).flatMap((n) => {
    const owner = ownerOf(n.fields[0]);
    const pos = (p.fields ?? []).filter((f) => POSITION_BOX.test(f.label.en) && f.value.trim() && !HONORIFIC.test(f.value.trim()) && !NAME_LABEL.test(f.label.en) && sameRole(f.label.en, owner) && rolesIn(f.label.en).size === rolesIn(owner).size);
    return pos.length === 1 ? [{ label: `${n.label} + ${pos[0].label.en}`, fields: [...n.fields, pos[0].label.en], n, position: pos[0].value.trim() }] : [];
  });
}
/** The ways a name and its position are written in one box that asks for both: the name as the box writes it, a comma,
 *  and the position in the box's language (as approved, where the box is in English). */
function namePositions(p: Payload, c: FieldText, page: FieldText[] = [c], site?: string): { label: string; fields: string[]; values: string[] }[] {
  if (!namePositionBox(c)) return [];
  return namePositionFields(p).flatMap((x) => {
    const names = composedRenderings(x.n, c, page);
    const positions = boxLangs(c, site).length ? positionRenderings(x.position, c, site) : [x.position];
    const values = names.flatMap((nm) => positions.map((ps) => `${nm}, ${ps}`));
    return values.length ? [{ label: x.label, fields: x.fields, values }] : [];
  });
}

/** Whether a value approved as one part of a name may go in this box: a box for that part, or a box that says nothing of
 *  names. Never a box for another part, nor one for the whole name where the rest of the name is approved too. */
function partFits(label: string, c: FieldText, page: FieldText[], p?: Payload): boolean {
  const part = labelNamePart(label);
  if (!part) return true;
  const np = namePart(c, page);
  if (np) return PART_BOXES[part].includes(np);
  // a box that asks for a name and names no part ("Owner(s) Name(s):", "Navn:", "Tour Operator Name :") takes no part
  // alone of a name approved in parts: the rest of it is approved too, so the part alone is half a name
  return !((wholeNameBox(c) || roleNameBox(c) || personByRole(c, page) || boxKinds(c).has("name")) && p && composedNames(p).some((x) => x.fields.includes(label)));
}
/** A box for a person's whole name by the role or the papers it names ("Name of Director/Manager/Owner", "Name as in
 *  passport"), where it names no part of the name. */
function roleNameBox(c: FieldText): boolean {
  const own = ownWords(c);
  return NAME_LABEL.test(own) && PERSON_ROLE.test(own) && !ENTITY_KIND.test(own) && !boxOf(c);
}
// a person who deals with the agency for the business ("Contact person", "Personne responsable", "Ansprechpartner")
const CONTACT_PERSON = /(?<![\p{L}])(contact person|responsible person|person (in charge|responsible)|personne (de contact|responsable)|persona (de contacto|responsable)|ansprechpartner\p{L}*|contactpersoon|kontaktperson|kontaktn[íi] osoba|osoba kontaktowa|контактное лицо|контакт лице|лице за контакт)(?![\p{L}])/iu;
/** A box for a person's whole name that names no part and no order, by the person it names ("Director Name", "Applicant's
 *  Name", "2. Contact Person:") or by the heading just above it ("Details of applicant", then "Name"): it takes a name
 *  approved in parts, joined given names first, as "Full name" does. Not a box for a business's name, a name other than
 *  today's ("Former name"), or a part of a name. */
function personByRole(c: FieldText, page: FieldText[]): boolean {
  if (c.tag === "select" || /^(date|radio|checkbox)$/i.test(c.type ?? "")) return false;
  const own = ownWords(c), label = bare(c.label);
  if (NAME_NOT.test(own) || NAMES_BUSINESS.test(own) || ENTITY_KIND.test(own) || TRADE_NAME.test(own) || namePart(c, page)) return false;
  if (CONTACT_PERSON.test(own)) return true;
  if (!NAME_LABEL.test(own)) return false;
  const at = indexIn(c, page);
  // a role only a person fills ("Director", "Représentant légal") says it; one a company may fill too ("Applicant",
  // "Owner") says it only where the business's own name has a box of its own nearby, so the role is someone else's
  const forPerson = (t: string) => PERSON_ROLE.test(t) || (BUSINESS_PERSON.test(t) && businessBoxNear(page, at));
  if (forPerson(own)) return true;
  // a bare "Name" just under a heading for a person ("Details of applicant", then "Name")
  if (at < 1 || !/^\s*(\d+[.)]?\s*)?(names?|nom|nombre|nome|naam)\s*$/iu.test(label)) return false;
  const head = said(page[at - 1]);
  return forPerson(head) && !NAMES_BUSINESS.test(head) && !ENTITY_KIND.test(head) && !NAME_NOT.test(head) && !NAME_LABEL.test(head);
}
/** Whether a box for the business's own name stands within six boxes of this one on the page ("Business Name",
 *  "Proposed corporate name"). A name it trades under ("Doing Business As") is no such box: the applicant may be the
 *  company still (Palau's "Applicant(s) Name" over "Doing Business As (dba)"). */
function businessBoxNear(page: FieldText[], at: number): boolean {
  if (at < 0) return false;
  return page.some((x, i) => { const t = ownWords(x);
    return i !== at && Math.abs(i - at) <= 6 && (LEGAL_NAME_BOX.test(t) || ORG_NAME_WORDS.test(t)) && !TRADE_NAME.test(t) && !PERSON_ROLE.test(t) && !BUSINESS_PERSON.test(t); });
}
// the people a business has, each by one stem, so a box for one takes no other's name ("Shareholder Name" and the
// director's given and family names); a role any of them may fill (applicant, contact, representative) is not one
// (a director, a manager and an owner are one person often enough that a box for one takes the other's name: the
// approved director of a small company runs and owns it, as "Full name of enterprise owner" takes the director's)
const ROLE_STEMS: [string, RegExp][] = [
  ["head", /(?<![\p{L}])(directors?|dirigeant\p{L}*|administrat\p{L}*|direktor\p{L}*|bestuurder\p{L}*|geschäftsführer\p{L}*|geschaftsfuhrer\p{L}*|amministrator\p{L}*|managers?|g[ée]rant\p{L}*|gerente\p{L}*|(?<!beneficial\s)owners?|proprietors?|propri[ée]taires?|propietari[oa]s?|inhaber\p{L}*|eigent[üu]mer\p{L}*)(?![\p{L}])/iu],
  ["secretary", /(?<![\p{L}])(secretar\p{L}*|secr[ée]taire\p{L}*|sekret[äa]r\p{L}*)(?![\p{L}])/iu],
  ["shareholder", /(?<![\p{L}])(shareholders?|stockholders?|actionnaires?|accionistas?|acionistas?|gesellschafter\p{L}*|aandeelhouder\p{L}*|azionist\p{L}*)(?![\p{L}])/iu],
  ["partner", /(?<![\p{L}])(partners?|associ[ée]s?|socios?|s[óo]cios?)(?![\p{L}])/iu],
  ["trustee", /(?<![\p{L}])(trustees?|fiduciaires?)(?![\p{L}])/iu],
  ["beneficial owner", /(?<![\p{L}])(beneficial owners?|b[ée]n[ée]ficiaires? effecti\p{L}*|beneficiari\p{L}* (final|efectiv)\p{L}*|wirtschaftlich berechtigt\p{L}*)(?![\p{L}])/iu],
];
const rolesIn = (t: string) => new Set(ROLE_STEMS.filter(([, r]) => r.test(t)).map(([k]) => k));
/** Whether a box's words and a person's label name no two different roles: either names none, or they share one. */
function sameRole(box: string, owner: string): boolean {
  const a = rolesIn(box), b = rolesIn(owner);
  return !a.size || !b.size || [...a].some((k) => b.has(k));
}
/** Whether a box asks for a person's name, so that no company's name goes in it: a part of a name ("Презиме", "Prénom"),
 *  a name with a surname ("Nombre y Apellido", "Surname, First, Middle"), one by a person's role or papers, a contact
 *  person's, or a whole
 *  name just under a heading for directors. A box that offers a company's name too ("NOM (ou raison sociale)") is not. */
function personNameBox(c: FieldText, page: FieldText[]): boolean {
  const own = ownWords(c);
  // the signatory's name, even where it says it is asked of legal persons ("Pour les personnes morales mentionner le nom
  // et prénom, la qualité du signataire" on Mayotte's grant form)
  if (SIGNER_WORDS.test(own) && wholeNameBox(c) && !NAMES_BUSINESS.test(own)) return true;
  // and a surname asked of someone who runs the company, though the box names the company it runs ("Фамилия, собственное
  // имя, отчество ... руководителя юридического лица" on Belarus's trade register notice; blind world set 8)
  if (FAMILY.test(own) && PERSON_ROLE.test(own) && !NAMES_BUSINESS.test(own)) return true;
  if (ENTITY_KIND.test(own) || NAMES_BUSINESS.test(own)) return false;
  if (namePart(c, page) || LAST_FIRST.test(own) || FAMILY.test(own) || roleNameBox(c)) return true;
  // a contact person is a person ("2. Contact Person:", "Ansprechpartner")
  if (CONTACT_PERSON.test(own) && !NAME_NOT.test(own)) return true;
  const at = indexIn(c, page);
  // a bare "Name" right under a signature is the signer's ("توقيع مالك المنشأة:" then "الاسم:" on Saudi Arabia's SFDA form)
  if (at > 0 && BARE_NAME.test(bare(c.label)) && SIGN_BOX.test(said(page[at - 1])) && !NAME_LABEL.test(said(page[at - 1]))) return true;
  if (!wholeNameBox(c)) return false;
  // a whole name made of a person's parts ("Nom et prénom(s)", "Т.А.Ә.", "Print name"), not only a "Full name"
  if (declarantBox(c) || !COMPLETE_ONLY.test(own)) return true;
  if (at > 0 && PERSON_ROLE.test(said(page[at - 1]))) return true;
  // or whoever signs: a "Full Name" with a position and a signature after it (Kiribati's VAT return), or just after a
  // declaration with a signature after it (Nauru's business tax return). A company signs nothing
  return signerBox(c, page) || (at > 0 && DECLARE.test(said(page[at - 1])) && page.slice(at + 1, at + 3).some((x) => SIGN_BOX.test(said(x))));
}
// a box that is only the word for a name, in any language ("Name:", "Nom", "الاسم:", "Имя")
const BARE_NAME = /^\s*(\d+[.)]?\s*)?(names?|nom|nombre|nome|naam|navn|namn|nimi|imi[ęe]|име|имя|ім'я|الاسم|اسم|الإسم|إسم)\s*[:：]?\s*$/iu;
// a declaration's words: "DECLARATION: I declare that the particulars on this form are true and correct."
const DECLARE = /(?<![\p{L}])(declarations?|(i|we) (hereby |do hereby )?(declare|certify|affirm)|d[ée]claration|je (d[ée]clare|certifie)|declaraci[óo]n|declaro|erkl[äa]rung|verklaring)(?![\p{L}])|إقرار|أقر|تعهد/iu;
const PART_BOXES: Record<NameOf, NamePart[]> = { given: ["name_given", "name_given_middle"], middle: ["name_middle", "name_initial"], family: ["name_family"] };

// ---------------------------------------------------------------- addresses
// Agency forms split a US address into boxes: the street (or line 1 and line 2, or its number, name and type), the
// suite or apartment, the city, state, ZIP and country, or join some of them ("City, state, and ZIP code"). Each box
// takes its part of the approved one-line address, as it stands there; a box for a county, a direction, a province or a
// foreign address takes nothing from it. A box whose words name no part is left to the old rule (guards.ts).

export const STATES: Record<string, string> = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming", PR: "Puerto Rico" };

/** "street, city, ST 12345" → its parts; null for anything else. */
export function addressParts(line: string): { street: string; city: string; state: string; zip: string } | null {
  const m = line.trim().match(/^(.+?),\s*([^,]+?),\s*([A-Za-z]{2})\.?\s+(\d{5}(?:-\d{4})?)$/);
  if (!m || !STATES[m[3].toUpperCase()]) return null;
  return { street: m[1].trim(), city: m[2].trim(), state: m[3].toUpperCase(), zip: m[4] };
}

export type AddrPart = "addr_whole" | "addr_locality" | "addr_street" | "addr_line1" | "addr_unit" | "addr_number" | "addr_name" | "addr_name_type" | "addr_type" | "addr_city" | "addr_state" | "addr_zip" | "addr_state_zip" | "addr_city_state" | "addr_city_state_zip" | "addr_city_zip" | "addr_country";
export type UsAddress = { street: string; line1: string; unit?: string; unitKind?: string; unitId?: string; number?: string; name?: string; type?: string; city: string; state: string; zip: string };

// the country as a word; "US" only where the box asks for a code, or picks from a list
const US_NAMES = ["United States", "USA", "United States of America", "U.S.A."];
const UNIT = /^(.*?\S)(?:\s*,\s*|\s+)((suite|ste\.?|apt\.?|apartment|unit|room|rm\.?|floor|bldg\.?|building|#)\s*(#?\s*(?:(?=[\p{L}\p{N}-]*\p{N})[\p{L}\p{N}-]+|\p{L})))$/iu;
const STREET_TYPE = W("street|st|avenue|ave|av|road|rd|boulevard|blvd|drive|dr|lane|ln|court|ct|place|pl|way|terrace|ter|circle|cir|parkway|pkwy|highway|hwy|square|sq|trail|trl|plaza|plz|alley|aly|loop|path|pike|row|walk|crossing|xing|point|pt|ridge|expressway|expy|freeway|fwy|turnpike|tpke|causeway|cswy");
const DIRECTION = /^(n|s|e|w|ne|nw|se|sw|north|south|east|west|northeast|northwest|southeast|southwest)\.?$/i;
const unitKindOf = (w: string) => { const x = w.toLowerCase().replace(/\.$/, ""); return x === "ste" ? "suite" : x === "apartment" ? "apt" : x === "rm" ? "room" : x === "bldg" ? "building" : x; };

/** A US address on one line ("500 Main St, Suite 200, San Francisco, CA 94103", optionally ending ", USA"), with its
 *  street split where that is certain: the suite or apartment at its end, and the house number, street name and type. */
export function usAddressOf(line: string): UsAddress | null {
  const a = addressParts(line.trim().replace(/,\s*(USA|U\.S\.A\.?|US|U\.S\.?|United States( of America)?)\.?$/i, ""));
  if (!a) return null;
  const out: UsAddress = { ...a, line1: a.street };
  const u = a.street.match(UNIT);
  if (u && /\p{N}/u.test(u[1])) { out.line1 = u[1].replace(/,$/, "").trim(); out.unit = u[2]; out.unitKind = unitKindOf(u[3]); out.unitId = u[4].replace(/^#\s*/, ""); }
  const m = out.line1.match(/^(\d+[A-Za-z]?(?:[-/]\d+[A-Za-z]?)?)\s+(.+)$/);
  if (m) {
    out.number = m[1];
    const w = m[2].split(/\s+/);
    // "500 N Main St" or "500 Main St NW": the number, but no street name, since the form's boxes for the direction vary
    if (!DIRECTION.test(w[0]) && !DIRECTION.test(w[w.length - 1])) {
      if (w.length >= 2 && STREET_TYPE.test(w[w.length - 1]) && new RegExp(`^${STREET_TYPE.source}\\.?$`, "iu").test(w[w.length - 1])) { out.name = w.slice(0, -1).join(" "); out.type = w[w.length - 1]; }
      else out.name = m[2];
    }
  }
  return out;
}

// ---- addresses outside the US
// An approved address that ends with its country ("10 Downing Street, London SW1A 2AA, United Kingdom") is read the same
// way, with that country's postcode and, where its addresses carry one, its province or state: the street (and any flat,
// level or suite), the city, the region and the postcode, each as it is written there.

/** One address on one line, in the US or elsewhere: `state` is the region as the address writes it ("ON", "Karnataka")
 *  and `zip` its postcode; `tail` is the city, region and postcode as written ("Toronto, ON M5R 2A5"). */
export type Addr = UsAddress & { country: string; countryText: string; regionName: string; tail: string; unitFirst?: boolean; locality?: string };

const CA_REGIONS: Record<string, string> = { AB: "Alberta", BC: "British Columbia", MB: "Manitoba", NB: "New Brunswick", NL: "Newfoundland and Labrador", NS: "Nova Scotia", NT: "Northwest Territories", NU: "Nunavut", ON: "Ontario", PE: "Prince Edward Island", QC: "Quebec", SK: "Saskatchewan", YT: "Yukon" };
const AU_REGIONS: Record<string, string> = { NSW: "New South Wales", VIC: "Victoria", QLD: "Queensland", SA: "South Australia", WA: "Western Australia", TAS: "Tasmania", NT: "Northern Territory", ACT: "Australian Capital Territory" };
const IN_REGIONS = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];
const JP_REGIONS = ["Hokkaido", "Aomori", "Iwate", "Miyagi", "Akita", "Yamagata", "Fukushima", "Ibaraki", "Tochigi", "Gunma", "Saitama", "Chiba", "Tokyo", "Kanagawa", "Niigata", "Toyama", "Ishikawa", "Fukui", "Yamanashi", "Nagano", "Gifu", "Shizuoka", "Aichi", "Mie", "Shiga", "Kyoto", "Osaka", "Hyogo", "Nara", "Wakayama", "Tottori", "Shimane", "Okayama", "Hiroshima", "Yamaguchi", "Tokushima", "Kagawa", "Ehime", "Kochi", "Fukuoka", "Saga", "Nagasaki", "Kumamoto", "Oita", "Miyazaki", "Kagoshima", "Okinawa"];
const REGIONS: Record<string, Record<string, string>> = { US: STATES, CA: CA_REGIONS, AU: AU_REGIONS, IN: Object.fromEntries(IN_REGIONS.map((n) => [n, n])), JP: Object.fromEntries(JP_REGIONS.map((n) => [n, n])) };
/** [code, name] for a region of this country written either way, or null. */
const regionOf = (country: string, w: string): [string, string] | null => {
  const t = REGIONS[country];
  if (!t) return null;
  const x = w.trim().replace(/\.$/, "").toLowerCase().replace(country === "JP" ? /[- ](to|fu|ken)$/ : /$^/, "");
  for (const [k, n] of Object.entries(t)) if (k.toLowerCase() === x || n.toLowerCase() === x || (country === "CA" && k === "QC" && x === "québec")) return [k, n];
  return null;
};

// each country's postcode as its post office writes it; elsewhere, a short code with a digit in it
const POST: Record<string, string> = {
  US: "\\d{5}(?:-\\d{4})?", CA: "[A-Z]\\d[A-Z] ?\\d[A-Z]\\d", GB: "[A-Z]{1,2}\\d[A-Z\\d]? ?\\d[A-Z]{2}", IE: "[A-Z]\\d[\\dW] ?[A-Z\\d]{4}",
  NL: "\\d{4} ?[A-Z]{2}", PL: "\\d{2}-\\d{3}", PT: "\\d{4}-\\d{3}", BR: "\\d{5}-?\\d{3}", JP: "\\d{3}-?\\d{4}", SE: "\\d{3} ?\\d{2}", CZ: "\\d{3} ?\\d{2}", SK: "\\d{3} ?\\d{2}", GR: "\\d{3} ?\\d{2}", IL: "\\d{7}",
  IN: "\\d{3} ?\\d{3}", SG: "\\d{6}", CN: "\\d{6}", RU: "\\d{6}",
  // countries with no postcodes: a number in an address there is a house's, a street's or a district's ("Al Barsha 2")
  ...Object.fromEntries(["AE", "QA", "HK", "MO", "AG", "BS", "BZ", "DM", "GD", "KN", "LC", "VC", "FJ", "KI", "NR", "SB", "TO", "TV", "VU", "TK", "NU", "CK", "YE", "SY", "ZW", "UG", "RW", "BW", "ML", "TG", "BJ", "BF", "GH", "GM", "SL", "SR", "GY", "AW", "CW", "BO"].map((k) => [k, "(?!)"])),
  ...Object.fromEntries(["AU", "NZ", "ZA", "AT", "CH", "BE", "DK", "NO", "HU", "LU", "PH", "CY", "SI", "BG"].map((k) => [k, "\\d{4}"])),
  ...Object.fromEntries(["DE", "FR", "ES", "IT", "MX", "FI", "TR", "MY", "ID", "TH", "KR", "UA", "EE", "HR", "LT"].map((k) => [k, "\\d{5}"])),
};
// with the digit in the code itself: "Al Barsha 2" is a district, not the postcode "Al" (bug hunt, Dec 7)
const ANY_POST = "(?=[A-Z\\d]{0,5}\\d|[A-Z\\d]{2,6}[ -][A-Z\\d]{0,3}\\d)[A-Z\\d]{2,6}(?:[ -][A-Z\\d]{2,4})?";

// countries by name, in the languages forms are written in, and as people write them
const NAME_LANGS = ["en", "fr", "de", "es", "pt", "it", "nl", "ja", "zh"];
const ALIASES: Record<string, string> = { uk: "GB", "u.k.": "GB", "great britain": "GB", britain: "GB", england: "GB", scotland: "GB", wales: "GB", "northern ireland": "GB", usa: "US", "u.s.a.": "US", "u.s.": "US", us: "US", "united states of america": "US", america: "US", holland: "NL", "the netherlands": "NL", deutschland: "DE", "republic of ireland": "IE", "hong kong sar": "HK", "people's republic of china": "CN", "republic of korea": "KR", "south korea": "KR", "uae": "AE" };
let byName: Map<string, string> | null = null;
const foldName = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
export function countryCodeOf(name: string): string | null {
  if (!byName) {
    byName = new Map(Object.entries(ALIASES));
    for (const lang of NAME_LANGS) {
      const dn = new Intl.DisplayNames([lang], { type: "region", fallback: "none" });
      for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) {
        const code = String.fromCharCode(65 + i, 65 + j);
        // only a country's own code: not a group (EU), a placeholder (ZZ) or an old alias (UK for GB, FX for France)
        if (/^(AA|EU|EZ|UN|QO|ZZ|X.|Q[M-Z])$/.test(code) || Intl.getCanonicalLocales(`und-${code}`)[0] !== `und-${code}`) continue;
        const n = dn.of(code);
        if (n && n !== code) for (const k of [n.toLowerCase(), foldName(n)]) if (!byName.has(k)) byName.set(k, code);
      }
    }
  }
  const x = name.trim().replace(/\.$/, "").toLowerCase();
  return byName.get(x) ?? byName.get(foldName(x)) ?? null;
}
/** The country's name in a language ("Royaume-Uni"), or its code where the language has none. */
export const countryName = (code: string, lang = "en") => new Intl.DisplayNames([lang], { type: "region" }).of(code) ?? code;
// every country's ISO 3166 three-letter code, for a box that asks for that code
const ALPHA3: Record<string, string> = {};
const A3_SRC =
  "AF AFG AX ALA AL ALB DZ DZA AS ASM AD AND AO AGO AI AIA AQ ATA AG ATG AR ARG AM ARM AW ABW AU AUS AT AUT AZ AZE " +
  "BS BHS BH BHR BD BGD BB BRB BY BLR BE BEL BZ BLZ BJ BEN BM BMU BT BTN BO BOL BQ BES BA BIH BW BWA BV BVT BR BRA " +
  "IO IOT BN BRN BG BGR BF BFA BI BDI CV CPV KH KHM CM CMR CA CAN KY CYM CF CAF TD TCD CL CHL CN CHN CX CXR CC CCK " +
  "CO COL KM COM CG COG CD COD CK COK CR CRI CI CIV HR HRV CU CUB CW CUW CY CYP CZ CZE DK DNK DJ DJI DM DMA DO DOM " +
  "EC ECU EG EGY SV SLV GQ GNQ ER ERI EE EST SZ SWZ ET ETH FK FLK FO FRO FJ FJI FI FIN FR FRA GF GUF PF PYF TF ATF " +
  "GA GAB GM GMB GE GEO DE DEU GH GHA GI GIB GR GRC GL GRL GD GRD GP GLP GU GUM GT GTM GG GGY GN GIN GW GNB GY GUY " +
  "HT HTI HM HMD VA VAT HN HND HK HKG HU HUN IS ISL IN IND ID IDN IR IRN IQ IRQ IE IRL IM IMN IL ISR IT ITA JM JAM " +
  "JP JPN JE JEY JO JOR KZ KAZ KE KEN KI KIR KP PRK KR KOR KW KWT KG KGZ LA LAO LV LVA LB LBN LS LSO LR LBR LY LBY " +
  "LI LIE LT LTU LU LUX MO MAC MG MDG MW MWI MY MYS MV MDV ML MLI MT MLT MH MHL MQ MTQ MR MRT MU MUS YT MYT MX MEX " +
  "FM FSM MD MDA MC MCO MN MNG ME MNE MS MSR MA MAR MZ MOZ MM MMR NA NAM NR NRU NP NPL NL NLD NC NCL NZ NZL NI NIC " +
  "NE NER NG NGA NU NIU NF NFK MK MKD MP MNP NO NOR OM OMN PK PAK PW PLW PS PSE PA PAN PG PNG PY PRY PE PER PH PHL " +
  "PN PCN PL POL PT PRT PR PRI QA QAT RE REU RO ROU RU RUS RW RWA BL BLM SH SHN KN KNA LC LCA MF MAF PM SPM VC VCT " +
  "WS WSM SM SMR ST STP SA SAU SN SEN RS SRB SC SYC SL SLE SG SGP SX SXM SK SVK SI SVN SB SLB SO SOM ZA ZAF GS SGS " +
  "SS SSD ES ESP LK LKA SD SDN SR SUR SJ SJM SE SWE CH CHE SY SYR TW TWN TJ TJK TZ TZA TH THA TL TLS TG TGO TK TKL " +
  "TO TON TT TTO TN TUN TR TUR TM TKM TC TCA TV TUV UG UGA UA UKR AE ARE GB GBR US USA UM UMI UY URY UZ UZB VU VUT " +
  "VE VEN VN VNM VG VGB VI VIR WF WLF EH ESH YE YEM ZM ZMB ZW ZWE";
const A3_LIST = A3_SRC.split(" ");
for (let i = 0; i < A3_LIST.length; i += 2) ALPHA3[A3_LIST[i]] = A3_LIST[i + 1];

// a flat, level or suite on its own ("Level 5", "Flat 12B", "Suite 300"), in the words other countries use for one too
// ("apto 72" in São Paulo, "Appt 4" in Lyon, "кв. 12" in Kyiv): an address with one was read as no address at all, so
// it went into "Country:" and "Postal Code:" boxes (blind world set 6, 2026-12-07)
const UNIT_SEG = /^((flat|level|floor|suite|ste\.?|unit|apt\.?|apartment|room|rm\.?|office|shop|oficina|of\.|depto\.?|dpto\.?|departamento|piso|local|apto\.?|apartamento|sala|conj\.?|conjunto|bloco|andar|appt\.?|appartement|interno|wohnung|whg\.?|lgh\.?|kv\.?|кв\.?|квартира|офис|despacho|puerta|#)\s*(#?\s*(?:(?=[\p{L}\p{N}-]*\p{N})[\p{L}\p{N}-]+|\p{L})))$/iu;
const UNIT_KIND: Record<string, string> = { ste: "suite", office: "suite", oficina: "suite", of: "suite", apartment: "apt", depto: "apt", dpto: "apt", departamento: "apt", rm: "room", bldg: "building", level: "floor", piso: "floor", local: "unit", apto: "apt", apartamento: "apt", appt: "apt", appartement: "apt", wohnung: "apt", whg: "apt", lgh: "apt", kv: "apt", "кв": "apt", "квартира": "apt", sala: "suite", conj: "suite", conjunto: "suite", "офис": "suite", despacho: "suite", andar: "floor" };
const NO_SEG = /^(?:no\.?|n[º°o]\.?|nr\.?|#)\s*(\d+[A-Za-z]?(?:[-/]\d+[A-Za-z]?)?)$/iu;
// a region that names itself ("Región Metropolitana", "Province of Bulacan", "Co. Galway", "Western Cape Province")
const REGION_SELF = /^(regi[oó]n|regione|provincia|province|prov\.|state of|estado de|estado|prefecture|co\.|county|comunidad|departamento de|oblast|canton)(?![\p{L}])|(?<![\p{L}])(region|province|prefecture|oblast)$/iu;
const unitKindOf2 = (w: string) => { const x = w.toLowerCase().replace(/\.$/, ""); return UNIT_KIND[x] ?? x; };

/** An address on one line: a US one as usAddressOf reads it, or one that ends with its country. Null when it can't be
 *  read one way only. */
/** An address the parts reader can't split still reads as an address, with its country, where its last part names one
 *  and two or more come before it ("Villa 14, Street 21b, Al Barsha 2, Dubai, United Arab Emirates", in a country with
 *  no postcodes): so it still goes in no box for a name, a phone or one part of an address. */
// The United Arab Emirates has no postcodes, and each emirate's main city bears its name: an address there ends in its
// emirate, and everything before it is the street, with any area in it ("Villa 14, Street 21b, Al Barsha 2, Dubai").
// The city is the emirate's, unless the line names one of the other towns just before it ("..., Al Ain, Abu Dhabi").
const EMIRATES = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"];
const AE_TOWNS = ["Al Ain", "Khor Fakkan", "Kalba", "Dibba Al Hisn", "Dibba Al Fujairah", "Ruwais", "Madinat Zayed", "Hatta", "Al Dhaid"];
const fold2 = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[-‐‑’'\s]+/g, " ").replace(/^(the )?emirate of /, "").trim();
function emirateAddress(segs: string[], countryText: string): Addr | null {
  const e = EMIRATES.find((n) => fold2(n) === fold2(segs[segs.length - 1] ?? ""));
  if (!e) return null;
  let rest = segs.slice(0, -1);
  let city = e;
  const prev = rest[rest.length - 1];
  const town = prev ? AE_TOWNS.find((n) => fold2(n) === fold2(prev)) : undefined;
  if (town || (prev && fold2(prev) === fold2(e))) { city = town ?? prev!; rest = rest.slice(0, -1); }
  // a city or an area alone is not an address: the street is still to be written
  if (!rest.length || rest.some((x) => EMIRATES.some((n) => fold2(n) === fold2(x)))) return null;
  const street = rest.join(", ");
  return { street, line1: street, city, state: e, zip: "", country: "AE", countryText, regionName: e, tail: segs.slice(rest.length).join(", ") };
}
function addressLike(v: string): { country: string } | null {
  const a = addressOf(v);
  if (a) return a;
  const segs = v.split(",").map((s) => s.trim()).filter(Boolean);
  const k = segs.length >= 3 ? countryCodeOf(segs[segs.length - 1]) : null;
  return k ? { country: k } : null;
}
export function addressOf(line: string): Addr | null {
  const us = usAddressOf(line);
  if (us) return { ...us, country: "US", countryText: line.trim().match(/,\s*(USA|U\.S\.A\.?|US|U\.S\.?|United States( of America)?)\.?$/i)?.[1] ?? "", regionName: STATES[us.state], tail: `${us.city}, ${us.state} ${us.zip}` };
  const segs = line.split(",").map((s) => s.trim()).filter(Boolean);
  const country = segs.length >= 3 ? countryCodeOf(segs[segs.length - 1]) : null;
  if (!country || country === "US") return null;
  const countryText = segs.pop()!;
  const ae = country === "AE" ? emirateAddress(segs, countryText) : null;
  if (ae) return ae;
  // the street: one segment, with any flat, level or suite on its own before or after it, and any house number on its own
  // before it ("No. 12, Jalan SS 2/24")
  let i = 0;
  while (i < segs.length && UNIT_SEG.test(segs[i])) i++;
  if (i < segs.length - 2 && NO_SEG.test(segs[i])) i++;
  if (i >= segs.length - 1) return null;
  i++;
  while (i < segs.length - 1 && UNIT_SEG.test(segs[i])) i++;
  const streetSegs = segs.slice(0, i), tailSegs = segs.slice(i), rest = tailSegs.slice();
  // the postcode: the last segment that is one, or starts or ends with one ("47300 Petaling Jaya, Selangor"), with the
  // place written beside it
  const P = POST[country] ?? ANY_POST;
  let post = "", pi = -1, attached = "", m: RegExpMatchArray | null;
  for (let k = rest.length - 1; k >= 0 && pi < 0; k--) {
    const sg = rest[k];
    if ((m = sg.match(new RegExp(`^(${P})$`, "i")))) { post = m[1]; pi = k; }
    else if ((m = sg.match(new RegExp(`^(.+?)\\s+(${P})$`, "i")))) { post = m[2]; attached = m[1]; pi = k; }
    else if ((m = sg.match(new RegExp(`^(${P})\\s+(.+)$`, "i")))) { post = m[1]; attached = m[2]; pi = k; }
  }
  // "Sydney NSW", "Milano MI", "São Paulo - SP": a place and its region's code
  const split = (x: string): [string, string] | null => {
    const t = x.match(/^(.+?)\s+[-–]?\s*(\S+)$/);
    return t && (regionOf(country, t[2]) || (!REGIONS[country] && /^[A-Z]{2}$/.test(t[2]))) ? [t[1], t[2]] : null;
  };
  // what's left: the city, the region where there is one, and any suburb before the city ("Rosebank, Johannesburg")
  let city = "", region = "", locality = "";
  if (pi < 0) {
    if (rest.length === 1) {
      const t = split(rest[0]);
      if (t && regionOf(country, t[1])) { city = t[0]; region = t[1]; }
      else if (regionOf(country, rest[0])) return null;
      else city = rest[0];
    } else if (rest.length === 2) {
      if (REGIONS[country] && !regionOf(country, rest[1])) return null;
      city = rest[0]; region = rest[1];
    } else if (rest.length === 3 && (REGION_SELF.test(rest[2]) || regionOf(country, rest[2]))) {
      // with no postcode, the order is clear only where the last part names itself a region
      locality = rest[0]; city = rest[1]; region = rest[2];
    } else return null;
  } else {
    let before = rest.slice(0, pi);
    const after = rest.slice(pi + 1);
    if (after.length > 1) return null;
    if (after.length) { if (REGIONS[country] && !regionOf(country, after[0])) return null; region = after[0]; }
    const self = before.filter((x) => REGION_SELF.test(x));
    if (self.length > 1 || (self.length && region)) return null;
    if (self.length) { region = self[0]; before = before.filter((x) => x !== self[0]); }
    if (attached) {
      const t = split(attached);
      if (regionOf(country, attached)) { if (region) return null; region = attached; }
      else if (t && !region) { city = t[0]; region = t[1]; }
      else city = attached;
    }
    if (!city) {
      let c = before.pop();
      if (c && !region && regionOf(country, c) && before.length) { region = c; c = before.pop(); }
      else if (c && !region) { const t = split(c); if (t) { c = t[0]; region = t[1]; } }
      if (!c) return null;
      city = c;
    }
    if (before.length > 1) return null;
    locality = before[0] ?? "";
  }
  const rk = region ? regionOf(country, region) : null;
  const units = streetSegs.filter((s) => UNIT_SEG.test(s)), main = streetSegs.filter((s) => !UNIT_SEG.test(s));
  const no = main.length === 2 ? main[0].match(NO_SEG) : null;
  if ((main.length !== 1 && !no) || units.length > 1) return null;
  const out: Addr = { street: streetSegs.join(", "), line1: main.join(", "), city, ...(locality ? { locality } : {}), state: rk ? rk[0] : region, zip: post, country, countryText, regionName: rk ? rk[1] : region, tail: tailSegs.join(", ") };
  if (units.length) { const u = units[0].match(UNIT_SEG)!; out.unit = u[1]; out.unitKind = unitKindOf2(u[2]); out.unitId = u[3].replace(/^#\s*/, ""); out.unitFirst = streetSegs.indexOf(units[0]) < streetSegs.indexOf(main[0]); }
  else {
    const u = main[0].match(UNIT);
    if (u && /\p{N}/u.test(u[1])) { out.line1 = u[1].replace(/,$/, "").trim(); out.unit = u[2]; out.unitKind = unitKindOf2(u[3]); out.unitId = u[4].replace(/^#\s*/, ""); }
  }
  // the house number before the street ("10 Downing Street"), on its own before it ("No. 12, Jalan SS 2/24") or after it
  // ("Friedrichstraße 123")
  if (no) { out.number = no[1]; out.name = main[1]; return out; }
  const nf = out.line1.match(/^(\d+[A-Za-z]?(?:[-/]\d+[A-Za-z]?)?)\s+(\D.*)$/u), nl = out.line1.match(/^(\D.*?)\s+(\d+[A-Za-z]?(?:[-/]\d+[A-Za-z]?)?)$/u);
  const nm = nf ? { number: nf[1], name: nf[2] } : nl ? { number: nl[2], name: nl[1] } : null;
  if (nm) {
    out.number = nm.number;
    const w = nm.name.split(/\s+/);
    if (!DIRECTION.test(w[0]) && !DIRECTION.test(w[w.length - 1])) {
      if (nf && w.length >= 2 && new RegExp(`^${STREET_TYPE.source}\\.?$`, "iu").test(w[w.length - 1])) { out.name = w.slice(0, -1).join(" "); out.type = w[w.length - 1]; }
      else out.name = nm.name;
    }
  }
  return out;
}

type AddrBox = "none" | "whole" | "street" | "line1" | "line2" | "unit" | "number" | "name" | "type" | "city" | "state" | "zip" | "state_zip" | "city_state" | "city_state_zip" | "city_zip" | "country";
const A_NOT = W("e-?mail|web ?site|website|web|url|ip|internet|phone|telephone|fax|ein|ssn|birth|born|citizenship|nationality|licen[cs]e|vehicle|plate|bank|account|signature|date|secretary of state|department of state|(file|filing|document|id|identification|registration|charter|entity|control|tax|employer)\\s*(number|num|no\\.?|nr\\.?|#)|(tax|state)\\s*id|(?<!(street|st|country|city|road|building|house)\\.? )name|(?<!(street|st)\\.? )title|staatsangehörigkeit(en)?|nationalität|geburt\\p{L}*|care of|c\\/o|latitude|longitude|area code|[ée]lectr[oó]ni\\p{L}*|elettroni\\p{L}*|elektroni\\p{L}*|courriel");
// "as filed with the Secretary of State", "on record with the Department of State", "on file with the agency": a clause
// after an address that says where it is registered
const A_FILED = /(?<![\p{L}])(as\s+|that\s+is\s+|currently\s+)?(filed|registered|recorded|listed|on\s+file|on\s+record|of\s+record)\s+(with|at|in|by)\s+(the\s+)?(\w+\s+){0,2}(secretary\s+of\s+state|department\s+of\s+state)('s)?(\s+(office|records?))?(?![\p{L}])/giu;
// "State of formation", "Country of citizenship", "Place of birth": not where the address is ("Address of residence" is)
const A_OF = /\b(state|country|city|county|place|province|jurisdiction|nation|town)\s+(of|where)\s+(the\s+)?(it\s+was\s+|it\s+is\s+|you\s+were\s+)?(birth|born|incorporat\w*|formation|formed|organi[sz]\w*|citizenship|nationality|residence|domicile|issu\w*|registration|origin|licen[cs]\w*)\b/i;
// a box only for an address outside the US: "(Mexico only)", "Country (if outside USA)", "For a U.S. address, leave blank"
const A_NON_US = /\boutside (of )?(the )?(usa|u\.?\s?s\.?(a\.?)?|united states)(?![\p{L}])|\bfor (a |an )?(u\.?\s?s\.?|united states|domestic)(?![\p{L}])[\p{L}\s]{0,20},?\s*leave (it |this )?blank|\bleave (it |this )?blank (for|if) (a |an )?(u\.?\s?s\.?|united states|domestic)(?![\p{L}])|\b(mexico|canada|international|foreign|non-?u\.?s\.?)\b[\p{L}\s]{0,30}\bonly\b|\bonly (for|if) (a |an )?(foreign|international|non-?u\.?s)/iu;
// "State/Foreign Country", "ZIP/Foreign postal code": the foreign alternative is not this address's box
const FOREIGN_ALT = /\b(foreign|non-?u\.?s\.?)\s+[\p{L}\s]*(\s*\/\s*[\p{L}\s]*)*/giu;
const A_COUNTY = W("county|counties|parish|borough|township|municipality|village|condado|comté");
// a district, taluka or post office: a place a one-line address doesn't name; on its own, the box takes nothing
const A_DISTRICT = W("district|taluka|tehsil|mandal|post ?office(?! ?box)|colonia|bairro|barrio|municipio|alcald[ií]a|delegaci[oó]n|neighbou?rhood|район|микрорайон|мкр-?н?\\.?|район\\p{L}*|село|поселок|посёлок|аул|кишлак|селище");
const A_DIRECTION = W("direction|dir|pre-?directional|post-?directional|street prefix|prefix");
const A_ZIP = W("zip|zip ?code|zipcode|zip\\+4");
const A_POSTAL = new RegExp(`${W("postal(?! ?(address|addr))|postal code|postcode|post code|poskod|street code|código postal|codigo postal|code postal|c\\. ?postal|postleitzahl|plz|cep|eircode|cod po[sşș]tal|codice postale|kod pocztowy|postnummer|postinumero|ir[áa]ny[íi]t[óo]sz[áa]m|pin ?code|pincode|pin(?= ?[\\/／] ?zip)|почтов\\p{L}* индекс|поштов\\p{L}* індекс|индекс|індекс").source}|〒|郵便番号`, "iu");
const A_FOREIGN = W("foreign|non-?u\\.?s\\.?|abroad|overseas");
const A_PROVINCE = W("province|provincia|prov|prefecture|territory|territoire|canton|oblast|область|регион|край|облыс\\p{L}*");
const A_STATE = W("state|estado|état|etat|bundesland|uf|negeri");
const A_COUNTRY = new RegExp(`${W("country|país|pais|pays|staat|paese|kraj|orsz[áa]g|zem[ěe]|valtio|[ţț]ar[ăa]\\p{L}*|χώρα|страна|държава|країна").source}|所在国|国名|國家|国家`, "iu");
const A_CITY = W("city|town|post ?town|suburb|ciudad|ville|stadt|ort|locality|localidade?|población|poblacion|commune|comuna|cidade|città|citta|bandar|localit\\p{L}*|miejscowo\\p{L}*|ora[șş]\\p{L}*|город|населенн\\p{L}* пункт|населённ\\p{L}* пункт|місто|населен\\p{L}* пункт");
// a suburb or municipality inside a city ("Suburb or RD", "Comuna"): it takes the address's suburb, where it names one
const SUBURB = W("suburb|comuna|commune|locality|localidad");
const TOWN = W("city|town|post ?town|ciudad|ville|stadt|cidade|città|citta|bandar|place");
const A_NUMBER_NAME = /number,?\s*(and\s+)?(street|name)|(street|house) (number|no\.?) and (street |name)|\bno\.?,?\s*(and\s+)?street|\b(street|road) name and (house )?(number|no\b)/i;
const A_NUMBER = new RegExp(`\\b(street|house|civic|building|bldg|property|premises|st\\.?)\\s*(name\\s*\\/\\s*)?(number|num|no\\.?|nbr|#)|${W("hausnummer|hausnr\\.?|n[úu]mero exterior|num\\.? ext\\.?|no\\.? ext\\.?").source}`, "iu");
// a building's name or its number, in one box (UK forms): "Building name or number", "House number/name"
const NAME_OR_NUMBER = /\b(building|house|property|premises|flat)\s+(?:name\s*(?:\/|or|and\/or)\s*(?:number|no\.?)|(?:number|no\.?)\s*(?:\/|or|and\/or)\s*name)\b/gi;
const A_NUMBER_ALONE = /^(number|num|nbr|no\.?|n[º°o]\.?|#|numéro|numero|número|nummer|nr\.?|num[ăa]r(ul)?|numer)$/iu;
const A_TYPE = /\b(street|st\.?|road)\s*(title|type|suffix|designat\w*)/i;
const A_NAME = /\b(street|st\.?|road)\s*name|name of (the )?street/i;
const A_LINE2 = /\b(address|addr|street)\s*(line\s*)?(2|two)\b|\baddr(ess)?2\b|\bline\s*(2|two)\b|second line|address continued/i;
const A_LINE1 = /\b(address|addr|street)\s*(line\s*)?(1|one)\b|\baddr(ess)?1\b|\bline\s*(1|one)\b|first line/i;
const A_UNIT = new RegExp(`\\b(suite|ste|apt|apartment|unit|room|rm|floor)\\b|\\bapt\\.|#|${W("flat|level|block|appartement|app\\.|bureau|étage|etage|piso|puerta|depto|departamento|interior|wohnung|b[âa]timent|edificio|geb[äa]ude").source}`, "iu");
// a seat that is a place, not an address: the Dutch zetel, the German Sitz, a "registered seat"
const A_SEAT = new RegExp(`${W("zetel|sitz").source}|\\b(statutory|registered|corporate)\\s+seat\\b`, "iu");
// "in home country", "of the country of incorporation": the address is the box's, the country only says where
const A_IN_COUNTRY = /\b(in|of|within)\s+(the\s+|its\s+|their\s+|your\s+)?(home\s+|own\s+|origin\s+)?country\b/i;
// a street's own words, not "address"
const STREET_WORD = W("street|road|straße|strasse|rue|voie|calle|rua|logradouro|avenue|lane|strada|ulica|utca|straat|улица|проспект|вулиця");
const A_STREET = W("street|road|address|addr|domicilio|dirección|direccion|adresse|endereço|indirizzo|anschrift|straße|strasse|rue|voie|calle|rua|logradouro|alamat|strada|ulica|utca|straat|улица|ул\\.|проспект|адрес|вулиця|адреса");
// "Address (incl. Eircode)", "Address including postcode": the whole address in one box
const INCL_POST = /\b(incl\.?|including|with)\s+(the\s+|your\s+)?(eircode|postcode|post code|postal code|zip|zip code|pin code)\b/i;
const UNIT_WORDS: [RegExp, string][] = [[W("suite|ste|bureau|office|oficina|of\\.|local"), "suite"], [W("apt|apartment|appartement|app|depto|departamento|wohnung|puerta"), "apt"], [W("flat"), "flat"], [W("unit|interior"), "unit"],
  [W("room|rm"), "room"], [W("floor|level|étage|etage|piso"), "floor"], [W("bldg|building|block|b[âa]timent|edificio|geb[äa]ude"), "building"]];
// a suite, an apartment, a flat, a unit and "#" are one kind of box to a clerk; a floor, a room and a building are not
const UNIT_LIKE = new Set(["suite", "apt", "unit", "#", "flat"]);
// the words of a unit box in English; a box in another language ("Appartement ou bureau") takes the number alone
const UNIT_EN = W("suite|ste|office|apt|apartment|flat|unit|room|rm|floor|level|bldg|building|block");
// the number of the unit, asked for by name: "Apt. Number", "Suite/Apt #", "Flat No."
const UNIT_NO = /\b(suite|ste|apt|apartment|unit|room|rm|flat|floor)\.?\s*(number|num|no\.?|nbr|nr\.?|#)|#/i;

const ownLabel = (c: FieldText) => {
  const b = bare(c.label ?? "");
  const t = /[\p{L}〒]/u.test(b) ? b : /[\p{L}〒]/u.test(c.label ?? "") ? (c.label ?? "").replace(/[()[\]:：*]/g, " ") : [plainName(c.name), plainName(c.id)].filter(Boolean).join(" ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\-.]/g, " ");
  return t
    // "Place, for the UK this will be your town and county": an example for one country, not the box's part
    .replace(/,?\s*for (the |a |an )?[^,]{1,30}?,?\s*this (will be|is|would be) (your|the) [^,]*$/iu, "")
    // "State business address in Ireland": an instruction, not a state; "in this State": where, not which part
    .replace(/^state\s+(?=(the|your|its|their|a|an|full|complete|business|registered|principal|trading|company|home|postal|mailing|residential|physical|office|address)\b)/i, "")
    .replace(/\b(in|within)\s+(this|the)\s+state\b/gi, " ")
    .replace(/\s+/g, " ").trim();
};

/** Which part of an address this box takes, from its own words (and, for "Number" or "County/Region", the boxes beside
 *  it): null when they name no part of an address (the old rule then applies), "none" when the box is about an address
 *  but takes nothing from a US one (a county, a direction, a province, a foreign address, a state of formation),
 *  "whole" for one box that asks for the street, city, state and ZIP together. */
// a post office box's words: "P.O. Box", "Caixa postal", "Boîte postale", "Apartado de correos", "Postfach"
const PO_BOX = /(?<![\p{L}])(p\.? ?o\.? ?box|post office box|caixa postal|casilla (postal|de correos?)|apartado (postal|de correos)|bo[îi]te postale|postfach|postbus|casella postale|postboks|box number)(?![\p{L}])/iu;
export function addressBox(c: FieldText, page?: FieldText[]): AddrBox | null {
  const t0 = ownLabel(c);
  if (!t0) return null;
  const all0 = [c.label, c.hint].filter(Boolean).join(" ");
  if (A_NON_US.test(all0)) return "none";
  // "Building name or number", "House number or name", "Property name/number": the building's number (or its name)
  const t = t0.replace(FOREIGN_ALT, " ").replace(A_FILED, " ").replace(NAME_OR_NUMBER, "$1 number").replace(/\s+/g, " ").trim(), all = all0.replace(FOREIGN_ALT, " ").replace(A_FILED, " ");
  if (!/[\p{L}〒]/u.test(t.replace(/\b(if|a|an|the|or|and|see|instructions?)\b/gi, ""))) return "none";
  if (A_OF.test(t) || A_NOT.test(t)) return "none";
  // a post office box is no postcode and no street ("CAIXA POSTAL" beside "LOCALIDADE" on Angola's trademark form)
  if (PO_BOX.test(t) && !/\p{L}{3,}/u.test(t.replace(PO_BOX, " ").replace(/(?<![\p{L}])(or|and|ou|o|e|y|und|of|number|num|no|nr|n[º°o])(?![\p{L}])/giu, " "))) return "none";
  if (/^place$/i.test(t)) return "city";
  if (/poblaci[oó]n\s*(\/|o|or)\s*villa/iu.test(t)) return "none";
  if (A_STREET.test(t) && INCL_POST.test(all0)) return "whole";
  const others = () => (page ?? []).filter((x) => x !== c && !(c.selector && x.selector === c.selector)).map((x) => addressBox(x));
  // a street line that also lists an estate or a village names the street first ("Street／Estate／Lot／Village etc.")
  const streetFirst = (re: RegExp) => { const i = t.search(STREET_WORD), j = t.search(re); return i >= 0 && (j < 0 || i < j); };
  if (A_COUNTY.test(t) && !(A_CITY.test(t) && /village|municipal|township|borough/i.test(t)) && !streetFirst(A_COUNTY)) {
    // "County/Region" on a form with a country box and no state box (Companies House's): a US address's region is its
    // state; on any other form a county box takes nothing
    if (!/\bregion\b/i.test(t) || !page) return "none";
    const k = others();
    return k.includes("country") && !k.some((x) => x === "state" || x === "state_zip" || x === "city_state" || x === "city_state_zip") ? "state" : "none";
  }
  if (A_DIRECTION.test(t)) return "none";
  const city = A_CITY.test(t), state = A_STATE.test(t) || A_PROVINCE.test(t), zip = A_ZIP.test(t) || A_POSTAL.test(t);
  // "District", "Taluka/Block", "Post Office": a place a one-line address doesn't name ("District／City／Province／State／
  // Postal Code etc." lists it beside the parts it does name)
  if (A_DISTRICT.test(t) && !city && !state && !zip) return "none";
  // one box for all of it: "Street Address, City, State and Zip code", "Business Address (Street, City, State, Zip Code)"
  if ((A_STREET.test(t) || A_NUMBER_NAME.test(t)) && A_CITY.test(all) && (A_STATE.test(all) || A_ZIP.test(all) || A_POSTAL.test(all))) return "whole";
  if (city && state && zip) return "city_state_zip";
  if (state && zip) return "state_zip";
  if (city && state) return "city_state";
  // "Code postal et ville", "PLZ/Ort": the town and its postcode together
  if (city && zip) return "city_zip";
  if (A_ZIP.test(t)) return "zip";
  if (A_FOREIGN.test(t)) return "none";
  if (A_POSTAL.test(t)) return "zip";
  // a province or territory takes a region (renderings decide whose: a US address has states)
  if (state) return "state";
  // "Address of registered office in home country": an address box, not the country's
  // (with its accents off too, for a form that prints one wrong: "PAÌS")
  const tb = t.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");
  if ((A_COUNTRY.test(t) || A_COUNTRY.test(tb)) && !(A_STREET.test(t) && A_IN_COUNTRY.test(t))) return "country";
  if (city || A_SEAT.test(t)) return "city";
  if (A_NUMBER_NAME.test(t)) return "street";
  // "Building No./Flat No.": the flat's number, where the box names one
  if (A_NUMBER.test(t)) return UNIT_WORDS.some(([re, k]) => UNIT_LIKE.has(k) && re.test(t)) ? "unit" : "number";
  // "NUMBER" beside "STREET NAME", "Numéro" beside "Rue"
  if (A_NUMBER_ALONE.test(t)) return page && others().some((k) => k === "name" || k === "street") ? "number" : null;
  if (A_TYPE.test(t)) return "type";
  if (A_NAME.test(t)) return "name";
  if (A_LINE2.test(t)) return "line2";
  if (A_LINE1.test(t)) return "line1";
  if (A_STREET.test(t)) return "street";
  // a company's seat asked in one box, with no word for an address ("SIEGE SOCIAL", "Coordonnées du siège social",
  // "Место нахождения юридического лица"; blind world set 8): its whole address, as "Address" alone takes it
  if (SEAT_ADDRESS.test(t)) return "street";
  if (A_UNIT.test(t)) return "unit";
  return null;
}
const SEAT_ADDRESS = /(?<![\p{L}])(si[èe]ge social|si[èe]ge de l['’](entreprise|soci[ée]t[ée])|sede social|domicilio social|sede legale|место ?нахождени\p{L}*|местонахождени\p{L}*|юридический адрес)(?![\p{L}])/iu;

/** How the box asks for the state: as its two-letter code ("2-position alphabetic U.S. state postal code"), spelled
 *  out ("Do Not Abbreviate"), or either. */
function stateForm(c: FieldText): "code" | "name" | null {
  const all = [c.label, c.hint].filter(Boolean).join(" ");
  if (/\b(do not|don'?t|never)\s+abbreviate|\bno abbreviations?\b|\bspell(ed)? (it )?out\b|\bfull (state )?name\b/i.test(all)) return "name";
  if (/\b(2|two)[- ]?(letter|position|character|char)s?\b|\babbreviat(ion|ed)\b|\bstate (postal )?code\b|\bpostal abbreviation\b/i.test(all)) return "code";
  return null;
}

const STATE_SIDE: AddrBox[] = ["state", "state_zip", "city_state", "city_state_zip"];
// outside the US, the street goes in its own box only where the town has one too ("Address" beside "Postcode" alone
// takes more than the street)
const TOWN_SIDE: AddrBox[] = ["city", "city_state", "city_state_zip", "city_zip"];

// Words one country's forms use for its postcode or its places: a block of address boxes that uses them is for an
// address in that country. A postcode word counts where it is named first ("ZIP/Foreign postal code", "Zip / Postal
// Code"); a box that names a general one first ("Postal code/ZIP code", "C. Postal (ZIP)") or two countries' ("PIN/
// ZIPCODE") takes any country's, and so does its block when it has a country box.
const NATIONAL_POST: [RegExp, string[]][] = [
  [W("zip|zip ?code|zipcode|zip\\+4"), ["US"]], [W("eircode"), ["IE"]], [W("pin ?code|pincode|pin(?= ?[\\/／] ?zip)"), ["IN"]], [W("cep"), ["BR"]],
  [/〒|郵便番号/u, ["JP"]], [W("postleitzahl|plz"), ["DE", "AT", "CH", "LI"]], [W("poskod"), ["MY"]], [W("street code"), ["ZA"]],
];
const GENERAL_POST = W("postal|postal code|postcode|post code|código postal|codigo postal|code postal|c\\. ?postal|cod po[sşș]tal|codice postale|kod pocztowy|postnummer|postinumero|ir[áa]ny[íi]t[óo]sz[áa]m");
const NATIONAL_PLACE: [RegExp, string[]][] = [
  [W("suburb"), ["AU", "NZ", "ZA"]], [W("union territory|taluka|tehsil"), ["IN"]], [W("commune"), ["FR", "BE", "CH", "LU"]],
  [/都道府県|市区町村|\bprefecture\b/iu, ["JP"]], [W("bundesland"), ["DE", "AT"]], [W("colonia|alcald[ií]a"), ["MX"]], [W("bairro"), ["BR"]],
  [W("comuna"), ["CL"]], [W("negeri|bandar|alamat"), ["MY"]],
];

// The country a site's address is for, from its own domain: a country's domain (revenue.ie, ird.govt.nz, sii.cl,
// gov.uk), or a US government one (.gov, .mil). A domain people use for its letters (.io, .ai, .co) counts only under
// a government's own name (gov.co).
const VANITY = new Set(["ai", "cc", "co", "fm", "gg", "io", "la", "ly", "me", "ms", "nu", "sh", "so", "tk", "to", "tv", "vc", "ws", "eu"]);
const GOV = new Set(["gov", "gob", "govt", "go", "gouv", "gv", "gub", "gc", "admin", "government"]);
export function siteCountry(site?: string): string | null {
  if (!site) return null;
  let host = site.trim().toLowerCase();
  try { host = new URL(/^[a-z]+:/.test(host) ? host : `https://${host}`).hostname; } catch { return null; }
  const labels = host.replace(/\.$/, "").split(".");
  const tld = labels[labels.length - 1];
  if (tld === "gov" || tld === "mil") return "US";
  if (tld.length !== 2) return null;
  if (VANITY.has(tld) && !labels.slice(0, -1).some((l) => GOV.has(l))) return null;
  const code = tld === "uk" ? "GB" : tld.toUpperCase();
  return countryName(code) !== code ? code : null;
}

/** The countries whose addresses this block of boxes takes, from its own words, or else from the site's domain; null
 *  for any. */
function blockScope(page: FieldText[], site?: string): Set<string> | null {
  let general = false, country = false, abroad = false;
  const found: Set<string>[] = [];
  for (const x of page) {
    const k = addressBox(x, page);
    if (!k) continue;
    const t = ownLabel(x).replace(FOREIGN_ALT, " ");
    const all = [x.label, x.hint].filter(Boolean).join(" ");
    if (A_NON_US.test(all) || A_FOREIGN.test(all) || A_IN_COUNTRY.test(t)) abroad = true;
    // "address in Ireland", "in the United Kingdom": that country's
    for (const m of t.matchAll(/\b(?:in|within)\s+(?:the\s+)?(\p{Lu}[\p{L}'’.-]*(?:\s+(?:of\s+|and\s+)?\p{Lu}[\p{L}'’.-]*){0,3})/gu)) {
      const code = countryCodeOf(m[1].replace(/[.*]+$/, ""));
      if (code) found.push(new Set([code]));
    }
    if (k === "none") {
      // a box for a place the address doesn't name still says whose country it is ("Colonia:"), unless it is a box for
      // another country's ("COLONIA (Mexico only)", "Foreign province")
      if (!A_NON_US.test(all) && !A_FOREIGN.test(all) && !A_NOT.test(t) && !A_OF.test(t)) for (const [re, cs] of NATIONAL_PLACE) if (re.test(t)) found.push(new Set(cs));
      continue;
    }
    if (k === "country") country = true;
    // the postcode system it names first, and how many it names
    const hits = NATIONAL_POST.map(([re, cs]) => ({ i: t.search(re), cs })).filter((h) => h.i >= 0).sort((a, b) => a.i - b.i);
    const g = t.search(GENERAL_POST);
    if (hits.length > 1 || (g >= 0 && (!hits.length || g < hits[0].i))) general = true;
    else if (hits.length) found.push(new Set(hits[0].cs));
    for (const [re, cs] of NATIONAL_PLACE) if (re.test(t)) found.push(new Set(cs));
    // "State/Territory" is Australia's, "Province or territory" Canada's, where the box names no other kind
    if (/\bstate\s*(\/|or)\s*territory\b/i.test(t) && !A_PROVINCE.test(t.replace(/territory/i, ""))) found.push(new Set(["AU"]));
    if (/\bprovince\s*(\/|or)\s*territory\b/i.test(t) && !A_STATE.test(t)) found.push(new Set(["CA"]));
  }
  if (country && general) return null;
  const words = found.length ? found.reduce((a, b) => new Set([...a].filter((x) => b.has(x)))) : null;
  const scope = !words ? null : words.size ? words : new Set(found.flatMap((x) => [...x]));
  // a block with no country box and no word for an address abroad is for the site's own country
  const home = country || abroad ? null : siteCountry(site);
  if (!home) return scope;
  return !scope || scope.has(home) ? new Set([home]) : scope;
}

// the language a country box is written in, for the country's name ("Pays": Royaume-Uni)
const COUNTRY_LANGS: [RegExp, string[]][] = [[W("country|nation|region"), ["en"]], [W("pays"), ["fr"]], [W("país|pais"), ["es", "pt"]], [W("staat"), ["de"]], [/所在国|国名/u, ["ja"]], [/國家|国家/u, ["zh"]]];

/** The ways this address's part may be typed into a box that asks for it, each with the part it covers. */
function addressRenderings(a: Addr, box: AddrBox, c: FieldText, page: FieldText[], site?: string): { value: string; part: AddrPart }[] {
  const kinds = page.filter((x) => x !== c && !(c.selector && x.selector === c.selector)).map((x) => addressBox(x, page));
  const beside = (...k: AddrBox[]) => kinds.some((x) => !!x && k.includes(x));
  const out: { value: string; part: AddrPart }[] = [];
  const add = (value: string, part: AddrPart) => { if (value && !out.some((o) => o.value === value)) out.push({ value, part }); };
  const all = [c.label, c.hint].filter(Boolean).join(" ");
  const us = a.country === "US";
  // "The Registered Office ... in the State of Delaware is located at": only an address in that state
  const printed = Object.entries(STATES).filter(([, n]) => new RegExp(`\\b(state|commonwealth) of ${n}\\b`, "i").test(all)).map(([k]) => k);
  if (printed.length && !(us && printed.includes(a.state)) && box !== "country") return out;
  // the country's name in the language the box is written in, where that is not how the address writes it: "Allemagne"
  // on Burkina Faso's "Adresse du siège :", "Brésil" on Mauritania's "Adresse à L'étranger :". In one box that asks
  // for a whole address, the whole address as approved with its country so written, wherever the block's addresses
  // are, since the address as approved goes there too
  const local = us ? [] : boxLangs(c, site).map((l) => countryName(a.country, l)).filter((n, i, all) => n && n !== a.country && !same(n, a.countryText) && all.indexOf(n) === i);
  const t = ownLabel(c);
  // (another box on the page that is one address alone, "ADRESSE(S) DU (DES) SIEGE(S) D'EXPLOITATION" after "SIEGE
  // SOCIAL", leaves it alone too)
  const lone = !us && (box === "street" || box === "line1") && !kinds.some((k) => !!k && k !== "none" && k !== "street") && !STREET_WORD.test(t) && !A_LINE1.test(t) && !A_NUMBER_NAME.test(t);
  if (lone) for (const n of local) add(`${a.street}, ${a.tail}, ${n}`, "addr_whole");
  // a block of boxes for another country's address
  const scope = blockScope(page.includes(c) ? page : [c, ...page], site);
  if (scope && !scope.has(a.country)) return out;
  // the address without its country, only in a block for that country's addresses that doesn't ask for the country
  const home = !!scope && scope.size === 1 && !A_COUNTRY.test(all) && !kinds.includes("country");
  // one box that asks for an address ("Address", "Principal place of business address"): outside the US, the whole
  // address without its country where the block is that country's (an exactly approved line goes anywhere)
  if (lone) {
    if (home) for (const tl of [a.tail]) add(`${a.street}, ${tl}`, "addr_whole");
    return out;
  }
  const name = a.regionName;
  const zips = us && a.zip.length > 5 ? [a.zip, a.zip.slice(0, 5)] : [a.zip];
  const streets = !a.unit ? [a.street] : a.unitFirst ? [a.street, `${a.unit} ${a.line1}`] : [a.street, `${a.line1}, ${a.unit}`, `${a.line1} ${a.unit}`];
  // the street's own boxes: only on a page that also asks for the state (outside the US, the city, region or
  // postcode), so that a lone "Address" box gets the whole approved line, never just its street, and a form that
  // prints its own state ("in the City of ___, Delaware") or has no box for one gets no street from another state's
  const streetSide = ["street", "line1", "line2", "unit", "number", "name", "type"].includes(box);
  // a US address in a block for any country's (a country box and a town box, no state box): its street too
  if (streetSide && !beside(...(us ? STATE_SIDE : TOWN_SIDE)) && !(us && beside("country") && beside(...TOWN_SIDE))) return out;
  const streetName = () => {
    if (!a.name) return;
    if (a.type && beside("type")) add(a.name, "addr_name");
    else add(a.type ? `${a.name} ${a.type}` : a.name, "addr_name_type");
  };
  // the region as the box asks: its code or name; a US address only where the box asks for a state
  const regionOk = !!a.state && (!us || A_STATE.test(t) || /\bregion\b/i.test(t));
  const regions = () => {
    const form = c.tag === "select" ? null : stateForm(c);
    return [...(form !== "name" ? [a.state] : []), ...(form !== "code" && name !== a.state ? [name] : [])];
  };
  // the city, region and postcode together: as the address writes them, or with the region written the other way
  const tails = () => {
    if (us) return zips.flatMap((z) => [a.state, name].flatMap((st) => [`${a.city}, ${st} ${z}`, `${a.city} ${st} ${z}`, `${a.city}, ${st}, ${z}`]));
    const other = a.state && name && a.state !== name ? [a.tail.replace(new RegExp(`(?<![\\p{L}])(${[a.state, name].map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}])`, "u"), (m) => (m === a.state ? name : a.state))] : [];
    return [a.tail, ...other];
  };
  switch (box) {
    case "whole":
      if (us) { for (const st of streets) for (const z of zips) for (const r of [a.state, name]) add(`${st}, ${a.city}, ${r} ${z}`, "addr_whole"); }
      else for (const st of streets) for (const tl of tails()) { if (home) add(`${st}, ${tl}`, "addr_whole"); for (const n of [a.countryText, ...local]) add(`${st}, ${tl}, ${n}`, "addr_whole"); }
      break;
    case "street": case "line1":
      // "Street" beside "Building name/number": the street without its number, and only where the flat or level has a
      // box of its own (else which box takes "Level 3" is the form's to say)
      if (beside("number")) { if (!a.unit || beside("line2", "unit")) streetName(); break; }
      if (a.unit && beside("line2", "unit")) add(a.line1, "addr_line1");
      else for (const st of streets) add(st, "addr_street");
      // a neighbourhood no box on the page takes stays with the street ("Rua 7 de Setembro 1240, Setor Central" in
      // Angola's "ENDEREÇO", where "LOCALIDADE" takes the city; blind world set 8)
      if (a.locality && !page.some((x) => x !== c && addressBox(x, page) === "city" && SUBURB.test(ownLabel(x)) && !TOWN.test(ownLabel(x)))) for (const st of streets) add(`${st}, ${a.locality}`, "addr_street");
      break;
    case "line2": if (a.unit) add(a.unit, "addr_unit"); break;
    case "unit": {
      if (!a.unit) break;
      // a box that names its kind takes a unit of that kind, or one like it (a flat in "Suite/Apt #"; not a level in
      // "Floor No."): the unit as written where the box is in English, its number alone where the box asks for the
      // number ("Apt. Number", "Unit #") or is in another language ("Appartement ou bureau")
      const named = UNIT_WORDS.filter(([re]) => re.test(t)).map(([, k]) => k);
      const kind = a.unitKind!;
      if (named.length && !named.includes(kind) && !(UNIT_LIKE.has(kind) && named.some((k) => UNIT_LIKE.has(k)))) break;
      const english = !named.length || UNIT_EN.test(t);
      if (english) add(a.unit, "addr_unit");
      if (!named.length || UNIT_NO.test(t) || !english) add(a.unitId!, "addr_unit");
      break;
    }
    case "number": if (a.number && a.name) add(a.number, "addr_number"); break;
    case "name": streetName(); break;
    case "type": if (a.type) { add(a.type, "addr_type"); add(a.type.replace(/\.$/, ""), "addr_type"); } break;
    case "city":
      // "Suburb or RD", "Comuna": the suburb where the address names one; "Suburb/City": either; "Town or city": the city
      if (a.locality && SUBURB.test(t)) add(a.locality, "addr_locality");
      if (!a.locality || !SUBURB.test(t) || TOWN.test(t)) add(a.city, "addr_city");
      break;
    case "state": {
      if (!regionOk) break;
      for (const r of regions()) add(r, "addr_state");
      if (c.tag === "select" && name !== a.state) for (const v of [`${a.state} - ${name}`, `${a.state}-${name}`, `${a.state} – ${name}`, `${name} (${a.state})`, `${name} - ${a.state}`]) add(v, "addr_state");
      break;
    }
    case "zip": for (const z of zips) add(z, "addr_zip"); break;
    case "state_zip": if (regionOk && a.zip) for (const z of zips) for (const st of [a.state, name]) add(`${st} ${z}`, "addr_state_zip"); break;
    case "city_state": if (regionOk) for (const st of [a.state, name]) { add(`${a.city}, ${st}`, "addr_city_state"); add(`${a.city} ${st}`, "addr_city_state"); } break;
    case "city_state_zip": if (us ? regionOk : true) for (const tl of tails()) add(tl, "addr_city_state_zip"); break;
    case "city_zip": {
      // outside the US: the town and postcode as the address writes them (where it names no region), and in the
      // box's own order ("Code postal et ville": 1010 Auckland); a US address's city and ZIP never come without its state
      if (us || !a.city || !a.zip) break;
      if (!a.state) add(a.tail, "addr_city_zip");
      const zi = t.search(A_POSTAL) >= 0 ? t.search(A_POSTAL) : t.search(A_ZIP), ci = t.search(A_CITY);
      add(zi >= 0 && ci >= 0 && zi < ci ? `${a.zip} ${a.city}` : `${a.city} ${a.zip}`, "addr_city_zip");
      break;
    }
    case "country": {
      // Puerto Rico has its own line on most country lists; the owner picks
      if (us && a.state === "PR") break;
      // where someone was born is not where any approved address is
      if (bornBox(c, page)) break;
      // "Country ISO code", "Cód. País", "Código del país", "Code pays"
      const code = /(^|[^\p{L}])(iso|code|c[oó]d|c[oó]digo|abbreviation|kürzel|länderkennzeichen)(?![\p{L}])/iu.test(all);
      const three = /\b(3|three)[- ]?(letter|character|char)|alpha-?3\b/i.test(all);
      if (code) { add(three ? ALPHA3[a.country] ?? "" : a.country, "addr_country"); break; }
      const langs = COUNTRY_LANGS.filter(([re]) => re.test(t)).flatMap(([, l]) => l);
      const select = c.tag === "select";
      for (const l of select ? NAME_LANGS : langs.length ? langs : ["en"]) {
        if (l === "en") for (const v of us ? US_NAMES : [countryName(a.country, "en"), ...(countryCodeOf(a.countryText) === a.country ? [a.countryText] : [])]) add(v, "addr_country");
        else add(countryName(a.country, l), "addr_country");
      }
      if (select) { add(a.country, "addr_country"); if (us) add("U.S.", "addr_country"); }
      break;
    }
  }
  return out;
}

// ---------------------------------------------------------------- amounts, measures and ID numbers
// An approved amount ("$1,250,000", "€25,000.00"), a measure ("1,200 sq ft") or a number with digit groups ("1,200"),
// written the way the box asks: without its symbol in a box for that same currency, with the digit groups and decimal
// mark of the form's country (1.250.000 on a German form), in thousands where the box says so ("omitting 000"), without
// its unit in a box for that unit. Never converted and never rounded: a box for another currency or unit, or one that
// asks for "the currency of ..." without naming it, takes none of it; cents go only where decimals may, and a scale only
// where it divides exactly. An ID number with dashes ("12-3456789") goes in without them where the box prints the dash
// or can't hold it, and one group of it where the box takes that many digits.

type Num = { int: string; frac: string; group: string; dec: string };
type Amount = { num: Num; cur: string[] | null; unit: string | null };

const escRe = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SEPS: [string, string][] = [[",", "."], [".", ","], [" ", ","], [" ", "."], [" ", ","], [" ", ","], ["'", "."], ["’", "."]];
/** A number as written: "1200", "85,500.50", "1.250.000", "1 250 000,00". A lone separator before exactly three digits is
 *  a digit group where it is a comma ("1,200"); "25.000" could be either and is not read. */
function numOf(s: string): Num | null {
  const t = s.trim();
  const m = t.match(/^(\d+)(?:([.,])(\d+))?$/);
  if (m) {
    if (m[2] && m[3].length === 3) return m[2] === "," ? { int: m[1] + m[3], frac: "", group: ",", dec: "." } : null;
    return { int: m[1].replace(/^0+(?=\d)/, ""), frac: m[3] ?? "", group: "", dec: m[2] ?? "." };
  }
  for (const [g, d] of SEPS) {
    const x = t.match(new RegExp(`^(\\d{1,3}(?:${escRe(g)}\\d{3})+)(?:${escRe(d)}(\\d+))?$`));
    if (x) return { int: x[1].split(g).join(""), frac: x[2] ?? "", group: g, dec: d };
  }
  return null;
}

// every currency in use by its ISO 4217 code, and "RMB" for the yuan. A few codes are also words written in capitals on
// forms ("ALL", "TOP", "SOS", "MAD", "BOB", "CUP") and are left out: a box saying "LIST ALL DIRECTORS" names no lek
const CODES = ("USD EUR GBP JPY CNY RMB KRW BRL MXN CAD AUD NZD INR CHF SGD HKD TWD SEK NOK DKK PLN ZAR TRY AED ILS THB MYR IDR PHP VND CZK HUF ARS CLP COP PEN " +
  "AFN AMD ANG AOA AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BSD BTN BWP BYN BZD CDF CRC CVE DJF DOP DZD EGP ERN ETB FJD FKP GEL GHS GIP GMD GNF GTQ GYD " +
  "HNL HTG IQD IRR ISK JMD JOD KES KGS KHR KMF KPW KWD KYD KZT LAK LBP LKR LRD LSL LYD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MZN NAD NGN NIO NPR OMR " +
  "PAB PGK PKR PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SHP SLE SRD SSP STN SYP SZL TJS TMT TND TTD TZS UAH UGX UYU UZS VES VUV WST XAF XCD XCG XOF XPF YER ZMW ZWG").split(" ");
const DOLLAR = "USD CAD AUD NZD SGD HKD MXN TWD ARS CLP COP".split(" ");
// the rupee's "Rs." and "₨" are written in India, Pakistan, Nepal, Sri Lanka, Mauritius and the Seychelles
const RUPEES = "INR PKR NPR LKR MUR SCR".split(" ");
const DINARS = "KWD BHD JOD IQD LYD TND DZD RSD".split(" ");
const RIALS = "SAR QAR OMR YER IRR".split(" ");
// the currencies a sign may stand for: "$" for any dollar (or peso) written with it, "US$" for one
const SIGN: Record<string, string[]> = { "$": DOLLAR, "us$": ["USD"], "u.s.$": ["USD"], "c$": ["CAD"], "ca$": ["CAD"], "a$": ["AUD"], "au$": ["AUD"], "nz$": ["NZD"], "s$": ["SGD"], "hk$": ["HKD"], "nt$": ["TWD"], "mx$": ["MXN"], "r$": ["BRL"], "€": ["EUR"], "£": ["GBP"], "¥": ["JPY", "CNY"], "￥": ["JPY", "CNY"], "円": ["JPY"], "元": ["CNY"], "₩": ["KRW"], "원": ["KRW"], "₹": ["INR"], "zł": ["PLN"],
  "₦": ["NGN"], "₱": ["PHP"], "₫": ["VND"], "฿": ["THB"], "₪": ["ILS"], "₸": ["KZT"], "₼": ["AZN"], "₾": ["GEL"], "₺": ["TRY"], "₲": ["PYG"],
  "₡": ["CRC"], "₵": ["GHS"], "৳": ["BDT"], "₮": ["MNT"], "₭": ["LAK"], "៛": ["KHR"], "֏": ["AMD"], "₴": ["UAH"], "₽": ["RUB"], "₨": RUPEES,
  "kr": ["SEK", "NOK", "DKK", "ISK"], "kr.": ["SEK", "NOK", "DKK", "ISK"], "kč": ["CZK"] };
for (const c of CODES) SIGN[c.toLowerCase()] ??= [c === "RMB" ? "CNY" : c];
// the signs that stand for a currency alone, wherever they are written
const SYMS = "$€£¥￥₩₹₦₱₫฿₪₸₼₾₺₲₡₵৳₮₭៛֏₴₽₨";
const SIGN_SRC = `u\\.s\\.\\s?\\$|us\\$|ca?\\$|au?\\$|nz\\$|s\\$|hk\\$|nt\\$|mx\\$|r\\$|[${SYMS}]|円|元|원|zł|kr\\.?|kč`;
const CODE_SRC = CODES.join("|");
const signOf = (x: string) => SIGN[x.replace(/\s+/g, "").toLowerCase()] ?? null;
// the currency of a country, for a box that names none on that country's site: ISO 3166-1 with its ISO 4217 currency, as
// src/geo/allCountries.ts lists them, and the territories that forms come from too (Gibraltar, Jersey, Guernsey)
const CURRENCY_OF: Record<string, string> = Object.fromEntries(`US:USD AD:EUR AE:AED AF:AFN AG:XCD AI:XCD AL:ALL AM:AMD AO:AOA AR:ARS AT:EUR AU:AUD
AW:AWG AX:EUR AZ:AZN BA:BAM BB:BBD BD:BDT BE:EUR BF:XOF BG:EUR BH:BHD BI:BIF BJ:XOF BL:EUR BM:BMD BN:BND BO:BOB BQ:USD BR:BRL BS:BSD BT:BTN BW:BWP
BY:BYN BZ:BZD CA:CAD CC:AUD CD:CDF CF:XAF CG:XAF CH:CHF CI:XOF CK:NZD CL:CLP CM:XAF CN:CNY CO:COP CR:CRC CU:CUP CV:CVE CW:XCG CX:AUD CY:EUR CZ:CZK
DE:EUR DJ:DJF DK:DKK DM:XCD DO:DOP DZ:DZD EC:USD EE:EUR EG:EGP EH:MAD ER:ERN ES:EUR ET:ETB FI:EUR FJ:FJD FK:FKP FM:USD FO:DKK FR:EUR GA:XAF GB:GBP
GD:XCD GE:GEL GF:EUR GG:GBP GH:GHS GI:GIP GL:DKK GM:GMD GN:GNF GP:EUR GQ:XAF GR:EUR GT:GTQ GU:USD GW:XOF GY:GYD HK:HKD HN:HNL HR:EUR HT:HTG HU:HUF
ID:IDR IE:EUR IL:ILS IM:GBP IN:INR IO:USD IQ:IQD IR:IRR IS:ISK IT:EUR JE:GBP JM:JMD JO:JOD JP:JPY KE:KES KG:KGS KH:KHR KI:AUD KM:KMF KN:XCD KP:KPW
KR:KRW KW:KWD KY:KYD KZ:KZT LA:LAK LB:LBP LC:XCD LI:CHF LK:LKR LR:LRD LS:LSL LT:EUR LU:EUR LV:EUR LY:LYD MA:MAD MC:EUR MD:MDL ME:EUR MF:EUR MG:MGA
MH:USD MK:MKD ML:XOF MM:MMK MN:MNT MO:MOP MP:USD MQ:EUR MR:MRU MS:XCD MT:EUR MU:MUR MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN NA:NAD NC:XPF NE:XOF NF:AUD
NG:NGN NI:NIO NL:EUR NO:NOK NP:NPR NR:AUD NU:NZD NZ:NZD OM:OMR PA:PAB PE:PEN PF:XPF PG:PGK PH:PHP PK:PKR PL:PLN PM:EUR PN:NZD PR:USD PS:ILS PT:EUR
PW:USD PY:PYG QA:QAR RE:EUR RO:RON RS:RSD RU:RUB RW:RWF SA:SAR SB:SBD SC:SCR SD:SDG SE:SEK SG:SGD SH:SHP SI:EUR SJ:NOK SK:EUR SL:SLE SM:EUR SN:XOF
SO:SOS SR:SRD SS:SSP ST:STN SV:USD SX:XCG SY:SYP SZ:SZL TC:USD TD:XAF TG:XOF TH:THB TJ:TJS TK:NZD TL:USD TM:TMT TN:TND TO:TOP TR:TRY TT:TTD TV:AUD
TW:TWD TZ:TZS UA:UAH UG:UGX UM:USD UY:UYU UZ:UZS VA:EUR VC:XCD VE:VES VG:USD VI:USD VN:VND VU:VUV WF:XPF WS:WST XK:EUR YE:YER YT:EUR ZA:ZAR ZM:ZMW
ZW:ZWG`.split(/\s+/).map((x) => x.split(":")));

// the currencies a box's words name; "currency" without a name leaves it open
const CUR_WORDS: [RegExp, string[]][] = [
  [/u\.?\s?s\.?\s?dollars?|us-dollar|美元|米ドル|미국\s?달러|d[óo]lar(es)? (estadounidenses?|americanos?)|dollars? am[ée]ricains?/i, ["USD"]],
  [W("dollars?|d[óo]lar(es)?|dollari"), DOLLAR], [/ドル|달러/u, DOLLAR],
  [W("euros?"), ["EUR"]], [/欧元|歐元|ユーロ|유로/u, ["EUR"]],
  [W("pounds? sterling|sterling|pounds?"), ["GBP"]], [/英镑|英鎊|ポンド|파운드/u, ["GBP"]],
  [W("yen"), ["JPY"]], [/円|日元|日圓/u, ["JPY"]],
  [W("yuan|renminbi"), ["CNY"]], [/人民币|人民幣/u, ["CNY"]],
  [W("won"), ["KRW"]], [/(?<!\p{L})(천|백만|억)?원(?!\p{L})/u, ["KRW"]],
  [W("reais"), ["BRL"]], [W("pesos?"), ["MXN", "ARS", "CLP", "COP", "PHP"]], [W("rupees?|rupias?"), ["INR"]],
  [W("swiss francs?|francs? suisses?|franken"), ["CHF"]],
  // a currency's own name, in the languages the countries that use it write it in; the words that are also ordinary
  // words elsewhere ("real", "mark", "sol", "kina", "taka", "lek") are left to the currency's code or sign
  [W("shillings?|shilingi"), ["UGX", "KES", "TZS", "SOS"]], [W("pula"), ["BWP"]], [W("tala"), ["WST"]], [W("kwacha"), ["ZMW", "MWK"]],
  [W("naira"), ["NGN"]], [W("cedis?"), ["GHS"]], [W("dinars?|dinara|dinari|динар\\p{L}*"), DINARS], [W("dirhams?|dirhems?"), ["AED", "MAD"]],
  [W("riyals?|rials?"), RIALS], [W("rupiah"), ["IDR"]], [W("ringgit"), ["MYR"]], [W("baht"), ["THB"]], [W("forint(ok|s)?"), ["HUF"]],
  [W("z[łl]oty(ch|s)?|z[łl]ote"), ["PLN"]], [W("korun[ay]?"), ["CZK"]], [W("kronor|krona"), ["SEK"]], [W("kroner|krone"), ["NOK", "DKK"]],
  [W("kr[óo]nur|króna"), ["ISK"]], [W("hryvnias?|hryvnya|гривн\\p{L}*|гривен\\p{L}*|гривень|грн"), ["UAH"]],
  [W("rubles?|roubles?|руб\\p{L}*"), ["RUB", "BYN"]], [W("лв|лева|лев"), ["BGN"]], [W("tenge|тенге|теңге"), ["KZT"]], [W("lari"), ["GEL"]],
  [W("manats?"), ["AZN", "TMT"]], [W("kyats?"), ["MMK"]], [W("riels?"), ["KHR"]], [W("rufiyaa"), ["MVR"]], [W("ngultrum"), ["BTN"]],
  [W("tugriks?|t[öo]gr[öo]g"), ["MNT"]], [W("denars?|denari|денар\\p{L}*"), ["MKD"]], [W("lekë"), ["ALL"]], [W("gourdes?"), ["HTG"]],
  [W("lempiras?"), ["HNL"]], [W("quetzal(es)?"), ["GTQ"]], [W("florins?"), ["AWG"]], [W("guilders?|gulden"), ["ANG", "XCG"]], [W("vatu"), ["VUV"]],
  [W("patacas?"), ["MOP"]], [W("shekels?|sheqels?|shekalim"), ["ILS"]], [W("liras?|lire|liras[ıi]"), ["TRY", "LBP", "SYP"]],
  [W("dalasis?"), ["GMD"]], [W("leones?"), ["SLE"]], [W("kwanzas?"), ["AOA"]], [W("meticais|metical"), ["MZN"]], [W("ariary"), ["MGA"]],
  [W("birr"), ["ETB"]], [W("nakfa"), ["ERN"]], [W("maloti|loti"), ["LSL"]], [W("emalangeni|lilangeni"), ["SZL"]], [W("ouguiyas?"), ["MRU"]],
  [W("francs? cfa|f\\.?\\s?cfa|fcfa"), ["XOF", "XAF"]], [W("francs? cfp|f\\.?\\s?cfp"), ["XPF"]],
  [/دينار/u, DINARS], [/ريال|ریال|تومان/u, RIALS], [/درهم/u, ["AED", "MAD"]], [/جنيه/u, ["EGP", "SDG", "SSP"]], [/ليرة/u, ["LBP", "SYP", "TRY"]],
];
// a currency's mark where a form prints it at the end of a box's words or alone as its hint, for the amount written
// after it ("Nominal Share Capital Shs", "Gross Sales Revenue - Rs.", "Total Value of Goods: P", a hint of "lei."):
// these are words or letters too, so they count only there, and only in a box that asks for money
const SLOT: Record<string, string[]> = {
  shs: ["UGX", "KES", "TZS", "SOS"], sh: ["UGX", "KES", "TZS", "SOS"], ksh: ["KES"], kshs: ["KES"], tsh: ["TZS"], tshs: ["TZS"], ush: ["UGX"],
  ushs: ["UGX"], rs: RUPEES, rp: ["IDR"], rm: ["MYR"], lei: ["RON", "MDL"], ft: ["HUF"], br: ["ETB", "BYN"], bs: ["VES", "BOB"], vt: ["VUV"],
  le: ["SLE", "EGP"], "l.e": ["EGP"], dh: ["AED", "MAD"], dhs: ["AED", "MAD"], sr: ["SAR", "SCR"], qr: ["QAR"], kd: ["KWD"],
  ro: ["OMR"], jd: ["JOD"], tl: ["TRY"], um: ["MRU"], fc: ["CDF"], fg: ["GNF"], fbu: ["BIF"], fdj: ["DJF"], frw: ["RWF"], ar: ["MGA"],
  mk: ["MWK"], zk: ["ZMW"], nu: ["BTN"], tk: ["BDT"], "s/": ["PEN"], rf: ["MVR"],
};
// a lone letter is a currency's mark only after a colon at the end of a box for money ("Total Value of Goods: P"): in
// brackets it is as often a column ("Total (D)") or a scale ("Revenue (m)")
const SLOT_LETTER: Record<string, string[]> = { p: ["BWP", "MOP", "PHP"], r: ["ZAR"], q: ["GTQ"], l: ["HNL", "ALL", "LSL"] };
function slotCurrency(part?: string): string[] | null {
  const m = part?.match(/(^|[\s:(\[\-–—])([^\s:(\[\-–—]+?)[\s.):\]]*$/u);
  if (!part || !m) return null;
  const tok = m[2].toLowerCase(), rest = part.slice(0, m.index! + m[1].length);
  const cs = SLOT[tok] ?? (/:\s*$/.test(rest) ? SLOT_LETTER[tok] : undefined);
  return cs && (!rest.trim() || MONEY_BOX.test(rest)) ? cs : null;
}
/** The currencies a box names: by its words, signs and codes, or by the mark printed where its amount is written. */
const boxCurrency = (c: FieldText, text: string) => currencyIn(text) ?? slotCurrency(c.label) ?? slotCurrency(c.hint);
const CUR_GENERIC = /\b(currency|devise|moneda|valuta|moeda|w[äa]hrung)\b|币种|幣別|幣種|通貨|통화/iu;
// a currency's English name ("Samoan Tala", "Kuwaiti Dinar", "Gibraltar Pound"), which says more than its last word
// does: "Gibraltar Pound" is the Gibraltar pound alone, never sterling as "pound" alone would read
const CUR_NAMES: [RegExp, string][] = (() => {
  try {
    const d = new Intl.DisplayNames(["en"], { type: "currency" });
    return CODES.flatMap((k) => { const n = d.of(k); return n && n !== k && /\s/.test(n) ? [[new RegExp(`(?<![\\p{L}\\p{N}])${escRe(n)}s?(?![\\p{L}\\p{N}])`, "giu"), k] as [RegExp, string]] : []; });
  } catch { return []; }
})();
function currencyIn(text: string): string[] | null {
  const sets: string[][] = [];
  for (const [re, k] of CUR_NAMES) if (text.search(re) >= 0) { sets.push([k]); text = text.replace(re, " "); }
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}])(?:${SIGN_SRC})(?![\\p{L}])|[${SYMS}]`, "giu"))) { const k = signOf(m[0]); if (k) sets.push(k); }
  // a currency's code in capitals only ("TRY", "PEN" and "COP" are words too)
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}])(?:${CODE_SRC})(?![\\p{L}])`, "gu"))) sets.push(signOf(m[0])!);
  // 元 after a count ("万元", "千元") is the yuan too, but not in 日元, 美元, 欧元 or 港元, which name their own
  if (/(?<![日美欧歐港澳加台])元/u.test(text)) sets.push(["CNY"]);
  for (const [re, cs] of CUR_WORDS) if (re.test(text)) sets.push(cs);
  if (!sets.length) return null;
  const both = sets.reduce((a, b) => a.filter((x) => b.includes(x)));
  return both.length ? both : [...new Set(sets.flat())];
}

// the area units a value or a box names
const UNITS: [RegExp, string][] = [
  [/\bsq\.?\s?f(ee)?t\b\.?|square\s?f(ee|oo)t(age)?|\bsf\b|ft²|\bft2\b|平方フィート|평방피트/iu, "ft2"],
  [/m²|\bm2\b|㎡|\bsq\.?\s?m\b|square\s?met(er|re)s?|quadratmeter|\bqm\b|m[èe]tres?\s?carr[ée]s?|metros?\s?(cuadrados|quadrados)|metri\s?quadr(at)?i|vierkante\s?meters?|平方米|平米|平方メートル|제곱미터|평방미터/iu, "m2"],
];
const unitIn = (text: string) => { const hits = UNITS.filter(([re]) => re.test(text)).map(([, u]) => u); return hits.length === 1 ? hits[0] : hits.length ? "mixed" : null; };

/** An approved amount, measure or grouped number, with its currency (from its sign, or its label's words) and unit.
 *  Null for anything else, a plain "12" included: it goes in as it is. */
export function amountOf(value: string, label = ""): Amount | null {
  const unitSrc = UNITS.map(([re]) => re.source).join("|");
  const sign = `${SIGN_SRC}|${CODE_SRC}`;
  const m = value.trim().match(new RegExp(`^(${sign})?\\s*(\\d[\\d.,'’ \\u00a0\\u202f]*)\\s*(${sign})?\\s*((?:${unitSrc})\\.?)?$`, "iu"));
  if (!m || (m[1] && m[3])) return null;
  const num = numOf(m[2]);
  if (!num) return null;
  const given = m[1] ?? m[3];
  // a bare "$" in an approved figure is the US dollar, as it is anywhere without a country (C$, A$, S$, MX$ name the
  // others): never a Chilean or Singapore form's own "$", which would make $7,200 of rent 7,200 pesos
  const cur = given ? (given.trim() === "$" ? ["USD"] : signOf(given)) : currencyIn(label) ?? slotCurrency(label);
  const unit = m[4] ? unitIn(m[4]) : unitIn(label);
  if (unit === "mixed" || (cur && unit)) return null;
  return cur || unit || num.group ? { num, cur, unit } : null;
}

// the words of a box that asks for an amount of money, in the languages forms are written in
const MONEY_BOX = new RegExp(`(?<![\\p{L}])(${[
  "amount|sum|total|revenues?|sales|receipts|turnover|income|earnings|capital|investment|invested|funding|loan|fees?|costs?|price|value|valuation|rent|salary|wages?|payroll|assets|liabilit(y|ies)|equity|budget|expenses?|payments?|deposit|premium|how much",
  "betrag|umsatz|umsätze|kapital|stammkapital|grundkapital|einkommen|einnahmen|kosten|preis|wert|miete|gehalt|lohn|investition",
  "montant|chiffre d'affaires|revenus?|recettes|loyer|salaire|prix|co[uû]ts?|valeur",
  "importe|monto|cantidad|ingresos|ventas|facturaci[oó]n|alquiler|sueldo|salario|precio|valor|inversi[oó]n",
  "importo|volume d'affari|fatturato|reddito|ricavi|affitto|stipendio|prezzo|costo|valore|capitale",
  "bedrag|omzet|inkomen|huur|loon|prijs|waarde|kapitaal",
  "montante|receitas?|faturamento|aluguel|aluguer|renda|sal[áa]rio|pre[çc]o|custo|integralizado",
  "imanie|kapit[áa]l|jm[ěe]n[íi]|tr[žz]by|obrat|v[ýy]nosy|pr[íi]jmy|n[áa]jom\\p{L}*|n[áa]jemn[ée]|mzd[ay]|suma|[čc]iastka|[čc][áa]stka|hodnota|cena|n[áa]klady",
  "kapita[łl]\\p{L}*|przych[óo]d\\p{L}*|obr[óo]t|czynsz|wynagrodzeni\\p{L}*|kwota|warto[śs][ćc]|koszty?",
  "aktiekapital|aksjekapital|selskabskapital|oms[äa]ttning|omsetning|oms[æa]tning|int[äa]kter|hyra|husleje|husleie|l[öo]n|l[øo]nn?|belopp|bel[øo]b|bel[øo]p|v[äa]rde|v[æa]rdi|verdi|pris|kostnad|omkostninger",
  "osakep[äa][äa]oma|liikevaihto|vuokra|palkka|m[äa][äa]r[äa]|summa|arvo|hinta|kustannukset",
  "t[öo]rzst[őo]ke|jegyzett t[őo]ke|[áa]rbev[ée]tel|b[ée]rleti d[íi]j|[öo]sszeg|[ée]rt[ée]k|k[öo]lts[ée]g\\p{L}*",
  "capital social|cifra de afaceri|chirie|salariu|sum[ăa]|valoare|pre[țţ]|cheltuieli",
  "sermaye|ciro|kira|maa[şs]|tutar|de[ğg]er|fiyat|maliyet",
  "modal|omzet|pendapatan|sewa|gaji|jumlah|nilai|harga|biaya|perolehan",
].join("|")})(?![\\p{L}])|金额|金額|κεφάλαιο|κύκλος εργασιών|ενοίκιο|μισθ\\p{L}*|ποσό|αξία|τιμή|资本|資本|投资|投資|收入|营业额|營業額|销售额|銷售額|租金|工资|價格|价格|費用|费用|売上|資本金|賃料|給与|価格|매출|자본|투자|금액|수입|임대료|급여|가격|رأس مال|رأس المال|رأسمال|المبيعات|مبيعات|الإيرادات|إيرادات|الإيجار|إيجار|الرواتب|رواتب|الأجور|المبلغ|مبلغ|التكاليف|تكاليف|الاستثمار|قيمة`, "iu");
const WHOLE = /whole (dollars?|euros?|pounds?|numbers?|units?|amounts?)|nearest (whole )?(dollar|euro|pound|unit)|round(ed)? (off )?to (the )?nearest|\b(omit|no|without|exclude|drop) (the )?cents\b|in unit[àa] di euro|sin (decimales|c[ée]ntimos)|ohne (cent|nachkommastellen)|volle(n)? euro|sans (d[ée]cimales?|centimes)|sem centavos/i;
const PRINTED_CENTS = /_\s*[.,]\s?00\b|[.,]00\s*$/;
const SCALES: [RegExp, bigint][] = [
  [/\bin millions\b|millions of (dollars|euros|pounds)|\ben millones\b|\ben millions\b|\bin millionen\b|\bin milioni\b|百万円|백만\s?원/iu, 1000000n],
  [/万元|萬元|万円|万圆/u, 10000n],
  [/\bin thousands\b|thousands of (dollars|euros|pounds)|\(\s*[$€£]?\s*000'?s?\s*\)|'000|\b000s\b|000 omitted|omitting (the )?000|\ben miles\b|\bmiles\s?\$|\bmiles de (pesos|d[óo]lares|euros)\b|\ben milliers\b|\bin tausend\b|\bin migliaia\b|\bem milhares\b|千元|千円|천\s?원|(?:^|[\s|])000\s*$/iu, 1000n],
];
const numberLocale = (site?: string) => {
  const k = siteCountry(site);
  if (!k) return null;
  try { return `${new Intl.Locale(`und-${k}`).maximize().language}-${k}`; } catch { return null; }
};
/** The locales an amount may be written in on this site: its country's main language's, then each language the box is
 *  written in, in that country ("fr-CF" beside Sango's "sg-CF" on the Central African Republic's French forms: "350 000",
 *  not "350.000"; blind world set 8). */
function numberLocales(c: FieldText, site?: string): string[] {
  const k = siteCountry(site), d = numberLocale(site);
  if (!k || !d) return [];
  const out = new Set([d]);
  for (const l of boxLangs(c, site)) if (l !== "en") { try { out.add(Intl.getCanonicalLocales(`${l}-${k}`)[0]); } catch { /* not a locale */ } }
  return [...out];
}
const groupBy = (int: string, g: string) => int.replace(/\B(?=(\d{3})+(?!\d))/g, g);

/** The ways an approved amount, measure or grouped number goes into this box; none where the box is for another
 *  currency or unit, leaves its currency open, or would need it rounded. */
function amountRenderings(a: Amount, c: FieldText, site?: string, label = "", page: FieldText[] = [c]): string[] {
  // a choice's options say its currency and unit too ("$0 - $12,000")
  const opts = (c.options ?? []).filter((o) => !PLACEHOLDER.test(o));
  const s = [said(c), ...opts].join(" ");
  if (unitIn(s) !== a.unit) return [];
  if (!sameKindOfAmount(a, said(c), label)) return [];
  const named = boxCurrency(c, s);
  // an amount only into a box that asks for money: by its words, the currency it names or the scale it is in
  if (a.cur && !named && !MONEY_BOX.test(s) && !SCALES.some(([re]) => re.test(s))) return [];
  const k = siteCountry(site);
  // an amount in another currency than the site's, for a box that names none: only with its currency written out
  // ("AUD 50,000" for a Gibraltar form's "Nominal Share Capital"), since a bare 50,000 there reads as pounds
  let foreign = "";
  if (a.cur) {
    if (named) {
      // a box that names one currency takes an amount that names it too: a bare "$" never goes into an "S$" or "USD"
      // box, nor "¥" into a "円" one, since which dollar or yen the customer meant is not said
      if (!a.cur.every((x) => named.includes(x))) return [];
      const box = named.length > 1 && k && named.includes(CURRENCY_OF[k]) ? [CURRENCY_OF[k]] : named;
      if (!box.every((x) => a.cur!.includes(x))) return [];
    } else if (CUR_GENERIC.test(s)) return [];
    else if (k && !a.cur.includes(CURRENCY_OF[k])) {
      if (a.cur.length !== 1 || /^number$/i.test(c.type ?? "") || opts.length) return [];
      foreign = a.cur[0];
    }
  } else if (named || CUR_GENERIC.test(s)) return [];
  if (opts.length >= 2) {
    const pick = bracketChoice(a.num, opts);
    if (pick) return SCALES.some(([re]) => re.test(s)) ? [] : pick;
  }
  let { int, frac } = a.num;
  const zero = /^0*$/.test(frac);
  let whole = WHOLE.test(s) || PRINTED_CENTS.test(c.hint ?? "");
  const scale = a.cur ? SCALES.find(([re]) => re.test(s))?.[1] : undefined;
  if (scale && foreign) return [];
  if (scale) {
    if (!zero || BigInt(int) % scale !== 0n) return [];
    int = (BigInt(int) / scale).toString();
    whole = true;
  }
  if (whole && !zero) return [];
  if (whole) frac = "";
  const locs = numberLocales(c, site), loc = locs[0] ?? null;
  let dec = a.num.dec;
  const ints = new Set([int]);
  if (loc) {
    const f = new Intl.NumberFormat(loc, { numberingSystem: "latn", maximumFractionDigits: 0 });
    dec = f.formatToParts(1.5).find((p) => p.type === "decimal")?.value ?? new Intl.NumberFormat(loc, { numberingSystem: "latn" }).formatToParts(1.5).find((p) => p.type === "decimal")?.value ?? dec;
    // a whole amount grouped as each of the site's languages groups it; cents keep the main language's decimal mark
    for (const l of frac ? [loc] : locs) {
      const g = new Intl.NumberFormat(l, { numberingSystem: "latn", maximumFractionDigits: 0 }).format(BigInt(int));
      ints.add(g).add(g.replace(/[  ]/g, " "));
    }
  } else if (int.length > 3) ints.add(groupBy(int, a.num.group || (dec === "," ? "." : ",")));
  const out: string[] = [];
  for (const i of ints) { if (!frac || zero) out.push(i); if (frac) out.push(`${i}${dec}${frac}`); }
  // and as the form's own language writes an amount of that currency, its sign or its name where the language puts
  // them ("25 000 €", "25 000 euros" on a French form), where the box names no currency and no box beside it asks
  // for one (a "Currency" column takes the sign: the amount's own box then takes the number alone)
  const curBeside = page.some((x) => x !== c && !(c.selector && x.selector === c.selector) && CUR_GENERIC.test(ownWords(x)));
  const written = a.cur?.length === 1 && !named && !scale && loc && !curBeside ? [...new Set((whole || zero ? locs : [loc]).flatMap((l) => inLocale(a.cur![0], int, whole || zero ? "" : frac, l, !!foreign)))] : [];
  if (foreign) {
    // its code before or after it, or a sign that names that currency alone ("A$", "AU$"), never a bare "$"
    const signs = Object.keys(SIGN).filter((x) => /^[a-z.]+\$$|^[€£₹₩]$/.test(x) && SIGN[x].length === 1 && SIGN[x][0] === foreign).map((x) => x.toUpperCase());
    return [...new Set([...out.flatMap((x) => [`${foreign} ${x}`, `${x} ${foreign}`, ...signs.map((g) => `${g}${x}`)]), ...written])];
  }
  // where the box prints no currency, the amount may say its own after it ("12 500 EUR"), as forms in Europe write it
  if (a.cur?.length === 1 && !named && !scale) out.push(...out.map((x) => `${x} ${a.cur![0]}`), ...written);
  return [...new Set(out)];
}
/** An amount of one currency as a locale writes it, with the currency's sign and with its name ("25 000 €" and
 *  "25 000 euros" in French): the digits are the approved ones, only the marks around them are the locale's. A sign
 *  that names more than one currency ("$" for a dollar abroad) is never written for a currency not the form's own. */
function inLocale(cur: string, int: string, frac: string, loc: string, foreign: boolean): string[] {
  const out: string[] = [];
  for (const display of ["symbol", "name"] as const) {
    let f: Intl.NumberFormat;
    try { f = new Intl.NumberFormat(loc, { style: "currency", currency: cur, currencyDisplay: display, numberingSystem: "latn", minimumFractionDigits: frac.length, maximumFractionDigits: frac.length }); } catch { continue; }
    // the amount itself picks the currency's name in the plural where the language has one ("25 000 euros")
    const parts = f.formatToParts(int.length <= 15 ? Number(frac ? `${int}.${frac}` : int) : 2);
    const sign = parts.find((x) => x.type === "currency")?.value ?? "";
    if (!sign || (display === "symbol" && foreign && /^\p{Sc}$/u.test(sign) && sign !== "€" && sign !== "£")) continue;
    const g = new Intl.NumberFormat(loc, { numberingSystem: "latn", useGrouping: true, maximumFractionDigits: 0 }).format(BigInt(int));
    const dec = parts.find((x) => x.type === "decimal")?.value ?? ".";
    // the locale's own order of number and sign, with the digits put back as approved
    const body = frac ? `${g}${dec}${frac}` : g;
    const at = parts.findIndex((x) => x.type === "currency"), first = parts.findIndex((x) => x.type === "integer");
    const gap = parts.some((x) => x.type === "literal" && /\s/u.test(x.value));
    const text = at < first ? `${sign}${gap ? " " : ""}${body}` : `${body}${gap ? " " : ""}${sign}`;
    out.push(text.replace(/[\u00a0\u202f]/gu, " "));
  }
  return out;
}

// what an amount is of: rent never goes in a box for sales, nor a storage room's area in one for the whole premises
const MONEY_KINDS: [string, RegExp][] = [
  ["sales", new RegExp(`(?<![\\p{L}])(sales|revenues?|receipts|turnover|income|suppl(y|ies)|ums[äa]tze?|erl[öo]se|einnahmen|chiffre d'affaires|recettes|ventas|ingresos|facturaci[oó]n|fatturato|ricavi|volume d'affari|omzet|faturamento|receitas?|liikevaihto|omsetning|oms[äa]ttning|obr[óo]t|przych[óo]d\\p{L}*|tr[žz]by|obrat|v[ýy]nosy|[áa]rbev[ée]tel|cifra de afaceri|ciro|oms[æa]tning|int[äa]kter|pendapatan)(?![\\p{L}])|κύκλος εργασιών|売上|营业额|營業額|销售额|銷售額|营业收入|매출|المبيعات|مبيعات|الإيرادات|إيرادات|رقم الأعمال|رقم المعاملات`, "iu")],
  ["capital", new RegExp(`(?<![\\p{L}])(capital|share capital|stammkapital|grundkapital|kapital|capitale|kapitaal|osakep[äa][äa]oma|aksjekapital|aktiekapital|selskabskapital|kapita[łl]\\p{L}*|kapit[áa]l|imanie|jm[ěe]n[íi]|t[öo]rzst[őo]ke|jegyzett t[őo]ke|capital social|sermaye|modal)(?![\\p{L}])|κεφάλαιο|资本|資本|자본|رأس مال|رأس المال|رأسمال`, "iu")],
  ["rent", new RegExp(`(?<![\\p{L}])(rent|rental|lease|miete|pacht|loyer|alquiler|arriendos?|arrendamiento|affitto|canone|huur|aluguel|aluguer|vuokra|husleie|husleje|hyra|czynsz|n[áa]jom\\p{L}*|n[áa]jemn[ée]|b[ée]rleti d[íi]j|chirie|kira|sewa)(?![\\p{L}])|ενοίκιο|租金|賃料|家賃|임대료|월세|الإيجار|إيجار`, "iu")],
  ["cost", new RegExp(`(?<![\\p{L}])(costs?|start-?up|expenses?|expenditures?|investments?|invested|funding|kosten|investition(en)?|co[uû]ts?|investissements?|costos?|gastos?|inversi[oó]n|investimento|investering|custos?|kustannukset|investointi|koszty?|inwestycj\\p{L}*|n[áa]klad\\p{L}*|k[öo]lts[ée]g\\p{L}*|cheltuieli|maliyet|biaya|kostnad\\p{L}*|omkostninger)(?![\\p{L}])|费用|費用|投资|投資|비용|투자|التكاليف|تكاليف|الاستثمار|استثمار`, "iu")],
  ["wages", new RegExp(`(?<![\\p{L}])(salar(y|ies)|wages?|payroll|gehalt|lohn|l[öo]hne|salaires?|salarios?|sueldos?|stipendi[oa]?|loon|sal[áa]rios?|palkka|l[øo]nn|l[öo]n|wynagrodzeni\\p{L}*|mzd\\p{L}*|bér|salariu|maa[şs]|gaji)(?![\\p{L}])|μισθ\\p{L}*|工资|給与|급여|الرواتب|رواتب|الأجور|أجور`, "iu")],
];
const AREA_KINDS: [string, RegExp][] = [
  ["storage", /(?<![\p{L}])(storage|store ?room|stockroom|warehouse|lager\p{L}*|stockage|entrep[ôo]t|almac[ée]n|magazzino|opslag|armaz[ée]m|varasto|magazyn)(?![\p{L}])|仓库|倉庫|창고/iu],
  ["seating", /(?<![\p{L}])(seating|dining|sitzpl[äa]tze|gastraum|salle|comedor|sala da pranzo)(?![\p{L}])|客席|座席|객석/iu],
  ["outdoor", /(?<![\p{L}])(outdoor|outside|terrace|patio|street|footpath|sidewalk|pavement|au[ßs]en\p{L}*|terrasse|terraza|dehors|esterno)(?![\p{L}])|屋外|야외/iu],
  ["kitchen", /(?<![\p{L}])(kitchen|k[üu]che|cuisine|cocina|cucina|keuken|cozinha)(?![\p{L}])|厨房|厨房|주방/iu],
  ["office", /(?<![\p{L}])(office|b[üu]ro|bureau|oficina|ufficio|kantoor|escrit[óo]rio)(?![\p{L}])|办公|事務所|사무실/iu],
  ["parking", /(?<![\p{L}])(parking|stellpl[äa]tze|aparcamiento|parcheggio|estacionamento)(?![\p{L}])|停车|駐車|주차/iu],
];
// the period an amount is for: a year's payroll never goes in a box for a month's wages
const PERIODS: [string, RegExp][] = [
  ["year", /(?<![\p{L}])(annual(ly)?|yearly|per (year|annum)|a year|p\.\s?a\.|j[äa]hrlich\p{L}*|jahres\p{L}*|annuel(le)?s?|par an|anuale?s?|al año|por año|annuale|all'anno|jaarlijks\p{L}*|per jaar|jaar\p{L}*|[åa]rlig\p{L}*|per år|vuosi\p{L}*|roczn\p{L}*|ro[čc]n\p{L}*)(?![\p{L}])|年間|年額|年商|全年|연간/iu],
  ["month", /(?<![\p{L}])(monthly|per month|a month|monatlich\p{L}*|monats\p{L}*|mensuel(le)?s?|par mois|mensuale?s?|al mes|por mes|mensile|al mese|maandelijks\p{L}*|per maand|m[åa]nadsvis|m[åa]nedlig\p{L}*|kuukausi\p{L}*|miesi[ęe]czn\p{L}*|mesa[čc]n\p{L}*|m[ěe]s[íi][čc]n\p{L}*)(?![\p{L}])|月額|毎月|月間|每月|월간/iu],
  ["week", /(?<![\p{L}])(weekly|per week|a week|w[öo]chentlich\p{L}*|hebdomadaire|semanale?s?|settimanale|wekelijks\p{L}*|per week|veckovis|ugentlig\p{L}*|tygodniow\p{L}*)(?![\p{L}])|週間|每周|주간/iu],
];
const kindsIn = (kinds: [string, RegExp][], text: string) => new Set(kinds.filter(([, re]) => re.test(text)).map(([k]) => k));
/** Whether the box asks for the kind of amount the approved one is: money of the same kind where both say (sales,
 *  capital, rent, costs, wages), and the area of the same part of the premises (or of the whole). */
function sameKindOfAmount(a: Amount, box: string, label: string): boolean {
  if (!label) return true;
  // a number of one thing never goes in a box for another: 1,200 seats is no count of staff
  if (!a.cur && !a.unit) { const x = kindsIn(COUNT_KINDS, box), y = kindsIn(COUNT_KINDS, label); return !x.size || !y.size || [...x].some((k) => y.has(k)); }
  if (a.unit) { const x = kindsIn(AREA_KINDS, box), y = kindsIn(AREA_KINDS, label); return !(x.size || y.size) || [...x].some((k) => y.has(k)); }
  if (a.cur) {
    const overlap = (kinds: [string, RegExp][]) => { const x = kindsIn(kinds, box), y = kindsIn(kinds, label); return !x.size || !y.size || [...x].some((k) => y.has(k)); };
    return overlap(MONEY_KINDS) && overlap(PERIODS);
  }
  return true;
}

// a choice of brackets ("$0 - $12,000", "Between €1m and €10m", "$100,001 and above", "1000万円以上"): the one the
// amount is inside, never one it sits on the edge of (whether "up to $12,000" includes $12,000 is not said)
const MULT: Record<string, number> = { k: 1e3, thousand: 1e3, thousands: 1e3, tausend: 1e3, m: 1e6, mn: 1e6, mio: 1e6, million: 1e6, millions: 1e6, millionen: 1e6, millones: 1e6, milioni: 1e6, bn: 1e9, billion: 1e9, billions: 1e9, mrd: 1e9, milliarden: 1e9, 万: 1e4, 萬: 1e4, 億: 1e8, 亿: 1e8, 千: 1e3, 만: 1e4, 억: 1e8, 천: 1e3 };
const BRACKET_NUM = /(\d(?:[\d.,'’ \u00a0\u202f]*\d)?)\s?(thousands?|tausend|millions?|millionen|millones|milioni|billions?|milliarden|mio|mrd|mn|bn|k|m|万|萬|億|亿|千|만|억|천)?\.?(?![\p{L}\p{N}²])/giu;
// a word for "more" or "less" ends where a letter of any script does, not where \b does: "über 50" and "até 10" end
// on a letter outside ASCII, which \b never stands beside (2026-12-06, the bug hunt)
const MORE_THAN = new RegExp(`${W("and (above|over|up|more)|or (more|above|over)|und (mehr|dar[üu]ber)|oder mehr|et plus|ou plus|[yo] m[áa]s|e oltre|en meer|of meer|e mais|ou mais|over|more than|above|greater than|exceeding|at least|from|ab|über|mehr als|plus de|au-del[àa] de|m[áa]s de|superior a|a partir de|oltre|pi[ùu] di|superiore a|meer dan|vanaf|mais de|acima de").source}|\\+\\s*$|以上|超|이상|초과`, "iu");
const LESS_THAN = new RegExp(`${W("less than|fewer than|under|below|up to|not more than|not exceeding|or less|and (under|below)|bis|unter|weniger als|moins de|jusqu'[àa]|menos de|hasta|inferior a|meno di|fino a|minder dan|tot|at[ée]|abaixo de").source}|以下|未満|未滿|未满|少於|少于|不足|미만|이하`, "iu");
/** The bounds an option sets, undefined where it names no number, null where it can't be read as a bracket. */
function bracketOf(option: string): [number, number] | null | undefined {
  const nums: number[] = [];
  for (const m of option.matchAll(BRACKET_NUM)) {
    const n = numOf(m[1].replace(/[\u00a0\u202f]/g, " ").trim());
    if (!n) return null;
    nums.push(Number(`${n.int}${n.frac ? `.${n.frac}` : ""}`) * (m[2] ? MULT[m[2].toLowerCase()] ?? NaN : 1));
  }
  if (!nums.length) return undefined;
  if (nums.some((n) => !Number.isFinite(n))) return null;
  // a bilingual option writes its one number twice ("少於 100 人 Below 100")
  if (nums.length === 2 && nums[0] === nums[1] && MORE_THAN.test(option) !== LESS_THAN.test(option)) nums.pop();
  if (nums.length === 2) return nums[0] <= nums[1] ? [nums[0], nums[1]] : null;
  if (nums.length === 1) { const more = MORE_THAN.test(option), less = LESS_THAN.test(option); return more === less ? null : more ? [nums[0], Infinity] : [-Infinity, nums[0]]; }
  return null;
}
/** The one bracket an amount is inside; null where the options are not brackets, [] where none or several fit. */
function bracketChoice(num: Num, options: string[]): string[] | null {
  const bs = options.map((o) => ({ o, b: bracketOf(o) })).filter((x) => x.b !== undefined);
  if (bs.length < 2) return null;
  if (bs.some((x) => x.b === null)) return [];
  const v = Number(`${num.int}${num.frac ? `.${num.frac}` : ""}`);
  if (bs.some(({ b }) => b![0] === v || b![1] === v)) return [];
  const hits = bs.filter(({ b }) => b![0] < v && v < b![1]);
  return hits.length === 1 ? [hits[0].o] : [];
}

// an ID number with dashes, from a field the customer approved as a number ("Federal EIN", "License no.")
const ID_LABEL = /\b(f?ein|tin|itin|ubi|uei|duns|number|no|nr|num|id|identification|registration|licen[cs]e|permit|code)\b|#|番号|号码|號碼|번호|nummer|num[ée]ro|n[úu]mero|(?<![\p{L}])(num[ăa]r\p{L}*|numri|broj\p{L}*|[čc][íi]slo|numer\p{L}*|nomor|numaras[ıi]|номер\p{L}*|број\p{L}*)(?![\p{L}])|sz[áa]ma?(?![\p{L}])|رقم|شماره|מספר/iu;
export function idOf(value: string, label = ""): string[] | null {
  if (label && !ID_LABEL.test(label)) return null;
  const v = value.trim();
  if (!/^[A-Za-z0-9]+(?:[-–][A-Za-z0-9]+)+$/.test(v) || (v.match(/\d/g)?.length ?? 0) < 5) return null;
  return v.split(/[-–]/);
}
const NO_DASH = /\b(no|without|omit|exclude|do not (include|use|enter|type)|don'?t (include|use|enter|type))\s+(the\s+|any\s+)?(dash(es)?|hyphens?|spaces?|special characters)\b|\b(numbers?|digits?|numeric) only\b|\bonly (numbers|digits)\b|sin (guiones|guion)|ohne (bindestrich|striche?)|sans (tirets?|traits? d'union)|senza trattin/i;
const CELLS_DASH = /[_□☐▢]\s*[-–—]\s*[_□☐▢]/u;
/** An ID number without its dashes where the box prints them or can't hold them; one group of it where the box takes
 *  that many digits (an EIN's 2, then its 7). */
function idRenderings(segs: string[], c: FieldText): { values: string[]; parts: Part[] } {
  const s = said(c);
  if (!ID_LABEL.test(s)) return { values: [], parts: [] };
  const all = segs.join("");
  const said_n = Number(s.match(/(?<!\d)(\d{1,2})[- ]?(digits?|characters?|chars?|cells?)\b/i)?.[1] ?? NaN);
  const cap = c.max && c.max < 64 ? c.max : said_n;
  if (NO_DASH.test(s) || CELLS_DASH.test(c.hint ?? "") || cap === all.length) return { values: [all], parts: ["id"] };
  const hits = segs.map((x, i) => ({ x, i })).filter(({ x }) => x.length === cap);
  return hits.length === 1 ? { values: [hits[0].x], parts: [`id_${hits[0].i + 1}` as Part] } : { values: [], parts: [] };
}

// an ID number written after its scheme's name ("ACN 631 204 557", "EIN 12 3456789"): it goes in a box for an ID number
// as written, without the name, or as its digits alone, never in a box that names another scheme ("ABN" is not "ACN")
const SCHEMES = "ABN|ACN|ARBN|EIN|FEIN|ITIN|SSN|TIN|TFN|VAT|GST|HST|QST|NZBN|UEN|CRN|BRN|NIF|NIE|CIF|NIPC|NIPT|RUT|RUC|RFC|CUIT|CNPJ|CPF|KVK|SIRET|SIREN|UTR|PAN|TAN|CIN|GSTIN|UBI|DUNS|BIN|TRN|IDNO|IDNP|NIP|REGON|KRS|OIB|PIB|JMBG|EGN|EIK|CNP|CUI|NPWP|NUIT|NINEA|IFU|NIU|TPIN|VKN|ИНН|ОГРН|ЕИК|ЕГН|ЈМБГ|ПИБ|ЄДРПОУ|РНОКПП";
const SCHEME_ALSO: Record<string, string[]> = { TIN: ["EIN", "FEIN", "SSN", "ITIN"], EIN: ["FEIN"], FEIN: ["EIN"] };
export function schemeIdOf(value: string): { scheme: string; spaced: string; digits: string } | null {
  const m = value.trim().match(new RegExp(`^(${SCHEMES})\\s*[:#.]?\\s*(\\d[\\d ]*\\d)$`));
  if (!m) return null;
  const digits = m[2].replace(/ /g, "");
  return digits.length >= 5 ? { scheme: m[1], spaced: m[2].replace(/ +/g, " "), digits } : null;
}
const schemesIn = (s: string) => [...s.matchAll(new RegExp(`(?<![\\p{L}])(${SCHEMES})(?![\\p{L}])`, "gu"))].map((m) => m[1]);
const ownWords = (c: FieldText) => [c.label, c.hint].filter(Boolean).join(" ") || said(c);
// schemes any country may name its own number by ("TIN", "VAT", "CRN"): a box that names one of these says nothing of
// which country's register it asks for
const ANY_COUNTRY_SCHEME = new Set(["TIN", "VAT", "GST", "HST", "QST", "DUNS", "TRN", "BIN", "CRN", "BRN"]);
// a place's or a register's initials before a number ("NI Company No", "BVI Company No"); "ID" and "No" name none
const QUALIFIER = /(?<![\p{L}])(?!(?:ID|NO|NR|PIN|TAX)(?![\p{L}]))\p{Lu}{2,4}(?![\p{L}])/u;
/** Whether a box asks for one country's own numbers by their schemes' names ("ABN or ACN or NI Company No" on Norfolk
 *  Island's liquor licence), on that country's form, for a company formed in another: its number there is no ABN or
 *  ACN, and the box's other numbers are a register's of the same place. A box that also offers a number by no scheme
 *  and no place ("IDNO/număr de înregistrare", for a founder formed abroad), or names the home register ("or foreign
 *  registration number"), takes it. */
function foreignScheme(label: string, v: string, c: FieldText, p?: Payload, site?: string): boolean {
  if (!ID_LABEL.test(label) || !idKinds(label).has("company") || schemeIdOf(v)) return false;
  const own = ownWords(c), local = (x: string) => schemesIn(x).some((k) => !ANY_COUNTRY_SCHEME.has(k)) || NATIONAL_NO.test(x);
  if (!local(own) || HOME_REG.test(own) || !abroad(p, site)) return false;
  return own.split(ID_ALT).filter((x) => x && /\p{L}/u.test(x)).every((x) => local(x) || !ID_LABEL.test(x) || QUALIFIER.test(x.replace(new RegExp(`(?<![\\p{L}])(${SCHEMES})(?![\\p{L}])`, "gu"), " ")));
}
// one country's own register numbers by their words, not their initials: Norway's "org.nr", "f.nr." and "d.nr.",
// Sweden's and Åland's "organisationsnummer" and "FO-nummer", Finland's "Y-tunnus", Denmark's "CVR" and "CPR"
const NATIONAL_NO = /(?<![\p{L}])(org\.?\s?nr\.?|organisa(sj|t)ons?nummer|f[oø]retaksnummer|f\.\s?nr\.?|f[øo]dselsnummer|d\.\s?nr\.?|fo-nummer|f[öo]retags- och organisationsnummer|y-tunnus|cvr(-nummer|-nr\.?)?|cpr(-nummer|-nr\.?)?|personnummer|henkil[öo]tunnus|kennitala)(?![\p{L}])/iu;
/** Whether a box names ID schemes and not this value's ("ABN" for an approved ACN). */
function schemeClash(v: string, c: FieldText): boolean {
  const id = schemeIdOf(v);
  if (!id) return false;
  const own = ownWords(c), named = schemesIn(own);
  if (!named.length || named.some((k) => k === id.scheme || (SCHEME_ALSO[k] ?? []).includes(id.scheme))) return false;
  // a box that offers, beside another scheme, a number of this one's kind by its words ("Company number / VAT number"
  // for an ACN) takes it there
  const kind = idKinds(id.scheme);
  return !own.split(ID_ALT).some((x) => ID_LABEL.test(x) && !schemesIn(x).length && [...idKinds(x)].some((k) => kind.has(k)));
}
function schemeRenderings(id: { scheme: string; spaced: string; digits: string }, label: string, c: FieldText): string[] {
  const s = said(c);
  if ((!ID_LABEL.test(s) && !schemesIn(s).length) || schemeClash(`${id.scheme} ${id.digits}`, c) || idKindMisfits(label, c)) return [];
  const cap = c.max && c.max < 64 ? c.max : NaN;
  const out = NO_DASH.test(s) || CELLS_DASH.test(c.hint ?? "") ? [id.digits] : [id.spaced, id.digits];
  return out.filter((x) => !(cap < x.length));
}

// what an ID number identifies: a tax account, a company's registration, a person. An approved company number never
// goes in "Tax file number" or "Passport number", nor a passport's number in "Company number"
const ID_KINDS: [string, RegExp][] = [
  ["tax", /(?<![\p{L}])(tax|taxpayer|vat|gst|hst|qst|fiscal\p{L}*|steuer\p{L}*|ust-?id\p{L}*|impuestos?|imp[ôo]ts?|imposte|tribut[áa]ri\p{L}*|contribuinte|contribuyente|btw|moms|alv|employer identification|fiskal\p{L}*|podatkow\p{L}*|podatnik\p{L}*|dav[čc]n\p{L}*|porezn\p{L}*|daňov\p{L}*|adó(sz[áa]m|azonos[íi]t[óo])\p{L}*|vergi\p{L}*|pajak|thuế|skatt\p{L}*|skat|налог\p{L}*|податк\p{L}*|порес\p{L}*)(?![\p{L}])|税|稅|納税|세금|사업자|جبائ|ضريب|مالیات/iu],
  ["tax", /(?<![\p{L}])(TIN|TFN|EIN|FEIN|ITIN|NIF|CIF|NIPC|NIPT|RFC|CUIT|RUT|RUC|RIF|NIT|RNC|RTN|UTR|PAN|TAN|GSTIN|TRN|NIP|DIČ|DIC|NPWP|OIB|PIB|CUI|VKN|TPIN|NUIT|NINEA|IFU|NIU|ИНН|ПИБ|РНОКПП|ІПН)(?![\p{L}])/u],
  ["company", /(?<![\p{L}])(company|companies|corporate|corporation|incorporation|incorporated|registry|handelsregister\p{L}*|firmenbuch\p{L}*|kvk|rcs|siren|siret|mercantil|registre du commerce|registro (delle )?imprese|trade regist(er|ry)|commercial regist(er|ry)|rccm|r\.c\.c\.m\.?)(?![\p{L}])|السجل التجاري|سجل تجاري|القيد التجاري|登记|登記|法人番号|公司|注册|註冊|会社|회사|법인/iu],
  ["company", /(?<![\p{L}])(ACN|ARBN|CRN|BRN|UEN|NZBN|CIN|KRS|REGON|IČO|ICO|EIK|ЕИК|UIC|ОГРН|ЄДРПОУ|ЕДРПОУ)(?![\p{L}])/u],
  ["company", /(?<![\p{L}])(org\.?\s?nr\.?|organisa(sj|t)ons?nummer|f[oø]retaksnummer|fo-nummer|y-tunnus|cvr(-nummer|-nr\.?)?)(?![\p{L}])/iu],
  // one country's own number for a person (Norway's "f.nr." and "d.nr.", Denmark's CPR, Iceland's kennitala): a box that
  // asks for it takes no passport number, though a box for any personal ID takes it
  ["national", /(?<![\p{L}])(f\.\s?nr\.?|f[øo]dselsnummer|d\.\s?nr\.?|cpr(-nummer|-nr\.?)?|kennitala)(?![\p{L}])/iu],
  ["person", /(?<![\p{L}])(JMBG|ЈМБГ|EGN|ЕГН|CNP|IDNP|AMKA|BSN|NINO)(?![\p{L}])/u],
  ["person", /(?<![\p{L}])(passport|pasaporte|passeport|reisepass|passaporto|paspoort|passaporte|pa[șşs]aport\p{L}*|paszport\p{L}*|paso[šs]\p{L}*|putovnic\p{L}*|паспорт\p{L}*|пасош\p{L}*|national id(entity)?|identity card|id card|social security|ssn|personal (id|identity|identification)|c[ée]dula|dni|nric|personnummer|henkil[öo]tunnus|pesel|aadhaar|identity documents?|id documents?|identification documents?|pi[èe]ces? d['’]identit[ée]|cartes? d['’]identit[ée]|documentos? de identi(dad|fica[çc][ãa]o)|documento d['’]identit[àa]|carta d['’]identit[àa]|bilhete de identidade|personalausweis|ausweis(nummer|dokument)?|identiteitsbewijs|identiteitskaart)(?![\p{L}])|护照|護照|旅券|여권|身份证|身分證|주민등록/iu],
];
// "Registration number" alone says which register no more than "Number" does: a company's, a tax office's
const REG_WORD = /(?<![\p{L}])(registration|registered|register|registr\p{L}*|matr[íi]cula|inscri[çc][ãa]o|inscripci[óo]n|immatricolazione|[îi]nregistr\p{L}*|rejestr\p{L}*|tescil\p{L}*|рег[иі]стр\p{L}*|реєстр\p{L}*|регистар\p{L}*)(?![\p{L}])|登録|등록/iu;
// the alternatives a box offers ("Company number / VAT number", "Handelsregisternummer oder Steuernummer", 登记号或税号):
// each says its own kind of number. Never "of": "Tax number of the company" is one tax number (and so Dutch "of" too)
const ID_ALT = /\s*[/|]\s*|\s*(?:或者|或|または|又は|또는)\s*|(?<![\p{L}])(?:or|oder|ou|o|eller|lub|albo|или|або|ili|sau|vagy|veya|atau|nebo|alebo|أو|یا|או)(?![\p{L}])/iu;
/** The kinds of ID a label or a box names; a tax registration is a tax number, not a company's registration, but a box
 *  that offers a company's number or a tax number takes either. */
function idKinds(s: string): Set<string> {
  const out = new Set<string>();
  for (const part of s.split(ID_ALT)) {
    const k = kindsIn(ID_KINDS, part);
    if (k.has("tax")) k.delete("company");
    for (const x of k) out.add(x);
  }
  return out;
}
/** Whether this box asks for a different kind of ID number than the approved one is. */
function idKindMisfits(label: string, c: FieldText): boolean {
  if (!ID_LABEL.test(label)) return false;
  const x = idKinds(ownWords(c)), y = idKinds(label);
  if (y.has("national")) y.add("person");
  return x.size > 0 && y.size > 0 && ![...x].some((k) => y.has(k));
}
// a box that asks for the number a company has where it was formed, not where it is registering now
const HOME_REG = /(?<![\p{L}])(home|original|origin|foreign|overseas|abroad|parent|outside|external|country of (incorporation|registration|origin)|place of (incorporation|registration)|jurisdiction|extranjer\p{L}*|[ée]trang\p{L}*|d'origine|ausl[äa]nd\p{L}*|herkunft\p{L}*|estero|esteri|buitenland\p{L}*|estrangeir\p{L}*|origem|origen|matriz|maison m[èe]re|muttergesellschaft)(?![\p{L}])|本国|母国|海外|外国|境外|본국/iu;
// a box that says who gives the number, or that it is the local one: then it is the register of the form's own country
const LOCAL_REG = /(?<![\p{L}])(issued|assigned|allocated|given) by|(?<![\p{L}])(local|domestic)(?![\p{L}])|d[ée]livr[ée]e? par|attribu[ée]e? par|erteilt|vergeben|expedid[oa] por|asignad[oa] por|emitid[oa] por|rilasciat[oa] da|toegekend door/iu;
/** Whether the box asks for the company's registration number here, on another country's form than the one the
 *  company was formed in: "Company Registration No. (issued by Companies House)" on a Gibraltar form asks for
 *  Gibraltar's, not the approved Australian one. A box that only says "Registration code", in a part of a form about
 *  the company where it was formed, takes it, and so does one that says home, original or foreign. */
function regAbroad(label: string, c: FieldText, p?: Payload, site?: string): boolean {
  if (!ID_LABEL.test(label) || !idKinds(label).has("company")) return false;
  const box = ownWords(c), k = idKinds(box);
  return ID_LABEL.test(box) && (k.has("company") || (!k.size && REG_WORD.test(box))) && LOCAL_REG.test(box) && !HOME_REG.test(box) && abroad(p, site);
}

// ---------------------------------------------------------------- countries, yes and no, web addresses
// An approved country ("United States"), yes or no, or web address, written in the form's own words: the country's name
// and the yes or no in the language of the form's country or script ("Verenigde Staten", "アメリカ合衆国", "oui"), the
// bare domain where the box asks for a domain. Never an abbreviation ("USA" where a form says "no abbreviations"), never
// another country's name, and never a word that answers anything but yes or no ("有" is "have").

// languages a country's forms are also written in, beyond its first
// a country's other official languages, and the one its offices write in where Intl's first is another (Haiti's forms
// are in French, Senegal's, Mali's and Niger's too, Morocco's, Algeria's and Tunisia's often, Paraguay's in Spanish)
const MORE_LANGS: Record<string, string[]> = { HT: ["fr"], SN: ["fr"], ML: ["fr"], NE: ["fr"], CF: ["fr"], TD: ["fr"], MG: ["fr"], RW: ["fr", "en"], BI: ["fr"], KM: ["fr"], DJ: ["ar"], MR: ["fr"], MA: ["fr"], DZ: ["fr"], TN: ["fr"], LB: ["fr", "en"], PY: ["es"], VU: ["fr", "en"], SC: ["en"], MU: ["en"], CM: ["en"], CW: ["nl"], CA: ["fr"], CH: ["fr", "it"], BE: ["fr", "de"], LU: ["fr", "de"], SG: ["zh-Hans", "ms"], HK: ["en"], IN: ["en"], PH: ["en"], ZA: ["af"], IE: ["ga"], FI: ["sv"], MY: ["en"], NG: ["en"], KE: ["en"], PK: ["en"], IL: ["ar"], AE: ["en"], QA: ["en"], ES: ["ca", "eu", "gl"] };
const SCRIPT_LANGS: [RegExp, string[]][] = [
  [/[぀-ヿ]/u, ["ja"]], [/\p{Script=Hangul}/u, ["ko"]], [/\p{Script=Han}/u, ["zh-Hans", "zh-Hant", "ja"]], [/\p{Script=Cyrillic}/u, ["ru", "uk", "bg", "sr"]],
  [/\p{Script=Greek}/u, ["el"]], [/\p{Script=Hebrew}/u, ["he"]], [/\p{Script=Arabic}/u, ["ar", "fa", "ur"]], [/\p{Script=Thai}/u, ["th"]], [/\p{Script=Devanagari}/u, ["hi"]],
];
// the words of a box that asks for a country, and the languages they are in ("Land" is German and Dutch)
const COUNTRY_WORDS: [RegExp, string[]][] = [
  [W("countr(y|ies)|nationalit(y|ies)|citizenships?"), ["en"]],
  [W("pays|nationalit[ée]s?|citoyennet[ée]s?"), ["fr"]],
  [W("staat|staatsangeh[öo]rigkeit(en)?|herkunftsland|sitzstaat|nationalit[äa]t"), ["de", "nl"]],
  // German compounds that end in the country ("Registrierungsland", "Gründungsstaat", "Wohnsitzland")
  [W("(registrierungs|eintragungs|gr[üu]ndungs|inkorporations|sitz|domizil|wohnsitz|wohn|geburts|herkunfts|heimat|aufenthalts)(land|staat)"), ["de"]],
  [W("nationaliteit|staatsburgerschap|vestigingsland|(registratie|oprichtings|geboorte|woon|herkomst)land"), ["nl"]],
  [W("pa[ií]s|nacionalidad|ciudadan[ií]a"), ["es", "pt"]],
  [W("nacionalidade|cidadania"), ["pt"]],
  [W("nacionalitats?|ciutadania"), ["ca"]],
  [W("paese|stato estero|nazionalit[àa]|cittadinanza"), ["it"]],
  [/国籍|國籍|国家|國家|国名|國名|設立国|设立国|所在国|国・地域|国\/地区|國\/地區/u, ["ja", "zh-Hans", "zh-Hant"]],
  // a country named by what happened there: 登録国, 註冊國, 设立登记国, 居住国, 出生国
  [/(注册|註冊|登録|登记|登記|设立|設立|成立|居住|所在|出生|本店所在|注册地|註冊地|成立地|居住地|出生地|设立登记|設立登記)(国|國)/u, ["ja", "zh-Hans", "zh-Hant"]],
  [/국적|국가|나라/u, ["ko"]],
  [W("landekode|hjemland|statsborgerskab|statsborgerskap|nationalitet|nasjonalitet"), ["da", "nb"]],
  [W("landskod|landkod|hemland|medborgarskap|nationalitet"), ["sv"]],
  [W("statsborgerskap"), ["nb"]],
  // Scandinavian compounds that end in the country ("Registreringsland", "Bopælsland", "Stiftelseland")
  [W("(registrerings|stiftelses?|etablerings|hjemsteds|hemvists?|bop[æe]ls|bosteds|bos[äa]ttnings|f[øo]dsels|f[öo]delse|f[øo]de|hjem)land"), ["da", "nb", "sv"]],
  [W("maa|kotimaa|valtio|kansalaisuus|maakoodi|(rekister[öo]inti|perustamis|asuin|kotipaikka|syntym[äa]|sijainti)maa"), ["fi"]],
  [W("kraj[ue]?|pa[ńn]stw[ao]|obywatelstwo|narodowo[śs][ćc]"), ["pl"]],
  [W("stát|země|st[áa]tn[íi] p[řr][íi]slu[šs]nost|ob[čc]anstv[íi]"), ["cs"]],
  [W("štát|krajina|[šs]t[áa]tna pr[íi]slu[šs]nos[ťt]|ob[čc]ianstvo"), ["sk"]],
  [W("orsz[áa]g(a|ok)?|[áa]llampolg[áa]rs[áa]g"), ["hu"]],
  [W("[țţ]ar[aă]|[țţ][ăa]rii|cet[ăa][țţ]enie"), ["ro"]],
  [W("[üu]lke(si|nin|de)?|uyru[ğg]u?|vatanda[şs]l[ıi][ğg][ıi]?"), ["tr"]],
  [W("negara|kewarganegaraan|warganegara"), ["id", "ms"]],
  [W("r[íi]kisfang\\p{L}*|b[úu]setuland\\p{L}*"), ["is"]],
  [W("riik|kodakondsus\\p{L}*"), ["et"]],
  [W("shtet\\p{L}*"), ["sq"]],
  [W("valsts|pilson[īi]b\\p{L}*"), ["lv"]],
  [W("valstyb\\p{L}*|[šs]alis|pilietyb\\p{L}*"), ["lt"]],
  // Croatian, Slovenian, Serbian and Bosnian share these: the site's country says which
  [W("dr[žz]av\\p{L}*"), []],
  [/държава/iu, ["bg"]],
  [/(?<![\p{L}])држав\p{L}*/iu, ["sr", "mk"]],
  [W("qu[ốo]c gia|qu[ốo]c t[ịi]ch"), ["vi"]],
  [/χώρα|υπηκοότητα|ιθαγένεια|κράτος/iu, ["el"]],
  [/стран[аыуе]|гражданство|країн[аиі]|громадянство/iu, ["ru", "uk"]],
  [/الدولة|دولة\s+(التأسيس|التسجيل|الإقامة|الميلاد|المنشأ)|بلد|الجنسية/u, ["ar"]],
  [/מדינה|מדינת\s+(ה?התאגדות|ה?רישום|ה?מגורים|ה?לידה|ה?מוצא|ה?אזרחות|ה?תושבות)|אזרחות/u, ["he"]],
  [/ประเทศ|สัญชาติ/u, ["th"]],
];
// a country of a company (where it was formed or registered) or of a person (citizenship, birth); "nationality" is both
const ENTITY_KIND = new RegExp(`(?<![\\p{L}])(incorporat\\p{L}*|incorporaci[óo]n|incorpora[çc][ãa]o|incorporazione|formation|formed|organi[sz]ed|organi[sz]ation|registration|registered|establish\\p{L}*|company|corporation|entity|headquarters|head office|principal (place of business|office)|hauptsitz|constitution|constituci[oó]n|constitui\\p{L}*|oprichting|inschrijving|ingeschreven|rechtspersoon|vennootschap|lichaam|institutions?|gr[üu]ndung|gegr[üu]ndet|gesellschaft|sitz|sede|si[èe]ge|soci[ée]t[ée]|sociedad|societ[àa]|immatricul\\p{L}*|enregistr\\p{L}*|registro|registrazione|sjedi[šs]t\\p{L}*|sede[žz]\\p{L}*|s[íi]dl\\p{L}*|siedzib\\p{L}*|sz[ée]khely\\p{L}*|sediu\\p{L}*|legal (person|entit(y|ies))|juristische[nr]? person(en)?|personnes? morales?|personas? jur[ií]dicas?|pessoas? jur[ií]dicas?|person[ae] giuridic[ah]e?|osob[ay] prawn\\p{L}*|pr[áa]vnick[áa] osob\\p{L}*|jogi szem[ée]ly\\p{L}*|t[üu]zel ki[şs]i\\p{L}*|juridisk(e)? person(er)?|persoan\\p{L}* juridic\\p{L}*|d[ée]nominations? sociales?|raison sociale|raz[óo]n social|denominaci[óo]n social|ragione sociale|denomina[çc][ãa]o social|firmenname|business name|stock exchange|legal form|forme juridique|forma jur[ií]dica|rechtsform|registre du commerce|registro mercantil|registro de comercio|trade regist\\p{L}*|commercial regist\\p{L}*|handelsregister\\p{L}*|заңды тұлға\\p{L}*|selia|selin[ëe]?|selis[ëe]?|shoq[ëe]ri\\p{L}*|person\\p{L}* juridik\\p{L}*|regjistrim\\p{L}*|regjistruar|themelim\\p{L}*|themeluar|listuar n[ëe] burs[ëe])(?![\\p{L}])|έδρ\\p{L}*|юридическ\\p{L}* лиц\\p{L}*|юридичн\\p{L}* особ\\p{L}*|設立|设立|설립|注册|登記|登记|法人|법인|公司|회사|本社|本店|总部|總部|본사|الشركة|شركة|الشخص الاعتباري|شخص اعتباري|الشخص المعنوي|السجل التجاري|سجل تجاري|الكيان القانوني|الكيان النظامي|تاريخ التأسيس|تاريخ التأسس`, "iu");
const PERSON_KIND = new RegExp(`(?<![\\p{L}])(citizenship|citoyennet[ée]|ciudadan[ií]a|cittadinanza|staatsangeh[öo]rigkeit(en)?|staatsburgerschap|cidadania|birth|naissance|nacimiento|nascita|geburt\\p{L}*|natural person|personne physique|persona f[ií]sica|nat[üu]rliche person|natuurlijk persoon|statsborgerskab|statsborgerskap|medborgarskap|kansalaisuus|obywatelstwo|st[áa]tn[íi] p[řr][íi]slu[šs]nost|ob[čc]anstv[íi]|[šs]t[áa]tna pr[íi]slu[šs]nos[ťt]|ob[čc]ianstvo|[áa]llampolg[áa]rs[áa]g|cet[ăa][țţ]enie|vatanda[şs]l[ıi]k|kewarganegaraan|passports?|passeport|pasaporte|passaporto|passaporte|reisepass|paspoort|dr[žz]avljanstv\\p{L}*|kodakondsus\\p{L}*|pilietyb\\p{L}*|pilson[īi]b\\p{L}*|f[æa]ðing\\p{L}*|vegabr[ée]f\\p{L}*|urodzeni\\p{L}*|narozen[íi]\\p{L}*|narodenia|sz[üu]let[ée]s\\p{L}*|na[șşs]ter\\p{L}*|do[ğg]um|ro[đd]enj\\p{L}*|geboorte\\p{L}*|nascimento|f[öo]delse\\p{L}*|f[øo]dsel\\p{L}*|syntym[äa]\\p{L}*|paszport\\p{L}*|[úu]tlev[ée]l\\p{L}*|pa[șş]aport\\p{L}*|putovnic\\p{L}*|ciutadania|naixement|passaport|individuals?|directors?|dirigeant\\p{L}*|titres? de s[ée]jour|cartes? de s[ée]jour|permis de s[ée]jour|residence permits?|aufenthalts(titel|erlaubnis)\\p{L}*|permisos? de residencia|persoan\\p{L}* fizic\\p{L}*|fyzick[áa] osob\\p{L}*|osob[ay] fizyczn\\p{L}*|his/her|his or her|her/his|he/she|she/he|person\\p{L}* fizik\\p{L}*|shtet[ëe]si\\p{L}*|lindj\\p{L}*|lindur|(e-?mail|courriel|t[ée]l[ée]phone|t[ée]l\\.?|portable|mobile|fax|adresse) personnel(le)?|personal (e-?mail|phone|telephone|mobile|cell)|(correo|tel[ée]fono|celular|m[óo]vil) personal|(e-?mail|telefone|telem[óo]vel|celular) pessoal|pers[öo]nliche (e-?mail|telefon\\p{L}*|handynummer)|persoonlijk(e)? (e-?mail|telefoon\\p{L}*))(?![\\p{L}])|γέννησ\\p{L}*|διαβατήρ\\p{L}*|рождени\\p{L}*|паспорт\\p{L}*|пасош\\p{L}*|pasoš\\p{L}*|出生|출생|시민권|公民|自然人|护照|護照|旅券|여권|гражданство|громадянство|אזרחות`, "iu");
// a person a box may ask the name of by their role or their papers: a director, a legal representative, a passport's
const PERSON_ROLE = new RegExp(`${PERSON_KIND.source}|(?<![\\p{L}])(dirigeant\\p{L}*|g[ée]rant\\p{L}*|representatives?|representantes?|repr[ée]sentant\\p{L}*|representant|vertreter\\p{L}*|officers?)(?![\\p{L}])|(?<![\\p{L}])(руководител\\p{L}*|директор\\p{L}*|керівник\\p{L}*|кіраўнік\\p{L}*)(?![\\p{L}])`, "iu");
// a company's own name or the name it trades under, as approved ("Business name", "Trading name")
const TRADE_NAME = /(?<![\p{L}])(trad(e|ing)\s+names?|doing business as|d\.?b\.?a\.?|nom commercial|enseigne|nombre comercial|denominaci[óo]n comercial|d[ée]nomination commerciale|nome commerciale|nome fantasia|appellation commerciale|nom d['’]usage commercial|handelsnaam|handelsname)(?![\p{L}])|商号|屋号|الشهرة التجارية/iu;
const TRADE_NOT = /(?<![\p{L}])(applicant\p{L}*|entity|employer|parent|holding|your name|uw naam|votre nom|su nombre|seu nome|ihr name|demandeur|solicitante|requerente|antragsteller\p{L}*|aanvrager)(?![\p{L}])/iu;
const companyNameField = (label: string) => NAME_LABEL.test(label) && (ENTITY_KIND.test(label) || TRADE_NAME.test(label)) && !PERSON_KIND.test(label);
// an approved person's name: "Director's given names", "Owner's family name"
const personNameField = (label: string) => NAME_LABEL.test(label) && !companyNameField(label) && (PERSON_ROLE.test(label) || FAMILY.test(label) || BUSINESS_PERSON.test(label) || /(?<![\p{L}])(given|first|middle|fore)\s*names?(?![\p{L}])/iu.test(label));
// a box for a business's own name in any words: "Raison sociale", "Name of entity", "Business name", "Nome da firma",
// "Proposed corporate name" (blind world set 5, 2026-12-07: a director's name was let into all of these)
const ORG_NAME_WORDS = /(?<![\p{L}])((business|company|corporate|entity|firm|enterprise|undertaking|organi[sz]ation)['’]?s?\s+names?|names?\s+of\s+(the\s+)?(business|enterprise|firm|undertaking|organi[sz]ation)|nome da (firma|empresa)|nom de (l['’]entreprise|la soci[ée]t[ée])|nombre de (la )?(empresa|sociedad)|denominazione|naziv (firme|preduze[ćc]a|dru[šs]tva|subjekta)|firmanavn|f[öo]retagsnamn|bedrijfsnaam|unternehmensname|yrityksen nimi)(?![\p{L}])|наименование (организации|юридического лица)|назив (фирме|предузећа|друштва|правног лица)|公司名称|公司名稱|会社名|法人名|회사명|اسم (الشركة|المؤسسة)/iu;
// a box for the name a company is registered under, which its trading name is not
const LEGAL_NAME_BOX = /(?<![\p{L}])((registered|legal|full|official|incorporated|statutory)\s+((company|business|entity|corporate)\s+)?names?|company'?s?\s+name|name of (the )?(company|corporation|entity)|corporate name|entity name|raz[óo]n social|raison sociale|d[ée]nomination sociale|denominaci[óo]n social|ragione sociale|denomina[çc][ãa]o social|firmenname|statutaire naam|^[\s\p{P}\d]*(entity|company|corporation|enterprise|entreprise|empresa|soci[ée]t[ée]|sociedad|unternehmen)[\s\p{P}]*$|d[ée]nomination(?! commerciale)|denominaci[óo]n(?! comercial)|denominazione(?! commerciale)|denomina[çc][ãa]o(?! comercial))(?![\p{L}])|الاسم الاجتماعي|التسمية الاجتماعية|اسم الشركة/iu;
const ORG_NAME_BOX = new RegExp(`${LEGAL_NAME_BOX.source}|${TRADE_NAME.source}|${ORG_NAME_WORDS.source}`, "iu");
const countryKind = (text: string) => { const e = ENTITY_KIND.test(text), p = PERSON_KIND.test(text); return e === p ? null : e ? "entity" : "person"; };
// a box's neighbours say whose block it is in: a first name, a sex or a date of birth beside it are a person's
const PERSON_NEAR = new RegExp(`${PERSON_KIND.source}|(?<![\\p{L}])(first names?|given names?|forenames?|surnames?|last names?|family names?|middle names?|sex|gender|age|pr[ée]noms?|nom de famille|vorname\\p{L}*|nachname\\p{L}*|geschlecht|apellidos?|sexo|nome proprio|cognome|sesso|voorna(am|men)|achternaam|geslacht|sobrenome|etunimi|sukunimi|f[öo]rnamn|efternamn|fornavn|etternavn|efternavn|imi[ęe]|nazwisko|p[łl]e[ćc]|jm[ée]no|p[řr][íi]jmen[íi]|pohlav[íi]|ut[óo]n[ée]v|vezet[ée]kn[ée]v|prenume\\p{L}*|soyad[ıi]|ime|prezime|occupations?|professions?|ocupaci[óo]n|professione|beroep|beruf)(?![\\p{L}])|姓名|氏名|성명|이름|性别|性別|фамилия|имя`, "iu");
// a birth's registration or certificate is a person's ("Birth Registration Number"), not a company's register
const entityNear = (near: string) => ENTITY_KIND.test(near.replace(/(?<![\p{L}])(birth)\s+(registration|certificate)/giu, "$1"));
/** Whose block a box is in, from up to three boxes either side of it: a person's where they name only a person's
 *  things, a company's where they name only a company's, else not said. */
function pageKind(c: FieldText, page: FieldText[]): "person" | "entity" | null {
  const at = indexIn(c, page);
  if (at < 0) return null;
  const near = [...page.slice(Math.max(0, at - 3), at), ...page.slice(at + 1, at + 4)].map(said).join(" \n ");
  // a birth's registration or certificate is a person's ("Birth Registration Number"), not a company's register
  const e = entityNear(near), p = PERSON_NEAR.test(near);
  return e === p ? null : e ? "entity" : "person";
}
// what a citizen of each country is called in English, as a "Nationality" box asks for it ("Mexican"): the Foreign,
// Commonwealth and Development Office's list (Geographical Names Index, July 2026), the list Companies House takes
const CITIZEN_NAMES: Record<string, string[]> = Object.fromEntries("AD Andorran;AE Citizen of the United Arab Emirates;AF Afghan;AG Citizen of Antigua and Barbuda;AL Albanian;AM Armenian;AO Angolan;AR Argentine;AT Austrian;AU Australian;AZ Azerbaijani;BA Citizen of Bosnia and Herzegovina;BB Barbadian;BD Bangladeshi;BE Belgian;BF Burkinan;BG Bulgarian;BH Bahraini;BI Burundian;BJ Beninese;BN Bruneian;BO Bolivian;BR Brazilian;BS Bahamian;BT Bhutanese;BW Botswanan;BY Belarusian;BZ Belizean;CA Canadian;CD Congolese (DRC);CF Central African;CG Congolese (Republic of the Congo);CH Swiss;CI Ivorian;CL Chilean;CM Cameroonian;CN Chinese;CO Colombian;CR Costa Rican;CU Cuban;CV Cape Verdean;CY Cypriot;CZ Czech;DE German;DJ Djiboutian;DK Danish;DM Dominican;DO Citizen of the Dominican Republic;DZ Algerian;EC Ecuadorean;EE Estonian;EG Egyptian;ER Eritrean;ES Spanish;ET Ethiopian;FI Finnish;FJ Fijian;FM Micronesian;FR French;GA Gabonese;GB Briton/British;GD Grenadian;GE Georgian;GH Ghanaian;GM Gambian;GN Guinean;GQ Equatorial Guinean;GR Greek;GT Guatemalan;GW Citizen of Guinea-Bissau;GY Guyanese;HN Honduran;HR Croatian;HT Haitian;HU Hungarian;ID Indonesian;IE Irish;IL Israeli;IN Indian;IQ Iraqi;IR Iranian;IS Icelandic;IT Italian;JM Jamaican;JO Jordanian;JP Japanese;KE Kenyan;KG Kyrgyz;KH Cambodian;KI Citizen of Kiribati;KM Comoran;KN Citizen of St Christopher (St Kitts) and Nevis;KP North Korean;KR South Korean;KW Kuwaiti;KZ Kazakh;LA Lao;LB Lebanese;LC St Lucian;LI Liechtenstein citizen;LK Sri Lankan;LR Liberian;LS Citizen of Lesotho;LT Lithuanian;LU Luxembourger;LV Latvian;LY Libyan;MA Moroccan;MC Monegasque;MD Moldovan;ME Montenegrin;MG Citizen of Madagascar;MH Marshallese;MK Macedonian;ML Malian;MM Citizen of Myanmar;MN Mongolian;MR Mauritanian;MT Maltese;MU Mauritian;MV Maldivian;MW Malawian;MX Mexican;MY Malaysian;MZ Mozambican;NA Namibian;NE Nigerien;NG Nigerian;NI Nicaraguan;NL Dutch;NO Norwegian;NP Nepalese;NR Citizen of Naoero;NZ New Zealander;OM Omani;PA Panamanian;PE Peruvian;PG Papua New Guinean;PH Filipino;PK Pakistani;PL Polish;PS Palestinian;PT Portuguese;PW Palauan;PY Paraguayan;QA Qatari;RO Romanian;RS Serbian;RU Russian;RW Rwandan;SA Saudi Arabian;SB Solomon Islander;SC Citizen of Seychelles;SD Sudanese;SE Swedish;SG Singaporean;SI Slovenian;SK Slovak;SL Sierra Leonean;SM San Marinese;SN Senegalese;SO Somali;SR Surinamese;SS South Sudanese;ST Sao Tomean;SV Salvadorean;SY Syrian;SZ Swazi;TD Chadian;TG Togolese;TH Thai;TJ Tajik;TL East Timorese;TM Turkmen;TN Tunisian;TO Tongan;TR Turk/Turkish;TT Trinidad and Tobago citizen;TV Tuvaluan;TZ Tanzanian;UA Ukrainian;UG Ugandan;US American;UY Uruguayan;UZ Uzbek;VA Vatican citizen;VC Vincentian;VE Venezuelan;VN Vietnamese;VU Citizen of Vanuatu;WS Samoan;XK Kosovan;YE Yemeni;ZA South African;ZM Zambian;ZW Zimbabwean".split(";").map((x) => [x.slice(0, 2), x.slice(3).split("/")]));
// a box that asks what a citizen of a country is called ("Nationality", "Nationalité", "Staatsangehörigkeit"), in the
// languages a form may ask it in; a passport's is not among them, since a passport box takes the country itself
const NAT_ASK = new RegExp(`${W("nationalit(y|ies)|citizenships?|nationalit[ée]s?|citoyennet[ée]s?|staatsangeh[öo]rigkeit(en)?|nationalit[äa]t(en)?|nationaliteit(en)?|staatsburgerschap|nacionalidad(es)?|ciudadan[ií]a|nacionalidade(s)?|cidadania|nacionalitats?|ciutadania|nazionalit[àa]|cittadinanza|statsborgerskab|statsborgerskap|medborgarskap|nationalitet|nasjonalitet|kansalaisuus|obywatelstw\\p{L}*|narodowo[śs][ćc]\\p{L}*|st[áa]tn[íi] p[řr][íi]slu[šs]nost|ob[čc]anstv[íi]|[šs]t[áa]tna pr[íi]slu[šs]nos[ťt]|ob[čc]ianstv\\p{L}*|[áa]llampolg[áa]rs[áa]g\\p{L}*|cet[ăa][țţ]eni\\p{L}*|uyru[ğg]u?|vatanda[şs]l[ıi][ğg]?[ıi]?|kewarganegaraan|warganegara|r[íi]kisfang\\p{L}*|kodakondsus\\p{L}*|shtet[ëe]si\\p{L}*|pilson[īi]b\\p{L}*|pilietyb\\p{L}*|dr[žz]avljanstv\\p{L}*|qu[ốo]c t[ịi]ch").source}|国籍|國籍|국적|гражданство|громадянство|υπηκοότητα|ιθαγένεια|الجنسية|אזרחות|สัญชาติ`, "iu");
// and a box that asks which country, which takes the country's own name and never what a citizen of it is called
const COUNTRY_ASK = new RegExp(`${W("countr(y|ies)|nation|state|jurisdiction|pays|[ée]tats?|l[äa]nder|land|herkunftsland|sitzstaat|vestigingsland|staat|pa[íi]s(es)?|estado|na[çc][ãa]o|paese|stato|landekode|hjemland|landskod|landkod|hemland|b[úu]setuland\\p{L}*|maa|kotimaa|valtio|maakoodi|kraj|pa[ńn]stwo|st[áa]t|zem[ěe]|krajina|orsz[áa]g|[țţ]ar[aă]|[üu]lke|negara|riik|valsts|valstyb\\p{L}*|[šs]alis|shtet|dr[žz]av[aeiu]|qu[ốo]c gia|n[ưu][ớo]c").source}|国家|國家|国名|國名|設立国|设立国|所在国|国・地域|国\\/地区|國\\/地區|국가|나라|страна|країна|χώρα|κράτος|الدولة|بلد|מדינה|ประเทศ`, "iu");
/** A box that asks what a citizen of the country is called, not which country it is ("Country of nationality" takes
 *  "Mexico"), and whose own example is not a country's name. */
const natBox = (c: FieldText) => { const s = said(c); return NAT_ASK.test(s) && !COUNTRY_ASK.test(s) && !(c.hint && countriesIn(c.hint).size); };
// every country's name in a language, folded, worked out once: a citizen's name is read against all of them
const FOLDED_NAMES = new Map<string, [string, string][]>();
function foldedNames(l: string): [string, string][] {
  let m = FOLDED_NAMES.get(l);
  if (!m) {
    let d: Intl.DisplayNames | null = null;
    try { d = new Intl.DisplayNames([l], { type: "region", fallback: "none" }); } catch { d = null; }
    m = d ? Object.keys(ALPHA3).flatMap((k) => { let n = ""; try { n = d!.of(k) ?? ""; } catch { n = ""; } return n ? [[k, foldName(n)] as [string, string]] : []; }) : [];
    FOLDED_NAMES.set(l, m);
  }
  return m;
}
// an x and a ks are one sound: Norwegian names the country "Mexico" and its citizens "meksikansk"
const ks = (s: string) => s.replace(/x/g, "ks");
const sharedStart = (a: string, b: string) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
/** Whether a value is what a citizen of this country is called, in a language the form is written in: it starts as the
 *  country's own name does, and of every country's name in that language this one's is matched the most completely.
 *  So "mexicaine" is Mexique's, "nigérian" Nigeria's and not Niger's, and "indonésienne" Indonésie's and not Inde's. */
function citizenFits(v: string, code: string, c: FieldText, site?: string): boolean {
  const w = ks(foldName(v));
  if (!/^\p{L}[\p{L}'’-]*( \p{L}[\p{L}'’-]*)?$/u.test(w)) return false;
  // CITIZEN_NAMES covers English exactly, and formLangs offers English for every form: reading English here as well
  // would let a word of one language be read against English's country names, where nothing beats it
  const sets = formLangs(c, site).filter((l) => !l.startsWith("en")).map((l) => foldedNames(l).map(([k, n]) => [k, ks(n)] as [string, string]));
  // a name the value takes up whole wins ("niger" by "nigérien", where "nigeria" differs at its last letter), and
  // between two whole or two part names the one matched further for its length, so each of a close pair takes only its
  // own citizens' name ("nigérian" is Nigeria's) and a long name beats a short one it starts like ("Estados Unidos"
  // beats "Estonia" for "estadounidense")
  const rank = (q: number, n: string): [number, number] => [q === n.length ? 1 : 0, (q * q) / n.length];
  const over = (a: [number, number], b: [number, number]) => a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
  let best: [number, number] | null = null;
  for (const names of sets) {
    const ours = names.find(([k]) => k === code)?.[1];
    // the country's own name is no citizen's name here: it is a rendering of the country already
    if (!ours || w === ours || w.length > ours.length + 8) continue;
    const p = sharedStart(w, ours);
    if (p < 3 || p * 3 < ours.length) continue;
    const r = rank(p, ours);
    if (!best || over(r, best)) best = r;
  }
  if (!best) return false;
  // and no other country, in any language the form may be written in, is named as closely: a page can be read in
  // several, and a word matched there as well as here says nothing about which country the box was given
  for (const names of sets) for (const [k, n] of names) if (k !== code && !over(best, rank(sharedStart(w, n), n))) return false;
  return true;
}
/** Whether this box takes this approved country written this way: one of the country's renderings for the box, or what
 *  a citizen of it is called where the box asks for a nationality and the box is not a dropdown. */
function countryTakes(code: string, label: string, v: string, c: FieldText, site?: string, page: FieldText[] = [c]): boolean {
  const values = countryRenderings(code, label, c, site, page);
  if (values.some((x) => same(x, v))) return true;
  return !!values.length && !(c.options ?? []).length && natBox(c) && citizenFits(v, code, c, site);
}
// a person's country by citizenship (a passport's) or by where they live: "Passport country" takes the one, not the other
const CITIZEN_TIE = new RegExp(`(?<![\\p{L}])(citizen\\p{L}*|nationalit\\p{L}*|passports?|citoyennet[ée]|passeport|staatsangeh[öo]rigkeit(en)?|reisepass|nacionalidad|ciudadan[ií]a|pasaporte|cittadinanza|nazionalit[àa]|passaporto|nationaliteit|staatsburgerschap|paspoort|nacionalidade|cidadania|passaporte|kansalaisuus|statsborgerskab|statsborgerskap|medborgarskap|nationalitet|nasjonalitet|obywatelstwo|narodowo[śs][ćc]|st[áa]tn[íi] p[řr][íi]slu[šs]nost|ob[čc]anstv[íi]|[šs]t[áa]tna pr[íi]slu[šs]nos[ťt]|ob[čc]ianstvo|[áa]llampolg[áa]rs[áa]g|cet[ăa][țţ]enie|uyru[ğg]u?|vatanda[şs]l[ıi]k|kewarganegaraan|qu[ốo]c t[ịi]ch|r[íi]kisfang\\p{L}*|dr[žz]avljanstv\\p{L}*|kodakondsus\\p{L}*|shtet[ëe]si\\p{L}*|pilietyb\\p{L}*|pilson[īi]b\\p{L}*|nacionalitat\\p{L}*|ciutadania|passaport)(?![\\p{L}])|国籍|國籍|护照|護照|旅券|국적|여권|시민권|пасош\\p{L}*|pasoš\\p{L}*|гражданство|громадянство|υπηκοότητα|ιθαγένεια|الجنسية|אזרחות|สัญชาติ`, "iu");
const RESIDE_TIE = new RegExp(`(?<![\\p{L}])(residen\\p{L}*|resides?|lives?|living|wohnsitz\\p{L}*|wohnort\\p{L}*|wohnhaft|ans[äa]ssig|r[ée]sidence|r[ée]sident|r[ée]sidant|demeurant|residencia|residente|residenza|woonplaats|woonland|resid[êe]ncia|reziden\\p{L}*|rezyden\\p{L}*|asuinmaa|bosted(sland)?|bostad(sland)?|bop[æa]l(s?land)?|zamieszkani\\p{L}*|bydli[šs]t\\p{L}*|bydlisk\\p{L}*|trval\\p{L}* pobyt|lak[óo]hely\\p{L}*|prebivali[šs]\\p{L}*|ikamet\\p{L}*|vendbanim\\p{L}*|tempat tinggal|b[úu]set\\p{L}*)(?![\\p{L}])|κατοικ\\p{L}*|проживан\\p{L}*|местожительств\\p{L}*|居住|거주`, "iu");
// where only a person lives: a company is resident (for tax) somewhere, but it does not live or dwell there
const PERSON_RESIDE = new RegExp(`(?<![\\p{L}])(lives?|living|r[ée]sidant|demeurant|usual(ly)? resid\\p{L}*|habitual\\p{L}* resid\\p{L}*|residencia habitual|r[ée]sidence habituelle|wohnsitz\\p{L}*|wohnort\\p{L}*|wohnhaft|woonplaats|woonland|asuinmaa|bosted(sland)?|bostad(sland)?|bop[æa]l(s?land)?|zamieszkani\\p{L}*|bydli[šs]t\\p{L}*|bydlisk\\p{L}*|trval\\p{L}* pobyt|lak[óo]hely\\p{L}*|prebivali[šs]\\p{L}*|ikamet\\p{L}*|tempat tinggal|b[úu]set\\p{L}*)(?![\\p{L}])|κατοικ\\p{L}*|проживан\\p{L}*|местожительств\\p{L}*|居住|거주`, "iu");
const SEAT_TIE = new RegExp(`(?<![\\p{L}])(domicil\\p{L}*|kotipaikka|hemvist|sitz|si[èe]ge|sede|sjedi[šs]t\\p{L}*|sede[žz]\\p{L}*|s[íi]dl\\p{L}*|siedzib\\p{L}*|sz[ée]khely\\p{L}*|sediu\\p{L}*|selia|selin[ëe]?|selis[ëe]?|vendodhj\\p{L}*)(?![\\p{L}])|έδρ\\p{L}*`, "iu");
// where a company was made: incorporated, constituted, registered
const FORMED_TIE = new RegExp(`(?<![\\p{L}])(incorporat\\p{L}*|incorporaci[óo]n|incorpora[çc][ãa]o|incorporazione|formation|formed|organi[sz]ed|registration|registered|establish\\p{L}*|constitution|constituci[oó]n|constitui\\p{L}*|costituzione|costituit\\p{L}*|oprichting|opgericht|gr[üu]ndung|gegr[üu]ndet|immatricul\\p{L}*|enregistr\\p{L}*|registrazione|registro|regjistrim\\p{L}*|regjistruar|themelim\\p{L}*|themeluar)(?![\\p{L}])|設立|设立|설립|注册|登記|登记`, "iu");
/** "citizen", "reside" (where a person lives), "seat" (a domicile, a person's or a company's) or "formed" (where a
 *  company was incorporated), from a box's words. */
const tieOf = (text: string) => { const t = ([["citizen", CITIZEN_TIE], ["reside", RESIDE_TIE], ["seat", SEAT_TIE], ["formed", FORMED_TIE]] as const).filter(([, re]) => re.test(text)); return t.length === 1 ? t[0][0] : null; };
// ties that never answer each other: a citizenship is not where one lives or is seated, and where one lives is not
// where a company was incorporated; a nationality may be a company's, so "citizen" and "formed" do not clash
const TIE_CLASH = ["citizen reside", "citizen seat", "formed reside"];
const tiesClash = (a: string | null, b: string | null) => !!a && !!b && a !== b && TIE_CLASH.some((x) => x === `${a} ${b}` || x === `${b} ${a}`);
// where a person was born: "Country of birth", "País de nacimiento", "Geburtsland", "Lloc de naixement"
const BORN_TIE = new RegExp(`(?<![\\p{L}])(birth\\p{L}*|born|naissance|nacimiento|nascita|geburt\\p{L}*|geboorte\\p{L}*|nascimento|naixement|f[öo]delse\\p{L}*|f[øo]dsel\\p{L}*|syntym[äa]\\p{L}*|urodzeni\\p{L}*|narozen[íi]\\p{L}*|narodenia|sz[üu]let[ée]s\\p{L}*|na[șşs]ter\\p{L}*|do[ğg]um\\p{L}*|ro[đd]enj\\p{L}*|f[æa]ðing\\p{L}*|lindj\\p{L}*|lindur)(?![\\p{L}])|γέννησ\\p{L}*|рождени\\p{L}*|народження|рођењ\\p{L}*|出生|출생|مولد|الميلاد|לידה`, "iu");
// a day, not a place: "Date of birth" is not where one was born
const DAY_WORD = /date|datum|fecha|\bdata\b|\bdob\b|дата|日期|年月日|생년월일|날짜|tarih|tanggal|ngày|päivämäärä|تاريخ|תאריך/i;
// a region a place of birth is in, between it and its country ("Província / Departament", "Region", "County")
const BIRTH_REGION = /(?<![\p{L}])(provinc\p{L}*|prov[íi]ncia|departament\p{L}*|d[ée]partements?|departamento|department|regions?|regi[óo]n|r[ée]gion|county|district\p{L}*|distrito|cant[oó]n|kanton|bundesland|wojew[óo]dztwo|oblast|županija|kraj)(?![\p{L}])|область|省|県/iu;
/** Whether a box asks for the country someone was born in: by its own words ("Country of birth"), or a bare "Country"
 *  right after the place of birth, or after it and its province ("Lloc de naixement", "Província", "País"). A
 *  citizenship, a residence or a company's country never answers it. */
function bornBox(c: FieldText, page: FieldText[]): boolean {
  const s = said(c);
  if (BORN_TIE.test(s) && !DAY_WORD.test(s)) return !CITIZEN_TIE.test(s) && !RESIDE_TIE.test(s) && !SEAT_TIE.test(s) && !FORMED_TIE.test(s);
  if (tieOf(s) || countryKind(s)) return false;
  const at = indexIn(c, page);
  for (let i = at - 1; i >= Math.max(0, at - 2); i--) {
    const x = said(page[i]);
    if (BORN_TIE.test(x) && !DAY_WORD.test(x)) return true;
    if (!["state", "none", "city"].includes(addressBox(page[i]) ?? "") && !BIRTH_REGION.test(x)) return false;
  }
  return false;
}
/** Whether a bare "Country" box stands among the parts of an address (a street, a town, a postcode beside it): the
 *  country the address is in, which a citizenship never answers. */
function addressCountry(c: FieldText, page: FieldText[]): boolean {
  const s = said(c);
  if (tieOf(s) || countryKind(s) || addressBox(c, page) !== "country") return false;
  const at = indexIn(c, page);
  if (at < 0) return false;
  return [page[at - 1], page[at + 1]].some((x) => x && ["street", "line1", "line2", "city", "zip", "city_zip", "state_zip", "number", "unit", "whole"].includes(addressBox(x, page) ?? ""));
}
// a box that asks for a number with the country ("Број пасоша и држава издавања", "Passport No. and country of issue"):
// a country alone is half of it
const NUMBER_ASKED = /(?<![\p{L}])(numbers?|n[o°º]\.|nos\.|nr\.?|n°|nº|num[ée]ros?|n[úu]meros?|nummer|број\p{L}*|broj\p{L}*|номер\p{L}*|numer\p{L}*|[čc][íi]slo)(?![\p{L}])|番号|号码|號碼|번호|رقم|מספר/iu;
// a box for a place of incorporation or for a country by another word: "Jurisdiction in which incorporated"
// a box that asks where an office or an address is ("whose registered office is at", "Address"): it takes the address,
// never a country alone
const OFFICE_AT = /(?<![\p{L}])(address(es)?|registered office|head office|principal office|office is (at|situated|located)|premises|situated at|located at|adresse|anschrift|direcci[óo]n|indirizzo|endere[çc]o|adres)(?![\p{L}])|住所|地址|주소|العنوان|כתובת|адрес\p{L}*/iu;
const JURISDICTION = /(?<![\p{L}])(jurisdictions?|juridictions?|jurisdicci[óo]n|giurisdizione|jurisdi[çc][ãa]o)(?![\p{L}])/iu;

/** The code a box asks for a country as: three letters ("alpha-3", "e.g. South Africa = ZAF"), two ("ISO code",
 *  "e.g. DE"), or null where it asks for a name. "Country code" alone is not one: a phone's dialling code goes by it too. */
const LETTERS = "letters?|characters?|chars?|bogstaver|bokst[äa]ver|buchstaben|lettres|letras|lettere|kirjain\\w*|litery|p[íi]smen\\w*|bet[űu]\\w*|litere";
function countryCodeAsked(text: string): 2 | 3 | null {
  if (/\bal[pf]ha[- ]?3\b/i.test(text) || new RegExp(`(?<![\\p{L}\\p{N}])(3|three|tre|tr[eê]s|drei|trois|drie|kolme|trzy|t[řr]i|h[áa]rom|trei)[- ]?(${LETTERS})(?![\\p{L}])`, "iu").test(text)) return 3;
  if (/\bal[pf]ha[- ]?2\b/i.test(text) || new RegExp(`(?<![\\p{L}\\p{N}])(2|two|to|tv[åa]|zwei|deux|dos|due|twee|duas|kaksi|dwie|dva|k[ée]t|doi)[- ]?(${LETTERS})(?![\\p{L}])`, "iu").test(text)) return 2;
  // the box's own example: a code after "e.g." (with the country it stands for, if it names one)
  for (const m of text.matchAll(/(?:\be\.\s?g\.|\beg\b|\bz\.\s?b\.|\bex\.|\bp\.\s?ej\.|\bbijv\.|\b(?:for )?example\b|\bbeispiel\b|\bexemple\b|\bejemplo\b|\besempio\b)\s*[:,]?\s*(?:(\p{L}[\p{L} .'’-]*?)\s*[=:–—-]\s*)?\(?([A-Z]{2,3})\)?(?![\p{L}])/gu)) {
    const k = m[1] ? countryCodeOf(m[1]) : null;
    if (m[2].length === 3 && Object.values(ALPHA3).includes(m[2]) && (!k || ALPHA3[k] === m[2])) return 3;
    if (m[2].length === 2 && ALPHA3[m[2]] && (!k || k === m[2])) return 2;
  }
  return /\biso\b/i.test(text) && /\bcode\b/i.test(text) ? 2 : null;
}

// a choice for any country not listed: "Other", "Elsewhere", "andere:", "Autre pays", "其他"
const OTHER_CHOICE = new RegExp(`(?<![\\p{L}])(others?|elsewhere|abroad|another|foreign|andere[rs]?|anders|sonstige[s]?|ausland|autres?|ailleurs|[ée]tranger|otr[oa]s?|extranjero|exterior|altr[oiea]|estero|outr[oa]s?|overige?|buitenland|muu|muualla|ulkomail\\p{L}*|annet|annen|andre|utland\\p{L}*|inn[ya]|inne|zagranic\\p{L}*|övrig[at]?|annat|utomlands)(?![\\p{L}])|其他|其它|海外|国外|國外|境外|その他|外国|기타|해외|외국`, "iu");
const PLACEHOLDER = /^\s*(-+|select\b.*|please (select|choose)\b.*|choose\b.*|--.*|bitte w[äa]hlen.*|s[ée]lection(ne|nez)\b.*|seleccion[ae]\b.*|seleziona\b.*|selecione\b.*|selecteer\b.*|)\s*$/i;
/** The countries an option names: "In Finland" names Finland. */
function countriesIn(option: string): Set<string> {
  const out = new Set<string>();
  const t = option.replace(/[:：*…]+\s*$/u, "").trim();
  const whole = countryCodeOf(t);
  if (whole) out.add(whole);
  const toks = t.split(/[\s,;:()\/]+/u).filter(Boolean);
  for (let n = Math.min(4, toks.length); n >= 1; n--) for (let i = 0; i + n <= toks.length; i++) {
    const span = toks.slice(i, i + n).join(" ");
    // a country's name starts with a capital ("us" in a sentence is not the US)
    if (!/^(\p{Lu}|[^\p{Script=Latin}])/u.test(span)) continue;
    const k = countryCodeOf(span);
    if (k) out.add(k);
  }
  return out;
}
/** Where a choice lists countries and one choice for the rest, the rest's: only when every other choice names a
 *  country and none names the approved one. */
function otherChoice(code: string, options: string[]): string[] {
  const real = options.filter((o) => !PLACEHOLDER.test(o));
  const others = real.filter((o) => OTHER_CHOICE.test(o) && !countriesIn(o).size);
  const named = real.filter((o) => !others.includes(o)).map(countriesIn);
  if (others.length !== 1 || !named.length || named.some((n) => !n.size || n.has(code))) return [];
  return others;
}

/** The languages of a country's forms: its own and the others its forms are written in. */
function countryLangs(k: string): string[] {
  const out: string[] = [];
  try { const l = new Intl.Locale(`und-${k}`).maximize(); out.push(l.language === "zh" ? `zh-${l.script}` : l.language); } catch { /* not a region */ }
  return [...out, ...(MORE_LANGS[k] ?? [])];
}
// "Land" is a country in German, Dutch and the Nordic languages, and English for ground ("Land use", "Land area"); a
// machine name's "land" ("travel-land_sea" on an English form) is neither
const LAND = W("land"), LAND_LANGS = new Set(["de", "nl", "da", "sv", "nb", "no", "nn", "is", "af", "lb", "fy"]);
const ENGLISH_LAND = /(?<![\p{L}\p{N}])land\s+(use|uses|area|value|size|title|parcel|registry|survey\p{L}*|owner\p{L}*|lot|description|zoning|acre\p{L}*|cover|tax\p{L}*|lease|contract|development|record\p{L}*|line|sea|transport\p{L}*|border\p{L}*|crossing|and\s+building\p{L}*)(?![\p{L}])|(?<![\p{L}])(by|over|on)\s+land(?![\p{L}\p{N}])/iu;
/** Whether "land" in this box names a country: on a site in a language where it does, or, on a site whose country
 *  isn't known, in the box's own words where they aren't English ones. */
function landAsksCountry(c: FieldText, site?: string): boolean {
  const k = siteCountry(site);
  if (k) return countryLangs(k).some((l) => LAND_LANGS.has(l)) && LAND.test(said(c));
  const own = [c.label, c.hint].filter(Boolean).join(" ");
  return LAND.test(own) && !ENGLISH_LAND.test(own);
}
/** Whether this box's words ask for a country. */
// a box's words with their accents taken off too, for a form that prints one wrong ("PAÌS" for "PAÍS" on Angola's
// trademark form; blind world set 8)
const saidBare = (c: FieldText) => { const s = said(c); return [s, s.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC")]; };
const countryWordIn = (c: FieldText, site?: string) => COUNTRY_WORDS.some(([re]) => saidBare(c).some((s) => re.test(s))) || landAsksCountry(c, site);

// languages whose country names Intl writes in another script than Latin
const NON_LATIN = new Set(["ar", "fa", "ur", "ps", "he", "yi", "ru", "uk", "bg", "sr", "mk", "be", "kk", "ky", "tg", "mn", "el", "ja", "zh-Hans", "zh-Hant", "ko", "th", "lo", "km", "my", "hi", "bn", "ne", "si", "ta", "te", "ka", "hy", "am", "ti", "dv"]);
/** The languages other than English that this box is written in: the form's, of the box's own script (a French
 *  label on Mauritania's form is French, not Arabic). */
function boxLangs(c: FieldText, site?: string): string[] {
  const s = [c.label, c.hint].filter(Boolean).join(" ").replace(/[\s\p{P}\p{S}\p{N}]/gu, "");
  const latin = /\p{Script=Latin}/u.test(s), other = /[^\p{Script=Latin}]/u.test(s);
  return formLangs(c, site).filter((l) => l !== "en" && (latin && other ? true : latin ? !NON_LATIN.has(l) : NON_LATIN.has(l)));
}
/** The languages this box may be written in: English, the site's country's, its script's and its country word's. */
function formLangs(c: FieldText, site?: string): string[] {
  // the form's own languages first (a replayed step writes the first): its site's, its words', its script's; English last
  const out = new Set<string>();
  const k = siteCountry(site);
  if (k) for (const x of countryLangs(k)) out.add(x);
  for (const [re, ls] of COUNTRY_WORDS) if (saidBare(c).some((x) => re.test(x))) for (const l of ls) out.add(l);
  if (landAsksCountry(c, site)) { out.add("de"); out.add("nl"); }
  const s = [c.label, c.hint, ...(c.options ?? [])].filter(Boolean).join(" ");
  for (const [re, ls] of SCRIPT_LANGS) if (re.test(s)) for (const l of ls) out.add(l);
  out.delete("en");
  return [...out, "en"];
}

// a field the customer approved as a country (not "State of incorporation": Georgia is a state there)
const COUNTRY_FIELD = /\bcountr(y|ies)\b|\bnationalit(y|ies)\b|\bcitizenship\b/i;
// the long English names people write in full; abbreviations ("USA", "U.K.") are not names
const LONG_NAMES: Record<string, string[]> = { US: ["United States of America"], GB: ["United Kingdom of Great Britain and Northern Ireland"], CN: ["People's Republic of China"], KR: ["Republic of Korea", "South Korea"], NL: ["The Netherlands"], IE: ["Republic of Ireland"], HK: ["Hong Kong SAR"], RU: ["Russian Federation"], VN: ["Viet Nam"] };
// the long names and the other names forms in each language write ("Estados Unidos de América", "米国")
const NAMES_IN: Record<string, Record<string, string[]>> = {
  US: {
    es: ["Estados Unidos de América"], pt: ["Estados Unidos da América"], fr: ["États-Unis d'Amérique", "États-Unis d’Amérique"],
    de: ["Vereinigte Staaten von Amerika"], it: ["Stati Uniti d'America", "Stati Uniti d’America"], nl: ["Verenigde Staten van Amerika"],
    sv: ["Amerikas förenta stater"], da: ["Amerikas Forenede Stater"], nb: ["Amerikas forente stater"], fi: ["Amerikan yhdysvallat"],
    pl: ["Stany Zjednoczone Ameryki"], cs: ["Spojené státy americké"], sk: ["Spojené štáty americké"], hu: ["Amerikai Egyesült Államok"],
    ro: ["Statele Unite ale Americii"], el: ["Ηνωμένες Πολιτείες της Αμερικής"], tr: ["Amerika Birleşik Devletleri"],
    ja: ["アメリカ合衆国", "アメリカ", "米国"], "zh-Hans": ["美利坚合众国"], "zh-Hant": ["美利堅合眾國"], ko: ["미합중국"],
  },
};
/** The approved country's code, from a field approved as a country, or null. */
const countryValueOf = (value: string, label = "") => (!label || COUNTRY_FIELD.test(label)) && !/[,\d]/.test(value) ? countryCodeOf(value) : null;
/** Whether a box asks for a country: by its words, or by its choices where at least half of three or more are countries. */
const asksCountry = (c: FieldText, site?: string) => { const o = c.options ?? []; return countryWordIn(c, site) || (o.length >= 3 && o.filter((x) => countryCodeOf(x)).length * 2 >= o.length); };
/** Whether a country approved under this label plainly belongs to another box than this one: a person's in a
 *  company's ("Owner's country of citizenship" in "Country of headquarters"), a company's in a person's, or by a tie
 *  that never answers the box's (a citizenship in "Country of residence"). Not where the box doesn't say whose or which. */
// a place someone or something is tied to: "Place of registration", "Lieu d'immatriculation"
const PLACE_WORD = /(?<![\p{L}])(place|lieu|lugar|luogo|ort|plaats|sted|local)(?![\p{L}])/iu;
function countryMisfits(label: string, c: FieldText, site?: string, page: FieldText[] = [c]): boolean {
  if (!asksCountry(c, site) && !JURISDICTION.test(said(c)) && !((PLACE_WORD.test(ownWords(c)) || PERSON_RESIDE.test(ownWords(c))) && tieOf(ownWords(c)))) return false;
  const s = said(c), bt = tieOf(s), mt = tieOf(label);
  if (NUMBER_ASKED.test(ownWords(c))) return true;
  if (bornBox(c, page) !== BORN_TIE.test(label) && (BORN_TIE.test(label) ? !!bt : true)) return true;
  if (mt === "citizen" && addressCountry(c, page)) return true;
  // where only a person lives ("RESIDANT A" on Wallis and Futuna's import permit) is a person's: no company's country
  const box = countryKind(s) ?? (bt === "reside" && PERSON_RESIDE.test(s) ? "person" : null) ?? pageKind(c, page) ?? addressHeadKind(c, page), mine = countryKind(label) ?? (mt === "reside" ? "person" : null);
  // and a person's country goes in no box whose block a company's name heads, past those ("NOME OU DENOMINAÇÃO SOCIAL"
  // four boxes over Angola's "PAÌS"); that heading alone doesn't make the box the company's, since it may say "or a
  // person's name"
  if (!box && mine === "person" && headKind(c, page)) return true;
  return (!!box && !!mine && box !== mine) || tiesClash(bt, mt) || (bt === "formed" && mine === "person" && box !== "person");
}
/** Whether a box names a role a person or a company may fill ("Applicant", "Owner") that a box up to three before it
 *  names too, and that box asks a person's name. */
function sameRoleNamedAbove(c: FieldText, page: FieldText[]): boolean {
  const at = indexIn(c, page), role = (bare(c.label) || said(c)).match(BUSINESS_PERSON)?.[0].toLowerCase().replace(/s$/, "");
  if (at < 0 || !role) return false;
  return page.slice(Math.max(0, at - 3), at).some((x) => (bare(x.label) || said(x)).match(BUSINESS_PERSON)?.[0].toLowerCase().replace(/s$/, "") === role && personNameBox(x, page));
}
/** Whose address block a box is in, by the nearest box before it (up to six back) that heads one: a person's where it
 *  says where someone lives ("Residential Address:" over "Address Line 1:" ... "Country:"). */
function addressHeadKind(c: FieldText, page: FieldText[]): "person" | null {
  const at = indexIn(c, page);
  for (let i = at - 1; i >= Math.max(0, at - 6); i--) if (PERSON_ADDR.test(said(page[i]))) return "person";
  return null;
}
/** Whether an address approved under this label plainly belongs to another block than this box's: a person's (a
 *  director's, where they live) in a company's ("Registered address", a legal person's boxes), or a company's (its
 *  registered office) in a person's. Not where the label or the box doesn't say whose. */
function addressMisfits(label: string, c: FieldText, page: FieldText[]): boolean {
  if (!label) return false;
  const mine = countryKind(label) ?? (tieOf(label) === "reside" ? "person" : null);
  if (!mine) return false;
  // whose the box is: by its own words, else by the name box that heads its block ("Nom / Dénomination sociale" over
  // "Prénom(s)" and "Rue": a company's, where a company applies), else by the boxes either side of it, where they name
  // a company's things or a person's own (a birth, a nationality, a director), not a contact's first and last name
  const words = bare(c.label) || said(c);
  const own = countryKind(said(c)) ?? (PERSON_ADDR.test(said(c)) ? "person" : null)
    // a business's own address by its words ("BUSINESS ADDRESS"), unless they name a person of it too
    ?? (BUSINESS_OWN.test(words) && !PERSON_ROLE.test(words) && !BUSINESS_PERSON.test(words) ? "entity" : null)
    // and a person's, where a box just before it asks the same person's name in parts ("APPLICANT(S) NAME (Last,
    // First, Middle)" over "APPLICANT(S) ADDRESS" on American Samoa's business license)
    ?? (sameRoleNamedAbove(c, page) ? "person" : null);
  if (own) return own !== mine;
  if (headKind(c, page)) return mine === "person";
  // or by the box that heads its address block: "Residential Address:" over "Address Line 1:" ... "Country:" is a
  // person's, so the company's registered office gives none of its parts there (Somalia's SOMINVEST form)
  if (addressHeadKind(c, page)) return mine !== "person";
  const at = indexIn(c, page);
  if (at < 0) return false;
  const near = [...page.slice(Math.max(0, at - 3), at), ...page.slice(at + 1, at + 4)].map(said).join(" \n ");
  const e = entityNear(near), p = PERSON_KIND.test(near);
  return e !== p && (e ? "entity" : "person") !== mine;
}
// a box for the premises a business runs from, where it is set up or operates: "Address of premises", "Location
// address of business", "Lieu d'exploitation", "Ubicación del establecimiento", "Betriebsstätte", "موقع النشاط"
const PREMISES = /(?<![\p{L}])(premises|location|located|situated|situation|lieu d['’](exploitation|activit[ée]|implantation)|adresse d['’](exploitation|implantation|activit[ée])|locaux|local (commercial|professionnel)|ubicaci[óo]n|emplazamiento|(domicilio|direcci[óo]n) del (local|establecimiento|negocio)|localiza[çc][ãa]o|local de (funcionamento|atividade|actividad)|endere[çc]o do estabelecimento|betriebsst[äa]tte|gesch[äa]ftsr[äa]ume|standort|vestigingsadres|ubicazione|sede operativa|bes[öø]ksadress\p{L}*|[ée]tablissement|establecimiento|estabelecimento)(?![\p{L}])|фактическ\p{L}* (адрес|местонахождени\p{L}*)|موقع|مقر النشاط|مكان (النشاط|المنشأة)/iu;
// ... but not where it asks for an office the business has elsewhere: its seat, its head office, a parent's, one
// abroad, or where to write to it ("Hauptniederlassung (falls die Betriebsstätte lediglich Zweigniederlassung ...)" asks
// for the head office a branch belongs to, which may be abroad)
const SEAT_OR_POST = /(?<![\p{L}])(registered|head|principal|main|parent|mailing|postal|correspondence|home|foreign|overseas|abroad|outside|origin|headquarters?|si[èe]ge|sede social|domicilio social|sitz|hauptsitz|hauptniederlassung|maison m[èe]re|matriz|[ée]tranger|extranjero|estrangeiro|ausland)(?![\p{L}])|المقر الرئيسي|الخارج/iu;
// the territories a state's own forms serve, whose addresses are that state's: Norfolk Island's council is on gov.au
const TERRITORIES: Record<string, string[]> = {
  AU: ["NF", "CX", "CC", "HM"], US: ["PR", "GU", "VI", "AS", "MP", "UM"], NZ: ["CK", "NU", "TK"], DK: ["GL", "FO"], NO: ["SJ", "BV"], FI: ["AX"], CN: ["HK", "MO"],
  FR: ["GP", "MQ", "RE", "GF", "YT", "PM", "BL", "MF", "NC", "PF", "WF", "TF"], NL: ["BQ", "AW", "CW", "SX"],
  GB: ["GG", "JE", "IM", "GI", "AI", "BM", "VG", "KY", "FK", "MS", "PN", "SH", "TC", "IO", "GS"],
};
const sameState = (a: string, b: string) => a === b || (TERRITORIES[a] ?? []).includes(b) || (TERRITORIES[b] ?? []).includes(a);
/** Whether an approved address is in another country than the form's, for a box that asks for the premises the
 *  business runs from there: a licence for premises is for premises where the licence is given. */
function premisesAbroad(v: string, c: FieldText, site?: string): boolean {
  const here = siteCountry(site), there = addressLike(v)?.country;
  if (!here || !there || sameState(here, there)) return false;
  const own = ownWords(c);
  return PREMISES.test(own) && !SEAT_OR_POST.test(own);
}
// an address only a person has: where they live, their own or private one ("Persoonlijk adres", "Residential address");
// never "home" alone, since "Address in home country" is a company's too
const PERSON_ADDR = /(?<![\p{L}])(residential|residence address|home address|private address|personal address|persoonlijk\p{L}*|woonadres|priv[ée]adres|wohnadresse|wohnanschrift|privat(anschrift|adresse)|adresse (personnelle|priv[ée]e)|domicile personnel|domicilio (particular|personal)|direcci[óo]n (particular|personal)|endere[çc]o (residencial|pessoal|particular)|indirizzo (di residenza|privato|personale)|r[ée]sidant (à|a)|demeurant (à|a))(?![\p{L}])/iu;
/** A company's block, where the nearest name box before the box (up to six boxes back) asks for a company's name ("Nom
 *  / Dénomination sociale", "Company name"). Never a person's by this alone: a contact's "First name" often stands
 *  between a company's name and its address. */
function headKind(c: FieldText, page: FieldText[]): "entity" | null {
  const at = indexIn(c, page);
  for (let i = at - 1; i >= Math.max(0, at - 6); i--) {
    const s = said(page[i]);
    if (NAME_LABEL.test(s)) return ENTITY_KIND.test(s) && !PERSON_KIND.test(s) ? "entity" : null;
  }
  return null;
}
function countryRenderings(code: string, label: string, c: FieldText, site?: string, page: FieldText[] = [c]): string[] {
  const s = said(c);
  const options = c.options ?? [];
  if (!asksCountry(c, site)) return [];
  // whose the approved country is: a company's or a person's by its words, and where someone lives is a person's
  const bt = tieOf(s), mt = tieOf(label);
  const box = countryKind(s) ?? pageKind(c, page) ?? addressHeadKind(c, page), mine = countryKind(label) ?? (mt === "reside" ? "person" : null);
  if (box && mine && box !== mine) return [];
  // where someone was born is answered by an approved country of birth alone, and that goes in no box for another tie
  if (NUMBER_ASKED.test(ownWords(c))) return [];
  if (label && bornBox(c, page) !== BORN_TIE.test(label) && (BORN_TIE.test(label) ? !!bt : true)) return [];
  if (mt === "citizen" && addressCountry(c, page)) return [];
  // a citizenship never goes in a box for where one lives or is seated, nor the other way; a company's country goes in
  // one for where someone lives ("País residencia tributaria") only where the box says it is a company's
  if (tiesClash(bt, mt)) return [];
  if (bt === "reside" && mine === "entity" && box !== "entity") return [];
  // and a person's where it names a person, or where only a person lives ("lives", "Wohnsitz"): a company is resident
  // somewhere too ("País de residencia" of a non-resident company), so a bare "residence" does not say whose
  if (bt === "reside" && mine !== "entity" && box !== "person" && !PERSON_RESIDE.test(s)) return [];
  // and where a company was incorporated is never a person's country, where the box names no person
  if (bt === "formed" && mine === "person" && box !== "person") return [];
  const asCode = countryCodeAsked(s);
  if (asCode) return asCode === 3 ? (ALPHA3[code] ? [ALPHA3[code]] : []) : [code];
  if (options.length) { const rest = otherChoice(code, options); if (rest.length) return rest; }
  const out = formLangs(c, site).map((l) => { try { return new Intl.DisplayNames([l], { type: "region", fallback: "none" }).of(code) ?? ""; } catch { return ""; } });
  const more = formLangs(c, site).flatMap((l) => NAMES_IN[code]?.[l] ?? []);
  // what a citizen is called, unless the box's example is a country's name ("e.g. Brunei Darussalam")
  const citizen = natBox(c) ? CITIZEN_NAMES[code] ?? [] : [];
  return [...new Set([...out, ...more, ...(LONG_NAMES[code] ?? []), ...citizen].filter((n) => n && n !== code))];
}

// yes and no, as forms in each language write them
const YES_NO: Record<string, [string[], string[]]> = {
  en: [["yes"], ["no"]], fr: [["oui"], ["non"]], de: [["ja"], ["nein"]], es: [["sí", "si"], ["no"]], it: [["sì", "si"], ["no"]], pt: [["sim"], ["não", "nao"]],
  nl: [["ja"], ["nee"]], sv: [["ja"], ["nej"]], da: [["ja"], ["nej"]], nb: [["ja"], ["nei"]], no: [["ja"], ["nei"]], fi: [["kyllä"], ["ei"]], pl: [["tak"], ["nie"]],
  cs: [["ano"], ["ne"]], hu: [["igen"], ["nem"]], ro: [["da"], ["nu"]], tr: [["evet"], ["hayır"]], el: [["ναι"], ["όχι"]], ru: [["да"], ["нет"]], uk: [["так"], ["ні"]],
  ja: [["はい"], ["いいえ"]], "zh-Hans": [["是"], ["否"]], "zh-Hant": [["是"], ["否"]], ko: [["예", "네"], ["아니요", "아니오"]], vi: [["có"], ["không"]],
  id: [["ya"], ["tidak"]], ms: [["ya"], ["tidak"]], th: [["ใช่"], ["ไม่ใช่"]], hi: [["हाँ", "हां"], ["नहीं"]], ar: [["نعم"], ["لا"]], he: [["כן"], ["לא"]],
  ca: [["sí"], ["no"]], af: [["ja"], ["nee"]],
};
/** Yes (true) or no (false), where the approved value is one of those words in any language; else null. */
export function yesNoOf(value: string): boolean | null {
  const v = value.trim().toLowerCase();
  for (const [yes, no] of Object.values(YES_NO)) { if (yes.includes(v)) return true; if (no.includes(v)) return false; }
  return null;
}
// what a yes or no answers: the "No" to selling alcohol never goes in a box that asks about staff or a website
const YES_NO_TOPICS: [string, RegExp][] = [
  ["alcohol", /(?<![\p{L}])(alcohol\p{L}*|liquor|beer|wine|spirits|alkohol\p{L}*|alcool\p{L}*|alcoh[óo]lic\p{L}*|alco[óo]lic\p{L}*|alcolic\p{L}*|alkoholi\p{L}*|ausschank|schank\p{L}*|sprit\p{L}*|szeszes\p{L}*|alkol\p{L}*|i[çc]ki\p{L}*|[áa]feng\p{L}*|rượu|minuman keras)(?![\p{L}])|αλκοολ\p{L}*|οινοπνευματ\p{L}*|алкогол\p{L}*|спиртн\p{L}*|كحول|אלכוהול|แอลกอฮอล์|สุรา|酒|주류/iu],
  // beer, wine and spirits by name: a box that asks only about them asks about alcohol ("Vente de bière ou de vin ?",
  // "Verkoop van bier of wijn?", "ビールやワインの販売"); words that are something else too stay out ("bir" is "one" in
  // Turkish, "wina" guilt in Polish, "вина" in Russian, "bor" "lives" in Norwegian, "VIN" a vehicle's number)
  ["alcohol", /(?<![\p{L}])(beers?|booze|bier\p{L}*|wein\p{L}*|wijn\p{L}*|spirituosen|spiritueux|sterke drank|bi[èe]res?|vinos?|vini|vinhos?|cervez\p{L}*|cervej\p{L}*|birr[ae]|øl|piw[oa]|piwem|piv[oa]|pivem|víno|vína|bira|[şs]arap\p{L}*|sör\p{L}*|bia|beralkohol|μπύρ\p{L}*|κρασ\p{L}*|пив[оа]|вино)(?![\p{L}])|ビール|ワイン|맥주|와인|بيرة|نبيذ|خمور|(?<![\p{L}])(בירה|יין)(?![\p{L}])|เบียร์|ไวน์/iu],
  // and in lower case only: "vin" and "vins" (French, Swedish, Danish) and "öl" (Swedish), where "VIN" and "VINs" are a
  // vehicle's number and German writes oil "Öl"
  ["alcohol", /(?<![\p{L}])(vins?|öl)(?![\p{L}])/u],
  ["food", /(?<![\p{L}])(foods?|meals?|cook\p{L}*|speise\p{L}*|lebensmittel\p{L}*|nourriture|aliment\p{L}*|repas|alimentos?|comidas?|cibo|voedsel|ruoka\p{L}*|livsmedel\p{L}*|[żz]ywno\p{L}*|potravin\p{L}*|[ée]tel\p{L}*|[ée]lelmiszer\p{L}*|m[âa]ncare|g[ıi]da|yiyecek\p{L}*|yemek\p{L}*|hran\p{L}*|matv[æa]l\p{L}*|p[āa]rtik\p{L}*|maistas|makanan|th[ựu]c ph[ẩa]m)(?![\p{L}])|τροφ\p{L}*|φαγητ\p{L}*|пищ\p{L}*|продукт\p{L}* питания|طعام|أغذية|מזון|อาหาร|食品|食物|飲食|饮食|料理|調理|음식|조리/iu],
  ["staff", /(?<![\p{L}])(employees?|employ(s|ing|ment)|staff|workers?|workforce|headcount|personnel|payroll|salari[ée]s?|salariale?|effectif|arbeitnehmer\p{L}*|besch[äa]ftigt\p{L}*|mitarbeiter\p{L}*|empleados?|trabajadores?|dipendenti|lavoratori|werknemers?|personeel|empregados?|funcion[áa]rios?|ty[öo]ntekij\p{L}*|ansatte|anst[äa]llda|pracownik\p{L}*|zamestnan\p{L}*|alkalmazott\p{L}*|munkav[áa]llal[óo]\p{L}*|foglalkoztat\p{L}*|angaja[țţ]\p{L}*|salaria[țţ]\p{L}*|[çc]al[ıi][şs]an\p{L}*|i[şs][çc]i\p{L}*|personel|zaposlen\p{L}*|djelatni\p{L}*|delavc\p{L}*|starfsm\p{L}*|t[öo][öo]taja\p{L}*|darbinie\p{L}*|darbuotoj\p{L}*|karyawan|pekerja|pegawai|nh[âa]n vi[êe]n|запослен\p{L}*|вработен\p{L}*|работник\p{L}*|сотрудник\p{L}*|працівник\p{L}*|служител\p{L}*)(?![\p{L}])|εργαζ\p{L}*|υπάλληλ\p{L}*|προσωπικ\p{L}*|сотрудник\p{L}*|работник\p{L}*|موظف|عمال|עובדים|พนักงาน|ลูกจ้าง|従業員|雇用|员工|雇员|職員|직원|종업원/iu],
  ["music", /(?<![\p{L}])(music\p{L}*|livemusi\p{L}*|livemuziek|musique|m[úu]sica|musik\p{L}*|muziek|muzyk\p{L}*|hudb\p{L}*|zen[eé]\p{L}*|muzic\p{L}*|m[üu]zik\p{L}*|musiikki\p{L}*|t[óo]nlist\p{L}*|nh[ạa]c|djs?|concerts?|konzert\p{L}*|conciertos?|concerti)(?![\p{L}])|μουσικ\p{L}*|музык\p{L}*|موسيق|מוזיקה|ดนตรี|音楽|音乐|音樂|음악/iu],
  ["entertainment", /(?<![\p{L}])(entertainment|divertissements?|spectacles?|unterhaltung\p{L}*|vergn[üu]gung\p{L}*|darbietung\p{L}*|espect[áa]culos?|intrattenimento|spettacol\p{L}*|amusement|dancing|tanz\p{L}*|danse|baile)(?![\p{L}])|娱乐|娛樂|興行|공연/iu],
  // a politically exposed person: a declaration no other yes or no answers ("Holder of a prominent public office")
  ["pep", /(?<![\p{L}])(politically exposed|prominent public (office|function|position)s?|public office|public function|PEPs?|personnes? politiquement expos[ée]es?|persona(s)? (pol[ií]ticamente )?expuestas?|politisch exponiert\p{L}*|politicamente espost\p{L}*|pessoas? politicamente expostas?|politiek prominente|politycznie eksponowan\p{L}*)(?![\p{L}])/iu],
  ["website", /(?<![\p{L}])(websites?|web ?site|web ?page|homepage|online (shop|store)|webseite|site (internet|web)|sitio web|p[áa]gina web|sito (web|internet)|nettside|hemsida|kotisivu\p{L}*|strona internetowa)(?![\p{L}])|网站|網站|网店|網店|ホームページ|ウェブサイト|웹사이트|홈페이지/iu],
];
// live music is a narrower question than music: a "yes" to live music answers "is there music?" yes, a "no" to music
// answers "is there live music?" no, and neither goes the other way (a pub that plays only records has no live music)
const LIVE = /(?<![\p{L}])(live|livemusi\p{L}*|livemuziek|en vivo|ao vivo|dal vivo|en direct|na [żz]ywo|levande)(?![\p{L}])|ライブ|現場|现场|라이브/iu;
const NARROWER: Record<string, string> = { "live music": "music" };
/** The yes-or-no topics a text names, music said to be live as live music. */
function topicsOf(text: string): Set<string> {
  const k = kindsIn(YES_NO_TOPICS, text);
  if (k.has("music") && LIVE.test(text)) { k.delete("music"); k.add("live music"); }
  return k;
}
/** Whether a yes (or no) about the label's topics answers a question about the box's. */
const answersTopic = (label: Set<string>, box: Set<string>, yes: boolean) =>
  [...label].some((k) => box.has(k) || (yes ? box.has(NARROWER[k]) : [...box].some((b) => NARROWER[b] === k)));
// a box for an email address, and one for a web address ("Website", "URL", "Página web"): each takes only its own kind
const EMAIL_BOX = /(?<![\p{L}\p{N}])(e-?mail\p{L}*|courriel|correo electr[óo]nico|adresse [ée]lectronique|posta elettronica|endere[çc]o (de )?e-?mail|e-?post(adresse)?|s[äa]hk[öo]posti\p{L}*|elektronikus lev[ée]l\p{L}*|elektronick[áa] po[šs]ta|poczta elektroniczna|электронн\p{L}* почт\p{L}*)(?![\p{L}\p{N}])|メール|电子邮件|电子邮箱|電子郵件|電郵|이메일|البريد الإلكتروني|דוא"ל|אימייל/iu;
/** A shorter word for an email that a box beside a website uses ("网站/邮箱", "Sitio web o correo", "Website/Mail",
 *  "Сайт/почта", "Website/Emel"): read as an email only beside a website's words, so "Mail address" is still a postal box
 *  (bug hunt, Dec 7). */
const MAIL_BESIDE_WEB = /(?<![\p{L}\p{N}])(mail|correo|почта|emel|surel|e-?posta|courrier)(?![\p{L}\p{N}])|邮箱|郵箱|信箱|邮件|郵件|电邮|電郵/iu;
const WEB_BOX = /(?<![\p{L}\p{N}])(web ?sites?|web ?pages?|urls?|home ?pages?|web address|internet address|sitio web|p[áa]gina web|site (web|internet)|webseite|internetseite|internetadresse|sito (web|internet)|hjemmeside|hemsida|kotisivu\p{L}*|strona internetowa|webov[áa] str[áa]nka|weboldal|veb-?sajt|веб-?сайт|сайт)(?![\p{L}\p{N}])|ウェブサイト|ホームページ|网站|網站|网址|網址|웹사이트|홈페이지|الموقع الإلكتروني|אתר (ה)?אינטרנט/iu;
const EMAIL_VALUE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEB_VALUE = /^(https?:\/\/)?(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i;
// a box that asks whether a paper comes with the form: "attached", "enclosed", "em anexo", "ci-joint", "beigefügt"
const ATTACHED_ASK = /(?<![\p{L}])(attached|enclosed|annexed|em anexo|anexad[oa]s?|anexo[s]? (ao|al) (pedido|requerimento|formul[áa]rio|formulario)|adjunt[oa]s?|en annexe|ci-joints?|jointe?s?|beigef[üu]gt|anbei|bijgevoegd|als bijlage|allegat[oa]|in allegato)(?![\p{L}])/iu;
/** Whether an approved value may go in this box as it stands. A yes or no about a topic we know never answers a box
 *  that asks about another ("No" to selling alcohol in "Will food be prepared on site?"). A box for an email address
 *  takes only one, and a box for a web address only one (never the business's name or its email). An approved country
 *  goes in a box that takes a country only where it is that box's country by whose it is and by which tie: the owner's
 *  citizenship never goes in "Country of headquarters". Every other value may. */
export function exactFits(f: { label: { en: string }; value: string }, c?: FieldText, page?: FieldText[], site?: string, p?: Payload): boolean {
  if (!c) return true;
  const v = f.value.trim(), yn = yesNoOf(v);
  if (yn !== null) {
    const x = topicsOf(said(c)), y = topicsOf(f.label.en);
    // nor a question about where someone is a citizen, lives or was born, or where the company was formed ("Do you
    // reside in Fiji?"): the approved countries answer that, not a yes about selling alcohol
    const q = factQuestion(c);
    if (q && !sameFact(q, factQuestion({ ...c, label: f.label.en, hint: "" }))) return false;
    // and a declaration that someone holds a public office takes only a yes or no about that
    if (x.has("pep") && !y.has("pep")) return false;
    // and an English question about no topic we know, typed in, takes the approved word only where it shares a word
    // with the question it answers: "HAVE YOU EVER BEEN CONVICTED OF A FELONY?" took the "No" to selling alcohol
    if (!x.size && !(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? "") || (c.options?.length ?? 0) > 0) && !answersPlain(f.label.en, c, x)) return false;
    // and a choice that asks whether a paper is attached takes no approved yes or no, which say what the business
    // does: "No" to making food on site never answers "PROVA DE UM EXAME ANTERIOR EM ANEXO: SIM / NÃO" (blind world set 8)
    if (!x.size && ATTACHED_ASK.test(ownWords(c))) return false;
    return !(x.size && y.size && !answersTopic(y, x, yn));
  }
  if (!(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? ""))) {
    const own = [c.label, c.hint].filter(Boolean).join(" ") || said(c);
    // "Email or phone" takes either: a box that also names a phone says nothing about which
    const email = (EMAIL_BOX.test(own) || (WEB_BOX.test(own) && MAIL_BESIDE_WEB.test(own))) && !PHONE_FIELD.test(own), web = WEB_BOX.test(own) && !PHONE_FIELD.test(own);
    if (email && !web && !EMAIL_VALUE.test(v)) return false;
    if (web && !email && (EMAIL_VALUE.test(v) || !WEB_VALUE.test(v))) return false;
    // an email is neither a website nor a phone: "Fax/website" takes none
    if (EMAIL_VALUE.test(v) && WEB_BOX.test(own) && !EMAIL_BOX.test(own) && !MAIL_BESIDE_WEB.test(own)) return false;
    // nor is either a phone or a name: "Telephone:" on St Vincent's business name form took the email, and "Business
    // Name" there and Iraq's "Commercial Name:" the website
    const link = EMAIL_VALUE.test(v) || /^(https?:\/\/|www\.)/i.test(v);
    if (link && !EMAIL_BOX.test(own) && !WEB_BOX.test(own) && !DOMAIN_BOX.test(own) && (PHONE_FIELD.test(own) || NAME_LABEL.test(own))) return false;
  }
  if (kindMisfits(f, c, site)) return false;
  // nor in a box among a third party's ("Local representative's details"), nor in one that asks for another script
  if (!THIRD_PARTY.test(f.label.en) && thirdPartyBlock(c, page ?? [c])) return false;
  if (scriptMisfits(v, c)) return false;
  if (PHONE_FIELD.test(f.label.en) && telOf(v) && (lineClash(f.label.en, c) || phoneMisfits(f.label.en, c, page ?? [c], p))) return false;
  // and a business's email never in a box for the signer's or another person's ("Email address of person signing:")
  if (EMAIL_VALUE.test(v) && BUSINESS_OWN.test(f.label.en) && !(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? ""))) {
    const own = bare(c.label) || said(c);
    if (!BUSINESS_OWN.test(own) && (SIGNER_WORDS.test(own) || countryKind(own) === "person")) return false;
    // nor in a bare "E-mail" among a person's own boxes, where that person's email is approved too ("E-mail" after
    // "Fondé du Pouvoir", "Nom et Prénom(s)" and "Téléphone" on Guinea's importer form; blind world set 8)
    if (!BUSINESS_OWN.test(own) && !countryKind(own) && personBlock(c, page ?? [c]) && (p?.fields ?? []).some((x) => x.label.en !== f.label.en && countryKind(x.label.en) === "person" && EMAIL_VALUE.test(x.value.trim()))) return false;
  }
  // nor a person's email in a box among the company's own where the company's email is approved too: "Email :" under
  // "Adresse du siège" on Burkina Faso's taxpayer block takes the company's, not its director's
  if (EMAIL_VALUE.test(v) && countryKind(f.label.en) === "person" && !(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? ""))) {
    const own = bare(c.label) || said(c);
    const theirs = (p?.fields ?? []).some((x) => x.label.en !== f.label.en && BUSINESS_OWN.test(x.label.en) && EMAIL_VALUE.test(x.value.trim()));
    if (!countryKind(own) && !BUSINESS_OWN.test(own) && !SIGNER_WORDS.test(own) && companyBlock(c, page ?? [c]) && theirs) return false;
    // nor in a box whose own words say it is the company's ("адрес электронной почты юридического лица" on Belarus's
    // trade register notice)
    if (countryKind(own) === "entity" && !PERSON_ROLE.test(own) && theirs) return false;
  }
  // a bare "Date" beside a signature is the day it is signed: no approved date goes in it (Somalia's declaration)
  if (dateOf(v) && signingDate(c, page ?? [c]) && !SIGN_BOX.test(f.label.en)) return false;
  // a third party's name box (a registered agent's, an accountant's, an auditor's) takes none of the names approved for
  // the company or its people (the CNMI's "Name:" under "the name of the registered/resident agent below")
  if (NAME_LABEL.test(f.label.en) && !THIRD_PARTY.test(f.label.en) && thirdPartyBox(c, page ?? [c])) return false;
  if (!(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? ""))) {
    // a phone number never goes in a box for a registration or tax number ("Registration number" on PNG's Form A-2)
    if (PHONE_FIELD.test(f.label.en) && telOf(v) && idBox(c)) return false;
    if (numberMisfits(f.label.en, v, c)) return false;
    if (schemeClash(v, c) || idKindMisfits(f.label.en, c) || regAbroad(f.label.en, c, p, site) || foreignScheme(f.label.en, v, c, p, site)) return false;
    // and a person's passport or ID card number goes in no number box among the company's own that says no kind
    // ("Persoonsnummer" after "Naam lichaam" on Aruba's dividend tax return; blind world set 8)
    if (ID_LABEL.test(f.label.en) && idKinds(f.label.en).has("person") && !idKinds(ownWords(c)).size && !PERSON_ROLE.test(ownWords(c)) && companyBlock(c, page ?? [c])) return false;
    if (dateIntoIdBox(f.label.en, v, c)) return false;
  }
  if (dateOf(v) && dateMisfits(f.label.en, c, p, site)) return false;
  // an approved date goes in as written only where the box takes it that way: never "2021-05-17" where it prints
  // DD/MM/YYYY, nor a whole date in "Day", nor a Gregorian date in a Solar Hijri box
  if (dateOf(v) && c.tag !== "select" && !/^(radio|checkbox|date)$/i.test(c.type ?? "")) {
    const fmt = dateFormat(c);
    if ((fmt && typeof fmt === "object") || datePart(c) || calendarOf(c, site) !== "gregorian") {
      if (!renderingsFor(f, c, page ?? [c], site)?.values.some((x) => same(x, v))) return false;
    }
  }
  // given names alone never go in a box for the family name or the whole name ("Ana Luísa" in "Full name")
  if (!partFits(f.label.en, c, page ?? [c], p)) return false;
  // a company's name never goes in a box for a person's ("Name of Director", "Презиме"), nor its trading name in one for
  // its registered name, nor its registered name in one for the name it trades under, where that is approved too
  if (companyNameField(f.label.en) && !(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? ""))) {
    const own = ownWords(c);
    if (personNameBox(c, page ?? [c])) return false;
    const trade = TRADE_NAME.test(f.label.en);
    if (trade && LEGAL_NAME_BOX.test(own) && !TRADE_NAME.test(own)) return false;
    // nor in one for whoever applies, the legal entity, an employer or a parent company, or "your name": the name a
    // business trades under is none of those (Weidenhof Honig in "Print applicant's name", "Name of parent Company")
    if (trade && !TRADE_NAME.test(own) && TRADE_NOT.test(own)) return false;
    if (!trade && TRADE_NAME.test(own) && !LEGAL_NAME_BOX.test(own) && (p?.fields ?? []).some((x) => TRADE_NAME.test(x.label.en) && x.value.trim())) return false;
  }
  // nor a person's name in a box for a business's own name ("Raison sociale", "Name of entity", "Business name"), where
  // the business's name is approved too; a box that offers a person's name as well ("NOM (ou raison sociale)",
  // "Business or owner's name") takes either
  if (personNameField(f.label.en) && !(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? "")) && (p?.fields ?? []).some((x) => companyNameField(x.label.en) && x.value.trim())) {
    const own = ownWords(c);
    if (ORG_NAME_BOX.test(own) && !NAME_LABEL.test(own.replace(new RegExp(ORG_NAME_BOX.source, "giu"), " ")) && !PERSON_ROLE.test(own) && !FAMILY.test(own) && !BUSINESS_PERSON.test(own) && !namePart(c, page ?? [c])) return false;
  }
  const code = countryValueOf(v, f.label.en);
  if (code && countryMisfits(f.label.en, c, site, page ?? [c])) return false;
  // nor in a box for another part of an address: "New Zealand" never in "Rue" or "Postal code", nor the country a
  // director lives in ("Singapore") in a town's ("localitatea", "Sitz")
  const where = code && !(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? "")) ? addressBox(c, page) : null;
  if (where && where !== "country" && where !== "none" && !countryWordIn(c, site)) return false;
  // nor alone where a box asks where an office or an address is ("whose registered office is at"): that takes the whole
  // address
  if (code && !(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? "")) && OFFICE_AT.test(ownWords(c)) && !countryWordIn(c, site)) return false;
  // a box for one part of an address (a postcode, a town, a building's number) takes neither a whole address nor a
  // name: "Lotus Tea Ltd" never goes in "Postcode", nor "10 Downing Street, London SW1A 2AA" in "Post town"
  // whose address it is: the director's home never in "Siège social" or "Registered address", nor the company's office
  // in "Persoonlijk adres"
  if (ADDR_FIELD.test(f.label.en) && addressLike(v) && addressMisfits(f.label.en, c, page ?? [c])) return false;
  // nor an address in another country in a box for the premises the business will run from, on that country's form:
  // Norfolk Island's liquor licence and Tuvalu's registration ask where on the island, not the Berlin office
  if (ADDR_FIELD.test(f.label.en) && premisesAbroad(v, c, site)) return false;
  const part = addressBox(c, page);
  if (part && ONE_PART.has(part) && addressLike(v)) return false;
  if (part && (ONE_PART.has(part) || ADDRESS_BOX.has(part)) && NAME_LABEL.test(f.label.en) && !A_STREET.test(f.label.en) && !PLACE_NAME.test(f.label.en)) return false;
  return true;
}
// ---------------------------------------------------------------- what kind of value a box asks for
// A box that says what it asks for in its own words (a phone, an email, a date, a name, a country, a number, a count, an
// amount, a position, an address) takes only an approved value of that kind: a company's number never goes in
// "Registered Name:" or "Enterprise phone no:", a count of staff never in "Telephone", a position never in "Nom :", an
// address never in "N° Téléphone / Email", a company's name never in "Nationalité :". A box whose words name no kind is
// left to the rules above; one that names several kinds ("Phone/Email", "Name and address", "Date and number") takes any
// of them. Read in the box's own words in any language, so a form the filer has never seen is held to it too (blind
// world set 5, 2026-12-07).
const NAME_WORDS = new RegExp(`(?<![\\p{L}])(${[
  "names?", "surnames?", "forenames?", "given", "nom", "pr[ée]noms?", "nombres?", "apellidos?", "nome", "cognome", "sobrenome",
  "naam", "voornaam", "achternaam", "vorname", "nachname", "familienname", "navn", "nafn", "namn", "nimi", "naziv", "nazwa",
  "imi[ęe]", "nazwisko", "n[áa]zev", "jm[ée]no", "p[řr][íi]jmen[íi]", "meno", "priezvisko", "n[ée]v", "ad[ıi]", "soyad[ıi]", "unvan[ıi]?",
  "isim", "nama", "t[êe]n", "h[ọo] t[êe]n", "denomina\\p{L}*", "d[ée]nomination", "ragione sociale", "raz[ãa]o social",
  "raz[óo]n social", "raison sociale", "firma", "ime", "prezime", "emri", "mbiemri", "emër\\p{L}*", "pavard\\p{L}*", "vard\\p{L}*",
  "nosaukums", "uzv[āa]rds", "v[āa]rds", "nimetus", "perekonnanimi", "eesnimi",
  "назив\\p{L}*", "име", "имя", "презиме", "фамилия", "наименование", "название", "ім['’]я", "прізвище", "найменування", "атауы", "аты",
  "όνομα", "επώνυμο", "επωνυμία", "ονοματεπώνυμο",
  "contact person", "responsible person", "person (in charge|responsible)", "personne (de contact|responsable)", "persona (de contacto|responsable)",
  "pessoa (de contato|de contacto|respons[áa]vel)", "ansprechpartner\\p{L}*", "contactpersoon", "kontaktperson", "kontaktn[íi] osoba", "osoba kontaktowa",
  "контактное лицо", "контакт лице", "лице за контакт",
].join("|")})(?![\\p{L}])|名称|名稱|姓名|氏名|商号|名前|名义|名義|이름|성명|상호|명칭|اسم|الاسم|إسم|الإسم|שם|ชื่อ`, "iu");
// beside PHONE_FIELD, the words for a phone in the languages whose box also says "number" ("Nomor telepon", "رقم الهاتف",
// "מספר טלפון", "Mobilnummer"): without them the number word read the box as an ID box and refused the phone (bug hunt,
// 2026-12-07)
const PHONE_WORDS = new RegExp(`${PHONE_FIELD.source}|(?<![\\p{L}])(ph|tlf|tlf\\.? ?nr|puhelin\\p{L}*|simu|namba ya simu|telepon|telp|(nomor|no)\\.?\\s*hp|mobil\\p{L}*|мобильн\\p{L}*|мобільн\\p{L}*|whats\\s?app|numer kontaktowy|n[úu]mero de contacto|num[ée]ro de contact|kontaktnummer|contactnummer|τηλ\\p{L}*|κινητ\\p{L}*)(?![\\p{L}])|هاتف|الهاتف|جوال|الجوال|موبايل|تلفن|موبایل|همراه|טלפון|נייד|โทร|फ़ोन|फोन|मोबाइल`, "iu");
// beside EMAIL_BOX, an email in the words EMAIL_BOX lacks ("Alamat e-mel", "Indirizzo PEC", "Surel")
const EMAIL_WORDS = /(?<![\p{L}\p{N}])(e-?mel|emel|pec|surel|barua pepe|e-?po[šs]ta|електронн\p{L}* пошт\p{L}*|ηλεκτρονικ\p{L}* ταχυδρομ\p{L}*)(?![\p{L}\p{N}])|อีเมล|ईमेल|ایمیل|پست الکترونیک|邮箱|郵箱|電子信箱/iu;
const ADDRESS_WORDS = /(?<![\p{L}])(address\p{L}*|addr|adresse?n?|adres\p{L}*|direcci[óo]n|domicilio|indirizzo|endere[çc]o|morada|anschrift|street|rue|calle|via|stra[ßs]e|location|located|lieu|place|lugar|luogo|local|ort|miejsce|m[íi]sto|mjesto|sjedi[šs]te|sedi[šs]te|sede|si[èe]ge|seat|residence|r[ée]sidence|residencia|residenza|resid[êe]ncia|wohnsitz|wohnort|bosted|bop[æa]l|osoite|c[íi]m|adresa|adresi|alamat|[đd]ịa ch[ỉi]|po box|p\.? ?o\.? ?box|postal|postcode|zip|city|town|province|state|region|district|kommune|municipality|адрес\p{L}*|адреса|седиште|место|місце|住所|地址|所在地|주소|عنوان|כתובת|διεύθυνση|ที่อยู่)(?![\p{L}])/iu;
const COUNT_WORDS = /(?<![\p{L}])(how many|number of|no\.? of|count|total|nombre d['’e]|anzahl|aantal|antal|liczba|po[čc]et|say[ıi]s[ıi]|jumlah|cantidad|quantidade|quantit[àa]|количество|число|брой|kiasi|idadi)(?![\p{L}])|人数|数量|人數|數量|명수|عدد|מספר/iu;
// a word for the web on its own ("Web Adresi", "Internet-Adresse", "веб адреса") makes a box ask for a link too
const WEB_WORD = /(?<![\p{L}])(web|www|internet|online|url|веб|интернет|інтернет)(?![\p{L}])|ウェブ|网|網|웹/iu;
// a building's or a unit's own name is part of an address, not a name for a name box
const BUILDING_LABEL = /(?<![\p{L}])(building|house|block|tower|estate|flat|apartment|suite|unit|premises)(?![\p{L}])/iu;
// a box that says only "Number" ("No.", "Número", "Број") says nothing of what it counts, so a count goes in it too
const BARE_NUMBER = /^[\s\p{P}]*(number|no|nr|num|nummer|num[ée]ro|n[úu]mero|numero|broj|број|номер|[čc][íi]slo|numer|nomor|番号|号码|號碼|번호|رقم|מספר)[\s\p{P}]*$/iu;
// a yes or no that leads into a box ("If NO, country of residence?") is no word of what the box asks for
const IF_YESNO = /(?<![\p{L}])(if|si|wenn|se|ako|je[śs]li|je[żz]eli|als|om|jos|hvis|в случае) (yes|no|oui|non|s[íi]|ja|nein|sim|n[ãa]o|tak|nie|da|ne|nee|nej|kyll[äa]|ei|да|нет|не)(?![\p{L}])/giu;
// the bare word for "number": "phone no", "Número de empregados" use it for a phone or a count, so beside one of those it
// asks for no ID
const NUMBER_WORD = /(?<![\p{L}])(number|no|nr|num|nummer|num[ée]ro|n[úu]mero|numero|broj|број|номер|[čc][íi]slo|numer|nomor|numaras[ıi]|sz[áa]ma?)(?![\p{L}])|n[°º]|#|番号|号码|號碼|번호|رقم|شماره|מספר/giu;
// what a date is of: "Registration date", "Licence issue date" ask for the date, not the registration's number
const DATE_OF = /(?<![\p{L}])(registration|licen[cs]e|permit|incorporation)(?![\p{L}])/giu;
// a document that is an ID on its own: "N.R.C. / Passport", "Cédula", "Personalausweis"
const ID_DOC = /(?<![\p{L}])(passport|pasaporte|passeport|reisepass|passaporto|passaporte|paspoort|passi|паспорт|n\.?r\.?i?\.?c\.?|national id|identity card|id card|c[ée]dula|dni|carte d['’]identit[ée]|personalausweis|carta d['’]identit[àa])(?![\p{L}])|护照|護照|パスポート|여권|身份证|身分證|جواز السفر|דרכון/iu;
// a jurisdiction is the country (or state) something answers to: "Jurisdiction of incorporation"
const JURIS_WORDS = /(?<![\p{L}])(jurisdiction|juridiction|jurisdicci[óo]n|jurisdi[çc][ãa]o|giurisdizione|jurisdictie|jurysdykcj\p{L}*|юрисдикци\p{L}*)(?![\p{L}])|管辖|管轄|관할/iu;
// a word for starting that asks when: "Byrjar:", "Датум на почеток", "Start of activity"
const START_WHEN = /(?<![\p{L}])(датум\p{L}*|start\p{L}*|begin\p{L}*|beginn\p{L}*|byrja\p{L}*|d[ée]but|inicio|in[íi]cio|inizio|почет\p{L}*|начал\p{L}*|початок)(?![\p{L}])|開始|开始|시작/iu;
// beside a country, a word for where someone lives or is seated is the country's tie ("Country of residence"), not an
// address; beside an email or web word, "address" is that email's or site's ("Email address :")
const TIE_PLACE = /(?<![\p{L}])(residence|r[ée]sidence|residencia|residenza|resid[êe]ncia|wohnsitz|wohnort|bosted|bop[æa]l|domicile|domicilio|seat|sede|si[èe]ge|location|located|lieu|place|lugar|luogo|local|ort)(?![\p{L}])/giu;
const MAIL_ADDRESS = /((?:e-?mail|web|internet|courriel|correo electr[óo]nico|e-?post)\s*[-‑]?\s*)(?:address\p{L}*|adresse?n?|adres\p{L}*|adresa)|(?:direcci[óo]n|adresse|endere[çc]o|indirizzo|adresa|adres|adresă|alamat)(?:\s+(?:de|d['’]|di|do|da|of))?\s+(?=correo|e-?mail|e-?mel|emel|pec|courriel|posta elettronica|correio|web|internet|laman web|situs)/giu;
// one year, not a span of them: "FIRST YEAR OF OPERATION:", "Année de création", "Tax year" ask for a year ("Years in
// business" counts them)
const ONE_YEAR = /(?<![\p{L}])(year|ann[ée]e|a[ñn]o|jahr|anno|jaar|år|rok|год|yıl|tahun|năm|vuosi)(?![\p{L}])|年度|연도|سنة/iu;
// "Total", which sums money or people alike
const TOTAL_WORD = /(?<![\p{L}])(total|gesamt\p{L}*|totaal|totale?)(?![\p{L}])/giu;
// a postal code's own words, whose "code" asks for no ID
const POSTCODE_WORDS = /(?<![\p{L}])(postal\s*code|post\s*code|postcode|zip\s*code|code postal|c[óo]digo postal|codice postale|postleitzahl|postnummer|postinumero|kod pocztowy|po[šs]tovn[íi] [čc][íi]slo|cep)(?![\p{L}])/giu;
// a road's or a house's number inside an address box: "(including road no.)", "House No."
const PLACE_NO = /(?<![\p{L}])(road|street|house|building|plot|lot|stand|erf|portion|rue|calle|via|stra[ßs]e)\s*(no\.?|nr\.?|number|num[ée]ro|n[úu]mero|n[°º])(?![\p{L}])/giu;
// a label that is only an acronym, two to five capitals with or without dots: "RIF:", "N.I.T.", "RUC"
const BARE_ACRONYM = /^[\s(]*(?:[A-Z]\.?){2,5}[\s):.]*$/u;
// ... but for these, which ask for an address part, a name, a date, a phone or a person
const NOT_ID_ACRONYM = /^[\s(]*(C\.?E\.?P|Z\.?I\.?P|P\.?O\.?B?|D\.?B\.?A|D\.?O\.?B|T\.?E\.?L|F\.?A\.?X|U\.?R\.?L|W\.?W\.?W|C\.?E\.?O|C\.?F\.?O|C\.?O\.?O|C\.?T\.?O|C\.?C|B\.?C\.?C|G\.?P\.?S|A\.?P\.?T|S\.?T|M\.?F)[\s):.]*$/u;
type Kind = "phone" | "email" | "web" | "date" | "name" | "country" | "id" | "count" | "money" | "position" | "address";
function boxKinds(c: FieldText, site?: string): Set<Kind> {
  const own = ownWords(c).replace(IF_YESNO, " "), k = new Set<Kind>();
  if (PHONE_WORDS.test(own)) k.add("phone");
  if (EMAIL_BOX.test(own) || EMAIL_WORDS.test(own) || MAIL_BESIDE_WEB.test(own)) k.add("email");
  if (WEB_BOX.test(own) || DOMAIN_BOX.test(own)) k.add("web");
  if (DATE_WORD.test(own) || WHEN_ASK.test(own) || START_WHEN.test(own) || ONE_YEAR.test(own)) k.add("date");
  if (NAME_WORDS.test(own) || NAME_LABEL.test(own) || LEGAL_NAME_BOX.test(own) || TRADE_NAME.test(own)) k.add("name");
  if (countryWordIn({ ...c, name: "", id: "" }, site) || JURIS_WORDS.test(own)) k.add("country");
  // a date of something counted is no count: "the date the first employee started" ("datum van indiensttreding van de
  // eerste werknemer"). Hebrew's "מספר" is both "number of" and "X number" ("מספר עובדים", "מספר חברה"): on its own it
  // marks no count, so a company's number still goes in "מספר חברה" (bug hunt, 2026-12-07); "מספר עובדים" is a count by
  // its staff word. "X number of the Y" names Y's number, not a count ("Registration number of the company", "Telephone
  // number of applicant"), and Spanish "Nombre de la empresa" is a name: French "nombre de" counts only what COUNT_NOUNS
  // knows (bug hunt, 2026-12-07)
  if (COUNT_WORDS.test(own.replace(/מספר/gu, " ").replace(NUMBER_OF_NOT_COUNT, " ")) || (kindsIn(COUNT_NOUNS, own).size && !k.has("date")) || BARE_NUMBER.test(own)) k.add("count");
  // "Total" counts as much as it sums: "Total manpower requirement" asks for a count, "Total capital" for money
  const moneyOwn = k.has("count") ? own.replace(TOTAL_WORD, " ") : own;
  if (MONEY_BOX.test(moneyOwn) || CUR_GENERIC.test(own)) k.add("money");
  if (POSITION_BOX.test(own)) k.add("position");
  // an ID box by its own words, leaving out the number word of a phone or a count and what a date is of
  // nor a postal code's "code", a road's "no." in an address box, or what a place or a country is of: "Postal Code:",
  // "Address of premises (including road no.)", "Country of registration", "Place of registration" ask for no ID
  let idOwn = own.replace(POSTCODE_WORDS, " ");
  if (k.has("phone") || k.has("count")) idOwn = idOwn.replace(NUMBER_WORD, " ");
  if (k.has("date") || k.has("country") || ADDRESS_WORDS.test(own)) idOwn = idOwn.replace(DATE_OF, " ");
  if (ADDRESS_WORDS.test(own)) idOwn = idOwn.replace(PLACE_NO, " ");
  if (ID_DOC.test(own) || (idOwn === own ? ID_LABEL.test(own) || idBox(c) : ID_LABEL.test(idOwn) || schemesIn(idOwn).length > 0)) k.add("id");
  // a box whose words are only an acronym the filer doesn't know ("RIF:", "NIT:", "RUC:") names a register's number:
  // Valencia's "RIF:" took a phone number and a passport's (blind world set 6)
  if (!k.size && BARE_ACRONYM.test(c.label ?? "") && !NOT_ID_ACRONYM.test(c.label ?? "") && !(c.hint ?? "").trim()) k.add("id");
  let addrOwn = own;
  if (k.has("country")) addrOwn = addrOwn.replace(TIE_PLACE, " ");
  if (k.has("email") || k.has("web")) addrOwn = addrOwn.replace(MAIL_ADDRESS, "$1");
  // an email in words EMAIL_BOX lacks, in scripts written without spaces ("전자우편주소", "电子邮件地址")
  if (EMAIL_GLUED.test(own)) k.add("email");
  // a seat or office beside a phone, an email, a site, a count, an ID or an amount says whose that is, not that the box
  // asks for its address ("Téléphone du siège social", "Numéro RCCM du siège social", "Nombre d'employés au siège
  // social"), unless the box joins an address to it ("Domicilio y teléfono")
  if (["phone", "email", "web", "count", "id", "money"].some((x) => k.has(x as Kind)) && !JOINED.test(own)) addrOwn = addrOwn.replace(TIE_PLACE, " ").replace(PLACE_TIE, " ");
  else if (k.has("country")) addrOwn = addrOwn.replace(PLACE_TIE, " ");
  // (a glued address word beside an email or a web word is that mail's or site's: "전자우편주소", "电子邮件地址", "网址")
  if (ADDRESS_WORDS.test(addrOwn) || (ADDRESS_GLUED.test(addrOwn) && !k.has("email") && !k.has("web")) || OFFICE_PLACE.test(addrOwn)) k.add("address");
  if (k.size) {
    // a box that already names what it asks for also takes what its input type is built for: "Office Number:" as a
    // phone box (type="tel"), "Web Adresi" as a web box. Only then, since many sites use type="tel" just for a
    // keypad on an ID or a postcode box.
    if (WEB_WORD.test(own)) k.add("web");
    const t = (c.type ?? "").toLowerCase();
    if (t === "tel") k.add("phone");
    if (t === "email") k.add("email");
    if (t === "url") k.add("web");
    if (/^(date|datetime-local|month)$/.test(t)) k.add("date");
  }
  return k;
}
// "X number of the Y": Y's number, and "Nombre de la empresa": a name; no count of anything (bug hunt, 2026-12-07)
const NUMBER_OF_NOT_COUNT = /(?<![\p{L}])((phone|telephone|tel|fax|mobile|cell|contact|registration|registry|tax|licen[cs]e|permit|identification|id|passport|account|vat|company|reference|file|case|certificate|serial|policy|member|customer|application|house|street|road|plot|lot|unit|flat|suite|building|office)\s+number\s+of|number\s+of\s+(the|this|that|your|its|his|her|their)|nombre\s+(del|de\s+la|de\s+(fantas[íi]a|empresa|sociedad|establecimiento|comercio|negocio|solicitante|representante|titular|propietario|persona|contacto|usuario|local)))(?![\p{L}])/giu;
// address words in scripts written without spaces, or with a joined article or preposition, where a boundary of
// letters never matches: "注册地址", "本店所在地", "회사주소", "العنوان", "הכתובת" (bug hunt, 2026-12-07)
const ADDRESS_GLUED = /住所|住址|地址|所在地|주소|(?<![\p{L}])(ال|وال|بال|لل)عنوان(?![\p{L}])|(?<![\p{L}])[הובלמש]כתובת|ที่อยู่/u;
const EMAIL_GLUED = /전자우편|이메일|メール|电子邮件|電子郵件|电子邮箱|電子郵箱|电邮|電郵|البريد الإلكتروني|דואר אלקטרוני|דוא"ל/u;
// a company's office as a place: "Registered office", "Head office", "المقر الرئيسي"
const OFFICE_PLACE = /(?<![\p{L}])(registered|head|principal|main) (office|seat)(?![\p{L}])|(?<![\p{L}])(ال|وال|بال)?مقر(?![\p{L}])/iu;
// whose place a thing is: a seat, an office, where someone lives
const PLACE_TIE = new RegExp(`${OFFICE_PLACE.source}|(?<![\\p{L}])(sjedi[šs]t\\p{L}*|sedi[šs]t\\p{L}*|седишт\\p{L}*|место ?нахождени\\p{L}*|местонахождени\\p{L}*|место|місце|miejsc\\p{L}*|m[íi]st[oě]|mjest\\p{L}*|domicile|sitz\\p{L}*)(?![\\p{L}])|所在地`, "giu");
// a box that joins two things it asks for: "Domicilio y teléfono", "Adresse / Téléphone"
const JOINED = /[\/&+,;|]|(?<![\p{L}])(and|or|et|ou|y|o|e|und|oder|i|и|или|та|або|ve|veya|atau|dan)(?![\p{L}])|和|及|或|및/iu;
function valueKinds(f: { label: { en: string }; value: string }): Set<Kind> {
  const l = f.label.en, v = f.value.trim(), k = new Set<Kind>();
  if (EMAIL_VALUE.test(v)) k.add("email");
  else if (/^(https?:\/\/|www\.)/i.test(v)) k.add("web");
  else if (PHONE_FIELD.test(l) && telOf(v)) k.add("phone");
  else if (dateOf(v)) k.add("date");
  else if (amountOf(v, l)?.cur) k.add("money");
  else if (/^\d{1,7}$/.test(v) && (COUNT_WORDS.test(l) || kindsIn(COUNT_KINDS, l).size)) k.add("count");
  else if (POSITION_BOX.test(l)) k.add("position");
  else if (countryValueOf(v, l)) k.add("country");
  else if ((ADDR_FIELD.test(l) && addressLike(v)) || BUILDING_LABEL.test(l)) k.add("address");
  else if (NAME_LABEL.test(l) && !/\d/.test(v)) k.add("name");
  else if (ID_LABEL.test(l) && /\d/.test(v)) k.add("id");
  return k;
}
// what else a value of one kind may stand in: a country is a place, as in "Lieu de naissance" or "Address (country)"
const ALSO: Partial<Record<Kind, Kind[]>> = { country: ["address"] };
/** Whether the box names the kinds of value it takes and this approved value is of none of them. */
function kindMisfits(f: { label: { en: string }; value: string }, c: FieldText, site?: string): boolean {
  if (c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? "")) return false;
  // one part of an address approved on its own goes in the box for that part: "94607" approved as "ZIP code" was read as a
  // bare number and refused in "ZIP code" (the gym, 2026-12-23)
  const part = addressBox({ label: f.label.en });
  if (part && ONE_PART.has(part) && addressBox(c) === part) return false;
  const v = valueKinds(f);
  if (!v.size) return false;
  const b = boxKinds(c, site);
  if (!b.size) return false;
  return ![...v].some((k) => b.has(k) || (ALSO[k] ?? []).some((x) => b.has(x)));
}
/** Words that ask when, with no word for "date": "Registration expires", "Registration valid until", "Registration
 *  renewal due", "Registration issued" (bug hunt, Dec 7: a registration's own date was refused in those boxes). */
const WHEN_ASK = /(?<![\p{L}])(expir\p{L}*|expiry|exp|valid (until|till|thru|through|to)|until|till|through|thru|due|issued|renew\p{L}*|lapse\p{L}*|since|as of|when|deadline|ablauf\p{L}*|g[üu]ltig bis|bis zum|valable jusqu|jusqu'au|expire\p{L}*|v[áa]lid[oa] hasta|hasta el|vence\p{L}*|vencimiento|scad\p{L}*|valido fino|v[áa]lido at[ée]|geldig tot|vervaldatum|giltig till|ważn\p{L}* do|действ\p{L}* до|до)(?![\p{L}])|有效期|到期|期限|満了|만료|유효/iu;
/** Whether an approved date would go in a box for an ID number that asks for no date: a founding date in "NIPT/Numri
 *  Fiskal". "Date and number of registration" takes it. */
function dateIntoIdBox(label: string, v: string, c: FieldText): boolean {
  const own = ownWords(c);
  return !!dateOf(v) && DATE_WORD.test(label) && idBox(c) && !DATE_WORD.test(own) && !WHEN_ASK.test(own);
}
/** Whether a box asks for an ID number of some register (a company's, a tax office's, a person's) and names no phone. */
function idBox(c: FieldText): boolean {
  const own = ownWords(c);
  return !PHONE_FIELD.test(own) && (schemesIn(own).length > 0 || (ID_LABEL.test(own) && (idKinds(own).size > 0 || REG_WORD.test(own))));
}
/** Whether an approved amount or count, as written, is for another box: an amount in Australian dollars in a euro, tala
 *  or dinar box, a turnover in one for share capital, a figure in full in one that counts in thousands, a count of
 *  seats in one for staff, or a count in one for money or area. */
function numberMisfits(label: string, v: string, c: FieldText): boolean {
  const own = ownWords(c), box = said(c);
  const a = amountOf(v, label);
  if (a) {
    const u = unitIn(own);
    if (u && u !== "mixed" && (a.cur || (a.unit && u !== a.unit))) return true;
    if (!sameKindOfAmount(a, box, label)) return true;
    if (!a.cur) return false;
    const named = boxCurrency(c, own);
    if (named && !named.some((x) => a.cur!.includes(x))) return true;
    if (SCALES.some(([re]) => re.test(own))) return true;
    return !named && !MONEY_BOX.test(box) && !CUR_GENERIC.test(own) && kindsIn(COUNT_NOUNS, box).size > 0;
  }
  if (!/^\d{1,7}$/.test(v)) return false;
  // a count of the whole never goes in a box for a part of it ("Local (Male):", "Number of female employees"), unless
  // it was approved as that part
  if (COUNT_PART.test(own) && !COUNT_PART.test(label)) return true;
  const y = kindsIn(COUNT_KINDS, label);
  if (!y.size) return false;
  // a count never goes in a box for an area or a length, whatever it is of ("What is the size in square feet of the
  // seating area?" takes no count of seats)
  // A rate the box gives as a guide is no area: "Occupant load (calculated at 15 sq ft per person)" and "Number of seats
  // (1 per 15 sq ft of dining area)" ask for a count, so a part in brackets that says "per" is left out first
  if (unitIn(own.replace(PER_RATE, " ")) && !unitIn(label)) return true;
  const x = kindsIn(COUNT_KINDS, box);
  if (x.size) return ![...x].some((k) => y.has(k));
  return !!(boxCurrency(c, own) || unitIn(own) || kindsIn(MONEY_KINDS, box).size);
}
// a part in brackets that gives a rate per area, with its figure ("(1 person per 15 sq. ft.)", "(1 por cada 1,5 m²)", "(je 10 m²)")
const PER_RATE = /[(（](?=[^()（）]*(?<![\p{L}\d])\d)[^()（）]*(?<![\p{L}])(per|por( cada)?|par|pour|pro|je|ogni|para cada)(?![\p{L}])[^()（）]*[)）]|[(（](?=[^()（）]*(?<![\p{L}\d])\d)[^()（）]*(每|あたり|당)[^()（）]*[)）]/giu;
// a part of a count, by sex or by where people are from: "Local (Male):", "Foreign (Female):", "Number of women"
const COUNT_PART = /(?<![\p{L}])(male|female|men|women|local|foreign|nationals?|non-nationals?|expatriates?|expats?|citizens|non-citizens|m[äa]nnlich\p{L}*|weiblich\p{L}*|hommes|femmes|masculin\p{L}*|f[ée]minin\p{L}*|hombres|mujeres|uomini|donne|homens|mulheres|nacionales|extranjeros|locaux|[ée]trangers|einheimisch\p{L}*|ausl[äa]ndisch\p{L}*|ausl[äa]nder\p{L}*)(?![\p{L}])|男性|女性|外国人|외국인|남성|여성/iu;
// an approved field that is an address: "Registered office address", "Director's residential address"
const ADDR_FIELD = /address|office|premises|domicile|residence/i;
// a box for the street or the whole address takes no name either ("Name and address" is no address box: addressBox)
const ADDRESS_BOX = new Set<AddrBox>(["street", "line1", "whole"]);
const ONE_PART = new Set<AddrBox>(["zip", "state", "city", "unit", "number", "name", "type", "country", "line2", "state_zip", "city_state", "city_state_zip", "city_zip"]);
const NAME_LABEL = /(?<![\p{L}])(names?|nom|nombre|nome|naam|firma|raz[óo]n social|raison sociale)(?![\p{L}])/iu;
// a name that is part of an address: a building's, a house's, a premises', a town's ("Building name" is the first line)
const PLACE_NAME = /(?<![\p{L}])(building|house|premises|property|estate|town|city|village|locality|district)(?![\p{L}])/iu;
// an option that is itself the answer: "PATENT C (Betrieb ohne Alkohol)" for an approved "no" to alcohol, "Live
// muziek" for an approved "yes" to live music. The option names that one topic and no other we know, says no where it
// says "without" or "no", and is the only option on the topic with the approved answer; where another option names a
// narrower kind of it, a plain answer picks none ("music: yes" says nothing about "Live muziek" or "Mechanische muziek")
const NEGATED = /(?<![\p{L}])(no|non|not|without|ohne|kein\p{L}*|sans|pas de|sin|senza|zonder|geen|sem|bez|utan|uden|uten|ilman|n[ée]lk[üu]l|brak)(?![\p{L}])|[\p{L}-](frei|freie[nrs]?|free)(?![\p{L}])|無|无|不|非|なし|없/iu;
const KIND_OF: Record<string, string[]> = { "live music": ["music", "entertainment"], music: ["entertainment"] };
function topicChoices(yes: boolean, label: string, c: FieldText): string[] {
  const want = topicsOf(label);
  if (want.size !== 1 || !c.options?.length) return [];
  const [k] = want;
  const opts = c.options.map((o) => ({ o, t: topicsOf(o), yes: !NEGATED.test(o) }));
  if (opts.some(({ t }) => (t.has(k) && t.size > 1) || [...t].some((x) => NARROWER[x] === k))) return [];
  const on = opts.filter(({ t }) => t.size === 1 && t.has(k));
  // the box asks about this topic or something it is a kind of ("amusement" for live music), or its options do, with
  // and without it; an option that only names the topic in a list of sectors ("Food, Beverages & Tobacco") is no answer
  const box = topicsOf(said(c));
  const asks = box.has(k) || (KIND_OF[k] ?? []).some((b) => box.has(b));
  if (!asks && (box.size || !(on.some((x) => x.yes) && on.some((x) => !x.yes)))) return [];
  // a box that takes one option, only where every option is on the topic: "PATENT A (Hotelleriegewerbe)" beside "PATENT
  // C (Betrieb ohne Alkohol)" may be the one to pick for a hotel, which no yes or no says; a tick box says only its own
  if (!/^checkbox$/i.test(c.type ?? "") && on.length !== opts.length) return [];
  const hits = on.filter((x) => x.yes === yes);
  return hits.length === 1 ? [hits[0].o] : [];
}
/** Whether the option picked for an approved yes or no is the box's answer alone: no other approved answer on that
 *  topic says otherwise, and a box that takes one option gets only one from all the approved answers. */
function choiceSettled(v: string, p: Payload, c: FieldText): boolean {
  const picks = (p.fields ?? []).flatMap((g) => {
    const yn = yesNoOf(g.value), t = topicsOf(g.label.en);
    return yn !== null && t.size === 1 ? [{ k: [...t][0], yn, o: topicChoices(yn, g.label.en, c) }] : [];
  });
  const mine = picks.filter((x) => x.o.some((o) => same(o, v)));
  if (!mine.length || picks.some((x) => mine.some((m) => m.k === x.k && m.yn !== x.yn))) return false;
  return /^checkbox$/i.test(c.type ?? "") || new Set(picks.flatMap((x) => x.o)).size === 1;
}
type Fact = { tie: "citizen" | "reside" | "born" | "formed"; code: string; kind: "person" | "entity" | null };
// a person's own verbs for where they live: "Do you reside in", "Do you live in" (a company is resident somewhere, but
// it neither lives nor resides there)
const LIVES = /(?<![\p{L}])(resides?|residing|lives?|living|usually resident|ordinarily resident)(?![\p{L}])/iu;
/** The fact a yes-or-no box asks about one named country: whether someone is a citizen of it, lives in it or was born in
 *  it, or whether the company was formed in it ("Are you a citizen of India?", "Do you reside in Fiji?", "Is the
 *  company incorporated in Ireland?"). Null for any other box, or one that names no country or more than one. */
function factQuestion(c: FieldText): Fact | null {
  const o = c.options ?? [];
  const yn = o.length ? o.filter((x) => yesNoOf(x) !== null).length >= 2 && o.every((x) => yesNoOf(x) !== null || PLACEHOLDER.test(x)) : /^(radio|checkbox)$/i.test(c.type ?? "") || /\?\s*\*?\s*$/.test(c.label);
  if (!yn) return null;
  const s = bare(c.label) || c.label;
  const born = BORN_TIE.test(s) && !DAY_WORD.test(s);
  const tie = born ? (tieOf(s) ? null : "born") : tieOf(s);
  if (!tie || tie === "seat") return null;
  const named = countriesIn(c.label.replace(/[?？¿!¡]/gu, " "));
  if (named.size !== 1) return null;
  const kind = countryKind(s), code = [...named][0];
  // where a person lives, by a person's verb or a person named; a bare "resident" may be a company's, so whose it asks
  // is left open ("Is the owner a resident of Fiji?"), and no approved country answers it
  if (tie === "reside" && kind !== "person" && !LIVES.test(s)) return { tie, code, kind: kind === "entity" ? "entity" : null };
  return { tie, code, kind: tie === "reside" ? "person" : tie === "formed" ? "entity" : kind };
}
const sameFact = (a: Fact, b: Fact | null) => !!b && a.tie === b.tie && a.code === b.code;
/** Yes or no to the box's fact question from an approved country under this label, where the label is that fact's
 *  (a citizenship for a citizenship, where someone lives for where they live, a country of birth, a country of
 *  incorporation) and whose it is does not clash: yes where it is the named country, no where it is another, except a
 *  citizenship (a person may hold two). Null where it does not answer. */
function factFrom(code: string, label: string, c: FieldText): boolean | null {
  const q = factQuestion(c);
  if (!q || !label || (q.tie === "reside" && !q.kind)) return null;
  const tie = BORN_TIE.test(label) && !DAY_WORD.test(label) ? "born" : tieOf(label);
  if (tie !== q.tie) return null;
  const mine = countryKind(label) ?? (tie === "reside" ? "person" : tie === "formed" ? "entity" : null);
  if (q.kind && mine && q.kind !== mine) return null;
  if (code === q.code) return true;
  return q.tie === "citizen" ? null : false;
}
// the words a yes-or-no question shares with any other, which say nothing about what it asks
const YN_STOP = new Set("will would shall should can could may must the business company entity firm enterprise undertaking organisation organization applicant you your yours does did are was were been being has have had any this that these those there their its and for with from into onto by at on in of to an yes no not please tick check indicate whether other offer provide sell serve operate carry conduct use make plan intend".split(" "));
const wordStems = (text: string) => new Set((text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/\p{L}+/gu) ?? [])
  .filter((w) => w.length > 2 && !YN_STOP.has(w)).map((w) => w.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "")).filter((w) => w.length > 2));
// an English question: a box in another language may ask the same in words the approved label does not share
const ENGLISH_ASK = /(?<![\p{L}])(is|are|will|does|do|did|has|have|the|your|you|any|there)(?![\p{L}])/iu;
/** Whether a yes or no about no topic we know answers this box: never one that asks about a topic we know ("Will you
 *  sell alcohol?" takes no answer about guided tours), and an English one only where it shares a word with the
 *  question ("BUSINESS IS INCORPORATED: Y N" on St Kitts and Nevis's licence form took "No" to guided tours). */
function answersPlain(label: string, c: FieldText, box = topicsOf(said(c))): boolean {
  if (box.size) return false;
  const own = [c.label, c.hint].filter(Boolean).join(" ") || said(c);
  if (!ENGLISH_ASK.test(own)) return true;
  const mine = [...wordStems(label)], theirs = [...wordStems(own)];
  if (!mine.length || !theirs.length) return true;
  return mine.some((a) => theirs.some((b) => (a.length >= 4 && b.length >= 4 ? a.startsWith(b) || b.startsWith(a) : a === b)));
}
function yesNoRenderings(yes: boolean, c: FieldText, site?: string, label = ""): string[] {
  // only into a box that offers a choice: a "nombre" box takes a count, not "oui"
  if (!(c.tag === "select" || /^(radio|checkbox)$/i.test(c.type ?? "") || (c.options?.length ?? 0) > 0)) return [];
  // and only an answer to the question the box asks, where both say what they are about
  // a "No" to selling alcohol never answers a box that names no topic we know ("Is this business a non-profit?",
  // "Legal person", an agreement's tick box): the live form bench found it in all three
  const x = topicsOf(said(c)), y = topicsOf(label);
  if (y.size && !answersTopic(y, x, yes)) return [];
  if (label && !y.size && !answersPlain(label, c, x)) return [];
  const out = formLangs(c, site).flatMap((l) => YES_NO[l]?.[yes ? 0 : 1] ?? []);
  // Y or N only where the box offers them
  const letter = yes ? "y" : "n";
  if ((c.options ?? []).some((o) => o.trim().toLowerCase() === letter) || /\bY\s*\/\s*N\b/.test(c.hint ?? "")) out.push(letter.toUpperCase());
  return [...new Set(out)];
}

// a web address, as the bare domain where the box asks for a domain
const DOMAIN_BOX = /(?<![\p{L}])(domain|domain name|dominio|domaine|dom[íi]nio|domein|dom[äa]ne|dominium)(?![\p{L}])|域名|ドメイン|도메인/iu;
export function webOf(value: string): { host: string; bare: string } | null {
  const m = value.trim().match(/^(?:https?:\/\/)?((?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+))\/?$/i);
  if (!m || !/^(https?:\/\/|www\.)/i.test(value.trim())) return null;
  return { host: m[1], bare: m[2] };
}
const webRenderings = (w: { host: string; bare: string }, c: FieldText) => (DOMAIN_BOX.test(said(c)) ? [...new Set([w.host, w.bare])] : []);

/** An approved country, yes or no, or web address written for this box, or null. */
function wordRenderingsFor(f: { label: { en: string }; value: string }, c: FieldText, site?: string, want?: Part, page: FieldText[] = [c], v?: string): { part: Part; values: string[]; parts?: Part[] } | null {
  const code = !want || want === "country" || want === "yesno" ? countryValueOf(f.value, f.label.en) : null;
  // an approved country answers a box that asks whether it is a given one ("Do you reside in Fiji?": where the director
  // lives is Singapore, so no)
  const fact = code ? factFrom(code, f.label.en, c) : null;
  if (fact !== null) { const values = yesNoRenderings(fact, c, site); return values.length ? { part: "yesno", values } : null; }
  if (code && want !== "yesno") {
    const values = countryRenderings(code, f.label.en, c, site, page);
    // and what a citizen of it is called, in the form's own language, where the box asks for a nationality
    const nat = v && values.length && !values.some((x) => same(x, v)) && countryTakes(code, f.label.en, v, c, site, page) ? [v] : [];
    return values.length ? { part: "country", values: [...values, ...nat] } : null;
  }
  const yn = !want || want === "yesno" ? yesNoOf(f.value) : null;
  if (yn !== null) {
    const words = yesNoRenderings(yn, c, site, f.label.en);
    const picks = want === "yesno" ? [] : topicChoices(yn, f.label.en, c).filter((o) => !words.some((w) => same(w, o)));
    if (!words.length && !picks.length) return null;
    return { part: "yesno", values: [...words, ...picks], parts: [...words.map((): Part => "yesno"), ...picks.map((): Part => "choice")] };
  }
  // an approved web address answers "yes" where the box asks whether there is a website
  if ((!want || want === "yesno") && webOf(f.value) && kindsIn(YES_NO_TOPICS, said(c)).has("website")) {
    const values = yesNoRenderings(true, c, site, "website");
    if (values.length) return { part: "yesno", values };
  }
  const w = !want || want === "web" ? webOf(f.value) : null;
  if (w) { const values = webRenderings(w, c); return values.length ? { part: "web", values } : null; }
  // an approved position in the form's own language, in a box that asks for one ("Gérant" in "FONCTION", "المدير
  // العام" in "الصفة", "Gerente General" in "CARGO")
  if ((!want && POSITION_BOX.test(f.label.en)) || want === "position") {
    const values = positionRenderings(f.value, c, site);
    if (values.length) return { part: "position", values };
  }
  return null;
}
// what a company's officers are called in the languages forms are written in, each as forms print it and in its
// feminine where the language has one (the person's own is not known, so either is offered): an approved position in
// English goes in a box in another language only as one of these
const POSITIONS: [string[], Record<string, string[]>][] = [
  [["general manager"], { fr: ["Directeur général", "Directrice générale", "Gérant", "Gérante"], es: ["Gerente General", "Director General", "Directora General"], pt: ["Gerente Geral", "Diretor Geral", "Diretora Geral"], it: ["Direttore generale", "Direttrice generale"], de: ["Geschäftsführer", "Geschäftsführerin"], nl: ["Algemeen directeur", "Algemeen directrice"], ar: ["المدير العام", "المديرة العامة"] }],
  [["managing director"], { fr: ["Directeur général", "Directrice générale", "Gérant", "Gérante"], es: ["Director General", "Directora General", "Director Gerente", "Directora Gerente"], pt: ["Diretor Geral", "Diretora Geral", "Diretor-Gerente", "Diretora-Gerente"], it: ["Amministratore delegato", "Amministratrice delegata"], de: ["Geschäftsführer", "Geschäftsführerin"], nl: ["Directeur", "Directrice"], ar: ["المدير العام", "المديرة العامة", "العضو المنتدب"] }],
  [["chief executive officer", "ceo"], { fr: ["Président-directeur général", "Présidente-directrice générale", "PDG", "Directeur général", "Directrice générale"], es: ["Director Ejecutivo", "Directora Ejecutiva", "Director General", "Directora General"], pt: ["Diretor Executivo", "Diretora Executiva", "Diretor-Presidente", "Diretora-Presidente"], it: ["Amministratore delegato", "Amministratrice delegata"], de: ["Geschäftsführer", "Geschäftsführerin", "Vorstandsvorsitzender", "Vorstandsvorsitzende"], nl: ["Algemeen directeur", "Algemeen directrice"], ar: ["الرئيس التنفيذي", "الرئيسة التنفيذية"] }],
  [["director"], { fr: ["Directeur", "Directrice", "Administrateur", "Administratrice"], es: ["Director", "Directora", "Administrador", "Administradora"], pt: ["Diretor", "Diretora", "Administrador", "Administradora"], it: ["Direttore", "Direttrice", "Amministratore", "Amministratrice"], de: ["Direktor", "Direktorin"], nl: ["Directeur", "Directrice", "Bestuurder"], ar: ["مدير", "مديرة"] }],
  [["president"], { fr: ["Président", "Présidente"], es: ["Presidente", "Presidenta"], pt: ["Presidente"], it: ["Presidente"], de: ["Präsident", "Präsidentin"], nl: ["Voorzitter"], ar: ["الرئيس", "الرئيسة"] }],
  [["chairman", "chairwoman", "chair", "chairperson"], { fr: ["Président du conseil d'administration", "Présidente du conseil d'administration"], es: ["Presidente del Consejo", "Presidenta del Consejo"], pt: ["Presidente do Conselho"], it: ["Presidente del consiglio di amministrazione"], de: ["Vorsitzender des Aufsichtsrats", "Vorsitzende des Aufsichtsrats"], nl: ["Voorzitter van de raad van bestuur"], ar: ["رئيس مجلس الإدارة", "رئيسة مجلس الإدارة"] }],
  [["secretary", "company secretary"], { fr: ["Secrétaire"], es: ["Secretario", "Secretaria"], pt: ["Secretário", "Secretária"], it: ["Segretario", "Segretaria"], de: ["Schriftführer", "Schriftführerin"], nl: ["Secretaris"], ar: ["أمين السر", "أمينة السر"] }],
  [["treasurer"], { fr: ["Trésorier", "Trésorière"], es: ["Tesorero", "Tesorera"], pt: ["Tesoureiro", "Tesoureira"], it: ["Tesoriere", "Tesoriera"], de: ["Schatzmeister", "Schatzmeisterin"], nl: ["Penningmeester"], ar: ["أمين الصندوق", "أمينة الصندوق"] }],
  [["owner", "sole proprietor", "proprietor"], { fr: ["Propriétaire", "Exploitant", "Exploitante"], es: ["Propietario", "Propietaria", "Titular"], pt: ["Proprietário", "Proprietária", "Titular"], it: ["Titolare", "Proprietario", "Proprietaria"], de: ["Inhaber", "Inhaberin"], nl: ["Eigenaar", "Eigenares"], ar: ["المالك", "المالكة"] }],
  [["partner"], { fr: ["Associé", "Associée"], es: ["Socio", "Socia"], pt: ["Sócio", "Sócia"], it: ["Socio", "Socia"], de: ["Gesellschafter", "Gesellschafterin", "Partner", "Partnerin"], nl: ["Vennoot"], ar: ["شريك", "شريكة"] }],
  [["managing partner"], { fr: ["Associé gérant", "Associée gérante"], es: ["Socio administrador", "Socia administradora"], pt: ["Sócio-gerente", "Sócia-gerente", "Sócio administrador", "Sócia administradora"], it: ["Socio amministratore", "Socia amministratrice"], de: ["Geschäftsführender Gesellschafter", "Geschäftsführende Gesellschafterin"], nl: ["Beherend vennoot"], ar: ["الشريك المدير", "الشريكة المديرة", "الشريك المفوض"] }],
  [["shareholder"], { fr: ["Actionnaire", "Associé", "Associée"], es: ["Accionista", "Socio", "Socia"], pt: ["Acionista", "Sócio", "Sócia"], it: ["Azionista", "Socio", "Socia"], de: ["Gesellschafter", "Gesellschafterin", "Aktionär", "Aktionärin"], nl: ["Aandeelhouder"], ar: ["مساهم", "مساهمة"] }],
  [["legal representative"], { fr: ["Représentant légal", "Représentante légale"], es: ["Representante legal"], pt: ["Representante legal"], it: ["Rappresentante legale"], de: ["Gesetzlicher Vertreter", "Gesetzliche Vertreterin"], nl: ["Wettelijk vertegenwoordiger", "Wettelijk vertegenwoordigster"], ar: ["الممثل القانوني", "الممثلة القانونية"] }],
];
/** An approved position in the language this box is written in, where the box asks for a position: never in English
 *  again, which the approved value already is, and never a position the table doesn't know. */
function positionRenderings(v: string, c: FieldText, site?: string): string[] {
  if (!POSITION_BOX.test(ownWords(c))) return [];
  const key = v.trim().toLowerCase().replace(/[.\s]+$/u, "").replace(/\s+/gu, " ");
  const row = POSITIONS.find(([en]) => en.includes(key))?.[1];
  if (!row) return [];
  const out = boxLangs(c, site).flatMap((l) => row[l.split("-")[0]] ?? []);
  return [...new Set(out)];
}

// ---------------------------------------------------------------- the guard's question

const same = (a: string, b: string) => a.trim().toLowerCase().replace(/\.$/, "") === b.trim().toLowerCase().replace(/\.$/, "");

/** The approved value this one is a rendering of, for this field, or null. A field must ask for the part or the format;
 *  then the value must be exactly one of the ways that approved date or number is written there. */
export function derivedFor(value: string, p: Payload, c: FieldText, page: FieldText[] = [c], site?: string): Derived | null {
  const v = value.trim();
  if (!v || !c) return null;
  for (const f of p.fields ?? []) {
    const r = renderingsFor(f, c, page, site, v);
    const i = r ? r.values.findIndex((x) => same(x, v)) : -1;
    if (r && i >= 0) {
      const part = r.parts?.[i] ?? r.part;
      if (part === "date" && (dateMisfits(f.label.en, c, p, site) || dateIntoIdBox(f.label.en, f.value, c) || (signingDate(c, page) && !SIGN_BOX.test(f.label.en)))) continue;
      if (part.startsWith("id") && regAbroad(f.label.en, c, p, site)) continue;
      // an amount written as the form writes amounts is still money: none in a box that counts ("Total manpower
      // requirement" on Laos's form for a representative office took the share capital)
      if (part === "num" && kindMisfits(f, c, site)) continue;
      // a phone written another way is still that phone: someone else's is refused here as it is typed as approved
      if (part.startsWith("tel") && phoneOwnerMisfits(f.label.en, c, page, p)) continue;
      // a box that does not single out one of the approved countries ("Kraj", "Landekode" where a company's, a
      // citizenship's and a residence's are approved) takes none of them rewritten: which it means is not said
      if (part === "country" && ![...countriesFor(p, c, site, page)].every((k) => countryTakes(k, "", v, c, site, page))) return null;
      // nor a yes or no where the box's question could be answered by an approved yes and an approved no alike
      if (part === "yesno" && !yesNoSettled(v, p, c, site)) return null;
      if (part === "choice" && !choiceSettled(v, p, c)) return null;
      return { label: `${f.label.en} (${PART_NAME[part]})`, field: f.label.en, part };
    }
  }
  // a name approved in parts, joined for a box that asks for the whole name
  for (const n of composedNames(p)) if (composedRenderings(n, c, page).some((x) => same(x, v))) return { label: `${n.label} (${PART_NAME.name_whole})`, field: n.label, part: "name_whole" };
  // and with the position it is signed in, for a box that asks for both
  for (const x of namePositions(p, c, page, site)) if (x.values.some((y) => same(y, v))) return { label: `${x.label} (${PART_NAME.name_position})`, field: x.label, part: "name_position" };
  return null;
}

/** The different approved countries this box could take, by what it says about whose country and which tie. */
const countriesFor = (p: Payload, c: FieldText, site?: string, page: FieldText[] = [c]) =>
  new Set((p.fields ?? []).flatMap((g) => { const k = countryValueOf(g.value, g.label.en); return k && countryRenderings(k, g.label.en, c, site, page).length ? [k] : []; }));

/** Whether this yes or no answers the box's question alone: of the approved yes-or-no answers that could go in it (those
 *  about the box's topic where some are; else those about none we know), all are the same, and this is one of them. */
function yesNoSettled(v: string, p: Payload, c: FieldText, site?: string): boolean {
  // a fact question is settled by the approved countries alone, where all that answer it agree
  if (factQuestion(c)) {
    const facts = new Set((p.fields ?? []).flatMap((g) => { const k = countryValueOf(g.value, g.label.en); const a = k ? factFrom(k, g.label.en, c) : null; return a === null ? [] : [a]; }));
    return facts.size === 1 && yesNoRenderings([...facts][0], c, site).some((y) => same(y, v));
  }
  const box = topicsOf(said(c));
  const fits = (p.fields ?? []).flatMap((g) => {
    const yn = yesNoOf(g.value) ?? (webOf(g.value) && box.has("website") ? true : null);
    if (yn === null) return [];
    const label = yesNoOf(g.value) === null ? "website" : g.label.en;
    const values = yesNoRenderings(yn, c, site, label);
    return values.length ? [{ yn, values, on: answersTopic(topicsOf(label), box, yn) }] : [];
  });
  const pick = fits.some((x) => x.on) ? fits.filter((x) => x.on) : fits;
  return new Set(pick.map((x) => x.yn)).size === 1 && pick.some((x) => x.values.some((y) => same(y, v)));
}

/** What this box takes from the approved values by these rules alone, with no model: each approved value with a
 *  rendering for the box that the guard's derivation admits (for a dropdown, the option that is one). The live form
 *  bench (formbench.ts) reads real agencies' boxes with it; more than one means the choice is still the model's. */
export function readingsFor(p: Payload, c: FieldText, page: FieldText[] = [c], site?: string): { field: string; part: Part; value: string }[] {
  const out: { field: string; part: Part; value: string }[] = [];
  for (const f of p.fields ?? []) {
    const r = renderingsFor(f, c, page, site);
    if (!r?.values.length) continue;
    const vs = c.tag === "select" ? (c.options ?? []).filter((o) => r.values.some((x) => same(x, o))) : r.values;
    for (const v of vs) {
      const d = derivedFor(v, p, c, page, site);
      if (d?.field === f.label.en) { out.push({ field: f.label.en, part: d.part, value: v }); break; }
    }
  }
  for (const n of composedNames(p)) {
    const v = composedRenderings(n, c, page)[0];
    if (v && derivedFor(v, p, c, page, site)?.field === n.label) out.push({ field: n.label, part: "name_whole", value: v });
  }
  for (const x of namePositions(p, c, page, site)) {
    const v = x.values[0];
    if (v && derivedFor(v, p, c, page, site)?.field === x.label) out.push({ field: x.label, part: "name_position", value: v });
  }
  return out;
}

/** What a recorded step types now (run.ts replay): the same part of the same approved value, written for the field as
 *  it is on this run's page. Null when the page no longer asks for that part, or asks for it differently. */
export function deriveValue(approved: string, part: Part, c: FieldText, page: FieldText[] = [c], site?: string, order?: DateOrder | null): string | null {
  const r = recordedRenderings(approved, part, c, page, site, order);
  return r?.values.find((_, i) => (r.parts?.[i] ?? r.part) === part) ?? null;
}

/** For a dropdown, the option to pick: the one option that is a rendering of the recorded part. */
export function derivedOption(approved: string, part: Part, c: FieldText, page: FieldText[] = [c], site?: string, order?: DateOrder | null): string | null {
  const r = recordedRenderings(approved, part, c, page, site, order);
  const values = r?.values.filter((_, i) => (r.parts?.[i] ?? r.part) === part) ?? [];
  if (!values.length) return null;
  const hits = (c.options ?? []).filter((o) => values.some((x) => same(x, o)));
  return hits.length === 1 ? hits[0] : null;
}

/** The renderings of a recorded part: an amount's or an ID number's from that kind of value alone (an EIN also reads as
 *  a phone number when nothing says whose field it was). */
const recordedRenderings = (approved: string, part: Part, c: FieldText, page: FieldText[], site?: string, order?: DateOrder | null) =>
  part === "num" || part.startsWith("id") ? numberRenderingsFor({ label: { en: "" }, value: approved }, c, site, part, page)
    : part === "country" || part === "yesno" || part === "choice" || part === "web" || part === "position" ? wordRenderingsFor({ label: { en: "" }, value: approved }, c, site, part, page)
    : renderingsFor({ label: { en: "" }, value: approved, order }, c, page, site);

const PART_NAME: Record<Part, string> = { date: "as the form writes dates", day: "day", month: "month", year: "year", tel: "as the form writes numbers", tel_cc: "country code", tel_area: "area code", tel_local: "number without the area code", tel_prefix: "first three digits", tel_line: "last four digits",
  name_given: "first name", name_given_middle: "first and middle names", name_middle: "middle name", name_initial: "middle initial", name_family: "last name", name_family_suffix: "last name and suffix", name_family2: "second surname", name_suffix: "suffix", name_last_first: "last name first", name_whole: "full name", name_position: "full name and position",
  addr_whole: "whole address", addr_street: "street", addr_line1: "street without the suite", addr_unit: "suite or apartment", addr_number: "street number", addr_name: "street name", addr_name_type: "street name", addr_type: "street type", addr_locality: "suburb", addr_city: "city", addr_state: "state", addr_zip: "ZIP code", addr_state_zip: "state and ZIP code", addr_city_state: "city and state", addr_city_state_zip: "city, state and ZIP code", addr_city_zip: "city and postcode", addr_country: "country",
  num: "as the form writes amounts", id: "without its dashes", id_1: "first group", id_2: "second group", id_3: "third group", id_4: "fourth group", country: "in the form's language", yesno: "in the form's language", choice: "the option that says it", web: "domain", position: "in the form's language" };

/** The ways an approved value may be written into this field, with the part each one covers (`parts`, where they differ
 *  from `part`: a given-names box may take "Robert" or "Robert J."). */
function renderingsFor(f: { label: { en: string; zh?: string }; value: string; order?: DateOrder | null }, c: FieldText, page: FieldText[], site?: string, v?: string): { part: Part; values: string[]; parts?: Part[] } | null {
  const t0 = dateIn(f, site);
  if (t0) {
    if (dateMisfits(f.label.en, c)) return null;
    // a date picker's value is ISO whatever its label says; any other box, in the calendar it writes
    const cal = c.type === "date" ? "gregorian" : calendarOf(c, site);
    const t = cal === "persian" ? solarHijri(t0) : cal ? t0 : null;
    if (!t) return null;
    const dp = c.tag === "select" ? datePart({ ...c, type: "text" }) : datePart(c);
    if (dp) return { part: dp, values: cal === "persian" ? partRenderings(t, dp, c).filter((v) => /^\d+$/.test(v)) : partRenderings(t, dp, c) };
    const fmt = c.tag === "select" ? null : dateFormat(c);
    // a month and day without a year is a date that comes round each year, so only a date approved as one goes in
    // (Modelo 036's "Fecha de cierre del próximo ejercicio económico (dd/mm)" never takes a birthday)
    if (fmt && typeof fmt === "object" && !fmt.order.includes("year") && f.label.en !== "" && !YEARLY.test(f.label.en)) return null;
    if (!fmt) return null;
    if (cal === "persian") return { part: "date", values: solarRenderings(t, fmt) };
    const text = [c.label, c.hint].join(" "), seen = fmt === "free" ? pageFormats(c, page) : [];
    // a box that names no format takes its dates as the form's other date boxes print theirs, where they all agree
    // ("Start date" beside "Date of birth (DD/MM/YY)" on Greenland's branch form takes 15/03/27)
    const order = seen.length && new Set(seen.map(orderOf)).size === 1 ? orderOf(seen[0]) : numericOrder(site);
    const theirs = seen.length && new Set(seen.map((x) => JSON.stringify(x))).size === 1 ? dateRenderings(t, seen[0]) : [];
    return { part: "date", values: [...new Set([...dateRenderings(t, fmt, text, order, formLangs(c, site)), ...theirs])] };
  }
  // a phone number only from a field the customer approved as a phone number
  const n = f.label.en === "" || PHONE_FIELD.test(f.label.en) ? telOf(f.value) : null;
  if (n) {
    if (lineClash(f.label.en, c)) return null;
    const tp = telPart(c, page);
    if (!tp) return null;
    const values = telRenderings(n, tp, c, page, site);
    // a country-code dropdown: only an option that names this code alone, and only when one option does ("+1" may be
    // both Canada's and the United States', and then it's the owner's to pick)
    if (c.tag === "select" && tp === "tel_cc") {
      const hits = (c.options ?? []).filter((o) => new RegExp(`(^|[^\\d])\\+?${n.cc}(?!\\d)`).test(o) && /\+/.test(o));
      return { part: tp, values: hits.length === 1 ? hits : [] };
    }
    return { part: tp, values };
  }
  // a name only from a field the customer approved as one person's name
  // ("Director's given names: Ana Luísa" is two given names, never given "Ana" and family "Luísa")
  const nm = f.label.en === "" || (personField(f.label.en) && !labelNamePart(f.label.en)) ? nameOf(f.value) : null;
  if (nm) {
    const np = namePart(c, page);
    if (!np) return null;
    const r = nameRenderings(nm, np, c, page);
    return { part: np, values: r.map((x) => x.value), parts: r.map((x) => x.part) };
  }
  // a part of a name approved alone goes whole in a box for that part, in capitals where the form asks for them ("NGUYỄN"
  // in "Name: (Last)" under "APPLICATIONS MUST BE TYPED OR WRITTEN IN BLOCK LETTERS"); the guard compares without case
  const lp = personField(f.label.en) ? labelNamePart(f.label.en) : null;
  if (lp) {
    const np = namePart(c, page);
    const fits = lp === "family" ? np === "name_family" : lp === "given" ? np === "name_given" || np === "name_given_middle" : np === "name_middle";
    return fits && np ? { part: np, values: [f.value.trim().toLocaleUpperCase()] } : null;
  }
  // a part of an address only from a field the customer approved as an address
  const ad = f.label.en === "" || ADDR_FIELD.test(f.label.en) ? addressOf(f.value) : null;
  if (ad) {
    const box = addressBox(c, page);
    if (!box || box === "none") return null;
    if (addressMisfits(f.label.en, c, page) || premisesAbroad(f.value, c, site)) return null;
    const r = addressRenderings(ad, box, c, page, site);
    return r.length ? { part: r[0].part, values: r.map((x) => x.value), parts: r.map((x) => x.part) } : null;
  }
  return numberRenderingsFor(f, c, site, undefined, page) ?? wordRenderingsFor(f, c, site, undefined, page, v);
}

/** An approved amount, measure or ID number written for this box, or null. */
function numberRenderingsFor(f: { label: { en: string }; value: string }, c: FieldText, site?: string, want?: Part, page: FieldText[] = [c]): { part: Part; values: string[]; parts?: Part[] } | null {
  const am = want && want !== "num" ? null : amountOf(f.value, f.label.en);
  if (am) { const values = amountRenderings(am, c, site, f.label.en, page); return values.length ? { part: "num", values } : null; }
  const id = want && !want.startsWith("id") ? null : idOf(f.value, f.label.en);
  if (id) { const r = idKindMisfits(f.label.en, c) ? { values: [], parts: [] } : idRenderings(id, c); return r.values.length ? { part: r.parts[0], values: r.values, parts: r.parts } : null; }
  const sch = want && want !== "id" ? null : schemeIdOf(f.value);
  if (sch) { const values = schemeRenderings(sch, f.label.en, c); return values.length ? { part: "id", values } : null; }
  const count = !want || want === "num" ? countRenderings(f.value, f.label.en, c) : [];
  if (count.length) return { part: "num", values: count };
  return null;
}

// a count (staff, seats) into a choice of brackets of the same thing ("more than ten (10) employees"); never one of
// money, a measure or a length of time ("1-5 years"), and never where the box and the approved value count different things
// ("Number of persons to be employed" counts staff too, though "employed" alone asks no yes-or-no about hiring)
const TEAM_MEMBERS = "(team|crew|staff|cast)( and (team|crew|staff|cast))? members?|crew|teammitglieder\\p{L}*|miembros del (equipo|personal)|membres de l'[ée]quipe|membres du personnel|membros da equipe|membri del team|teamleden|bemanning"
const COUNT_KINDS: [string, RegExp][] = [
  // a team's or a crew's members are its staff ("Number of team members", "Crew members", "Número de miembros del
  // equipo"), as against a board's or a company's members
  ["staff", new RegExp(`${YES_NO_TOPICS.find(([k]) => k === "staff")![1].source}|(?<![\\p{L}])(employed|employ[ée]e?s|engaged|hired|besch[äa]ftigte|${TEAM_MEMBERS})(?![\\p{L}])`, "iu")],
  ["seats", /(?<![\p{L}])(seats?|seating|covers|sitzpl[äa]tze|places assises|plazas|asientos|posti a sedere|coperti|zitplaatsen|lugares|istumapaik\p{L}*|sittplatser|siddepladser|sitteplasser|miejsc\p{L}*)(?![\p{L}])|席数|座席|座位|좌석/iu],
  ["rooms", /(?<![\p{L}])((guest|hotel|bed)?rooms?|bedrooms?|zimmer|g[äa]stezimmer|chambres|habitaciones|camere|kamers|quartos|huoneet|pokoje|pokoi|v[æe]relser)(?![\p{L}])|客室|客房|房间|房間|객실/iu],
  ["beds", /(?<![\p{L}])(beds?|betten|lits|camas|letti|bedden|leitos|vuodepaik\p{L}*|[łl][óo][żz]ek|[łl][óo][żz]ka)(?![\p{L}])|床位|病床|병상/iu],
  ["vehicles", /(?<![\p{L}])(vehicles?|cars|trucks|lorries|taxis|taxicabs|cabs|buses|coaches|fahrzeuge?|v[ée]hicules?|veh[íi]culos?|veicoli|voertuigen|ve[íi]culos?|ajoneuvo\p{L}*|pojazd\p{L}*)(?![\p{L}])|车辆|車両|車輛|차량/iu],
  ["occupancy", /(?<![\p{L}])(occupan(cy|ts?)|occupant load|max(imum)? (number of )?(persons|people|guests|patrons)|aforo|capienza|lota[çc][ãa]o|personenzahl|capacit[ée] d'accueil)(?![\p{L}])|収容人数|定員|수용 ?인원/iu],
  // the people who run or own a company, as against its staff: St Helena's "How many directors will there be at
  // incorporation?" takes no count of employees
  ["officers", /(?<![\p{L}])(directors?|shareholders?|stockholders?|partners?|(?<!(team|crew|staff|cast|workforce)\s+)members?|officers?|trustees?|founders?|administrateurs?|associ[ée]s|actionnaires|socios|accionistas|gesellschafter\p{L}*|gesch[äa]ftsf[üu]hrer\p{L}*|vennoten|bestuurders)(?![\p{L}])|取締役|役員|株主|董事|股东|股東|이사|주주/iu],
  // a phone's lines: Pakistan's "Telephone number with number of lines." takes no count of employees
  ["lines", /(?<![\p{L}])(lines|l[íi]neas|lignes|leitungen|linee|linhas|lijnen)(?![\p{L}])|回線|线路|線路|회선/iu],
];
// the things a box counts by naming them alone ("Seats", "Rooms"): a director or a line is named in boxes that count
// nothing ("Director's address", "Directors' fees", "Address lines"), so they mark what a count is of, never a count box
const COUNT_NOUNS = COUNT_KINDS.filter(([k]) => k !== "officers" && k !== "lines");
const TIME_WORDS = /(?<![\p{L}])(years?|months?|weeks?|days?|hours?|yrs?|jahre?n?|monate?n?|ans?|ann[ée]es?|mois|a[ñn]os?|meses|anni|mesi|jaar|jaren|maanden|anos|vuotta|år|lat)(?![\p{L}])|年|月|日|時間|년|개월|%/iu;
const IN_PLACE = /(?<![\p{L}])(?:in|au|aux|en|im|à|nel|nella|em|no|na|w|i)\s+(?:the\s+)?(\p{Lu}[\p{L}'’-]+)/u;
function countRenderings(value: string, label: string, c: FieldText): string[] {
  const v = value.trim();
  if (!/^\d{1,7}$/.test(v)) return [];
  const opts = (c.options ?? []).filter((o) => !PLACEHOLDER.test(o));
  if (opts.length < 2) return [];
  const s = [said(c), ...opts].join(" ");
  if (boxCurrency(c, s) || unitIn(s) || TIME_WORDS.test(opts.join(" "))) return [];
  const box = kindsIn(COUNT_KINDS, s), mine = kindsIn(COUNT_KINDS, label);
  if (!box.size || (label && ![...box].some((k) => mine.has(k)))) return [];
  // a count of those in one place ("Nombre de salariés au Québec") is part of the approved count, unless the approved
  // label names that place too: the 12 may not all work there
  const place = said(c).match(IN_PLACE)?.[1];
  if (place && !label.toLowerCase().includes(place.toLowerCase())) return [];
  const n = numOf(v);
  return n ? bracketChoice(n, opts) ?? [] : [];
}

/** Whether the review page shows this approved date or number, in a way that can't be another one: the value itself,
 *  what this run typed for it, the date in a form that reads one way, or the phone number's digits in order. */
export function shownOnPage(value: string, pageText: string, typed: string[] = [], order?: DateOrder | null): boolean {
  const text = pageText.replace(/\s+/g, " ").toLowerCase();
  // whole: 5/5/2026 is not shown by 15/5/2026, nor 415-555-0134 by 415-555-01345
  const esc = (x: string) => x.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const whole = (x: string) => !!x.trim() && new RegExp(`(?<![\\p{N}a-z])${esc(x)}(?![\\p{N}a-z])`, "u").test(text);
  if (typed.some(whole)) return true;
  const t = dateIn({ label: { en: "" }, value, order });
  if (t) return dateRenderings(t, "free").some(whole);
  const nm = nameOf(value);
  if (nm) return [`${nm.family}, ${[nm.given, nm.middle, nm.suffix].filter(Boolean).join(" ")}`, `${nm.family} ${[nm.given, nm.middle].filter(Boolean).join(" ")}`].some(whole);
  const ad = addressOf(value);
  if (ad) {
    // its street (or the street and then the suite), city, state and ZIP in that order, as a review page lays them out;
    // outside the US, the street and then the city, region and postcode as the address writes them
    const sep = "[\\s,]+";
    const street = ad.unit ? `(?:${esc(ad.street)}|${esc(ad.line1)}${sep}${esc(ad.unit)}|${esc(ad.unit)}${sep}${esc(ad.line1)})` : esc(ad.street);
    const tail = ad.country === "US" ? `${esc(ad.city)}${sep}(?:${esc(ad.state)}|${esc(STATES[ad.state])})${sep}${esc(ad.zip)}`
      : ad.tail.split(/[\s,]+/).filter(Boolean).map(esc).join(sep);
    return new RegExp(`(?<![\\p{N}\\p{L}])${street}${sep}${tail}(?![\\p{N}\\p{L}])`, "u").test(text);
  }
  // an amount or measure: its digits in order, in any digit groups, with its cents (or none, where they are zero)
  const am = amountOf(value);
  if (am) {
    const groups = am.num.int.replace(/\B(?=(\d{3})+(?!\d))/g, " ").split(" ");
    const frac = /^0*$/.test(am.num.frac) ? "(?:[.,]0+)?" : `[.,]${am.num.frac}0*`;
    return new RegExp(`(?<![\\d.,])${groups.join("[,.'’\\s]?")}${frac}(?!\\d|[.,]\\d)`, "u").test(text);
  }
  const n = telOf(value);
  if (!n) return false;
  const cc = n.cc ?? (n.nanp ? "1" : "");
  const sep = "[\\s().\\-]*";
  return new RegExp(`(?<!\\d)(?:\\+?${cc}${sep})?${n.national.split("").join(sep)}(?!\\d)`).test(text);
}

/** The parts a run typed for one approved value cover all of it: the value whole, a date's day, month and year, or a
 *  phone number's area code and the rest (run.ts counts the value as entered only then). */
export function partsCover(parts: Iterable<string>, value = ""): boolean {
  const s = new Set(parts);
  if (["whole", "date", "tel", "name_last_first", "name_whole", "name_position", "num", "id", "country", "yesno", "choice", "web", "position"].some((x) => s.has(x))) return true;
  // an ID number typed in groups: every group of it
  const segs = idOf(value);
  if (segs && [...s].some((x) => /^id_\d$/.test(x))) return segs.every((_, i) => s.has(`id_${i + 1}`));
  if (s.has("day") && s.has("month") && s.has("year")) return true;
  // a name: its given names (with the middle, in its own box or theirs) and its family name (with any suffix)
  const nm = nameOf(value);
  if (nm && [...s].some((x) => x.startsWith("name_"))) {
    const given = s.has("name_given_middle") || (s.has("name_given") && (!nm.middle || s.has("name_middle") || s.has("name_initial")));
    const family = s.has("name_family_suffix") || (s.has("name_family") && (!nm.suffix || s.has("name_suffix")));
    return given && family;
  }
  // an address: its street (whole, or line 1 and the suite, or number and name), its city, state and ZIP
  const ad = addressOf(value);
  if (ad && [...s].some((x) => x.startsWith("addr_"))) {
    if (s.has("addr_whole")) return true;
    const name = s.has("addr_name_type") || (s.has("addr_name") && s.has("addr_type"));
    const street = s.has("addr_street") || ((s.has("addr_line1") || (s.has("addr_number") && name)) && (!ad.unit || s.has("addr_unit")));
    const city = s.has("addr_city") || s.has("addr_city_state") || s.has("addr_city_state_zip") || s.has("addr_city_zip");
    // the region and postcode, where the address has them (a London address has no region)
    const state = !ad.state || s.has("addr_state") || s.has("addr_state_zip") || s.has("addr_city_state") || s.has("addr_city_state_zip");
    const zip = !ad.zip || s.has("addr_zip") || s.has("addr_state_zip") || s.has("addr_city_state_zip") || s.has("addr_city_zip");
    return street && city && state && zip;
  }
  return s.has("tel_area") && (s.has("tel_local") || (s.has("tel_prefix") && s.has("tel_line")));
}
