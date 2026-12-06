// An approved date or phone number, written the way an agency's field asks (src/derive.ts), and the guard around it:
// only the same date or number goes in, only where the field asks for it that way, a replay writes the same part again,
// and the review check finds it on the page. The held-out set of real agency fields is test/heldout.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { dateOf, datePart, dateFormat, deriveValue, derivedOption, partsCover, shownOnPage, telOf, telPart, type FieldText } from "../src/derive.ts";
import { fieldFor, optionFor, reviewMismatch, type Control } from "../src/guards.ts";
import type { Payload } from "../src/types.ts";

const P: Payload = { fields: [
  { label: { en: "Owner's date of birth", zh: "" }, value: "1990-03-27" },
  { label: { en: "Date the business started", zh: "" }, value: "2026-02-05" },
  { label: { en: "Business phone", zh: "" }, value: "(415) 555-0134" },
  { label: { en: "Owner's mobile", zh: "" }, value: "+55 11 91234-5678" },
  { label: { en: "Business name", zh: "" }, value: "Lotus Tea LLC" },
  { label: { en: "EIN", zh: "" }, value: "12-3456789" },
] };
const box = (label: string, x: Partial<Control> = {}): Control => ({ selector: `#${label.replace(/\W+/g, "-")}`, tag: "input", type: "text", label, name: "", id: "", autocomplete: "", value: "", ...x });

test("dates: read one way only; a date whose day and month could swap is never guessed", () => {
  assert.deepEqual(dateOf("1990-03-27"), { y: 1990, m: 3, d: 27 });
  assert.deepEqual(dateOf("March 27, 1990"), { y: 1990, m: 3, d: 27 });
  assert.deepEqual(dateOf("27/03/1990"), { y: 1990, m: 3, d: 27 });
  assert.deepEqual(dateOf("2026年2月5日"), { y: 2026, m: 2, d: 5 });
  assert.equal(dateOf("05/02/2026"), null, "5 February or May 2nd");
  assert.equal(dateOf("2026-02-30"), null, "no such day");
  assert.equal(dateOf("12-3456789"), null);
});

test("the guard without the field is as before: only approved values exactly", () => {
  assert.equal(fieldFor("27", P), null);
  assert.equal(fieldFor("27.03.1990", P), null);
  assert.deepEqual(fieldFor("1990-03-27", P), { label: "Owner's date of birth" });
});

test("a date's boxes: each box takes its part of an approved date, and nothing else", () => {
  const day = box("Day", { id: "dob-day" }), month = box("Month"), year = box("Year");
  assert.deepEqual(fieldFor("27", P, day), { label: "Owner's date of birth (day)", field: "Owner's date of birth", part: "day" });
  assert.ok(fieldFor("05", P, day), "a padded day");
  assert.ok(fieldFor("3", P, month) && fieldFor("1990", P, year));
  for (const [v, c] of [["28", day], ["13", month], ["90", year], ["1991", year], ["27", month], ["1990", day]] as const) assert.equal(fieldFor(v, P, c), null, `${v} in ${c.label}`);
  // a month list by name, in the form's language
  const months = ["- Select -", "January", "February", "March", "April"];
  assert.ok(optionFor("March", P, box("Month", { tag: "select", type: "select", options: months })));
  assert.ok(optionFor("mars", P, box("Mois", { tag: "select", type: "select" })), "French");
  assert.equal(optionFor("April", P, box("Month", { tag: "select", type: "select", options: months })), null);
  // a two-digit year box
  assert.ok(fieldFor("90", P, box("Year (YY)", { max: 2 })));
});

test("words that look like a date's part but aren't", () => {
  for (const l of ["Days open per week", "Preferred inspection day", "Day phone", "Fiscal year end month", "Tax year", "Years in business"]) assert.equal(datePart(box(l)), null, l);
  for (const v of ["27", "5", "1990", "2026", "3"]) {
    assert.equal(fieldFor(v, P, box("Days open per week", { type: "number" })), null, v);
    assert.equal(fieldFor(v, P, box("Number of employees", { type: "number" })), null, v);
  }
});

