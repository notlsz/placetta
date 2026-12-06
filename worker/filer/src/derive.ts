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
export type Part = "date" | "day" | "month" | "year" | "tel" | "tel_cc" | "tel_area" | "tel_local" | "tel_prefix" | "tel_line" | NamePart | AddrPart;
export type NamePart = "name_given" | "name_given_middle" | "name_middle" | "name_initial" | "name_family" | "name_family_suffix" | "name_family2" | "name_suffix" | "name_last_first";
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
const DAY = new Set(["day", "dd", "jour", "jj", "dia", "día", "tag", "tt", "giorno", "gg", "dag", "dzień", "dzien", "den", "день", "дд", "日", "일", "gün", "nap", "hari", "ngày", "päivä", "pp"]);
const MONTH = new Set(["month", "mm", "mois", "mes", "mês", "monat", "mese", "maand", "månad", "miesiąc", "miesiac", "měsíc", "месяц", "мм", "月", "월", "ay", "hó", "bulan", "tháng", "kuukausi", "kk"]);
const YEAR = new Set(["year", "yyyy", "yy", "année", "annee", "ano", "año", "jahr", "jjjj", "anno", "jaar", "år", "rok", "rrrr", "год", "гггг", "年", "년", "yıl", "év", "tahun", "năm", "vuosi", "vvvv", "aaaa", "åååå"]);
/** Words that only name a date's day when they stand in a date's order ("Число, месяц, год"): "число" alone is "number". */
const ORDER_DAY = new Set(["число"]);
/** A field about a date: its words say so. */
const DATE_WORD = /date|datum|fecha|\bdata\b|dob|birth|born|naissance|nacimiento|nascimento|nascita|geburt|urodzenia|рожд|дата|日期|年月日|生年月日|생년월일|날짜|tarih|tanggal|ngày|päivämäärä|syntym|fr\.o\.m|från|t\.o\.m|desde|since|commenc|started|effective|n[ée]\(?e?\)?\s+le\b|geboren|nacid[oa]|nat[oa] il|born on/i;

const words = (s: string) => s.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const said = (c: FieldText) => [c.label, c.name, c.id, c.hint].filter(Boolean).join(" ");
/** The label without what's in brackets: "Day (1 or 2 digits)" is "Day". */
const bare = (label: string) => label.replace(/\([^)]*\)/g, " ").replace(/[:：*]/g, " ").trim();

type DatePart = "day" | "month" | "year";
const kindOf = (w: string): DatePart | null => (DAY.has(w) ? "day" : MONTH.has(w) ? "month" : YEAR.has(w) ? "year" : null);

/** A box for one part of a date: its words name exactly one part, and it is either just that part ("Day", "Month (1 or 2
 *  digits)", "令和 年") or a date's part by its other words ("memorable-date-day", "Birth year"). */
