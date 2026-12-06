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
export type Part = "date" | "day" | "month" | "year" | "tel" | "tel_cc" | "tel_area" | "tel_local" | "tel_prefix" | "tel_line";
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

// ---------------------------------------------------------------- the guard's question

const same = (a: string, b: string) => a.trim().toLowerCase().replace(/\.$/, "") === b.trim().toLowerCase().replace(/\.$/, "");

/** The approved value this one is a rendering of, for this field, or null. A field must ask for the part or the format;
 *  then the value must be exactly one of the ways that approved date or number is written there. */
export function derivedFor(value: string, p: Payload, c: FieldText, page: FieldText[] = [c]): Derived | null {
  const v = value.trim();
  if (!v || !c) return null;
  for (const f of p.fields ?? []) {
    const r = renderingsFor(f, c, page);
    if (r && r.values.some((x) => same(x, v))) return { label: `${f.label.en} (${PART_NAME[r.part]})`, field: f.label.en, part: r.part };
  }
  return null;
}

/** What a recorded step types now (run.ts replay): the same part of the same approved value, written for the field as
 *  it is on this run's page. Null when the page no longer asks for that part, or asks for it differently. */
export function deriveValue(approved: string, part: Part, c: FieldText, page: FieldText[] = [c]): string | null {
  const r = renderingsFor({ label: { en: "" }, value: approved }, c, page);
  return r && r.part === part ? r.values[0] ?? null : null;
}

/** For a dropdown, the option to pick: the one option that is a rendering of the recorded part. */
export function derivedOption(approved: string, part: Part, c: FieldText, page: FieldText[] = [c]): string | null {
  const r = renderingsFor({ label: { en: "" }, value: approved }, c, page);
  if (!r || r.part !== part) return null;
  const hits = (c.options ?? []).filter((o) => r.values.some((x) => same(x, o)));
  return hits.length === 1 ? hits[0] : null;
}

const PART_NAME: Record<Part, string> = { date: "as the form writes dates", day: "day", month: "month", year: "year", tel: "as the form writes numbers", tel_cc: "country code", tel_area: "area code", tel_local: "number without the area code", tel_prefix: "first three digits", tel_line: "last four digits" };

function renderingsFor(f: { label: { en: string }; value: string }, c: FieldText, page: FieldText[]): { part: Part; values: string[] } | null {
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
  const n = telOf(value);
  if (!n) return false;
  const cc = n.cc ?? (n.nanp ? "1" : "");
  const sep = "[\\s().\\-]*";
  return new RegExp(`(?<!\\d)(?:\\+?${cc}${sep})?${n.national.split("").join(sep)}(?!\\d)`).test(text);
}

/** The parts a run typed for one approved value cover all of it: the value whole, a date's day, month and year, or a
 *  phone number's area code and the rest (run.ts counts the value as entered only then). */
export function partsCover(parts: Iterable<string>): boolean {
  const s = new Set(parts);
  if (s.has("whole") || s.has("date") || s.has("tel")) return true;
  if (s.has("day") && s.has("month") && s.has("year")) return true;
  return s.has("tel_area") && (s.has("tel_local") || (s.has("tel_prefix") && s.has("tel_line")));
}