test("a whole date: the order and separators the field gives, a date picker's ISO, and no guess where the order is unsaid", () => {
  assert.ok(fieldFor("27.03.1990", P, box("Geburtsdatum", { hint: "TT.MM.JJJJ" })));
  assert.ok(fieldFor("27031990", P, box("Data de Nascimento", { hint: "formato DDMMAAAA" })));
  assert.ok(fieldFor("03/27/1990", P, box("Date of birth (mm/dd/yyyy)")));
  assert.ok(fieldFor("05-02-2026", P, box("Data rozpoczęcia (dzień – miesiąc – rok)")));
  assert.equal(fieldFor("02/05/2026", P, box("Start date", { hint: "DD/MM/YYYY" })), null, "month first where the form says day first");
  assert.equal(fieldFor("05/02/2026", P, box("Start date")), null, "the order isn't said and the date reads both ways");
  assert.ok(fieldFor("27/03/1990", P, box("Date of birth")), "the order isn't said but 27 can't be a month");
  assert.ok(fieldFor("2026-02-05", P, box("Start", { type: "date" })));
  assert.equal(fieldFor("02/05/2026", P, box("Start", { type: "date" })), null, "a date picker takes ISO only");
  assert.equal(dateFormat(box("Business name")), null);
  // Japan's era years, only for a date in that era
  assert.ok(fieldFor("8", P, box("令和 年")));
  assert.equal(fieldFor("2", P, box("令和 年")), null);
  assert.ok(fieldFor("令和8年2月5日", P, box("開業日", { hint: "令和 年 月 日" })));
});

test("phone numbers: in parts on a phone line, without the country code only where it's shown", () => {
  const page = [box("Area code", { max: 3 }), box("Prefix", { max: 3 }), box("Suffix", { max: 4 })];
  assert.ok(fieldFor("415", P, page[0], page) && fieldFor("555", P, page[1], page) && fieldFor("0134", P, page[2], page));
  assert.equal(fieldFor("555", P, page[0], page), null);
  // on a name line, Prefix and Suffix are Mr. and Jr.
  const names = [box("Prefix"), box("First name"), box("Last name"), box("Suffix")];
  assert.equal(telPart(names[0], names), null);
  assert.equal(fieldFor("555", P, names[0], names), null);
  assert.equal(fieldFor("0134", P, names[3], names), null);
  // Brazil's DDD and Telefone boxes
  const br = [box("DDD:"), box("Telefone:")];
  assert.ok(fieldFor("11", P, br[0], br) && fieldFor("912345678", P, br[1], br));
  assert.equal(fieldFor("11912345678", P, br[1], br), null, "the area code twice");
  // a number with a country code goes in whole unless the field shows the code
  assert.ok(fieldFor("+5511912345678", P, box("Mobile")));
  assert.equal(fieldFor("11912345678", P, box("Mobile")), null, "a Brazilian mobile without +55 where nothing shows it");
  assert.ok(fieldFor("11912345678", P, box("Mobile +55")));
  // a US form's mask
  assert.ok(fieldFor("415-555-0134", P, box("Phone", { type: "tel", hint: "for example 999-999-9999" })));
  // an EIN or a date is never read as a phone number to split
  assert.equal(telOf("1990-03-27"), null);
  assert.equal(fieldFor("123", P, box("Area code")), null);
});

test("a country-code list: the one option with that code", () => {
  const c = box("Country code", { tag: "select", type: "select", options: ["Brazil (+55)", "Mexico (+52)", "United States (+1)", "Canada (+1)"] });
  assert.ok(optionFor("Brazil (+55)", P, c));
  assert.equal(optionFor("Mexico (+52)", P, c), null);
});

test("a replay writes the same part again for the field as it is now, or nothing", () => {
  assert.equal(deriveValue("1990-03-27", "day", box("Day")), "27");
  assert.equal(deriveValue("1990-03-27", "date", box("Geburtsdatum", { hint: "TT.MM.JJJJ" })), "27.03.1990");
  assert.equal(deriveValue("1990-03-27", "day", box("Month")), null, "the page now asks for another part");
  assert.equal(derivedOption("1990-03-27", "month", box("Month", { tag: "select", type: "select", options: ["Jan", "Feb", "Mar", "Apr"] })), "Mar");
  assert.equal(derivedOption("1990-03-27", "month", box("Month", { tag: "select", type: "select", options: ["Jan", "Feb"] })), null);
});