export function datePart(c: FieldText): DatePart | null {
  if (c.type === "date") return null;
  // its own words first; the hint only for a box whose own words name no part ("Enter 1 or 2 digits for the day")
  const own0 = words([c.label, c.name, c.id].filter(Boolean).join(" "));
  const all = own0.some(kindOf) ? own0 : words(said(c));
  const kinds = new Set(all.map(kindOf).filter((k): k is DatePart => !!k));
  if (kinds.size !== 1) return null;
  const [k] = kinds;
  const own = words(bare(c.label)).filter((w) => !ERAS.some((e) => e.name === w));
  const initial = { day: "d", month: "m", year: "y" }[k];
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
  for (const m of text.matchAll(/(?<![\p{L}])([\p{L}]{1,4})([/.\-\s])([\p{L}]{1,4})\2([\p{L}]{1,4})(?![\p{L}])/gu)) {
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
function wordFormat(text: string): DateFormat | null {
  const order: DatePart[] = [];
  for (const w of words(text)) {
    const k = kindOf(w) ?? (ORDER_DAY.has(w) ? "day" : null);
    if (k && !order.includes(k)) order.push(k);
  }
  return order.length === 3 ? { order, sep: null, pad: false, year: 4 } : null;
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
export function dateRenderings(t: Ymd, f: DateFormat, text = ""): string[] {
  const iso = `${t.y}-${pad(t.m)}-${pad(t.d)}`;
  if (f === "iso") return [iso];
  const num = (k: DatePart, padded: boolean, year: 2 | 4) => k === "year" ? (year === 2 ? String(t.y).slice(2) : String(t.y)) : padded ? pad(t[k === "day" ? "d" : "m"]) : String(t[k === "day" ? "d" : "m"]);
  if (f === "free") {
    const out = [iso, `${t.y}/${pad(t.m)}/${pad(t.d)}`, `${t.y}年${t.m}月${t.d}日`];
    for (const name of [monthName(t.m, "long"), monthName(t.m, "short")]) out.push(`${name} ${t.d}, ${t.y}`, `${t.d} ${name} ${t.y}`, `${pad(t.d)} ${name} ${t.y}`);
    // without a stated order, numbers only where they read one way
    if (oneReading(t)) for (const sep of ["/", ".", "-"]) for (const p of [true, false]) {
      out.push([num("day", p, 4), num("month", p, 4), String(t.y)].join(sep), [num("month", p, 4), num("day", p, 4), String(t.y)].join(sep));
    }
    return [...new Set(out)];
  }
  if (f.era) {
    const ey = eraYear(t, f.era);
    if (ey === null) return [];
    return [...new Set([`${f.era}${ey}年${t.m}月${t.d}日`, `${ey}年${t.m}月${t.d}日`, `${f.era}${ey}年${pad(t.m)}月${pad(t.d)}日`])];
  }
  const seps = f.sep === null ? ["/", ".", "-", " "] : [f.sep];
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
  if (part === "day") return [String(t.d), pad(t.d)];
  if (part === "month") return [String(t.m), pad(t.m), ...monthNames(t.m)];
  const ey = eraYear(t, text);
  if (ERAS.some((e) => text.includes(e.name))) return ey === null ? [] : [String(ey)];
  const two = words(text).includes("yy") && !words(text).includes("yyyy") || c.max === 2;
  return two ? [String(t.y).slice(2)] : [String(t.y)];
}

// ---------------------------------------------------------------- phone numbers

export type Tel = { cc?: string; national: string; groups: string[]; written: string; nanp: boolean };
const PHONE_FIELD = /phone|\btel\b|tel[eé]fono|telef[oóô]nic|t[ée]l[ée]phone|telefon|telephone|mobile|\bcell|celular|m[óo]vil|handy|\bfax\b|\bgsm\b|contact (tele)?(phone )?(number|no\b)|телефон|電話|电话|手机|手機|携帯|전화|휴대폰|ponsel|điện thoại|puhelin/i;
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
const AREA = /area ?code|\bddd\b|\blada\b|c[oó]digo de [aá]rea|prefijo|vorwahl|prefisso|indicatif r[ée]gional|netnummer|riktnummer|suuntanumero|区号|區號|市外局番|код города|지역번호|kierunkowy|alan kodu/i;
const PREFIX = /\bprefix\b|\bexchange\b|first (three|3)|middle (three|3)/i;
const LINE = /\bsuffix\b|line number|last (four|4)/i;
/** The rest of a number, in the box after its area code: "numero", "Número", "Nummer", "No." */
const REST = /^(the )?(phone |tel[eé]fono |telefon )?(number|numero|número|numéro|nummer|nr\.?|no\.?|n[º°]|номер|号码|號碼|番号|번호)$/i;
/** "Phone (include area code)", "Telefon mit Vorwahl": the whole number, area code and all. */
const INCL = /(incl\w*|with|inkl\w*|mit|con|com|avec|plus)\.?\s+(the\s+|local\s+|der\s+|il\s+|el\s+|o\s+|le\s+)?(area|vorwahl|prefisso|prefijo|ddd|lada|c[oó]digo|indicatif)/i;
/** What a box says of itself: its label without what's in brackets, its name and id (a hint says how, not what). */
const ownSaid = (c: FieldText) => [bare(c.label), c.name, c.id].filter(Boolean).join(" ");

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
  const onPhoneLine = phoneish(c) || (!!prev && areaBox(prev)) || (!!prev2 && areaBox(prev2) && !!prev && PREFIX.test(said(prev)));
  if (PREFIX.test(s) && onPhoneLine) return "tel_prefix";
  if (LINE.test(s) && onPhoneLine) return "tel_line";
  if (REST.test(bare(c.label)) && !!prev && areaBox(prev)) return "tel_local";
  // three boxes on one phone line sized 3, 3 and 4 (a US form that labels them all "Phone")
  if (phoneish(c) && at >= 0 && c.max) {
    let a = at; while (a > 0 && phoneish(page[a - 1]) && page[a - 1].max) a--;
    const run = page.slice(a, a + 3);
    if (run.length === 3 && run.map((x) => x.max).join() === "3,3,4" && run.every(phoneish)) return (["tel_area", "tel_prefix", "tel_line"] as const)[at - a] ?? null;
  }
  if (!phoneish(c)) return null;
  return page.some((x) => x !== c && areaBox(x)) ? "tel_local" : "tel";
}

/** A mask in the field's hint ("999-999-9999", "(___) ___-____", "XXX XXX XXXX"), with as many places as the number has
 *  digits: the number written into it. */
function masked(national: string, hint = ""): string | null {
  const m = hint.match(/[(]?[9X#0_]{2,}(?:[\s\-.)(]+[9X#0_]{1,})+/);
  if (!m || (m[0].match(/[9X#0_]/g) ?? []).length !== national.length) return null;
  let i = 0;
  return m[0].replace(/[9X#0_]/g, () => national[i++]);
}

/** The ways this number may be typed into a field that takes this part. */
export function telRenderings(t: Tel, part: TelPart, c: FieldText, page: FieldText[] = [c]): string[] {
  const s = said(c);
  const area = areaOf(t);
  if (part === "tel_cc") return t.cc ? [`+${t.cc}`, t.cc] : [];
  if (part === "tel_area") return area ? [area.area] : [];
  if (part === "tel_prefix") return t.nanp ? [t.national.slice(3, 6)] : [];
  if (part === "tel_line") return t.nanp ? [t.national.slice(6)] : [];
  if (part === "tel_local") return area ? [...new Set([area.local, area.localWritten])] : [];
  // the whole number: without its country code only where the field or the page holds it (a "+852" printed before the
  // box, a country-code dropdown) or the number never had one; with it, written as one string
  const ccHere = !!t.cc && (new RegExp(`(^|[^\\d])\\+\\s?${t.cc}(?!\\d)`).test(s) || page.some((x) => x !== c && CC.test(said(x))));
  const out: string[] = [];
  if (!t.cc || ccHere) {
    out.push(t.national, t.written);
    if (t.nanp) { const n = t.national; out.push(`${n.slice(0, 3)}-${n.slice(3, 6)}-${n.slice(6)}`, `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}`, `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6)}`, `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`); }
    const mk = masked(t.national, c.hint);
    if (mk) out.push(mk);
  }
  const cc = t.cc ?? (t.nanp ? "1" : undefined);
  if (cc && !ccHere) out.push(`+${cc}${t.national}`, `+${cc} ${t.national}`);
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
const LAST_FIRST = /(last|family|sur)\s*(name)?\s*[,/]\s*(first|given)|apellidos?\s*,\s*nombres?|\bnom\s*,\s*pr[ée]nom|nachname\s*,\s*vorname/i;
const GIVEN = W("first name|first names|firstname|fname|first nm|given name|given names|givenname|forename|forenames|fore name|christian name|christian names|prénom|prénoms|prenom|prenoms|vorname|vornamen|voornaam|voornamen|nombre de pila|nome próprio|nomes próprios|nome proprio|pierwsze imię|pierwsze imie|imię|imie|имя|förnamn|fornavn|etunimi|名");
const MIDDLE = W("middle|middle names?|mname|middlename|中间名|中間名");
// a second given name is a middle name, though it says "given name" ("Drugie imię", "Segundo nombre")
const SECOND_GIVEN = W("segundo nombre|second given name|second first name|second forename|drugie imię|drugie imie|deuxième prénom|deuxieme prenom|zweiter vorname|secondo nome");
// one box for both: "Given and middle names", "First & middle name"
const GIVEN_MIDDLE = W("(first|given|fore|christian)( names?)? ?(and|&|or|/)? ?middle( names?)?");
const INITIAL_BOX = W("middle initial|middle init|middleinitial|mid init");
// one box for the whole name, however its words run: no part of the name goes in alone ("Imię i nazwisko" is not the surname)
const WHOLE_NAME = W("full name|first and last names?|first name and last name|name and surname|surname and (first|given|fore) ?names?|(last|family) name and (first|given) names?|imię i nazwisko|imie i nazwisko|nome e cognome|cognome e nome|nombre y apellidos?|apellidos y nombres?|apellidos nombres?|nom et prénoms?|nom et prenoms?|prénoms? et nom|prenoms? et nom|nom prénoms?|vor und nachname|vorname und nachname|vorname und name|name und vorname|nachname und vorname|nome completo|nombre completo|nom complet|vollständiger name|姓名|氏名|성명|фио|фамилия имя|имя фамилия|naam en voornamen|voornamen en achternaam");
const SUFFIX_BOX = W("suffix|sfx|namesuffix|generation");
const FAMILY2 = W("2º apellido|2o apellido|2 apellido|segundo apellido|apellido materno|second surname|second family name|maternal surname|apelido materno");
const FAMILY = W("last name|last names|lastname|lname|last nm|surname|surnames|sur name|family name|family names|familyname|nom de famille|nachname|familienname|apellidos?|cognome|sobrenome|apelidos?|nazwisko|фамилия|efternamn|etternavn|sukunimi|achternaam|姓|성|氏");

/** The box's own words, without numbering ("3. Prénom(s)" is "prénom") or what's in brackets. */
const nameWords = (c: FieldText) => {
  const w = words([bare(c.label), c.name, c.id].filter(Boolean).join(" "));
  while (w.length > 1 && /^(\d+|[a-z])$/.test(w[0])) w.shift();
  return w.join(" ");
};

type Box = NamePart | "ambiguous" | null;
function boxOf(c: FieldText): Box {
  const own = nameWords(c);
  if (!own || NAME_NOT.test(own)) return null;
  if (LAST_FIRST.test(c.label)) return "name_last_first";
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

export type AddrPart = "addr_whole" | "addr_street" | "addr_line1" | "addr_unit" | "addr_number" | "addr_name" | "addr_name_type" | "addr_type" | "addr_city" | "addr_state" | "addr_zip" | "addr_state_zip" | "addr_city_state" | "addr_city_state_zip" | "addr_country";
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

type AddrBox = "none" | "whole" | "street" | "line1" | "line2" | "unit" | "number" | "name" | "type" | "city" | "state" | "zip" | "state_zip" | "city_state" | "city_state_zip" | "country";
const A_NOT = W("e-?mail|web ?site|website|web|url|ip|internet|phone|telephone|fax|ein|ssn|birth|born|citizenship|nationality|licen[cs]e|vehicle|plate|bank|account|signature|date|(?<!(street|st|country|city|road|building)\\.? )name|(?<!(street|st)\\.? )title");
// "State of formation", "Country of citizenship", "Place of birth": not where the address is ("Address of residence" is)
const A_OF = /\b(state|country|city|county|place|province|jurisdiction|nation|town)\s+(of|where)\s+(the\s+)?(it\s+was\s+|it\s+is\s+|you\s+were\s+)?(birth|born|incorporat\w*|formation|formed|organi[sz]\w*|citizenship|nationality|residence|domicile|issu\w*|registration|origin|licen[cs]\w*)\b/i;
// a box only for an address outside the US: "(Mexico only)", "Country (if outside USA)", "For a U.S. address, leave blank"
const A_NON_US = /\boutside (of )?(the )?(usa|u\.?\s?s\.?(a\.?)?|united states)(?![\p{L}])|\bfor (a |an )?(u\.?\s?s\.?|united states|domestic)(?![\p{L}])[\p{L}\s]{0,20},?\s*leave (it |this )?blank|\bleave (it |this )?blank (for|if) (a |an )?(u\.?\s?s\.?|united states|domestic)(?![\p{L}])|\b(mexico|canada|international|foreign|non-?u\.?s\.?)\b[\p{L}\s]{0,30}\bonly\b|\bonly (for|if) (a |an )?(foreign|international|non-?u\.?s)/iu;
// "State/Foreign Country", "ZIP/Foreign postal code": the foreign alternative is not this address's box
const FOREIGN_ALT = /\b(foreign|non-?u\.?s\.?)\s+[\p{L}\s]*(\s*\/\s*[\p{L}\s]*)*/giu;
const A_COUNTY = W("county|counties|parish|borough|township|municipality|village|condado|comté");
const A_DIRECTION = W("direction|dir|pre-?directional|post-?directional|street prefix|prefix");
const A_ZIP = W("zip|zip ?code|zipcode|zip\\+4");
const A_POSTAL = W("postal|postal code|postcode|post code|código postal|codigo postal|code postal|postleitzahl|cep");
const A_FOREIGN = W("foreign|non-?u\\.?s\\.?|abroad|overseas");
const A_PROVINCE = W("province|provincia|prefecture|territory|canton|oblast");
const A_STATE = W("state|estado");
const A_COUNTRY = W("country|país|pais|pays");
const A_CITY = W("city|town|ciudad|ville|stadt|locality|cidade|città|citta");
const A_NUMBER_NAME = /number,?\s*(and\s+)?(street|name)|(street|house) (number|no\.?) and (street |name)|\bno\.?,?\s*(and\s+)?street/i;
const A_NUMBER = /\b(street|house|civic|building|bldg|st\.?)\s*(name\s*\/\s*)?(number|num|no\.?|nbr|#)/i;
const A_NUMBER_ALONE = /^(number|num|nbr|no\.?|n[º°o]\.?|#)$/i;
const A_TYPE = /\b(street|st\.?|road)\s*(title|type|suffix|designat\w*)/i;
const A_NAME = /\b(street|st\.?|road)\s*name|name of (the )?street/i;
const A_LINE2 = /\b(address|addr|street)\s*(line\s*)?(2|two)\b|\baddr(ess)?2\b|\bline\s*(2|two)\b|second line|address continued/i;
const A_LINE1 = /\b(address|addr|street)\s*(line\s*)?(1|one)\b|\baddr(ess)?1\b|\bline\s*(1|one)\b|first line/i;
const A_UNIT = /\b(suite|ste|apt|apartment|unit|room|rm|floor)\b|\bapt\.|#/i;
const A_STREET = W("street|address|addr|domicilio|dirección|direccion|adresse|endereço|indirizzo|anschrift");
const UNIT_WORDS: [RegExp, string][] = [[/\b(suite|ste)\b/i, "suite"], [/\b(apt|apartment)\b/i, "apt"], [/\b(room|rm)\b/i, "room"], [/\bfloor\b/i, "floor"], [/\b(bldg|building)\b/i, "building"]];
// a suite, an apartment, a unit and "#" are one kind of box to a clerk; a floor, a room and a building are not
const UNIT_LIKE = new Set(["suite", "apt", "unit", "#"]);

const ownLabel = (c: FieldText) => {
  const b = bare(c.label ?? "");
  const t = /\p{L}/u.test(b) ? b : /\p{L}/u.test(c.label ?? "") ? (c.label ?? "").replace(/[()[\]:：*]/g, " ") : [c.name, c.id].filter(Boolean).join(" ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\-.]/g, " ");
  return t.replace(/\s+/g, " ").trim();
};

/** Which part of an address this box takes, from its own words (and, for "Number" or "County/Region", the boxes beside
 *  it): null when they name no part of an address (the old rule then applies), "none" when the box is about an address
 *  but takes nothing from a US one (a county, a direction, a province, a foreign address, a state of formation),
 *  "whole" for one box that asks for the street, city, state and ZIP together. */
export function addressBox(c: FieldText, page?: FieldText[]): AddrBox | null {
  const t0 = ownLabel(c);
  if (!t0) return null;
  const all0 = [c.label, c.hint].filter(Boolean).join(" ");
  if (A_NON_US.test(all0)) return "none";
  const t = t0.replace(FOREIGN_ALT, " ").replace(/\s+/g, " ").trim(), all = all0.replace(FOREIGN_ALT, " ");
  if (!/\p{L}/u.test(t.replace(/\b(if|a|an|the|or|and|see|instructions?)\b/gi, ""))) return "none";
  if (A_OF.test(t) || A_NOT.test(t)) return "none";
  const others = () => (page ?? []).filter((x) => x !== c && !(c.selector && x.selector === c.selector)).map((x) => addressBox(x));
  if (A_COUNTY.test(t)) {
    // "County/Region" on a form with a country box and no state box (Companies House's): a US address's region is its
    // state; on any other form a county box takes nothing
    if (!/\bregion\b/i.test(t) || !page) return "none";
    const k = others();
    return k.includes("country") && !k.some((x) => x === "state" || x === "state_zip" || x === "city_state" || x === "city_state_zip") ? "state" : "none";
  }
  if (A_DIRECTION.test(t)) return "none";
  const city = A_CITY.test(t), state = A_STATE.test(t), zip = A_ZIP.test(t) || A_POSTAL.test(t);
  // one box for all of it: "Street Address, City, State and Zip code", "Business Address (Street, City, State, Zip Code)"
  if ((A_STREET.test(t) || A_NUMBER_NAME.test(t)) && A_CITY.test(all) && (A_STATE.test(all) || A_ZIP.test(all))) return "whole";
  if (city && state && zip) return "city_state_zip";
  if (state && zip) return "state_zip";
  if (city && state) return "city_state";
  if (city && zip) return "none";
  if (A_ZIP.test(t)) return "zip";
  if (A_FOREIGN.test(t)) return "none";
  if (A_POSTAL.test(t)) return "zip";
  if (A_PROVINCE.test(t) && !state) return "none";
  if (state) return "state";
  if (A_COUNTRY.test(t)) return "country";
  if (city) return "city";
  if (A_NUMBER_NAME.test(t)) return "street";
  if (A_NUMBER.test(t)) return "number";
  // "NUMBER" beside "STREET NAME"
  if (A_NUMBER_ALONE.test(t)) return page && others().includes("name") ? "number" : null;
  if (A_TYPE.test(t)) return "type";
  if (A_NAME.test(t)) return "name";
  if (A_LINE2.test(t)) return "line2";
  if (A_LINE1.test(t)) return "line1";
  if (A_STREET.test(t)) return "street";
  if (A_UNIT.test(t)) return "unit";
  return null;
}

/** How the box asks for the state: as its two-letter code ("2-position alphabetic U.S. state postal code"), spelled
 *  out ("Do Not Abbreviate"), or either. */
function stateForm(c: FieldText): "code" | "name" | null {
  const all = [c.label, c.hint].filter(Boolean).join(" ");
  if (/\b(do not|don'?t|never)\s+abbreviate|\bno abbreviations?\b|\bspell(ed)? (it )?out\b|\bfull (state )?name\b/i.test(all)) return "name";
  if (/\b(2|two)[- ]?(letter|position|character|char)s?\b|\babbreviat(ion|ed)\b|\bstate (postal )?code\b|\bpostal abbreviation\b/i.test(all)) return "code";
  return null;
}

const STATE_SIDE: AddrBox[] = ["state", "state_zip", "city_state", "city_state_zip"];

/** The ways this address's part may be typed into a box that asks for it, each with the part it covers. */
function addressRenderings(a: UsAddress, box: AddrBox, c: FieldText, page: FieldText[]): { value: string; part: AddrPart }[] {
  const kinds = page.filter((x) => x !== c && !(c.selector && x.selector === c.selector)).map((x) => addressBox(x, page));
  const beside = (...k: AddrBox[]) => kinds.some((x) => !!x && k.includes(x));
  const out: { value: string; part: AddrPart }[] = [];
  const add = (value: string, part: AddrPart) => { if (!out.some((o) => o.value === value)) out.push({ value, part }); };
  const all = [c.label, c.hint].filter(Boolean).join(" ");
  // "The Registered Office ... in the State of Delaware is located at": only an address in that state
  const printed = Object.entries(STATES).filter(([, n]) => new RegExp(`\\b(state|commonwealth) of ${n}\\b`, "i").test(all)).map(([k]) => k);
  if (printed.length && !printed.includes(a.state) && box !== "country") return out;
  const name = STATES[a.state];
  const zips = a.zip.length > 5 ? [a.zip, a.zip.slice(0, 5)] : [a.zip];
  const streets = a.unit ? [a.street, `${a.line1}, ${a.unit}`, `${a.line1} ${a.unit}`] : [a.street];
  // the street's own boxes: only on a page that also asks for the state, so that a lone "Address" box gets the whole
  // approved line, never just its street, and a form that prints its own state ("in the City of ___, Delaware") or
  // has no box for one gets no street from another state's address
  const streetSide = ["street", "line1", "line2", "unit", "number", "name", "type"].includes(box);
  if (streetSide && !beside(...STATE_SIDE)) return out;
  const streetName = () => {
    if (!a.name) return;
    if (a.type && beside("type")) add(a.name, "addr_name");
    else add(a.type ? `${a.name} ${a.type}` : a.name, "addr_name_type");
  };
  switch (box) {
    case "whole":
      for (const st of streets) for (const z of zips) { add(`${st}, ${a.city}, ${a.state} ${z}`, "addr_whole"); add(`${st}, ${a.city}, ${name} ${z}`, "addr_whole"); }
      break;
    case "street": case "line1":
      // "Street" beside "Building name/number": the street without its number
      if (beside("number")) { streetName(); break; }
      if (a.unit && beside("line2", "unit")) add(a.line1, "addr_line1");
      else for (const st of streets) add(st, "addr_street");
      break;
    case "line2": if (a.unit) add(a.unit, "addr_unit"); break;
    case "unit": {
      if (!a.unit) break;
      add(a.unit, "addr_unit");
      // its number alone ("4B") where the box names that kind ("Apt. Number"), one like it ("Suite No." for an
      // apartment), or no kind at all ("Unit #")
      const named = UNIT_WORDS.filter(([re]) => re.test(ownLabel(c))).map(([, k]) => k);
      const kind = a.unitKind!;
      if (!named.length || named.includes(kind) || (UNIT_LIKE.has(kind) && named.every((k) => UNIT_LIKE.has(k)))) add(a.unitId!, "addr_unit");
      break;
    }
    case "number": if (a.number && a.name) add(a.number, "addr_number"); break;
    case "name": streetName(); break;
    case "type": if (a.type) { add(a.type, "addr_type"); add(a.type.replace(/\.$/, ""), "addr_type"); } break;
    case "city": add(a.city, "addr_city"); break;
    case "state": {
      const form = c.tag === "select" ? null : stateForm(c);
      if (form !== "name") add(a.state, "addr_state");
      if (form !== "code") add(name, "addr_state");
      if (c.tag === "select") for (const v of [`${a.state} - ${name}`, `${a.state}-${name}`, `${a.state} – ${name}`, `${name} (${a.state})`, `${name} - ${a.state}`]) add(v, "addr_state");
      break;
    }
    case "zip": for (const z of zips) add(z, "addr_zip"); break;
    case "state_zip": for (const z of zips) { add(`${a.state} ${z}`, "addr_state_zip"); add(`${name} ${z}`, "addr_state_zip"); } break;
    case "city_state": for (const st of [a.state, name]) { add(`${a.city}, ${st}`, "addr_city_state"); add(`${a.city} ${st}`, "addr_city_state"); } break;
    case "city_state_zip":
      for (const z of zips) for (const st of [a.state, name]) { add(`${a.city}, ${st} ${z}`, "addr_city_state_zip"); add(`${a.city} ${st} ${z}`, "addr_city_state_zip"); add(`${a.city}, ${st}, ${z}`, "addr_city_state_zip"); }
      break;
    case "country": {
      // Puerto Rico has its own line on most country lists; the owner picks
      if (a.state === "PR") break;
      const code = /\b(iso|code|abbreviation)\b/i.test(all);
      if (code) add(/\b(3|three)[- ]?(letter|character|char)|alpha-?3\b/i.test(all) ? "USA" : "US", "addr_country");
      else for (const v of [...US_NAMES, ...(c.tag === "select" ? ["US", "U.S."] : [])]) add(v, "addr_country");
      break;
    }
  }
  return out;
}

// ---------------------------------------------------------------- the guard's question

const same = (a: string, b: string) => a.trim().toLowerCase().replace(/\.$/, "") === b.trim().toLowerCase().replace(/\.$/, "");

/** The approved value this one is a rendering of, for this field, or null. A field must ask for the part or the format;
 *  then the value must be exactly one of the ways that approved date or number is written there. */
export function derivedFor(value: string, p: Payload, c: FieldText, page: FieldText[] = [c]): Derived | null {
  const v = value.trim();
  if (!v || !c) return null;
  for (const f of p.fields ?? []) {
    const r = renderingsFor(f, c, page);
    const i = r ? r.values.findIndex((x) => same(x, v)) : -1;
    if (r && i >= 0) { const part = r.parts?.[i] ?? r.part; return { label: `${f.label.en} (${PART_NAME[part]})`, field: f.label.en, part }; }
  }
  return null;
}

/** What a recorded step types now (run.ts replay): the same part of the same approved value, written for the field as
 *  it is on this run's page. Null when the page no longer asks for that part, or asks for it differently. */
export function deriveValue(approved: string, part: Part, c: FieldText, page: FieldText[] = [c]): string | null {
  const r = renderingsFor({ label: { en: "" }, value: approved }, c, page);
  return r?.values.find((_, i) => (r.parts?.[i] ?? r.part) === part) ?? null;
}

/** For a dropdown, the option to pick: the one option that is a rendering of the recorded part. */
export function derivedOption(approved: string, part: Part, c: FieldText, page: FieldText[] = [c]): string | null {
  const r = renderingsFor({ label: { en: "" }, value: approved }, c, page);
  const values = r?.values.filter((_, i) => (r.parts?.[i] ?? r.part) === part) ?? [];
  if (!values.length) return null;
  const hits = (c.options ?? []).filter((o) => values.some((x) => same(x, o)));
  return hits.length === 1 ? hits[0] : null;
}

const PART_NAME: Record<Part, string> = { date: "as the form writes dates", day: "day", month: "month", year: "year", tel: "as the form writes numbers", tel_cc: "country code", tel_area: "area code", tel_local: "number without the area code", tel_prefix: "first three digits", tel_line: "last four digits",
  name_given: "first name", name_given_middle: "first and middle names", name_middle: "middle name", name_initial: "middle initial", name_family: "last name", name_family_suffix: "last name and suffix", name_family2: "second surname", name_suffix: "suffix", name_last_first: "last name first",
  addr_whole: "whole address", addr_street: "street", addr_line1: "street without the suite", addr_unit: "suite or apartment", addr_number: "street number", addr_name: "street name", addr_name_type: "street name", addr_type: "street type", addr_city: "city", addr_state: "state", addr_zip: "ZIP code", addr_state_zip: "state and ZIP code", addr_city_state: "city and state", addr_city_state_zip: "city, state and ZIP code", addr_country: "country" };

/** The ways an approved value may be written into this field, with the part each one covers (`parts`, where they differ
 *  from `part`: a given-names box may take "Robert" or "Robert J."). */
function renderingsFor(f: { label: { en: string }; value: string }, c: FieldText, page: FieldText[]): { part: Part; values: string[]; parts?: Part[] } | null {
  const t = dateOf(f.value);
  if (t) {
    const dp = c.tag === "select" ? datePart({ ...c, type: "text" }) : datePart(c);
    if (dp) return { part: dp, values: partRenderings(t, dp, c) };
    const fmt = c.tag === "select" ? null : dateFormat(c);
    return fmt ? { part: "date", values: dateRenderings(t, fmt, [c.label, c.hint].join(" ")) } : null;
  }
  // a phone number only from a field the customer approved as a phone number
  const n = f.label.en === "" || PHONE_FIELD.test(f.label.en) ? telOf(f.value) : null;
  if (n) {
    const tp = telPart(c, page);
    if (!tp) return null;
    const values = telRenderings(n, tp, c, page);
    // a country-code dropdown: only an option that names this code alone, and only when one option does ("+1" may be
    // both Canada's and the United States', and then it's the owner's to pick)
    if (c.tag === "select" && tp === "tel_cc") {
      const hits = (c.options ?? []).filter((o) => new RegExp(`(^|[^\\d])\\+?${n.cc}(?!\\d)`).test(o) && /\+/.test(o));
      return { part: tp, values: hits.length === 1 ? hits : [] };
    }
    return { part: tp, values };
  }
  // a name only from a field the customer approved as one person's name
  const nm = f.label.en === "" || personField(f.label.en) ? nameOf(f.value) : null;
  if (nm) {
    const np = namePart(c, page);
    if (!np) return null;
    const r = nameRenderings(nm, np, c, page);
    return { part: np, values: r.map((x) => x.value), parts: r.map((x) => x.part) };
  }
  // a part of an address only from a field the customer approved as an address
  const ad = f.label.en === "" || /address/i.test(f.label.en) ? usAddressOf(f.value) : null;
  if (ad) {
    const box = addressBox(c, page);
    if (!box || box === "none") return null;
    const r = addressRenderings(ad, box, c, page);
    return r.length ? { part: r[0].part, values: r.map((x) => x.value), parts: r.map((x) => x.part) } : null;
  }
  return null;
}

/** Whether the review page shows this approved date or number, in a way that can't be another one: the value itself,
 *  what this run typed for it, the date in a form that reads one way, or the phone number's digits in order. */
export function shownOnPage(value: string, pageText: string, typed: string[] = []): boolean {
  const text = pageText.replace(/\s+/g, " ").toLowerCase();
  // whole: 5/5/2026 is not shown by 15/5/2026, nor 415-555-0134 by 415-555-01345
  const esc = (x: string) => x.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const whole = (x: string) => !!x.trim() && new RegExp(`(?<![\\p{N}a-z])${esc(x)}(?![\\p{N}a-z])`, "u").test(text);
  if (typed.some(whole)) return true;
  const t = dateOf(value);
  if (t) return dateRenderings(t, "free").some(whole);
  const nm = nameOf(value);
  if (nm) return [`${nm.family}, ${[nm.given, nm.middle, nm.suffix].filter(Boolean).join(" ")}`, `${nm.family} ${[nm.given, nm.middle].filter(Boolean).join(" ")}`].some(whole);
  const ad = usAddressOf(value);
  if (ad) {
    // its street (or the street and then the suite), city, state and ZIP in that order, as a review page lays them out
    const sep = "[\\s,]+";
    const street = ad.unit ? `(?:${esc(ad.street)}|${esc(ad.line1)}${sep}${esc(ad.unit)})` : esc(ad.street);
    return new RegExp(`(?<![\\p{N}a-z])${street}${sep}${esc(ad.city)}${sep}(?:${esc(ad.state)}|${esc(STATES[ad.state])})${sep}${esc(ad.zip)}(?![\\p{N}a-z])`, "u").test(text);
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
  if (s.has("whole") || s.has("date") || s.has("tel") || s.has("name_last_first")) return true;
  if (s.has("day") && s.has("month") && s.has("year")) return true;
  // a name: its given names (with the middle, in its own box or theirs) and its family name (with any suffix)
  const nm = nameOf(value);
  if (nm && [...s].some((x) => x.startsWith("name_"))) {
    const given = s.has("name_given_middle") || (s.has("name_given") && (!nm.middle || s.has("name_middle") || s.has("name_initial")));
    const family = s.has("name_family_suffix") || (s.has("name_family") && (!nm.suffix || s.has("name_suffix")));
    return given && family;
  }
  // an address: its street (whole, or line 1 and the suite, or number and name), its city, state and ZIP
  const ad = usAddressOf(value);
  if (ad && [...s].some((x) => x.startsWith("addr_"))) {
    if (s.has("addr_whole")) return true;
    const name = s.has("addr_name_type") || (s.has("addr_name") && s.has("addr_type"));
    const street = s.has("addr_street") || ((s.has("addr_line1") || (s.has("addr_number") && name)) && (!ad.unit || s.has("addr_unit")));
    const city = s.has("addr_city") || s.has("addr_city_state") || s.has("addr_city_state_zip");
    const state = s.has("addr_state") || s.has("addr_state_zip") || s.has("addr_city_state") || s.has("addr_city_state_zip");
    const zip = s.has("addr_zip") || s.has("addr_state_zip") || s.has("addr_city_state_zip");
    return street && city && state && zip;
  }
  return s.has("tel_area") && (s.has("tel_local") || (s.has("tel_prefix") && s.has("tel_line")));
}