test("the review page: a date or number shown in a form that can only be it, or as this run typed it", () => {
  assert.deepEqual(reviewMismatch("Lotus Tea LLC, 12-3456789, born 27/03/1990, started 2026-02-05, phone 415-555-0134, +55 (11) 91234-5678", P), []);
  assert.deepEqual(reviewMismatch("Lotus Tea LLC 12-3456789 27/03/1990 05/02/2026 415-555-0134 +55 11 91234-5678", P), ["Date the business started"], "05/02/2026 reads both ways");
  assert.deepEqual(reviewMismatch("Lotus Tea LLC 12-3456789 27/03/1990 05/02/2026 415-555-0134 +55 11 91234-5678", P, { "Date the business started": ["05/02/2026"] }), []);
  assert.equal(shownOnPage("2026-05-05", "Start 15/5/2026"), false);
  assert.equal(shownOnPage("(415) 555-0134", "Phone 415-555-01345"), false);
  assert.equal(shownOnPage("1990-03-27", "生年月日1990年3月27日"), true);
});

test("a date or number typed in parts counts as entered only when the parts cover it", () => {
  assert.equal(partsCover(["whole"]), true);
  assert.equal(partsCover(["day", "month"]), false);
  assert.equal(partsCover(["day", "month", "year"]), true);
  assert.equal(partsCover(["tel_area"]), false);
  assert.equal(partsCover(["tel_area", "tel_prefix", "tel_line"]), true);
  assert.equal(partsCover(["tel_area", "tel_local"]), true);
});

test("a field's own words decide; a hint only names the part of a box that names none", () => {
  const f = (c: FieldText) => datePart(c);
  assert.equal(f({ label: "Day", hint: "Enter the day, month and year" }), "day");
  assert.equal(f({ label: "", name: "dob1", hint: "Day" }), "day", "a birth date's box named only by its hint");
  assert.equal(f({ label: "", id: "x1", hint: "Enter 1 or 2 digits for the day." }), null, "a hint alone doesn't make a box a date's");
});

test("formats forms print: box guides, CCYY, six digits, an example date, born-on words", () => {
  assert.ok(fieldFor("27031990", P, box("Date of Birth:", { hint: "D D M M Y Y Y Y" })));
  assert.ok(fieldFor("19900327", P, box("Date of Birth", { hint: "(CCYYMMDD)" })));
  assert.ok(fieldFor("900327", P, box("Date of birth (sole trader)", { hint: "YYMMDD" })));
  assert.equal(fieldFor("270390", P, box("Date of birth (sole trader)", { hint: "YYMMDD" })), null);
  assert.ok(fieldFor("27 Mar 1990", P, box("Date of birth", { hint: "(ex. 01 Jan 2018)" })));
  assert.equal(fieldFor("27 March 1991", P, box("Date of birth", { hint: "(ex. 01 Jan 2018)" })), null);
  assert.ok(fieldFor("27/03/1990", P, box("Date de naissance", { hint: "JJ/MM/AAAA" })), "French JJ is the day");
  assert.ok(fieldFor("27/03/1990", P, box("Né(e) le")));
  assert.ok(fieldFor("1990", P, box("年/Y")) && fieldFor("03", P, box("月/M")));
});

test("phone boxes by their own words: a hint that says include the area code is a whole number", () => {
  const ie = { fields: [{ label: { en: "Office phone", zh: "" }, value: "+353 1 234 5678" }] };
  assert.ok(fieldFor("+35312345678", ie, box("8. Phone No. *", { hint: "(Incl. Local Area Code)" })));
  assert.equal(fieldFor("1", ie, box("8. Phone No. *", { hint: "(Incl. Local Area Code)" })), null);
  assert.equal(fieldFor("1", ie, box("Telefonisch erreichbar", { hint: "(Vorwahl, Telefonnummer)" })), null);
  assert.ok(fieldFor("415", P, box("Business phone area code")), "an area-code box named with phone");
  // Spain's Prefijo país is the country code, not an area code; Italy's numero follows its prefisso
  const es = { fields: [{ label: { en: "Mobile", zh: "" }, value: "+34 612 345 678" }] };
  const esPage = [box("Prefijo país"), box("Tlfo. móvil para avisos")];
  assert.ok(fieldFor("+34", es, esPage[0], esPage) && fieldFor("612345678", es, esPage[1], esPage));
  assert.equal(fieldFor("612", es, esPage[0], esPage), null);
  const it = { fields: [{ label: { en: "Office phone", zh: "" }, value: "+39 06 1234 5678" }] };
  const itPage = [box("prefisso"), box("numero")];
  assert.ok(fieldFor("06", it, itPage[0], itPage) && fieldFor("12345678", it, itPage[1], itPage));
  // a US number written without +1, where the field asks for + and the country code
  assert.ok(fieldFor("+14155550134", P, box("Contact telephone number outside Sweden")));
});
