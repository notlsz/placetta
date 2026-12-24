// An approved date or phone number, written the way an agency's field asks (src/derive.ts), and the guard around it:
// only the same date or number goes in, only where the field asks for it that way, a replay writes the same part again,
// and the review check finds it on the page. The held-out set of real agency fields is test/heldout.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { addressBox, addressOf, composedFields, composedValue, countryCodeOf, siteCountry, dateOf, datePart, dateFormat, deriveValue, derivedOption, nameOf, namePart, partsCover, personField, readingsFor, shownOnPage, telOf, telPart, usAddressOf, type FieldText } from "../src/derive.ts";
import { plainName } from "../src/derive.ts";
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

test("on a form of the number's own country, the number goes in as it is dialled there, with its home 0 where there is one", () => {
  const H: Payload = { fields: [["Mobile in India", "+91 98765 43210"], ["Mobile in Taiwan", "+886 912 345 678"], ["Office phone in Ireland", "+353 1 234 5678"], ["Mobile in Spain", "+34 612 345 678"], ["Business phone", "+1 (415) 555-0134"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
  const ok = (v: string, label: string, site?: string, hint?: string) => !!fieldFor(v, H, box(label, hint ? { hint } : {}), undefined, site);
  // India's GST portal: a mobile is ten digits at home
  assert.ok(ok("9876543210", "Mobile Number", "https://reg.gst.gov.in/registration/"));
  assert.ok(ok("+919876543210", "Mobile Number", "https://reg.gst.gov.in/registration/"));
  // Taiwan and Ireland dial a 0 at home that the code drops; without it the number is cut short
  assert.ok(ok("0912345678", "Mobile Number", "https://www.immigration.gov.tw/form"));
  assert.equal(ok("912345678", "Mobile Number", "https://www.immigration.gov.tw/form"), false);
  assert.ok(ok("01 234 5678", "Phone No.", "https://www.revenue.ie/tr1.pdf", "(Incl. Local Area Code)"));
  assert.equal(ok("12345678", "Phone No.", "https://www.revenue.ie/tr1.pdf", "(Incl. Local Area Code)"), false);
  // Spain has no home 0
  assert.ok(ok("612345678", "Teléfono móvil", "https://sede.agenciatributaria.gob.es/form"));
  assert.equal(ok("0612345678", "Teléfono móvil", "https://sede.agenciatributaria.gob.es/form"), false);
  // another country's form, no site, or a box that asks for the code: the number with its code only
  assert.equal(ok("9876543210", "Mobile Number", "https://www.immigration.gov.tw/form"), false);
  assert.equal(ok("9876543210", "Mobile Number"), false);
  assert.equal(ok("9876543210", "Mobile Number (with country code)", "https://reg.gst.gov.in/registration/"), false);
  assert.equal(ok("0912345678", "Phone in international format", "https://www.immigration.gov.tw/form"), false);
  // a US number on a US form
  assert.ok(ok("(415) 555-0134", "Phone", "https://www.irs.gov/ss4"));
});

test("a phone box's own words say whose number it takes: a printed code, a country, a number abroad, an example", () => {
  const H: Payload = { fields: [["Mobile in India", "+91 98765 43210"], ["Mobile in China", "+86 138 0013 8000"], ["Office phone in Japan", "+81 3 1234 5678"], ["Office phone in South Africa", "+27 21 123 4567"], ["Mobile in the Philippines", "+63 917 123 4567"], ["Office phone in the Netherlands", "+31 20 123 4567"], ["Office phone in the UK", "+44 20 7946 0958"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
  const ok = (v: string, c: Control, site?: string, pg?: Control[]) => !!fieldFor(v, H, c, pg, site);
  const gst = "https://cbic-gst.gov.in/forms.pdf", jp = "https://www.soumu.go.jp/form.pdf", za = "https://www.labour.gov.za/ui8.pdf";
  // "(+91)" printed: an Indian number, without its code; a Chinese mobile is not one
  assert.ok(ok("9876543210", box("Mobile Number of the Authorised Signatory", { hint: "(+91)" }), gst));
  assert.equal(ok("+8613800138000", box("Mobile Number of the Authorised Signatory", { hint: "(+91)" }), gst), false);
  // a box for the number in the country of origin takes no Indian number, and the others with their codes
  const origin = box("Telephone Number", { hint: "Address of Non-Resident Taxable Person in the Country of Origin" });
  assert.equal(ok("9876543210", origin, gst), false);
  assert.equal(ok("+919876543210", origin, gst), false);
  assert.ok(ok("+442079460958", origin, gst));
  assert.equal(ok("02079460958", origin, gst), false);
  // a box that names its country takes that country's numbers only
  assert.ok(ok("0312345678", box("Phone number (in Japan)"), "https://www.example.com/visa"));
  assert.equal(ok("+8613800138000", box("Phone number (in Japan)"), jp), false);
  // an example written as dialled at home: the number that way only
  const ex = box("電話番号", { hint: "03－○○○○-○○○○ （携帯 090－○○○○-○○○○）" });
  assert.ok(ok("0312345678", ex, jp));
  assert.equal(ok("+81312345678", ex, jp), false);
  // "Code: .... Phone number: ....": the area code as dialled at home, then the rest; another country's parts don't fit
  const line = [box("Code:"), box("Phone number:"), box("Fax number:")];
  assert.ok(ok("021", line[0], za, line) && ok("1234567", line[1], za, line));
  assert.equal(ok("20", line[0], za, line), false, "the UK's area code on a South African line");
  // "country code + area code + number": the number with its code, with or without the +, never as dialled at home
  const pmrf = box("Mobile Number (Required)", { hint: "(COUNTRY CODE + AREA CODE + TELEPHONE NUMBER)" });
  assert.ok(ok("+639171234567", pmrf, "https://www.philhealth.gov.ph/pmrf.pdf") && ok("639171234567", pmrf, "https://www.philhealth.gov.ph/pmrf.pdf"));
  assert.equal(ok("09171234567", pmrf, "https://www.philhealth.gov.ph/pmrf.pdf"), false);
  // "avec indicatif pays" on the next box asks for a code; it is not a country-code box
  const ee2 = [box("Téléphone(s)", { hint: "avec indicatif pays" }), box("Téléphone(s) - second, avec indicatif pays")];
  assert.ok(ok("+442079460958", ee2[0], "https://formalite.inpi.fr/ee2.pdf", ee2));
  assert.equal(ok("02079460958", ee2[0], "https://formalite.inpi.fr/ee2.pdf", ee2), false);
  // Dutch "Telefoonnummer" is a phone box
  assert.ok(ok("0201234567", box("Telefoonnummer"), "https://download.belastingdienst.nl/form.pdf"));
});

test("a number approved for one kind of line goes only in a box for that kind or one that doesn't say", () => {
  const L: Payload = { fields: [["Office phone in New Zealand", "+64 9 123 4567"], ["Mobile in Spain", "+34 612 345 678"], ["Fax", "+64 9 123 4568"], ["Business phone", "+1 (415) 555-0134"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
  const ok = (v: string, label: string, hint = "") => !!fieldFor(v, L, box(label, hint ? { hint } : {}), undefined, "https://www.example.com/form");
  // IR742's "Mobile" and MOB's "Singapore Mobile Number": no office line, in any language; a mobile still goes in
  for (const l of ["Mobile", "Mobile number", "Mobil", "Mobiltelefon", "Teléfono móvil", "Cellulare", "手机号码", "携帯電話番号", "휴대폰 번호"]) {
    assert.equal(ok("+6491234567", l), false, l);
    assert.equal(ok("+64 9 123 4567", l), false, `${l}, as approved`);
    assert.ok(ok("+34612345678", l), `${l} takes the mobile`);
  }
  // an office's box takes no mobile and no fax; a fax box takes only the fax
  for (const l of ["Office phone", "Work telephone", "Festnetz", "Teléfono fijo", "办公电话"]) { assert.equal(ok("+34612345678", l), false, l); assert.ok(ok("+6491234567", l), `${l} takes the office line`); }
  for (const l of ["Fax", "Telefax", "Fax number", "传真"]) { assert.equal(ok("+6491234567", l), false, l); assert.equal(ok("+34612345678", l), false, l); assert.ok(ok("+6491234568", l), `${l} takes the fax`); }
  assert.equal(ok("+6491234568", "Office phone"), false, "a fax in an office's phone box");
  // a home box may take a mobile, never an office's line
  assert.ok(ok("+34612345678", "Home phone"));
  assert.equal(ok("+6491234567", "Home phone"), false);
  // a box that names two kinds, or none, takes either; so does a box whose hint only shows a mobile as an example;
  // a number approved with no kind ("Business phone") goes in any of them
  for (const [l, h] of [["Contact telephone number(s) (fixed-line / mobile)", ""], ["Telephone", ""], ["Daytime contact telephone number", ""], ["(Mobil-)Telefonnummer", ""], ["Phone number", "e.g. 09 123 4567 (mobile 021 234 5678)"]]) {
    assert.ok(ok("+6491234567", l, h) && ok("+34612345678", l, h), l);
  }
  for (const l of ["Mobile", "Office phone", "Home phone"]) assert.ok(ok("+14155550134", l), `${l} takes a business phone`);
});

test("a landline box takes a home's number or an office's, and the kind of business a box names is not its line", () => {
  const L: Payload = { fields: [["Home phone", "+64 9 555 0101"], ["Office phone", "+64 9 123 4567"], ["Director's mobile", "+34 612 345 678"], ["Fax", "+64 9 123 4568"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
  const ok = (v: string, label: string) => !!fieldFor(v, L, box(label), undefined, "https://www.example.com/form");
  // a fixed line is a home's or an office's: "Festnetz", "Téléphone fixe", "Teléfono fijo", 固定電話 take either, never a mobile
  for (const l of ["Festnetz", "Festnetznummer", "Téléphone fixe", "Teléfono fijo", "Telefono fisso", "Landline", "固定電話", "Telefon (Festnetz)"]) {
    if (!l.includes("(")) assert.equal(ok("+34612345678", l), false, `${l} takes no mobile`);
    assert.ok(ok("+6495550101", l), `${l} takes the home's number`);
    assert.ok(ok("+6491234567", l), `${l} takes the office's number`);
  }
  // a business's kind is not the line: a funeral home's, a nursing home's or a mobile food vendor's phone takes the
  // office's number, and "Teléfono de la casa matriz" is the head office's
  for (const l of ["Funeral home telephone", "Nursing home phone", "Private investigator agency telephone", "Mobile food vendor phone", "Teléfono de la casa matriz", "Home health agency phone number", "Domicilio fiscal teléfono"]) {
    assert.ok(ok("+6491234567", l), l);
  }
  // the line's own words still say it, wherever they stand
  for (const [l, yes, no] of [["Home phone", "+6495550101", "+6491234567"], ["Teléfono de casa", "+6495550101", "+6491234567"], ["Téléphone domicile", "+6495550101", "+6491234567"],
    ["Evening home phone", "+6495550101", "+6491234567"], ["Applicant's home telephone", "+6495550101", "+6491234567"], ["Singapore Mobile Number", "", "+6491234567"],
    ["UK mobile", "", "+6491234567"], ["Spain mobile", "+34612345678", "+6491234567"], ["Mobile phone", "+34612345678", "+6495550101"], ["Número de teléfono móvil", "+34612345678", "+6491234567"],
    ["Work phone", "+6491234567", "+6495550101"], ["Doctor's office phone", "+6491234567", "+6495550101"], ["Fax number", "+6491234568", "+6491234567"]] as const) {
    // (a box for a number in Singapore or the UK takes no other country's mobile either)
    if (yes) assert.ok(ok(yes, l), `${l} takes ${yes}`);
    assert.equal(ok(no, l), false, `${l} takes no ${no}`);
  }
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

test("a period's words are not a date's part: a fiscal or school year, a year's end, a day care, a vehicle's tag", () => {
  const FY: Payload = { fields: [{ label: { en: "Fiscal year end", zh: "" }, value: "2026-12-31" }] };
  const ok = (v: string, c: Control) => !!fieldFor(v, FY, c);
  for (const l of ["Fiscal year end date", "Fecha de inicio del año fiscal", "Day care license start date", "Tag expiration date", "Year-end date", "School year start date", "Date de début de l'année fiscale", "fiscalYearEndDate"]) {
    const c = l === "fiscalYearEndDate" ? box("", { name: l }) : box(l);
    assert.equal(datePart(c), null, l);
    assert.equal(dateFormat(c), "free", l);
    // an approved date that names no day of its own, since a year's end goes in no box for a start or an expiry
    const any = (v: string) => !!fieldFor(v, { fields: [{ label: { en: "Date", zh: "" }, value: "2026-12-31" }] }, c);
    assert.ok(any("31/12/2026") && any("December 31, 2026"), `the whole date in ${l}`);
    for (const v of ["2026", "31", "12"]) assert.equal(any(v), false, `${v} alone in ${l}`);
    assert.equal(ok("31/12/2026", c), /end/i.test(l), `the fiscal year's end ${/end/i.test(l) ? "in" : "never in"} ${l}`);
  }
  // a box for the month and day alone, in the order it gives
  for (const c of [box("Month and day of fiscal year end"), box("Fiscal year end (MM/DD)"), box("Fin del ejercicio (mes y día)")]) {
    assert.ok(ok("12/31", c), c.label);
    for (const v of ["12/31/2026", "31/12", "2026"]) assert.equal(ok(v, c), false, `${v} in ${c.label}`);
  }
  assert.ok(ok("31/12", box("Accounting reference date (DD/MM)")));
  // it comes round each year, so a birthday or a start date never goes in (Modelo 036's closing date, in the held-out set)
  assert.equal(!!fieldFor("03/27", P, box("Month and day of fiscal year end")), false);
  assert.equal(!!fieldFor("27/03", P, box("Fecha de cierre del próximo ejercicio económico", { hint: "(dd/mm)" })), false);
  // MM/YY is a month and a year, never a month and a day (with a date that names no day of its own: a year's end is no
  // card's expiry)
  const DAY: Payload = { fields: [{ label: { en: "Date", zh: "" }, value: "2026-12-31" }] };
  assert.ok(!!fieldFor("12/26", DAY, box("Card expiry (MM/YY)")) && !fieldFor("12/31", DAY, box("Card expiry (MM/YY)")));
  assert.equal(ok("12/26", box("Card expiry (MM/YY)")), false);
  // still a date's part where the words say so, and still nothing where they name a period alone
  assert.equal(datePart(box("Tag")), "day", "German");
  assert.equal(datePart(box("Birth year")), "year");
  for (const l of ["Tag number", "Fiscal year end month", "Tax year", "Day care capacity"]) assert.equal(datePart(box(l)), null, l);
  // Companies House AA01's box guide, as printed
  assert.ok(ok("31122026", box("Accounting period ending on", { hint: "d d m m y y y y" })) && !ok("2026", box("Accounting period ending on", { hint: "d d m m y y y y" })));
});

test("Arabic, Hebrew and Persian date boxes: read as dates, and only in the calendar the box writes", () => {
  const FY: Payload = { fields: [{ label: { en: "Fiscal year end", zh: "" }, value: "2026-12-31" }] };
  const ok = (v: string, c: Control, site?: string, p: Payload = P) => !!fieldFor(v, p, c, undefined, site);
  // Arabic: a UAE form, Gregorian
  for (const l of ["تاريخ الميلاد", "تاريخ التأسيس"]) assert.equal(dateFormat(box(l)), "free", l);
  assert.ok(ok("27/03/1990", box("تاريخ الميلاد"), "https://www.mohre.gov.ae"));
  assert.ok(ok("27", box("اليوم")) && ok("3", box("الشهر")) && ok("1990", box("السنة")));
  assert.ok(ok("27/03/1990", box("تاريخ الميلاد", { hint: "يوم/شهر/سنة" })));
  assert.equal(ok("03/27/1990", box("تاريخ الميلاد", { hint: "يوم/شهر/سنة" })), false);
  // the weekday and the date (SFDA's visit request): the whole date, never the day's number alone
  for (const l of ["اليوم/التاريخ", "Day/Date"]) {
    assert.equal(datePart(box(l)), null, l);
    assert.equal(ok("27", box(l), "https://www.mohre.gov.ae"), false, l);
    assert.ok(ok("27/03/1990", box(l), "https://www.mohre.gov.ae"), l);
  }
  // Hebrew
  assert.equal(dateFormat(box("תאריך לידה")), "free");
  assert.ok(ok("27/03/1990", box("תאריך לידה")) && ok("1990", box("שנת לידה")) && ok("27", box("יום")) && ok("3", box("חודש")));
  // a Hijri or Hebrew-calendar box never takes the Gregorian date, nor does a Saudi box that doesn't say which
  assert.equal(ok("27/03/1990", box("تاريخ الميلاد (هجري)")), false);
  assert.equal(ok("1990", box("السنة الهجرية")), false);
  assert.equal(ok("27/03/1990", box("תאריך עברי")), false);
  assert.equal(ok("27/03/1990", box("تاريخ الميلاد"), "https://www.absher.sa"), false);
  assert.ok(ok("27/03/1990", box("تاريخ الميلاد (ميلادي)"), "https://www.absher.sa"));
  assert.ok(ok("1990-03-27", box("تاريخ الميلاد", { type: "date" }), "https://www.absher.sa"), "a date picker is ISO");
  // Persian on an Iranian form: the Solar Hijri date, within the years checked against the equinox
  assert.equal(dateFormat(box("تاریخ تولد")), "free");
  assert.ok(ok("1405/10/10", box("تاریخ ثبت"), "https://www.irsherkat.ssaa.ir", FY));
  assert.ok(ok("10", box("روز"), "https://www.irsherkat.ssaa.ir", FY) && ok("1405", box("سال"), "https://www.irsherkat.ssaa.ir", FY));
  assert.equal(ok("31/12/2026", box("تاریخ ثبت"), "https://www.irsherkat.ssaa.ir", FY), false);
  assert.equal(ok("31", box("روز"), "https://www.irsherkat.ssaa.ir", FY), false);
  assert.equal(ok("1369/01/07", box("تاریخ تولد"), "https://www.irsherkat.ssaa.ir"), false, "1990 is outside the years checked");
  assert.ok(ok("2026/12/31", box("تاریخ (میلادی)"), "https://www.irsherkat.ssaa.ir", FY));
  // the same script on a form whose site says nothing: no calendar is guessed
  assert.equal(ok("31/12/2026", box("تاریخ ثبت"), undefined, FY), false);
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

// ---------------------------------------------------------------- names

const N: Payload = { fields: [
  { label: { en: "Owner's full name", zh: "" }, value: "Jimmy Liu" },
  { label: { en: "Registered agent", zh: "" }, value: "Robert J. Miller" },
  { label: { en: "Organizer", zh: "" }, value: "David Brown Jr." },
  { label: { en: "Contact person", zh: "" }, value: "Ana María Torres Ruiz" },
  { label: { en: "Manager", zh: "" }, value: "Wang Fang" },
  { label: { en: "Business name", zh: "" }, value: "Lotus Tea" },
  { label: { en: "Registered agent's city", zh: "" }, value: "San Francisco" },
  { label: { en: "Signer, name and title", zh: "" }, value: "Jimmy Liu, Owner" },
  { label: { en: "Director", zh: "" }, value: "刘 吉米" },
] };

test("names: read one way only, and never a business, a place, a title or a name whose order isn't certain", () => {
  assert.deepEqual(nameOf("Jimmy Liu"), { given: "Jimmy", family: "Liu", suffix: undefined });
  assert.deepEqual(nameOf("Robert J. Miller"), { given: "Robert", middle: "J.", family: "Miller", suffix: undefined });
  assert.deepEqual(nameOf("Liu, Jimmy"), { given: "Jimmy", family: "Liu", suffix: undefined });
  assert.deepEqual(nameOf("David Brown Jr."), { given: "David", family: "Brown", suffix: "Jr." });
  assert.deepEqual(nameOf("刘 吉米"), { family: "刘", given: "吉米" });
  for (const v of ["Ana María Torres Ruiz", "Mary Ann Smith", "Wang Fang", "Kim Park", "Lotus Tea LLC", "Northwest Registered Agent", "Jimmy Liu, Owner", "Dr. Liu", "front desk", "J. Robert Miller", "Jimmy Liu 2", "刘吉米"])
    assert.equal(nameOf(v), null, v);
  assert.ok(personField("Owner's full name") && personField("Registered agent") && personField("Contact person") && personField("Print name"));
  for (const l of ["Business name", "Registered agent's city", "Legal name", "Name", "Owner's title", "Contact phone", "Agent's address"]) assert.equal(personField(l), false, l);
});

test("a name's boxes: each takes its part of an approved name, and nothing else", () => {
  const us = [box("First Name"), box("Middle Name"), box("Last Name"), box("Suffix")];
  assert.ok(fieldFor("Jimmy", N, us[0], us) && fieldFor("Liu", N, us[2], us) && fieldFor("Robert", N, us[0], us) && fieldFor("J.", N, us[1], us) && fieldFor("Miller", N, us[2], us));
  assert.ok(fieldFor("Jr.", N, us[3], us) && fieldFor("Brown", N, us[2], us), "the suffix in its box, the family name without it");
  assert.equal(fieldFor("Brown Jr.", N, us[2], us), null, "there is a Suffix box");
  for (const [v, i] of [["Liu", 0], ["Jimmy", 2], ["Robert J.", 0], ["J.", 2], ["Ana", 0], ["Torres Ruiz", 2], ["Wang", 2], ["Fang", 0], ["Lotus", 0], ["Tea", 2], ["San", 0], ["Francisco", 2], ["Owner", 0]] as const)
    assert.equal(fieldFor(v, N, us[i], us), null, `${v} in ${us[i].label}`);
  // no middle box: the given names may carry the initial; a box that asks for both must have it
  const gb = [box("Full forename(s)"), box("Surname")];
  assert.ok(fieldFor("Robert J.", N, gb[0], gb) && fieldFor("Robert", N, gb[0], gb) && fieldFor("Brown Jr.", N, gb[1], gb));
  const both = [box("Surname (as shown in passport)"), box("Given and middle names (as shown in passport)")];
  assert.ok(fieldFor("Robert J.", N, both[1], both));
  assert.equal(fieldFor("Robert", N, both[1], both), null);
  // a middle initial; a second given name is a middle name
  assert.ok(fieldFor("J", N, box("MI"), [box("First"), box("MI"), box("Last")]));
  const pl = [box("8. Nazwisko"), box("10. Pierwsze imię"), box("12. Drugie imię"), box("14. Imię ojca")];
  assert.ok(fieldFor("J.", N, pl[2], pl) && fieldFor("Jimmy", N, pl[1], pl) && fieldFor("Liu", N, pl[0], pl));
  assert.equal(fieldFor("Jimmy", N, pl[3], pl), null, "the father's name box");
  // words that mean the family or the given name only beside the other box
  const fr = [box("1. Nom(s)"), box("3. Prénom(s)")], es = [box("1er Apellido"), box("2º Apellido"), box("Nombre")], de = [box("Name"), box("Vornamen")];
  assert.ok(fieldFor("Liu", N, fr[0], fr) && fieldFor("Jimmy", N, fr[1], fr) && fieldFor("Liu", N, es[0], es) && fieldFor("Jimmy", N, es[2], es) && fieldFor("Liu", N, de[0], de));
  assert.equal(fieldFor("Liu", N, es[1], es), null, "one family name: the second surname stays empty");
  assert.equal(namePart(box("Nome:"), [box("Nome:"), box("Nome da Mãe:")]), null, "Nome alone is the whole name");
  assert.equal(namePart(box("Name"), [box("Name"), box("Email")]), null);
  // CJK boxes; a name in CJK script is family name first
  const cn = [box("姓/Family Name:"), box("名/Given Name:")];
  assert.ok(fieldFor("Liu", N, cn[0], cn) && fieldFor("Jimmy", N, cn[1], cn) && fieldFor("刘", N, cn[0], cn) && fieldFor("吉米", N, cn[1], cn));
  assert.equal(namePart(box("代表者又は管理人氏名")), null, "氏名 is the whole name");
  // one box for the whole name, however it's worded: no part goes in alone
  for (const l of ["Imię i nazwisko", "Apellidos y nombre", "Nom et prénom", "Vor- und Nachname", "First and last name", "姓名", "Фамилия Имя Отчество", "Nome completo"])
    assert.equal(fieldFor("Liu", N, box(l)) ?? fieldFor("Jimmy", N, box(l)), null, l);
  assert.equal(namePart(box("Mi negocio")), null, "MI is a middle initial only alone");
  // "Suffix" on a phone line is no name's
  const tel = [box("Area code"), box("Prefix"), box("Suffix")];
  assert.equal(namePart(tel[2], tel), null);
});

test("a name written last name first where the form asks, and in capitals", () => {
  assert.ok(fieldFor("Liu, Jimmy", N, box("*Name (last, first, middle):")));
  assert.ok(fieldFor("Miller, Robert J.", N, box("Name (Last, First, Middle Initial)")));
  assert.equal(fieldFor("Liu Jimmy", N, box("*Name (last, first, middle):")), null);
  const caps = [box("Surname", { hint: "Please complete in typescript or in bold black capitals." }), box("Full forename(s)")];
  assert.ok(fieldFor("LIU", N, caps[0], caps) && fieldFor("JIMMY", N, caps[1], caps), "the same name in capitals");
});

test("a name typed in parts counts as entered only when the parts cover it; a replay types the same part", () => {
  assert.ok(partsCover(["name_given", "name_family"], "Jimmy Liu"));
  assert.equal(partsCover(["name_given"], "Jimmy Liu"), false);
  assert.equal(partsCover(["name_given", "name_family"], "Robert J. Miller"), false, "the middle initial isn't typed");
  assert.ok(partsCover(["name_given", "name_initial", "name_family"], "Robert J. Miller") && partsCover(["name_given_middle", "name_family"], "Robert J. Miller"));
  assert.ok(partsCover(["name_given", "name_family_suffix"], "David Brown Jr.") && !partsCover(["name_given", "name_family"], "David Brown Jr."));
  assert.ok(partsCover(["name_last_first"], "Jimmy Liu"));
  const us = [box("First Name"), box("Middle Name"), box("Last Name")];
  assert.equal(deriveValue("Jimmy Liu", "name_given", us[0], us), "Jimmy");
  assert.equal(deriveValue("Jimmy Liu", "name_family", us[2], us), "Liu");
  assert.equal(deriveValue("Jimmy Liu", "name_family", us[0], us), null, "the page moved the boxes");
  assert.ok(shownOnPage("Jimmy Liu", "Owner: LIU, JIMMY") && !shownOnPage("Jimmy Liu", "Owner: Liu, Jimmie"));
  assert.deepEqual(reviewMismatch("Owner LIU, JIMMY", { fields: [N.fields![0]] }), []);
});

// ---------------------------------------------------------------- addresses

const A: Payload = { fields: [
  { label: { en: "Business address", zh: "" }, value: "500 Main St, Suite 200, San Francisco, CA 94103" },
  { label: { en: "Mailing address", zh: "" }, value: "1200 Oak Ave Apt 4B, Austin, TX 78701" },
  { label: { en: "Owner's home address", zh: "" }, value: "77 Pine Rd, Springfield, IL 62704" },
  { label: { en: "Business name", zh: "" }, value: "Lotus Tea LLC" },
] };
const page = (...labels: string[]) => labels.map((l) => box(l));

test("a US address is read one way: its suite and its street's number, name and type only where certain", () => {
  assert.deepEqual(usAddressOf("500 Main St, Suite 200, San Francisco, CA 94103"), { street: "500 Main St, Suite 200", line1: "500 Main St", unit: "Suite 200", unitKind: "suite", unitId: "200", number: "500", name: "Main", type: "St", city: "San Francisco", state: "CA", zip: "94103" });
  const b = usAddressOf("1200 Oak Ave Apt 4B, Austin, TX 78701, USA")!;
  assert.deepEqual([b.line1, b.unit, b.unitId, b.zip], ["1200 Oak Ave", "Apt 4B", "4B", "78701"]);
  assert.equal(usAddressOf("100 Floor Rd, Austin, TX 78701")!.unit, undefined, "a street called Floor Rd has no floor");
  const n = usAddressOf("500 N Main St, Austin, TX 78701")!;
  assert.deepEqual([n.number, n.name], ["500", undefined], "a direction: the number, never a guessed street name");
  assert.equal(usAddressOf("10 Downing Street, London SW1A 2AA, United Kingdom"), null);
});

test("an address box's own words say which part it takes; a county or a box for a foreign address takes none", () => {
  const k = (label: string, x: Partial<Control> = {}, pg?: Control[]) => addressBox(box(label, x), pg);
  assert.equal(k("City, state, and ZIP code (if foreign, see instructions)"), "city_state_zip");
  assert.equal(k("State/Foreign Country"), "state");
  assert.equal(k("ZIP/Foreign postal code"), "zip");
  for (const l of ["Foreign country name", "Foreign province/state/county", "Foreign postal code", "County and state where principal business is located", "Florida County:", "Country/Region (if outside USA)", "COLONIA (Mexico only)", "State of formation", "Country of citizenship", "Email address", "Direction"])
    assert.equal(k(l), "none", l);
  // a province takes a region; whose is the renderings' call (a US state never goes in one: see the next tests)
  assert.equal(k("Province (if applicable)"), "state");
  assert.equal(k("Country ISO Code:", { hint: "For a U.S. mailing address, leave blank." }), "none");
  assert.equal(k("Address of residence"), "street");
  assert.equal(k("Street Address, City, State and Zip code of Principal Place of Business"), "whole");
  assert.equal(k("Business Address (Street, City, State, Zip Code)"), "whole");
  assert.equal(k("Apt. Number (if any)"), "unit");
  assert.equal(k("(Street)"), "street");
  assert.equal(k("Address 2:"), "line2");
  assert.equal(k("St Title"), "type");
  const sd = page("NUMBER", "STREET NAME", "SUITE NO.", "CITY", "STATE", "ZIP CODE");
  assert.equal(addressBox(sd[0], sd), "number");
  assert.equal(addressBox(box("NUMBER")), null, "a number box alone could be any number");
  const uk = page("Building name/number", "Street", "Post town", "County/Region", "Postcode", "Country");
  assert.equal(addressBox(uk[3], uk), "state", "a region beside a country box, with no state box");
  const az = page("Mailing Address – number and street", "City", "State", "ZIP Code", "County/Region", "Country");
  assert.equal(addressBox(az[4], az), "none", "a county beside a state box");
  // a building's name or its number in one box, however a UK form words it: its number, and the street beside it drops the number
  const lotus = { fields: [{ label: { en: "Business address", zh: "营业地址" }, value: "14 Market Street, Bristol BS1 1JQ, United Kingdom" }] };
  for (const [first, street] of [["Building name or number", "Street"], ["Property name or number", "Address line 1"], ["House name or number", "Street name"], ["House number or name", "Street"], ["House number/name", "Street"], ["Building name/number", "Street"]]) {
    const pg = page(first, street, "Town or city", "Postcode");
    assert.equal(addressBox(pg[0], pg), "number", first);
    assert.deepEqual(readingsFor(lotus, pg[0], pg).map((r) => r.value), ["14"], first);
    assert.deepEqual(readingsFor(lotus, pg[1], pg).map((r) => r.value), ["Market Street"], `${street} beside ${first}`);
  }
  assert.equal(k("House name/number and street name"), "street", "a box that also asks the street takes the whole street line");
});

test("each address box takes its part of an approved address, as written, and nothing else", () => {
  const i9 = page("Address (Street Number and Name)", "Apt. Number (if any)", "City or Town", "State", "ZIP Code");
  for (const v of ["500 Main St", "1200 Oak Ave", "77 Pine Rd"]) assert.ok(fieldFor(v, A, i9[0], i9), v);
  for (const v of ["500 Main St, Suite 200", "Main St", "200 Main St"]) assert.equal(fieldFor(v, A, i9[0], i9), null, `${v}: the suite has its own box`);
  for (const v of ["Apt 4B", "4B", "Suite 200"]) assert.ok(fieldFor(v, A, i9[1], i9), v);
  for (const v of ["Apt 4", "B4", "4"]) assert.equal(fieldFor(v, A, i9[1], i9), null, v);
  const w9 = page("Address (number, street, and apt. or suite no.). See instructions.", "City, state, and ZIP code");
  for (const v of ["500 Main St, Suite 200", "500 Main St Suite 200"]) assert.ok(fieldFor(v, A, w9[0], w9), v);
  assert.equal(fieldFor("500 Main St", A, w9[0], w9), null, "no suite box here: the street keeps its suite");
  for (const v of ["San Francisco, CA 94103", "San Francisco CA 94103", "Springfield, Illinois 62704"]) assert.ok(fieldFor(v, A, w9[1], w9), v);
  for (const v of ["Austin, CA 78701", "San Francisco, CA 941030"]) assert.equal(fieldFor(v, A, w9[1], w9), null, v);
  // number, name and type boxes
  const tuc = page("Street #", "Direction", "Street Name", "St Title", "Suite/Apt #", "City", "State", "ZIP Code + 4");
  assert.ok(fieldFor("500", A, tuc[0], tuc) && fieldFor("Main", A, tuc[2], tuc) && fieldFor("St", A, tuc[3], tuc) && fieldFor("200", A, tuc[4], tuc));
  assert.equal(fieldFor("Main St", A, tuc[2], tuc), null, "the type has its own box");
  assert.equal(fieldFor("5000", A, tuc[0], tuc), null);
  // the state as the box asks for it
  const cbp = [box("State/Province:", { hint: "For a U.S. mailing address, insert a valid 2-position alphabetic U.S. state postal code." }), ...page("Street Address 1:", "City:")];
  assert.ok(fieldFor("CA", A, cbp[0], cbp));
  assert.equal(fieldFor("California", A, cbp[0], cbp), null);
  const ss5 = [box("State/Foreign Country", { hint: "MAILING ADDRESS (Do Not Abbreviate)" })];
  assert.ok(fieldFor("California", A, ss5[0], ss5));
  assert.equal(fieldFor("CA", A, ss5[0], ss5), null);
  // a state list
  const sel = [box("State:", { tag: "select", options: ["Colorado", "California", "Outside US/Canada"] }), ...page("Address 1:", "City:")];
  assert.ok(optionFor("California", A, sel[0], sel));
  assert.equal(optionFor("Colorado", A, sel[0], sel), null);
  assert.equal(derivedOption("500 Main St, Suite 200, San Francisco, CA 94103", "addr_state", sel[0], sel), "California");
  // the country of a US address, as a word; a code only where the box asks for one
  const country = [box("Country"), ...page("City", "State", "ZIP code")];
  assert.ok(fieldFor("United States", A, country[0], country) && fieldFor("USA", A, country[0], country));
  assert.equal(fieldFor("US", A, country[0], country), null);
  assert.ok(fieldFor("US", A, box("Country ISO code"), [box("Country ISO code"), box("State")]));
  // a county box takes nothing, not even the city of San Francisco
  const fl = page("Street address:", "Florida County:", "City / State / ZIP:");
  assert.equal(fieldFor("San Francisco", A, fl[1], fl), null);
  // a lone address box, or one on a form with its own state, gets no street
  assert.equal(fieldFor("500 Main St, Suite 200", A, box("Address"), [box("Address")]), null);
  const de = [box("(street)", { hint: "The Registered Office of the limited liability company in the State of Delaware is located at" }), ...page("in the City of", "Zip Code")];
  assert.equal(fieldFor("77 Pine Rd", A, de[0], de), null);
  // one box for all of it: the whole address, however its suite is set off
  const sf = [box("Street Address, City, State and Zip code of Principal Place of Business")];
  assert.ok(fieldFor("500 Main St Suite 200, San Francisco, CA 94103", A, sf[0], sf));
  assert.equal(fieldFor("San Francisco, CA 94103", A, sf[0], sf), null);
  // only from an address the customer approved as one
  assert.equal(fieldFor("Lotus Tea", A, i9[0], i9), null);
});

test("an address typed in parts counts as entered only when the parts cover it; a replay types the same part", () => {
  const v = "500 Main St, Suite 200, San Francisco, CA 94103";
  assert.ok(partsCover(["addr_line1", "addr_unit", "addr_city", "addr_state", "addr_zip"], v));
  assert.equal(partsCover(["addr_line1", "addr_city", "addr_state", "addr_zip"], v), false, "the suite isn't typed");
  assert.ok(partsCover(["addr_street", "addr_city_state_zip"], v) && partsCover(["addr_whole"], v));
  assert.ok(partsCover(["addr_number", "addr_name", "addr_type", "addr_unit", "addr_city", "addr_state", "addr_zip"], v));
  assert.equal(partsCover(["addr_number", "addr_name", "addr_unit", "addr_city", "addr_state", "addr_zip"], v), false, "Main without St");
  assert.ok(partsCover(["addr_street", "addr_city", "addr_state_zip"], "77 Pine Rd, Springfield, IL 62704"));
  const fd = page("Street Address 1", "Street Address 2", "City", "State/Province/Country", "ZIP/Postal Code");
  assert.equal(deriveValue(v, "addr_line1", fd[0], fd), "500 Main St");
  assert.equal(deriveValue(v, "addr_unit", fd[1], fd), "Suite 200");
  assert.equal(deriveValue(v, "addr_line1", fd[2], fd), null, "the page moved the boxes");
  // the review page shows the address on its own lines
  assert.ok(shownOnPage(v, "Principal office\n500 Main St, Suite 200\nSan Francisco, CA 94103"));
  assert.ok(shownOnPage(v, "500 Main St Suite 200 San Francisco California 94103"));
  assert.equal(shownOnPage(v, "500 Main St, Suite 200\nSan Francisco, CA 94104"), false);
  assert.deepEqual(reviewMismatch("Address: 500 Main St\nSuite 200\nSan Francisco, CA 94103", { fields: [A.fields![0]] }), []);
});

// an approval with addresses from several countries, written as their owners write them
const W6: Payload = { fields: [
  ["Registered office", "10 Downing Street, London SW1A 2AA, United Kingdom"], ["Head office", "1200 Bay Street, Suite 300, Toronto, ON M5R 2A5, Canada"],
  ["Business address", "Level 5, 100 George Street, Sydney NSW 2000, Australia"], ["Mailing address", "1200 Oak Ave Apt 4B, Austin, TX 78701"],
  ["Office address", "1-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005, Japan"], ["Branch address", "1 Main Street, Dublin 2, D02 X285, Ireland"], ["Business name", "Lotus Tea Ltd"],
].map(([en, value]) => ({ label: { en, zh: "" }, value })) };
const ok6 = (v: string, c: Control, pg: Control[]) => !!(c.tag === "select" ? optionFor(v, W6, c, pg) : fieldFor(v, W6, c, pg));
const takes = (pg: Control[], i: number, yes: string[], no: string[]) => {
  for (const v of yes) assert.ok(ok6(v, pg[i], pg), `${pg[i].label}: ${v}`);
  for (const v of no) assert.equal(ok6(v, pg[i], pg), false, `${pg[i].label}: not ${v}`);
};

test("an address from any country is read one way: its street, unit, town, region and postcode as written, and its country named", () => {
  const gb = addressOf("10 Downing Street, London SW1A 2AA, United Kingdom")!;
  assert.deepEqual([gb.country, gb.number, gb.name, gb.type, gb.city, gb.state, gb.zip], ["GB", "10", "Downing", "Street", "London", "", "SW1A 2AA"]);
  const ca = addressOf("1200 Bay Street, Suite 300, Toronto, ON M5R 2A5, Canada")!;
  assert.deepEqual([ca.country, ca.line1, ca.unit, ca.city, ca.state, ca.regionName, ca.zip], ["CA", "1200 Bay Street", "Suite 300", "Toronto", "ON", "Ontario", "M5R 2A5"]);
  const au = addressOf("Level 5, 100 George Street, Sydney NSW 2000, Australia")!;
  assert.deepEqual([au.unit, au.unitFirst, au.line1, au.state, au.zip], ["Level 5", true, "100 George Street", "NSW", "2000"]);
  const de = addressOf("Friedrichstraße 123, 10117 Berlin, Germany")!;
  assert.deepEqual([de.country, de.number, de.name, de.city, de.zip, de.tail], ["DE", "123", "Friedrichstraße", "Berlin", "10117", "10117 Berlin"]);
  assert.equal(addressOf("500 Main St, Suite 200, San Francisco, CA 94103")!.country, "US", "a US line needs no country");
  // its country in any language the countries' own names are written in, and the usual short names
  for (const [n, c] of [["Royaume-Uni", "GB"], ["Deutschland", "DE"], ["UK", "GB"], ["日本", "JP"], ["Estados Unidos", "US"]]) assert.equal(countryCodeOf(n), c, n);
  // nothing where the line doesn't name a country it knows, or isn't an address
  for (const l of ["10 Downing Street, London", "123 Fake Street, Springfield, Atlantis", "London, United Kingdom", "Lotus Tea Ltd"]) assert.equal(addressOf(l), null, l);
});

test("a block of boxes for one country's address takes only that country's: a 〒, an Eircode, a colonia, a suburb", () => {
  takes(page("□国内 □国外", "〒", "本店又は主たる事務所の所在地"), 1, ["100-0005"], ["78701", "TX 78701", "SW1A 2AA"]);
  takes(page("Address line 1", "Address line 2", "Town", "County", "Eircode"), 4, ["D02 X285"], ["78701", "SW1A 2AA"]);
  takes(page("Calle:", "Número exterior:", "Número interior:", "Colonia:", "Código postal:", "Municipio o Alcaldía:", "Estado:"), 2, [], ["4B", "300", "Apt 4B", "Suite 300"]);
  const au = page("Office, unit, level, or PO Box number", "Street number and Street name", "Suburb/City", "State/Territory", "Postcode");
  takes(au, 0, ["Level 5"], ["Apt 4B", "Suite 300", "100 George Street"]);
  takes(au, 1, ["100 George Street"], ["1200 Oak Ave", "10 Downing Street", "Level 5, 100 George Street"]);
  takes(au, 2, ["Sydney"], ["Austin", "Toronto"]);
  takes(au, 3, ["NSW", "New South Wales"], ["TX", "ON", "Sydney"]);
  takes(au, 4, ["2000"], ["78701", "NSW 2000"]);
  // a country box opens the block to any country's address (Companies House's service address)
  const uk = page("Building name/number", "Street", "Post town", "County/Region", "Postcode", "Country");
  takes(uk, 0, ["10", "1200"], ["Downing Street", "Suite 300"]);
  // a street whose suite has no box here takes nothing: which box gets "Suite 300" is the form's to say
  takes(uk, 1, ["Downing Street"], ["10 Downing Street", "London", "Bay Street"]);
  takes(uk, 2, ["London", "Toronto"], ["SW1A 2AA", "London SW1A 2AA"]);
  takes(uk, 3, ["ON"], ["London", "England", "Canada"]);
  takes(uk, 4, ["SW1A 2AA", "M5R 2A5"], ["SW1A2AA", "ON M5R 2A5"]);
  takes(uk, 5, ["United Kingdom", "Canada"], ["UK", "England"]);
  // a province takes a province, never a US state
  takes(page("Province (if applicable)", "City", "Postal code"), 0, ["ON", "Ontario", "NSW"], ["TX", "Texas", "CA"]);
});

test("each part of an address from any country goes in as the form writes it, and a box that only says where takes nothing", () => {
  // Quebec's RE-200: the suite's number alone in "Appartement ou bureau", the country in French
  const qc = page("Appartement ou bureau", "Numéro", "Rue", "Ville, village ou municipalité", "Province", "Pays", "Code postal");
  takes(qc, 0, ["300"], ["Suite 300", "1200"]);
  takes(qc, 1, ["1200"], ["1200 Bay Street", "300"]);
  takes(qc, 2, ["Bay Street"], ["1200 Bay Street"]);
  takes(qc, 5, ["Canada", "Royaume-Uni"], ["United Kingdom", "UK"]);
  // Spain's 036: the country's name in Spanish, its code where the box asks for one
  const es = page("Domicilio", "Municipio", "Código postal", "País", "Cod. País");
  takes(es, 3, ["Reino Unido", "Canadá"], ["United Kingdom", "GB"]);
  takes(es, 4, ["GB", "CA", "JP"], ["UK", "Reino Unido"]);
  // Hong Kong's NNC1: a street line that lists a village is a street, and one box for the district, city, region and postcode
  const hk = page("Flat／Floor／Block etc.", "Building", "Street／Estate／Lot／Village etc.", "District／City／Province／State／Postal Code etc.", "Country／Region");
  takes(hk, 0, ["Suite 300", "Level 5"], ["1200"]);
  takes(hk, 2, ["10 Downing Street", "1200 Bay Street"], ["Bay Street", "1200 Bay Street, Suite 300", "London"]);
  takes(hk, 3, ["Toronto, ON M5R 2A5", "London SW1A 2AA"], ["Toronto", "SW1A 2AA"]);
  // an "Address" box beside a postcode alone takes more than the street; the street alone never
  takes(page("Address", "Postcode"), 0, [], ["10 Downing Street", "1 Main Street"]);
  // a statutory seat is a town; an address "in home country" is an address, not a country
  takes(page("De zetel is:"), 0, ["London", "Toronto"], ["TX", "United Kingdom", "SW1A 2AA"]);
  const sg = [box("Address of registered office in home country", { hint: "Enter the foreign company's office address in its home country." })];
  takes(sg, 0, ["10 Downing Street, London SW1A 2AA, United Kingdom"], ["United Kingdom", "London"]);
  // a review page shows it in its order; its parts cover it without a region it hasn't got
  const v = "10 Downing Street, London SW1A 2AA, United Kingdom";
  assert.ok(shownOnPage(v, "Registered office\n10 Downing Street\nLondon SW1A 2AA\nUnited Kingdom"));
  assert.equal(shownOnPage(v, "10 Downing Street, London SW1A 2AB"), false);
  assert.ok(shownOnPage("1200 Bay Street, Suite 300, Toronto, ON M5R 2A5, Canada", "Suite 300 1200 Bay Street Toronto ON M5R 2A5"));
  assert.ok(partsCover(["addr_number", "addr_name_type", "addr_city", "addr_zip"], v));
  assert.equal(partsCover(["addr_street", "addr_city"], v), false, "the postcode isn't typed");
});

// a second approval, from the countries of the second blind set, written as their owners write them
const W7: Payload = { fields: [
  ["Registered office", "14 Eyre Square, Galway, H91 X2E4, Ireland"], ["Head office", "Level 3, 45 Queen Street, Auckland Central, Auckland 1010, New Zealand"],
  ["Business address", "Unit 5, 32 Jellicoe Avenue, Rosebank, Johannesburg, 2196, South Africa"], ["Branch address", "No. 12, Jalan SS 2/24, 47300 Petaling Jaya, Selangor, Malaysia"],
  ["Office address", "Av. Apoquindo 3000, Oficina 1201, Las Condes, Santiago, Región Metropolitana, Chile"], ["Mailing address", "Via Santa Sofia 12, 20122 Milano MI, Italy"],
  ["Postal address", "1455 Market St Suite 600, San Francisco, CA 94103"], ["Business name", "Kestrel Harbour Trading Ltd"],
].map(([en, value]) => ({ label: { en, zh: "" }, value })) };
const ok7 = (v: string, c: Control, pg: Control[], site?: string) => !!(c.tag === "select" ? optionFor(v, W7, c, pg, site) : fieldFor(v, W7, c, pg, site));
const takes7 = (pg: Control[], i: number, yes: string[], no: string[], site?: string) => {
  for (const v of yes) assert.ok(ok7(v, pg[i], pg, site), `${pg[i].label}: ${v}`);
  for (const v of no) assert.equal(ok7(v, pg[i], pg, site), false, `${pg[i].label}: not ${v}`);
};

test("an address's postcode may stand anywhere after its street, with a suburb before the city and a region after it", () => {
  const pick = (l: string) => { const a = addressOf(l)!; return [a.number, a.name, a.unit, a.locality, a.city, a.state, a.zip]; };
  assert.deepEqual(pick("No. 12, Jalan SS 2/24, 47300 Petaling Jaya, Selangor, Malaysia"), ["12", "Jalan SS 2/24", undefined, undefined, "Petaling Jaya", "Selangor", "47300"]);
  assert.deepEqual(pick("Av. Apoquindo 3000, Oficina 1201, Las Condes, Santiago, Región Metropolitana, Chile"), ["3000", "Av. Apoquindo", "Oficina 1201", "Las Condes", "Santiago", "Región Metropolitana", ""]);
  assert.deepEqual(pick("Unit 5, 32 Jellicoe Avenue, Rosebank, Johannesburg, 2196, South Africa"), ["32", "Jellicoe", "Unit 5", "Rosebank", "Johannesburg", "", "2196"]);
  assert.deepEqual(pick("Level 3, 45 Queen Street, Auckland Central, Auckland 1010, New Zealand"), ["45", "Queen", "Level 3", "Auckland Central", "Auckland", "", "1010"]);
  assert.deepEqual(pick("Via Santa Sofia 12, 20122 Milano MI, Italy"), ["12", "Via Santa Sofia", undefined, undefined, "Milano", "MI", "20122"]);
  // Tokyo is a prefecture, so Chiyoda-ku is the city; São Paulo's state is written after a dash
  assert.deepEqual(pick("1-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005, Japan").slice(3), [undefined, "Chiyoda-ku", "Tokyo", "100-0005"]);
  assert.deepEqual(pick("Av. Paulista 1000, Bela Vista, São Paulo - SP, 01310-100, Brazil").slice(3), ["Bela Vista", "São Paulo", "SP", "01310-100"]);
  // with no postcode, three places read one way only where the last names itself a region
  assert.equal(addressOf("1 Calle Mayor, Centro, Lugo, Galicia, Spain"), null);
});

test("a block with no country box and no word for an address abroad is for the site's own country", () => {
  for (const [s, c] of [["https://www.revenue.ie/en/form.pdf", "IE"], ["ird.govt.nz", "NZ"], ["https://www.sii.cl/f.pdf", "CL"], ["https://assets.publishing.service.gov.uk/x.pdf", "GB"], ["https://www.sba.gov/", "US"], ["https://www.dian.gov.co/", "CO"]] as const) assert.equal(siteCountry(s), c, s);
  for (const s of ["https://example.com/", "https://acme.io/", "https://placetta.ai/", "https://europa.eu/", undefined]) assert.equal(siteCountry(s), null, String(s));
  // Finland's trade register: none of these addresses is Finnish, so its street address block takes nothing
  const fi = page("New street address (street or road)", "Building no", "Entrance no", "Apartment no", "Postal code", "Town or City");
  takes7(fi, 0, [], ["Eyre Square", "Queen Street", "Via Santa Sofia"], "https://www.ytj.fi/y4.pdf");
  takes7(fi, 4, [], ["H91 X2E4", "1010", "2196", "20122", "94103"], "https://www.ytj.fi/y4.pdf");
  // the same boxes on a site of no country take any country's
  takes7(fi, 4, ["1010"], [], "https://example.com/");
  // New Zealand's: its suburb, its town, never South Africa's
  const nz = page("Street address", "Suburb or RD", "Town or city", "Postcode");
  takes7(nz, 0, ["Level 3, 45 Queen Street"], ["Unit 5, 32 Jellicoe Avenue"], "https://www.ird.govt.nz/ir596.pdf");
  takes7(nz, 1, ["Auckland Central"], ["Auckland", "Rosebank"], "https://www.ird.govt.nz/ir596.pdf");
  takes7(nz, 2, ["Auckland"], ["Auckland Central", "Johannesburg"], "https://www.ird.govt.nz/ir596.pdf");
  // a box with no address words on another country's site never takes a US address's part
  assert.equal(ok7("San Francisco", box("Field 7"), [box("Field 7")], "https://www.revenue.ie/x.pdf"), false);
  assert.ok(ok7("San Francisco", box("Field 7"), [box("Field 7")]), "as before on a site of no country");
  // a block that names a country box takes any country's, whatever the site
  const any = page("House name/number and street name", "Place, for the UK this will be your town and county", "Country", "Postal reference, for the UK this will be your postcode");
  takes7(any, 0, ["No. 12, Jalan SS 2/24", "1455 Market St Suite 600", "Level 3, 45 Queen Street"], ["Jalan SS 2/24", "Petaling Jaya"], "https://assets.publishing.service.gov.uk/VAT65A.pdf");
  takes7(any, 1, ["Petaling Jaya", "Santiago", "San Francisco", "Auckland"], ["Las Condes", "Auckland Central", "Selangor"], "https://assets.publishing.service.gov.uk/VAT65A.pdf");
  takes7(any, 2, ["Malaysia", "Chile", "United States"], [], "https://assets.publishing.service.gov.uk/VAT65A.pdf");
  takes7(any, 3, ["47300", "H91 X2E4", "94103"], ["Selangor"], "https://assets.publishing.service.gov.uk/VAT65A.pdf");
});

test("a country's own box words: Malay, Chilean and South African forms, one box for the whole address, and boxes that take nothing", () => {
  const my = page("ALAMAT", "POSKOD", "NEGERI", "BANDAR");
  takes7(my, 0, ["No. 12, Jalan SS 2/24"], ["1455 Market St Suite 600"]);
  takes7(my, 1, ["47300"], ["94103", "2196"]);
  takes7(my, 2, ["Selangor"], ["CA", "MI"]);
  takes7(my, 3, ["Petaling Jaya"], ["San Francisco"]);
  const cl = page("CALLE", "NÚMERO", "OF./DEPTO/LOCAL", "BLOCK", "POBLACIÓN / VILLA", "COMUNA", "CIUDAD");
  takes7(cl, 0, ["Av. Apoquindo"], ["Via Santa Sofia", "Av. Apoquindo 3000"], "https://www.sii.cl/F4415.pdf");
  takes7(cl, 1, ["3000"], ["12"], "https://www.sii.cl/F4415.pdf");
  takes7(cl, 2, ["1201"], ["Oficina"], "https://www.sii.cl/F4415.pdf");
  takes7(cl, 4, [], ["Santiago", "Las Condes"], "https://www.sii.cl/F4415.pdf");
  takes7(cl, 5, ["Las Condes"], ["Santiago"], "https://www.sii.cl/F4415.pdf");
  takes7(cl, 6, ["Santiago"], ["Las Condes"], "https://www.sii.cl/F4415.pdf");
  const za = page("Complex", "Street name and number:", "Unit Number", "Building name and floor number:", "Suburb/District:", "City/Town:", "Street code:");
  takes7(za, 1, ["32 Jellicoe Avenue"], ["Jellicoe Avenue", "Unit 5, 32 Jellicoe Avenue"]);
  takes7(za, 2, ["5"], []);
  takes7(za, 3, [], ["Level 3", "Unit 5"]);
  takes7(za, 4, ["Rosebank"], ["Johannesburg", "Auckland Central"]);
  takes7(za, 6, ["2196"], ["1010"]);
  // one box for the whole address: without its country only where the box's words make it that country's
  takes7([box("State business address in Ireland*")], 0, ["14 Eyre Square, Galway, H91 X2E4"], ["Level 3, 45 Queen Street, Auckland Central, Auckland 1010", "14 Eyre Square"], "https://www.revenue.ie/tr2.pdf");
  takes7([box("Address (Incl. Eircode) in this State where the company's books and records can be produced")], 0, ["14 Eyre Square, Galway, H91 X2E4"], ["H91 X2E4", "Galway"], "https://www.revenue.ie/tr2.pdf");
  assert.equal(addressBox(box("Address (including postcode)")), "whole");
  assert.equal(addressBox(box("Place")), "city");
  assert.equal(addressBox(box("Postal reference, for the UK this will be your postcode")), "zip");
  // a phone's area code is not a place
  const hk = [box("地域 Area Code"), box("門牌號數及街道名稱 No. & Name of St."), box("地區 District")];
  hk[0].tag = "select"; hk[0].options = ["HK", "KLN", "NT", "CA"];
  takes7(hk, 0, [], ["CA"], "https://www.ird.gov.hk/irc3111a.pdf");
});

// ---------------------------------------------------------------- amounts, measures, ID numbers, countries, yes and no
const V: Payload = { fields: [["Expected annual sales", "$2,400,000"], ["Startup costs", "$12,345.67"], ["Share capital", "€50,000.00"], ["Floor area", "2,350 sq ft"], ["Federal EIN", "98-7654321"], ["Country of incorporation", "United States"], ["Owner's country of citizenship", "Germany"], ["Will food be prepared on site?", "Yes"], ["Website", "https://www.lotustea.example"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
const okV = (v: string, c: Control, site?: string, pg?: Control[]) => !!(c.tag === "select" ? optionFor(v, V, c, pg, site) : fieldFor(v, V, c, pg, site));

test("an amount goes in as the form writes it, only in a box for its own currency, never rounded or converted", () => {
  const us = "https://www.example.gov/license.pdf", de = "https://www.example.de/antrag.pdf", uk = "https://www.gov.uk/vat1";
  // a US box for money: the digits with or without their groups; with the cents where there are any, never added
  assert.ok(okV("2400000", box("Estimated gross receipts"), us) && okV("2,400,000", box("Estimated gross receipts"), us));
  assert.ok(okV("12,345.67", box("Startup costs"), us) && okV("12345.67", box("Startup costs"), us));
  assert.equal(okV("12345", box("Startup costs"), us), false, "cents dropped");
  // "$ ____ .00" printed: the whole dollars only; a box for whole dollars takes no amount with cents, rounded or not
  assert.ok(okV("2400000", box("Gross receipts", { hint: "$ ____ .00" }), us));
  assert.equal(okV("2,400,000.00", box("Gross receipts", { hint: "$ ____ .00" }), us), false);
  for (const v of ["12345.67", "12346", "12,345"]) assert.equal(okV(v, box("Startup costs", { hint: "Whole dollars only" }), us), false, v);
  // in thousands, where it divides exactly
  assert.ok(okV("2400", box("Annual sales (in thousands of dollars)"), us) && okV("2,400", box("Annual sales (in thousands of dollars)"), us));
  assert.equal(okV("2400000", box("Annual sales (in thousands of dollars)"), us), false);
  assert.equal(okV("12", box("Startup costs", { hint: "000 omitted" }), us), false, "12,345.67 in thousands would be rounded");
  // a German form: euros in its own digit groups; never dollars, and never "the seat's currency", which it doesn't name
  assert.ok(okV("50.000", box("Stammkapital"), de) && okV("50.000,00", box("Stammkapital"), de) && okV("50000", box("Stammkapital"), de));
  assert.equal(okV("50,000.00", box("Stammkapital"), de), false);
  assert.equal(okV("50.000", box("Höhe des Stammkapitals in der Währung des Sitzstaates"), de), false);
  assert.equal(okV("2.400.000", box("Voraussichtlicher Umsatz"), de), false, "dollars on a euro form");
  assert.equal(okV("2,400,000", box("Turnover in the next 12 months", { hint: "£" }), uk), false, "dollars in a pounds box");
  // a site whose domain names no country (a city's portal on accela.com): a money box that names no other currency
  assert.ok(okV("2400000", box("Gross receipts"), "https://aca-prod.accela.com/city/apply"));
  // only a box that asks for money
  assert.equal(okV("2400000", box("Number of employees"), us), false);
  // a measure: without its unit in a box for that unit only
  assert.ok(okV("2350", box("Total square footage of the facility:"), us) && okV("2,350", box("Total square footage of the facility:"), us));
  assert.equal(okV("2350", box("Floor area (m²)"), us), false);
  assert.equal(okV("2350", box("Floor area"), us), false, "a box that names no unit");
  // a replayed step writes the amount for the box it meets now, and the review page may show it in any digit groups
  assert.equal(deriveValue("$2,400,000", "num", box("Gross receipts"), [], us), "2400000");
  assert.ok(shownOnPage("$2,400,000", "Sales: 2.400.000,00 USD") && !shownOnPage("$12,345.67", "Costs: 12,345.00"));
});

test("an ID number goes in without its dashes where the box prints them or can't hold them, and a group where it takes that many digits", () => {
  assert.ok(okV("987654321", box("Employer identification number", { hint: "__ __ – __ __ __ __ __ __ __" })));
  assert.ok(okV("987654321", box("EIN (no dashes)")) && okV("987654321", box("Federal tax ID", { max: 9 })));
  assert.equal(okV("987654321", box("FEIN", { hint: "The FEIN is a nine-digit number in the format XX-XXXXXXX." })), false);
  assert.equal(okV("987654321", box("Comments", { max: 9 })), false, "not a box for a number");
  const split = [box("Employer identification number", { max: 2 }), box("Employer identification number", { max: 7 })];
  assert.ok(okV("98", split[0], undefined, split) && okV("7654321", split[1], undefined, split));
  assert.equal(deriveValue("98-7654321", "id_2", split[1], split), "7654321");
  assert.ok(partsCover(["id_1", "id_2"], "98-7654321") && !partsCover(["id_1"], "98-7654321"));
});

test("a country, a yes or no and a domain go in in the form's own words, only where the box asks for one", () => {
  const nl = "https://www.belastingdienst.nl/form.pdf", de = "https://www.example.de/gewa1.pdf", jp = "https://www.boj.or.jp/form.pdf", qc = "https://www.quebec.ca/re200.pdf";
  // the company's country in a box for a company's, the owner's in a box for a person's; "nationality" may be either,
  // so with both approved a box that doesn't say whose takes neither rewritten (the held-out sets found the owner's
  // China let into a company's "STATO ESTERO" box that way), and one that says whose takes its own
  assert.ok(okV("Verenigde Staten", box("Land van oprichting rechtspersoon"), nl));
  assert.equal(okV("Duitsland", box("Land van oprichting rechtspersoon"), nl), false);
  assert.equal(okV("Duitsland", box("Nationaliteit"), nl), false);
  assert.equal(okV("Verenigde Staten", box("Nationaliteit"), nl), false);
  assert.ok(okV("Verenigde Staten", box("Nationaliteit rechtspersoon"), nl) && okV("Duitsland", box("Nationaliteit natuurlijk persoon"), nl));
  assert.ok(okV("Deutschland", box("Staatsangehörigkeit"), de));
  assert.equal(okV("Vereinigte Staaten", box("Staatsangehörigkeit"), de), false);
  assert.ok(okV("アメリカ合衆国", box("国籍又は設立国"), jp));
  assert.equal(okV("ドイツ", box("国籍又は設立国"), jp), false);
  // a full name, never an abbreviation; never in a box for a province or state
  assert.ok(okV("United States of America", box("Country of incorporation")));
  for (const v of ["USA", "U.S.", "US"]) assert.equal(okV(v, box("Country of incorporation")), false, v);
  assert.equal(okV("États-Unis", box("Lieu de constitution (province, territoire ou État)"), qc), false);
  // a dropdown of countries in the form's language, where it says whose country it asks for
  const sel = box("Pays de constitution", { tag: "select", options: ["Allemagne", "Canada", "États-Unis", "France"] });
  assert.ok(okV("États-Unis", sel, "https://www.example.fr/form"));
  assert.equal(okV("Allemagne", sel, "https://www.example.fr/form"), false);
  const bare = box("Pays", { tag: "select", options: ["Allemagne", "Canada", "États-Unis", "France"] });
  assert.equal(okV("États-Unis", bare, "https://www.example.fr/form") || okV("Allemagne", bare, "https://www.example.fr/form"), false);
  assert.equal(deriveValue("United States", "country", box("Land van oprichting"), [], nl), "Verenigde Staten");
  // yes or no in the form's words, only where the box offers a choice
  assert.ok(okV("oui", box("Préparation de repas sur place", { type: "radio", options: ["non", "oui"] }), "https://www.example.fr/m0.pdf"));
  assert.equal(okV("oui", box("nombre"), "https://www.example.fr/m0.pdf"), false);
  // and only as the answer to the box's own question: the food "Yes" answers no question about staff
  assert.equal(okV("oui", box("EFFECTIF SALARIÉ", { type: "radio", options: ["non", "oui"] }), "https://www.example.fr/m0.pdf"), false);
  // an approved website answers "has a website?"
  assert.ok(okV("是", box("是否有网站或网店", { type: "radio", options: ["是", "否"] }), "https://www.safe.gov.cn/form"));
  assert.ok(okV("是", box("是否在现场加工食品", { type: "radio", options: ["是", "否"] })));
  assert.ok(okV("Y", box("Food prepared on site?", { type: "radio", options: ["Y", "N"] })));
  assert.equal(okV("Y", box("Food prepared on site?")), false);
  // a bare domain where the box asks for a domain
  assert.ok(okV("lotustea.example", box("Dominio o dirección de internet")) && okV("www.lotustea.example", box("Domain name")));
  assert.equal(okV("lotustea.example", box("Website")), false);
});

const W: Payload = { fields: [["Expected annual sales", "$860,000"], ["Monthly rent", "$7,200"], ["Annual payroll", "$310,000"], ["Share capital (EU subsidiary)", "€12,500.00"], ["Number of employees", "15"], ["Seating capacity", "60"], ["Floor area", "3,100 sq ft"], ["Storage area", "35 m²"], ["Will the business sell alcohol?", "No"], ["Will food be prepared on site?", "Yes"], ["Country of incorporation", "United States"], ["Owner's country of citizenship", "Brazil"], ["Owner's country of residence", "Portugal"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
const okW = (v: string, c: Control, site?: string) => !!(c.tag === "select" ? optionFor(v, W, c, undefined, site) : fieldFor(v, W, c, undefined, site));

test("an amount goes only in a box for the same currency, kind of money, period and part of the premises, or the one bracket it is inside", () => {
  const us = "https://www.example.gov/license.pdf", sg = "https://www.iras.gov.sg/form", cl = "https://www.sii.cl/form.pdf", sk = "https://www.slov-lex.sk/form.pdf", de = "https://www.example.de/antrag.pdf";
  // a bare "$" is the US dollar: never in a Singapore-dollar box, nor a Chilean form's "$", which is the peso
  assert.equal(okW("860,000", box("Annual turnover (S$)"), sg), false);
  assert.equal(okW("7200", box("Monto arriendo mensual $"), cl), false);
  // rent never in a box for sales; a year's payroll never in one for a month's wages
  assert.ok(okW("7,200", box("Monthly rent"), us));
  assert.equal(okW("7,200", box("Monthly sales"), us), false);
  assert.ok(okW("310,000", box("Annual payroll"), us));
  assert.equal(okW("310,000", box("Monthly wages"), us), false);
  // a storage room's area never in a box for the seating area
  assert.ok(okW("35", box("Lagerfläche (m²)"), de));
  assert.equal(okW("35", box("Fläche Gastraum (m²)"), de), false);
  // a choice of brackets: the one the amount is strictly inside, never one it sits on the edge of
  const sales = box("Annual sales", { type: "radio", options: ["Under $500,000", "$500,000 - $1,000,000", "Over $1,000,000"] });
  assert.ok(okW("$500,000 - $1,000,000", sales, us));
  assert.equal(okW("Under $500,000", sales, us), false);
  assert.equal(okW("$860,000 and over", box("Annual sales", { type: "radio", options: ["Under $860,000", "$860,000 and over"] }), us), false);
  // a count goes in its bracket of the same thing ("more than ten (10) employees"), never a bracket of years
  const staff = box("Number of employees", { type: "radio", options: ["more than ten (10) employees", "ten (10) or less employees"] });
  assert.ok(okW("more than ten (10) employees", staff, us));
  assert.equal(okW("ten (10) or less employees", staff, us), false);
  assert.ok(okW("1-50", box("Number of employees", { type: "radio", options: ["1-50", "51-100"] }), us));
  assert.equal(okW("51-100", box("Number of employees", { type: "radio", options: ["1-50", "51-100"] }), us), false, "the seats' bracket");
  assert.equal(okW("1-20 years", box("How long have you had employees?", { type: "radio", options: ["Less than 1 year", "1-20 years", "More than 20 years"] }), us), false);
  // where the box prints no currency, the amount may carry its code after it, as forms in Europe write it
  assert.ok(okW("12 500 EUR", box("XIII Základné imanie"), sk) && okW("12 500,00 EUR", box("XIII Základné imanie"), sk));
  assert.equal(okW("12 500 USD", box("XIII Základné imanie"), sk), false);
  assert.equal(okW("12 500 EUR", box("Základné imanie (EUR)"), sk), false, "the box names the currency already");
});

test("a country goes only in a box that singles it out among the approved ones, by whose it is and how it is tied", () => {
  const pl = "https://www.podatki.gov.pl/nip2.pdf", dk = "https://virk.dk/40110", cl = "https://www.sii.cl/form.pdf", fi = "https://www.vero.fi/6204e", it = "https://www.agenziaentrate.gov.it/aa7.pdf";
  // a bare "Kraj" or "Landekode" doesn't say whether it wants the company's country, the owner's citizenship or residence
  for (const v of ["Stany Zjednoczone", "Brazylia", "Portugalia"]) assert.equal(okW(v, box("11. Kraj"), pl), false, v);
  for (const v of ["US", "BR", "PT"]) assert.equal(okW(v, box("Landekode", { hint: "Landekode oplyses med to bogstaver (ISO alfa2-standarden)." }), dk), false, v);
  // where it says, its own: a company is constituted, a person lives somewhere or holds a citizenship
  assert.ok(okW("Estados Unidos", box("PAÍS DE CONSTITUCIÓN/ORGANIZACIÓN"), cl) && okW("Estados Unidos de América", box("PAÍS DE CONSTITUCIÓN/ORGANIZACIÓN"), cl));
  assert.equal(okW("Brasil", box("PAÍS DE CONSTITUCIÓN/ORGANIZACIÓN"), cl), false);
  assert.ok(okW("Stati Uniti d'America", box("Paese di costituzione"), it));
  assert.ok(okW("Portugalia", box("Kraj zamieszkania"), pl));
  assert.equal(okW("Brazylia", box("Kraj zamieszkania"), pl), false);
  assert.ok(okW("Brazylia", box("Obywatelstwo"), pl));
  assert.equal(okW("Portugalia", box("Obywatelstwo"), pl), false);
  // a choice that every approved country answers the same way ("Elsewhere" than Finland) whichever the box means
  assert.ok(okW("Elsewhere", box("Country of domicile", { type: "radio", options: ["In Finland", "Elsewhere"] }), fi));
  assert.equal(okW("In Finland", box("Country of domicile", { type: "radio", options: ["In Finland", "Elsewhere"] }), fi), false);
  // a code where the box asks for one, in its own language ("to bogstaver") or by its own example
  assert.ok(okW("US", box("Stiftelsesland", { hint: "Landekode for det land, hvor selskabet er registered, med to bogstaver" }), dk));
  assert.ok(okV("USA", box("Country of incorporation", { hint: "e.g. South Africa = ZAF" })));
  assert.equal(okV("DEU", box("Country of incorporation", { hint: "e.g. South Africa = ZAF" })), false);
});

test("a yes or no only answers its own question", () => {
  const de = "https://www.example.de/gaststaette.pdf";
  const alcohol = box("Alkoholausschank", { type: "radio", options: ["Ja", "Nein"] });
  assert.ok(okW("Nein", alcohol, de));
  assert.equal(okW("Ja", alcohol, de), false, "the food yes");
  assert.ok(okW("Ja", box("Zubereitung von Speisen", { type: "radio", options: ["Ja", "Nein"] }), de));
});

// what the live form bench (src/formbench.ts) found on real agencies' pages, read with the approved values of its
// made-up business: a "No" to selling alcohol is its only yes or no
const B: Payload = { fields: [["Will the business sell alcohol?", "No"], ["Country of formation", "United States"], ["Business address", "845 Clay St, Unit 2, San Francisco, CA 94108"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
const okB = (v: string, c: Control, site?: string) => !!(c.tag === "select" ? optionFor(v, B, c, undefined, site) : fieldFor(v, B, c, undefined, site));

test("the live bench's finds: a yes or no about one thing answers no box about another, a country no box whose only country word is a machine name's or English, and a Secretary of State is no state", () => {
  const sf = "https://etaxstatement.sfgov.org/x", be = "https://kbopub.economie.fgov.be/x", il = "https://www5.tel-aviv.gov.il/x", ca = "https://www.canada.ca/x", tx = "https://comptroller.texas.gov/x", de = "https://www.example.de/antrag";
  // a "No" to alcohol never answers whether the business is a non-profit, a legal person, or agrees to a declaration:
  // the rules read nothing there, and the guard lets in no "No" they wrote (the approved word itself is the model's)
  const nonProfit = box("Is this business a non-profit?", { tag: "select", type: "select", options: ["", "Yes", "No"] });
  assert.deepEqual(readingsFor(B, nonProfit, [nonProfit], sf), []);
  assert.equal(okB("nee", box("Legal person", { type: "radio", name: "natuurlijkPersoon", id: "rpId" }), be), false);
  assert.equal(okB("לא", box("הסכמתי להצהרה.", { type: "checkbox", name: "ctl00$cntBody$chkAgree", id: "chkAgree" }), il), false);
  // nor, where a box names another topic, the approved word itself: food's "Yes" there, alcohol's "No" not
  const food = box("Will food be prepared on site?", { tag: "select", type: "select", options: ["", "Yes", "No"] });
  assert.ok(okW("Yes", food, sf));
  assert.equal(okW("No", food, sf), false);
  assert.ok(okW("No", box("Will alcohol be served?", { tag: "select", type: "select", options: ["", "Yes", "No"] }), sf));
  // and still answers the box that asks about alcohol
  assert.ok(okB("No", box("Will alcohol be sold?", { tag: "select", type: "select", options: ["", "Yes", "No"] }), sf));
  assert.equal(okB("Yes", box("Will alcohol be sold?", { tag: "select", type: "select", options: ["", "Yes", "No"] }), sf), false);
  // "travel-land_sea" is a machine name, and "Land use" English: neither asks for a country
  const travel = box("By car, train, bus or boat (including cruise ship)", { type: "radio", name: "travel", id: "travel-land_sea" });
  assert.equal(okB("États-Unis", travel, ca), false);
  assert.deepEqual(readingsFor(B, travel, [travel], ca), []);
  const landUse = box("Land use");
  assert.equal(okB("Vereinigte Staaten", landUse, sf), false);
  assert.deepEqual(readingsFor(B, landUse, [landUse], sf), []);
  // where "Land" is the word for a country, it still asks for one
  assert.ok(okB("Vereinigte Staaten", box("Land"), de));
  assert.ok(okB("United States", box("Country"), ca));
  // a Secretary of State's file number, or a state's ID number, is no state
  assert.equal(okB("CA", box("Texas Secretary of State File Number:", { name: "fileNumber", id: "fileNumber" }), tx), false);
  assert.equal(okB("CA", box("State ID number"), tx), false);
  assert.ok(okB("CA", box("State"), tx));
});

// a UK company with a Japanese owner who lives in Spain: each approved value has one kind of box it may go in as it is
const L: Payload = { fields: [["Business name", "Lotus Tea Ltd"], ["Business email", "hello@lotustea.co.uk"], ["Website", "www.lotustea.co.uk"], ["Business address", "14 Market Street, Bristol BS1 1JQ, United Kingdom"], ["Country of incorporation", "United Kingdom"], ["Owner's country of citizenship", "Japan"], ["Owner's country of residence", "Spain"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
const okL = (v: string, c: Control, site = "https://www.gov.uk/form", page?: Control[]) => !!(c.tag === "select" ? optionFor(v, L, c, page, site) : fieldFor(v, L, c, page, site));

test("an approved value goes in a box of its own kind: no web address in an email box, no whole address or name in a postcode, no citizenship in a country of residence", () => {
  const es = "https://sede.example.es/x", addr = "14 Market Street, Bristol BS1 1JQ, United Kingdom";
  // an email box takes the email, a web address box the web address, and neither the other or the business's name
  assert.ok(okL("hello@lotustea.co.uk", box("Email address")));
  assert.equal(okL("www.lotustea.co.uk", box("Email address")), false);
  assert.ok(okL("www.lotustea.co.uk", box("Website")));
  assert.equal(okL("hello@lotustea.co.uk", box("Website")), false);
  assert.equal(okL("Lotus Tea Ltd", box("Website address")), false);
  assert.equal(okL("www.lotustea.co.uk", box("Correo electrónico"), es), false);
  assert.equal(okL("hello@lotustea.co.uk", box("Sitio web"), es), false);
  // a box for one part of an address takes that part, never the whole address or the business's name
  const uk = ["Address line 1", "Address line 2", "Town or city", "Postcode"].map((l) => box(l));
  assert.ok(okL("BS1 1JQ", uk[3], undefined, uk));
  assert.equal(okL(addr, uk[3], undefined, uk), false);
  assert.equal(okL("Lotus Tea Ltd", uk[3], undefined, uk), false);
  assert.ok(okL("Bristol", uk[2], undefined, uk));
  assert.equal(okL(addr, uk[2], undefined, uk), false);
  assert.ok(okL("14 Market Street", uk[0], undefined, uk));
  assert.equal(okL("Lotus Tea Ltd", uk[0], undefined, uk), false);
  assert.ok(okL(addr, box("Business address")));
  // a box that names a phone as well as an email takes either, and a building's name is the first line of an address
  const R: Payload = { fields: [["Business phone", "+44 117 496 0000"], ["Building name", "Rose House"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
  assert.ok(fieldFor("+44 117 496 0000", R, box("Email or phone number")));
  assert.ok(fieldFor("Rose House", R, uk[0], uk, "https://www.gov.uk/form"));
  // a country goes where it is that box's by whose it is and by which tie: a headquarters is the company's, a
  // residence is not a citizenship, a passport is a citizenship, and a citizenship is a person's
  assert.ok(okL("United Kingdom", box("Country of headquarters")));
  assert.equal(okL("Japan", box("Country of headquarters")), false);
  assert.equal(okL("Spain", box("Country of headquarters")), false);
  assert.ok(okL("Spain", box("Country of residence")));
  assert.equal(okL("Japan", box("Country of residence")), false);
  assert.ok(okL("Japan", box("Passport country")));
  assert.equal(okL("Spain", box("Passport country")), false);
  assert.ok(okL("Japan", box("Country of citizenship")));
  assert.equal(okL("United Kingdom", box("Country of citizenship")), false);
  assert.ok(okL("United Kingdom", box("Country of incorporation")));
  assert.equal(okL("Japan", box("Country of incorporation")), false);
});

test("the bug hunt's finds after the live bench: beer and wine are alcohol in every language, and an address box filed with a Secretary of State is still an address box", () => {
  // 800b189ce refused a yes or no in any box whose words name no topic it knows, so every word for beer or wine it
  // didn't know turned the right "Nein" into a refusal
  const asks: [string, string, string[], string][] = [
    ["Vente de bière ou de vin ?", "Non", ["Oui", "Non"], "https://www.example.fr/x"],
    ["Venda de cerveja ou vinho?", "Não", ["Sim", "Não"], "https://www.example.pt/x"],
    ["Verkoop van bier of wijn?", "Nee", ["Ja", "Nee"], "https://www.example.nl/x"],
    ["Verkoop van sterke drank?", "Nee", ["Ja", "Nee"], "https://www.example.nl/x"],
    ["Servering av öl eller vin?", "Nej", ["Ja", "Nej"], "https://www.example.se/x"],
    ["Sprzedaż piwa lub wina?", "Nie", ["Tak", "Nie"], "https://www.example.pl/x"],
    ["Prodej piva nebo vína?", "Ne", ["Ano", "Ne"], "https://www.example.cz/x"],
    ["Bira veya şarap satışı?", "Hayır", ["Evet", "Hayır"], "https://www.example.com.tr/x"],
    ["Продажа пива или вина?", "Нет", ["Да", "Нет"], "https://www.example.ru/x"],
    ["ビールやワインの販売", "いいえ", ["はい", "いいえ"], "https://www.example.jp/x"],
    ["맥주 또는 와인 판매", "아니요", ["예", "아니요"], "https://www.example.kr/x"],
    ["Penjualan minuman beralkohol?", "Tidak", ["Ya", "Tidak"], "https://oss.go.id/x"],
  ];
  for (const [label, no, options, site] of asks) {
    assert.ok(okB(no, box(label, { type: "radio", options }), site), label);
    assert.equal(okB(options[0], box(label, { type: "radio", options }), site), false, `${label}: the yes`);
  }
  // and a word that is something else too names no alcohol: "VIN" and "VINs", Turkish "bir" (one), German "Öl", Polish
  // "wina" (guilt)
  for (const [label, no, site] of [["Bir şube mi?", "Hayır", "https://www.example.com.tr/x"], ["Lagerung von Öl?", "Nein", "https://www.example.de/x"], ["Czy był karany z winy umyślnej?", "Nie", "https://www.example.pl/x"], ["Ist die VIN auf dem Fahrzeugbrief?", "Nein", "https://www.example.de/x"], ["Sont les VINS de la flotte déclarés ?", "Non", "https://www.example.fr/x"]]) {
    assert.equal(okB(no, box(label, { type: "radio", options: ["Ja", "Nein", "Evet", "Hayır", "Tak", "Nie", "Oui", "Non"] }), site), false, label);
  }
  // "as filed with the Secretary of State" says which address, so the box is still one for an address's part: the whole
  // address never goes in its city or ZIP box, and the city and ZIP do
  const sos = "https://www.sos.ca.gov/x", whole = "845 Clay St, Unit 2, San Francisco, CA 94108";
  assert.equal(addressBox(box("Principal office address as filed with the Secretary of State")), "street");
  assert.equal(addressBox(box("Street address on record with the Department of State")), "street");
  assert.ok(okB(whole, box("Principal office address as filed with the Secretary of State"), sos));
  assert.equal(okB(whole, box("City as filed with the Secretary of State"), sos), false);
  assert.ok(okB("San Francisco", box("City as filed with the Secretary of State"), sos));
  assert.equal(okB(whole, box("ZIP code on record with the Secretary of State"), sos), false);
  assert.ok(okB("94108", box("ZIP code on record with the Secretary of State"), sos));
  // and what the clause doesn't touch stays: an email box, a file number
  assert.equal(addressBox(box("Email address on file with the Secretary of State")), "none");
  assert.equal(addressBox(box("Secretary of State File Number")), "none");
});

test("a name approved in parts: each part goes whole into its own box, and the parts go joined into a box for the whole name", () => {
  const N: Payload = { fields: [
    { label: { en: "Business name", zh: "" }, value: "Kestrel Lane Tea House Limited" },
    { label: { en: "Director's given names", zh: "" }, value: "Ana Luísa" },
    { label: { en: "Director's family name", zh: "" }, value: "Ferreira Costa" },
    { label: { en: "Owner first name", zh: "" }, value: "Mary Ann" },
  ] };
  const ok = (v: string, c: Control, page?: Control[]) => !!fieldFor(v, N, c, page);
  // each part is approved whole: "Ana Luísa" is two given names, never given "Ana" and family "Luísa"
  const first = box("Prénoms – First names :"), last = box("Last Name:");
  assert.ok(ok("Ana Luísa", first) && ok("Ferreira Costa", last));
  for (const v of ["Ana", "Luísa"]) assert.ok(!ok(v, first), v);
  for (const v of ["Costa", "Ferreira"]) assert.ok(!ok(v, last), v);
  assert.ok(!ok("Ann", box("Last name")), "an owner's first names are not a first and a last name");
  // and alone it goes in no box for another part, nor in one for the whole name
  assert.ok(!ok("Ana Luísa", last) && !ok("Ferreira Costa", first));
  assert.ok(!ok("Ana Luísa", box("Full name:")) && !ok("Ferreira Costa", box("Full name:")));
  // the whole name, in the order the box's words, its brackets or its hint give
  const whole: [Control, string][] = [
    [box("Full name:"), "Ana Luísa Ferreira Costa"],
    [box("Names (first name and surname)"), "Ana Luísa Ferreira Costa"],
    [box("Titular o representant legal:", { hint: "Indiqueu el nom i els cognoms del titular o representant legal de l'empresa." }), "Ana Luísa Ferreira Costa"],
    [box("Name of Applicant", { hint: "Full legal name of Applicant -(Surname, First, Middle)" }), "Ferreira Costa, Ana Luísa"],
    [box("Nom et prénoms"), "Ferreira Costa Ana Luísa"],
  ];
  for (const [c, v] of whole) {
    assert.deepEqual(fieldFor(v, N, c), { label: "Director's given names + Director's family name (full name)", field: "Director's given names + Director's family name", part: "name_whole" }, c.label);
    assert.deepEqual(readingsFor(N, c).map((r) => r.value), [v], c.label);
  }
  assert.ok(!ok("Ferreira Costa Ana Luísa", box("Full name:")) && !ok("Ana Luísa Ferreira Costa", box("Nom et prénoms")), "the other order");
  assert.ok(!ok("Ana Luísa Ferreira Costa", box("Father's full name")) && !ok("Ana Luísa Ferreira Costa", box("Full Name / Trade Name")), "someone else's, or a business's");
  assert.ok(!ok("Ana Luísa Ferreira Costa", box("Business name")) && !ok("Ana Luísa Ferreira Costa", box("Nationality")));
  // a replay types the whole name again, joined for the box as this run's page shows it; typed whole, it covers both parts
  assert.equal(composedValue(N, "Director's given names + Director's family name", "name_whole", box("Surname, first name")), "Ferreira Costa, Ana Luísa");
  assert.equal(composedValue(N, "Owner first name", "name_whole", box("Full name")), null);
  assert.deepEqual(composedFields(N, "Director's given names + Director's family name"), ["Director's given names", "Director's family name"]);
  assert.ok(partsCover(["name_whole"]));
  // "First name" and "Last name" with nobody named are one person's too
  const F: Payload = { fields: [{ label: { en: "First name", zh: "" }, value: "Jimmy" }, { label: { en: "Last name", zh: "" }, value: "Liu" }] };
  assert.ok(fieldFor("Jimmy Liu", F, box("Full name")));
  // two people, each joined apart; two given names for one person, or a name in Chinese script, are not joined
  const two: Payload = { fields: [...N.fields!, { label: { en: "Secretary's given names", zh: "" }, value: "Rui" }, { label: { en: "Secretary's family name", zh: "" }, value: "Tavares" }] };
  assert.ok(fieldFor("Rui Tavares", two, box("Full name")) && fieldFor("Ana Luísa Ferreira Costa", two, box("Full name")));
  assert.ok(!fieldFor("Rui Ferreira Costa", two, box("Full name")) && !fieldFor("Ana Luísa Tavares", two, box("Full name")));
  const dup: Payload = { fields: [...F.fields!, { label: { en: "Given name", zh: "" }, value: "Jim" }] };
  assert.ok(!fieldFor("Jimmy Liu", dup, box("Full name")) && !fieldFor("Jim Liu", dup, box("Full name")));
  const cjk: Payload = { fields: [{ label: { en: "Given name", zh: "" }, value: "吉米" }, { label: { en: "Family name", zh: "" }, value: "刘" }] };
  assert.ok(!fieldFor("吉米 刘", cjk, box("Full name")) && !fieldFor("刘 吉米", cjk, box("姓名")));
  // a whole approved name goes last name first where only the hint asks for it that way
  const W2: Payload = { fields: [{ label: { en: "Applicant's full name", zh: "" }, value: "Jimmy Liu" }] };
  assert.ok(fieldFor("Liu, Jimmy", W2, box("Name of Applicant", { hint: "Full legal name of Applicant -(Surname, First, Middle)" })));
});

// the fourth blind set's approved values: a US company with a Mexican owner who lives in Spain, a "No" to live music
const X: Payload = { fields: [["Expected annual sales", "$1,480,000"], ["Monthly rent", "$3,850"], ["Number of employees", "22"], ["Seating capacity", "85"], ["Will the business sell alcohol?", "Yes"], ["Will food be prepared on site?", "Yes"], ["Will the business play live music?", "No"], ["Country of incorporation", "United States"], ["Owner's country of citizenship", "Mexico"], ["Owner's country of residence", "Spain"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
const okX = (v: string, c: Control, site?: string, page?: Control[]) => !!(c.tag === "select" ? optionFor(v, X, c, page, site) : fieldFor(v, X, c, page, site));
const block = (labels: string[], at: number, x: Partial<Control> = {}) => { const page = labels.map((l) => box(l)); page[at] = box(labels[at], x); return { c: page[at], page }; };

test("whose country a box asks for, from its neighbours where its own words don't say", () => {
  const is = "https://www.skatturinn.is/rsk_1727.pdf", kr = "https://www.law.go.kr/form73", gb = "https://www.gov.uk/in01.pdf", hr = "https://porezna-uprava.gov.hr/P-PDV.pdf";
  // "Ríkisfang" (nationality) among a beneficial owner's date of birth and passport number is the owner's
  const owner = block(["Nafn", "Kennitala (TIN og fæðingardagur ef kennitölu er ekki til að dreifa)*", "Lögheimili (gata, borg, fylki, ríki)", "Ríkisfang", "Vegabréfsnúmer (ef raunverulegur eigandi er ekki með íslenska kennitölu)"], 3);
  assert.ok(okX("Mexíkó", owner.c, is, owner.page));
  assert.equal(okX("Bandaríkin", owner.c, is, owner.page), false);
  // 국적 beside 외국・외투법인 (a foreign corporation) is the company's, and alone it is either's
  const corp = block(["외국・외투법인", "국적", "투자 비율"], 1);
  assert.ok(okX("미국", corp.c, kr, corp.page));
  assert.equal(okX("멕시코", corp.c, kr, corp.page), false);
  assert.equal(okX("미국", box("국적"), kr), false);
  // a director's "Nationality" takes what Companies House lists for a citizen ("Mexican"); a bare one takes neither
  const director = block(["Title*", "Full forename(s)", "Surname", "Nationality", "Month/year of birth"], 3);
  assert.ok(okX("Mexican", director.c, gb, director.page));
  assert.equal(okX("American", director.c, gb, director.page), false);
  assert.equal(okX("Mexican", box("Nationality"), gb), false);
  assert.equal(okX("American", box("Nationality"), gb), false);
  assert.equal(okX("Mexican", box("Country of nationality", { hint: "" }), gb, block(["Full forename(s)", "Surname", "Country of nationality"], 2).page), false);
  // a thing's name ("名称", "Şirket adı") is no person's: the owner's citizenship stays out of the box beside it
  const cn = "https://www.samr.gov.cn/form.pdf", tr = "https://www.ticaret.gov.tr/form.pdf";
  const named = block(["名称", "国籍"], 1);
  assert.equal(okX("墨西哥", named.c, cn, named.page), false);
  const firm = block(["Şirket adı", "Uyruğu"], 1);
  assert.equal(okX("Meksika", firm.c, tr, firm.page), false);
  // and a person's name beside it is: "姓名" and "Adı Soyadı"
  const holder = block(["姓名", "国籍"], 1);
  assert.ok(okX("墨西哥", holder.c, cn, holder.page));
  const partner = block(["Adı Soyadı", "Uyruğu"], 1);
  assert.ok(okX("Meksika", partner.c, tr, partner.page));
  // a company's seat ("DRŽAVA SJEDIŠTA") is the company's country, never where the owner lives
  assert.ok(okX("Sjedinjene Američke Države", box("DRŽAVA SJEDIŠTA"), hr));
  assert.equal(okX("Španjolska", box("DRŽAVA SJEDIŠTA"), hr), false);
});

test("whose country a box asks for, in more of the words forms use: plurals, Catalan, legal persons, capitalised Cyrillic and Greek, and words that end in an accent", () => {
  // each box's own selector: labels in Cyrillic or Greek would all share one from box()
  const at = (labels: string[], i: number) => { const page = labels.map((l, k) => box(l, { selector: `#k${k}` })); return { c: page[i], page }; };
  const cases: [string[], number, string, string, string[]][] = [
    // a plural "Nationalities" or "Nationalités" beside a person's first names and birth date is the person's
    [["First names", "Date of birth", "Nationalities"], 2, "https://www.example.com/x", "Mexican", ["American", "Spanish"]],
    [["Prénoms", "Date de naissance", "Nationalités"], 2, "https://www.service-public.fr/x", "Mexique", ["États-Unis", "Espagne"]],
    [["Prénoms", "Date de naissance", "Nationalité"], 2, "https://www.service-public.fr/x", "Mexique", ["États-Unis", "Espagne"]],
    // Catalan: "Nacionalitat" beside "Data de naixement"
    [["Data de naixement", "Lloc de naixement", "Nacionalitat"], 2, "https://www.govern.ad/x", "Mèxic", ["Estats Units", "Espanya"]],
    // a nationality "for individuals" is a person's
    [["Nationality (for individuals)"], 0, "https://www.example.com/x", "Mexican", ["American"]],
    // a block for legal persons is a company's, in Romanian, Spanish, French, Polish and Russian
    [["legislaţia (pentru persoane juridice străine)", "ţara"], 1, "https://www.asp.gov.md/x", "Statele Unite ale Americii", ["Mexic"]],
    [["Persona jurídica", "Razón social", "País"], 2, "https://www.agenciatributaria.es/x", "Estados Unidos", ["México"]],
    [["Personne morale", "Dénomination", "Pays"], 2, "https://www.service-public.fr/x", "États-Unis", ["Mexique"]],
    [["Osoba prawna", "Nazwa", "Kraj"], 2, "https://www.gov.pl/x", "Stany Zjednoczone", ["Meksyk"]],
    [["Юридическое лицо", "Наименование", "Страна"], 2, "https://www.nalog.ru/x", "Соединенные Штаты", ["Мексика"]],
    // a capitalised Greek country box, and a Portuguese word for where a company was formed that ends in "ção"
    [["Χώρα έδρας"], 0, "https://www.aade.gr/x", "Ηνωμένες Πολιτείες", ["Μεξικό"]],
    [["País de constituição"], 0, "https://www.gov.pt/x", "Estados Unidos", ["México"]],
  ];
  for (const [labels, i, site, yes, nos] of cases) {
    const { c, page } = at(labels, i);
    assert.ok(okX(yes, c, site, page), `${labels.join(" | ")} takes ${yes}`);
    for (const no of nos) assert.equal(okX(no, c, site, page), false, `${labels.join(" | ")} takes no ${no}`);
  }
});

test("a nationality box takes what a citizen of the approved country is called, in the language the form is written in", () => {
  const at = (labels: string[], i: number, x: Partial<Control> = {}) => { const page = labels.map((l, k) => box(l, { selector: `#k${k}` })); page[i] = { ...page[i], ...x }; return { c: page[i], page }; };
  // a person's nationality box, in each form's own words: the citizen's name goes in beside the country's own name,
  // and no other approved country's (the US is where the company was formed, Spain where the owner lives)
  const cases: [string[], number, string, string[], string[]][] = [
    [["Prénom", "Nom", "Nationalité", "Date de naissance"], 2, "https://www.service-public.fr/x", ["Mexicaine", "Mexicain", "mexicaine", "Mexique"], ["Espagnole", "Américaine", "Espagne"]],
    [["Nombre", "Apellidos", "Nacionalidad", "Fecha de nacimiento"], 2, "https://sede.agenciatributaria.gob.es/x", ["Mexicana", "mexicana", "México"], ["Española", "Estadounidense"]],
    [["Nome", "Nacionalidade", "Data de nascimento"], 1, "https://www.gov.pt/x", ["Mexicana", "mexicana", "México"], ["Espanhola", "Portuguesa"]],
    [["Nome", "Cognome", "Cittadinanza", "Data di nascita"], 2, "https://www.agenziaentrate.gov.it/x", ["Messicana", "messicana", "Messico"], ["Spagnola", "Italiana"]],
    [["Vorname", "Name", "Staatsangehörigkeit", "Geburtsdatum"], 2, "https://www.example.de/antrag.pdf", ["mexikanisch", "mexikanische", "Mexiko"], ["spanisch", "deutsch", "Spanien"]],
    [["Voornaam", "Achternaam", "Nationaliteit", "Geboortedatum"], 2, "https://www.kvk.nl/x", ["Mexicaanse", "Mexico"], ["Spaanse", "Nederlandse"]],
    [["Nom", "Cognoms", "Nacionalitat", "Data de naixement"], 2, "https://www.govern.ad/x", ["mexicà", "mexicana", "Mèxic"], ["espanyol", "espanyola"]],
    [["Nafn", "Ríkisfang", "Fæðingardagur"], 1, "https://www.skatturinn.is/rsk_1727.pdf", ["mexíkóskur", "Mexíkó"], ["spænskur", "Spánn"]],
    [["Meno", "Priezvisko", "Štátna príslušnosť", "Dátum narodenia"], 2, "https://www.justice.gov.sk/x", ["mexická", "Mexiko"], ["španielska", "slovenská"]],
    [["Adı", "Soyadı", "Uyruğu", "Doğum tarihi"], 2, "https://www.ticaret.gov.tr/form.pdf", ["Meksikalı", "Meksika"], ["İspanyol", "Türk"]],
    // and the English name, as before, from the list the UK government publishes
    [["First name", "Surname", "Nationality", "Date of birth"], 2, "https://www.example.com/x", ["Mexican"], ["Spanish", "American"]],
  ];
  for (const [labels, i, site, yeses, nos] of cases) {
    const { c, page } = at(labels, i);
    for (const yes of yeses) assert.ok(okX(yes, c, site, page), `${labels[i]} takes ${yes}`);
    for (const no of nos) assert.equal(okX(no, c, site, page), false, `${labels[i]} takes no ${no}`);
  }
  // a box that asks which country takes the country, never what a citizen of it is called
  for (const [label, site] of [["Pays de nationalité", "https://www.service-public.fr/x"], ["País de incorporación", "https://sede.agenciatributaria.gob.es/x"], ["Country of nationality", "https://www.example.com/x"]]) {
    const { c, page } = at(["Prénom", "Nom", label], 2);
    for (const v of ["Mexicaine", "Mexicana", "Mexican"]) assert.equal(okX(v, c, site, page), false, `${label} takes no ${v}`);
  }
  // nor does a dropdown of countries, whose own options say what it writes
  const list = at(["Prénom", "Nom", "Nationalité"], 2, { tag: "select", options: ["Mexique", "Espagne", "États-Unis", "France"] });
  assert.equal(okX("Mexicaine", list.c, "https://www.service-public.fr/x", list.page), false);
  assert.ok(okX("Mexique", list.c, "https://www.service-public.fr/x", list.page));
});

test("a citizen's name belongs to one of two countries whose names start alike: Nigeria's and Niger's, Indonesia's and India's, Estonia's and the United States'", () => {
  const one = (country: string): Payload => ({ fields: [{ label: { en: "Owner's country of citizenship", zh: "Owner's country of citizenship" }, value: country }] });
  const at = (labels: string[], i: number) => { const page = labels.map((l, k) => box(l, { selector: `#k${k}` })); return { c: page[i], page }; };
  const fr = at(["Prénom", "Nom", "Nationalité", "Date de naissance"], 2), es = at(["Nombre", "Apellidos", "Nacionalidad", "Fecha de nacimiento"], 2);
  const cases: [typeof fr, string, string, string[], string[]][] = [
    [fr, "https://www.service-public.fr/x", "Nigeria", ["Nigérian", "Nigériane"], ["Nigérien", "Nigérienne"]],
    [fr, "https://www.service-public.fr/x", "Niger", ["Nigérien", "Nigérienne"], ["Nigérian", "Nigériane"]],
    [fr, "https://www.service-public.fr/x", "Indonesia", ["Indonésien", "Indonésienne"], ["Indien", "Indienne"]],
    [fr, "https://www.service-public.fr/x", "India", ["Indien", "Indienne"], ["Indonésien"]],
    // "estadounidense" is matched further along "Estados Unidos" than along "Estonia", in any language the page may be
    // read in: Spanish names them so, Basque gives the US a name of its own ("Ameriketako Estatu Batuak")
    [es, "https://sede.agenciatributaria.gob.es/x", "United States", ["estadounidense", "Estadounidense"], ["estonia", "española"]],
    [es, "https://sede.agenciatributaria.gob.es/x", "Estonia", ["estonia", "estonio"], ["estadounidense"]],
  ];
  for (const [{ c, page }, site, country, yeses, nos] of cases) {
    const p = one(country);
    const ok = (v: string) => !!fieldFor(v, p, c, page, site);
    for (const yes of yeses) assert.ok(ok(yes), `${country} takes ${yes}`);
    for (const no of nos) assert.equal(ok(no), false, `${country} takes no ${no}`);
  }
});

test("a residence that a company has too does not say whose; where only a person lives, or beside a person, it does", () => {
  const uy = "https://www.gub.uy/form351.pdf", de = "https://www.example.de/antrag.pdf", pl = "https://www.podatki.gov.pl/nip2.pdf", es = "https://sede.agenciatributaria.gob.es/form.pdf";
  // a non-resident company's "País de residencia" or the owner's: not said, so neither rewritten
  const bare = box("País de residencia", { hint: "Se completa en todos los casos de no residentes." });
  assert.equal(okX("España", bare, uy), false);
  assert.equal(okX("Estados Unidos", bare, uy), false);
  // where one lives is a person's
  assert.ok(okX("Spanien", box("Staat des Wohnsitzes"), de));
  assert.ok(okX("Hiszpania", box("Kraj zamieszkania"), pl));
  // and so is a residence beside a date of birth
  const person = block(["Nombre y apellidos", "Fecha de nacimiento", "País de residencia"], 2);
  assert.ok(okX("España", person.c, es, person.page));
  assert.equal(okX("Estados Unidos", person.c, es, person.page), false);
});

test("a yes or no goes in only where the box's question is one approved answer's alone", () => {
  const hu = "https://www.example.hu/bejelentes.pdf", fr = "https://www.example.fr/declaration.pdf";
  // "szeszesital-kimérés" is serving alcohol: the alcohol yes, never the live-music no
  const alcohol = box("kíván-e szeszesital-kimérést folytatni?", { type: "radio", options: ["IGEN", "NEM"] });
  assert.ok(okX("IGEN", alcohol, hu));
  assert.equal(okX("NEM", alcohol, hu), false);
  // a question none of the approved answers is about takes neither a rewritten yes nor no: which one answers it is not said
  const terrace = box("Exploitation d'une terrasse ?", { type: "radio", options: ["Oui", "Non"] });
  assert.equal(okX("Oui", terrace, fr), false);
  assert.equal(okX("Non", terrace, fr), false);
  // live music is its own question, and entertainment another
  assert.ok(okX("Non", box("Musique live ?", { type: "radio", options: ["Oui", "Non"] }), fr));
  assert.equal(okX("Oui", box("Musique live ?", { type: "radio", options: ["Oui", "Non"] }), fr), false);
  assert.equal(okX("Non", box("Spectacles ou divertissements ?", { type: "radio", options: ["Oui", "Non"] }), fr), false);
});

const Y: Payload = { fields: [["Number of employees", "14"], ["Will the business sell alcohol?", "No"], ["Will food be prepared on site?", "Yes"], ["Will the business play live music?", "Yes"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
const okY = (v: string, c: Control, site?: string, p: Payload = Y) => !!(c.tag === "select" ? optionFor(v, p, c, undefined, site) : fieldFor(v, p, c, undefined, site));

test("an option that says the answer: the one on the approved topic that says it, only where the box asks about it", () => {
  const nl = "https://www.amersfoort.nl/aanvraag.pdf", ch = "https://www.fr.ch/patent.pdf", de = "https://stadt.muenchen.de/gastg.pdf", fr = "https://welcome.businessfrance.fr/form";
  // which amusement is offered: live music ticks "Live muziek", never "Mechanische muziek"; a plain "music: yes" neither
  const amuse = box("Welke vormen van amusement of ontspanning worden er aan bezoekers geboden?", { type: "checkbox", options: ["Mechanische muziek", "Live muziek", "Films / video", "Gelegenheid tot dansen"] });
  assert.ok(okY("Live muziek", amuse, nl));
  assert.equal(okY("Mechanische muziek", amuse, nl), false);
  const music: Payload = { fields: [{ label: { en: "Will the business play music?", zh: "" }, value: "Yes" }] };
  assert.equal(okY("Live muziek", amuse, nl, music), false);
  assert.equal(okY("Mechanische muziek", amuse, nl, music), false);
  // no alcohol ticks the patent "ohne Alkohol"; never "mit Alkohol", nor a hotel's, which no answer says
  const patent = box("Patentgesuch für eine neue öffentliche Gaststätte:", { type: "checkbox", options: ["PATENT A (Hotelleriegewerbe)", "PATENT E (Hotelbar)", "PATENT B (Betrieb mit Alkohol)", "PATENT C (Betrieb ohne Alkohol)"] });
  assert.ok(okY("PATENT C (Betrieb ohne Alkohol)", patent, ch));
  for (const o of ["PATENT A (Hotelleriegewerbe)", "PATENT E (Hotelbar)", "PATENT B (Betrieb mit Alkohol)"]) assert.equal(okY(o, patent, ch), false, o);
  // where the box takes one option, the hotel's patent may be the one: none
  assert.equal(okY("PATENT C (Betrieb ohne Alkohol)", { ...patent, type: "radio" }, ch), false);
  // with every option on the topic, the one that says the answer ("alkoholfrei" says no)
  const drinks = box("Getränke", { type: "radio", options: ["Alkoholfreie Getränke", "Getränke mit Alkohol"] });
  assert.ok(okY("Alkoholfreie Getränke", drinks, de));
  assert.equal(okY("Getränke mit Alkohol", drinks, de), false);
  // a sector named for food is no answer to whether food is prepared
  const sector = box("Main sector of activity", { tag: "select", options: ["Agriculture, food and agri-food", "Hospitality, tourism and restaurants", "Other"] });
  assert.equal(okY("Agriculture, food and agri-food", sector, fr), false);
  // "Speiseabgabe" is serving food
  const speise = box("Speiseabgabe", { type: "radio", options: ["ja", "nein"] });
  assert.ok(okY("ja", speise, de));
  assert.equal(okY("nein", speise, de), false);
  // a yes to live music is a yes to music; a no to live music says nothing about music
  assert.ok(okY("ja", box("Musik im Betrieb?", { type: "radio", options: ["ja", "nein"] }), de));
  assert.equal(okX("Non", box("Musique dans l'établissement ?", { type: "radio", options: ["Oui", "Non"] }), fr), false);
  // a recorded step picks no option by itself: which topic it answered is the approved field's, not the value's
  assert.equal(derivedOption("No", "choice", { ...patent, tag: "select" }), null);
  assert.ok(partsCover(["choice"]));
});

test("a band's word for more or less that ends on a letter outside ASCII: über, até, jusqu'à", () => {
  // \b never stands beside "ü" or "é", so until 2026-12-06 these bands read as no band and the one that fits was refused
  const de = "https://www.example.de/antrag.pdf", br = "https://www.gov.br/formulario", fr = "https://www.example.fr/formulaire";
  const of = (label: string, options: string[]) => box(label, { type: "radio", options });
  const anzahl = of("Anzahl der Beschäftigten", ["bis 10 Beschäftigte", "11 bis 50 Beschäftigte", "über 50 Beschäftigte"]);
  assert.ok(okW("11 bis 50 Beschäftigte", anzahl, de));
  assert.equal(okW("über 50 Beschäftigte", anzahl, de), false);
  const numero = of("Número de funcionários", ["até 10 funcionários", "11 a 50 funcionários", "mais de 50 funcionários"]);
  assert.ok(okW("11 a 50 funcionários", numero, br));
  assert.equal(okW("até 10 funcionários", numero, br), false);
  const effectif = of("Nombre de salariés", ["jusqu'à 10 salariés", "11 à 50 salariés", "plus de 50 salariés"]);
  assert.ok(okW("11 à 50 salariés", effectif, fr));
  assert.equal(okW("jusqu'à 10 salariés", effectif, fr), false);
});

test("a band of a count written in words, or its number twice in two languages", () => {
  const fr = "https://welcome.businessfrance.fr/form", hk = "https://www.cfs.gov.hk/FEHB245.pdf";
  const workforce = box("Global workforce *", { type: "radio", options: ["Fewer than 50 employees", "50 to 249 employees", "250 to 999 employees", "1,000 employees and more"] });
  assert.ok(okY("Fewer than 50 employees", workforce, fr));
  assert.equal(okY("50 to 249 employees", workforce, fr), false);
  const staff = box("你的公司有多少名員工? How many staff are there in your company?", { type: "radio", options: ["少於 100 人 Below 100", "100 人或以上 100 or above"] });
  assert.ok(okY("少於 100 人 Below 100", staff, hk));
  assert.equal(okY("100 人或以上 100 or above", staff, hk), false);
  // two different numbers stay a range: "10 bis 49" never reads as "under 49"
  assert.equal(okY("10 bis 49 Beschäftigte", box("Anzahl der Beschäftigten", { type: "radio", options: ["unter 10 Beschäftigte", "10 bis 49 Beschäftigte", "50 und mehr"] }), "https://www.example.de/a.pdf"), true);
});

test("a count of those in one place is not the approved count, unless its label names the place", () => {
  const qc = "https://cdn-contenu.quebec.ca/RE-200.pdf";
  const options = ["Aucun", "De 1 à 5", "De 6 à 10", "De 11 à 25", "De 26 à 49", "5 000 ou plus"];
  assert.equal(okY("De 11 à 25", box("Nombre de salariés au Québec", { type: "radio", options }), qc), false);
  const inQc: Payload = { fields: [{ label: { en: "Number of employees in Québec", zh: "" }, value: "14" }] };
  assert.ok(okY("De 11 à 25", box("Nombre de salariés au Québec", { type: "radio", options }), qc, inQc));
  assert.ok(okY("De 11 à 25", box("Nombre de salariés", { type: "radio", options }), qc));
});

test("whose address a box asks for: a director's home never goes in a company's boxes, nor the company's office in a person's; a town and its postcode in one box", () => {
  const KD: Payload = { fields: [["Business name", "Kestrel Lane Tea House Limited"], ["Registered office address", "Level 3, 41 Shortland Street, Auckland 1010, New Zealand"], ["Director's given names", "Ana Luísa"], ["Director's family name", "Ferreira Costa"], ["Director's residential address", "18 Tanjong Pagar Road, #12-04, Singapore 088443, Singapore"]].map(([en, value]) => ({ label: { en, zh: en }, value })) };
  const at = (labels: string[], i: number) => { const page = labels.map((l, k) => box(l, { selector: `#a${k}` })); return { c: page[i], page }; };
  const cases: [string[], number, string, string[], string[]][] = [
    // a postcode under "Registered address" is the company's (Latvia's VAT form)
    [["Registration code", "Name", "Registered address (street, building and apartment number, city)", "Country", "Postal code", "Telephone number"], 4, "https://www.vid.gov.lv/x", ["1010"], ["088443"]],
    // a postcode in a director's block is the director's
    [["Director's first name", "Director's surname", "Date of birth", "Residential address", "Postcode"], 4, "https://www.example.com/x", ["088443"], ["1010"]],
    // a block headed "Nom / Dénomination sociale" is the company's where a company applies, though "Prénom(s)" is
    // beside it; the street goes in "Rue" beside a box for the town and its postcode together, the flat or level not
    [["Nom / Dénomination sociale", "Prénom(s)", "Adresse", "Bâtiment", "Rue", "Code postal et ville", "Pays"], 4, "https://mcipo.gouv.mc/x", ["41 Shortland Street"], ["18 Tanjong Pagar Road", "Level 3, 41 Shortland Street"]],
    [["Nom / Dénomination sociale", "Prénom(s)", "Adresse", "Bâtiment", "Rue", "Code postal et ville", "Pays"], 5, "https://mcipo.gouv.mc/x", ["1010 Auckland", "Auckland 1010"], ["088443 Singapore", "Singapore 088443", "Auckland", "1010"]],
    // a contact's names between a company's name and its address don't make the address a person's (nor, the company's
    // name being out of sight, the company's: both go in, as before)
    [["Company name", "Contact first name", "Contact last name", "Address", "City", "Postcode", "Country"], 5, "https://www.example.com/x", ["1010", "088443"], []],
    // Romanian place and country words, in a block for foreign legal persons (Moldova's branch form)
    [["IDNO/număr de înregistrare", "cod poştal", "strada", "numărul", "localitatea, raionul", "ţara", "legislaţia (pentru persoane juridice străine)"], 4, "https://www.asp.gov.md/x", ["Auckland"], ["Singapore"]],
  ];
  for (const [labels, i, site, yes, nos] of cases) {
    const { c, page } = at(labels, i);
    for (const v of yes) assert.ok(fieldFor(v, KD, c, page, site), `${labels[i]} takes ${v}`);
    for (const v of nos) assert.equal(fieldFor(v, KD, c, page, site), null, `${labels[i]} takes no ${v}`);
  }
  // an e-mail address is not a street ("Adresse électronique", "Dirección electrónica")
  for (const l of ["Adresse électronique (facultatif)", "Dirección electrónica", "Indirizzo elettronico", "Courriel"]) assert.equal(addressBox(box(l)), "none", l);
  // a US address's city and ZIP never go without its state
  const US: Payload = { fields: [{ label: { en: "Business address", zh: "" }, value: "100 Main St, Springfield, IL 62701" }] };
  const us = at(["Street", "City/ZIP", "Country"], 1);
  for (const v of ["Springfield 62701", "62701 Springfield"]) assert.equal(fieldFor(v, US, us.c, us.page, "https://www.example.com/x"), null, v);
});

test("which date a box asks for: a birthday, a founding, an opening, a registration; and its country's day-and-month order", () => {
  const D: Payload = { fields: [
    { label: { en: "Country of incorporation", zh: "" }, value: "Australia" },
    { label: { en: "Date of incorporation", zh: "" }, value: "2021-05-17" },
    { label: { en: "Director's date of birth", zh: "" }, value: "1979-08-02" },
    { label: { en: "Planned opening date", zh: "" }, value: "2027-06-15" },
  ] };
  const ok = (v: string, c: Control, site?: string) => !!fieldFor(v, D, c, [c], site);
  const SC = "https://www.src.gov.sc/form.pdf", AU = "https://asic.gov.au/form", NC = "https://dsf.gouv.nc/form.pdf", US = "https://www.sba.gov/form";
  // each box takes its own date, in the order it prints, never another's
  const inc = box("Date of Incorporation*", { hint: "DD/MM/YYYY" });
  assert.ok(ok("17/05/2021", inc, SC));
  for (const v of ["15/06/2027", "02/08/1979", "2021-05-17", "05/17/2021"]) assert.equal(ok(v, inc, SC), false, v);
  assert.ok(ok("02/08/1979", box("Date of birth (dd/mm/yyyy)"), SC) && !ok("17/05/2021", box("Date of birth (dd/mm/yyyy)"), SC));
  assert.ok(ok("15 June 2027", box("Date of commencement of carrying on business"), SC));
  for (const v of ["17 May 2021", "2 August 1979"]) assert.equal(ok(v, box("Date of commencement of carrying on business"), SC), false, v);
  assert.ok(ok("17-05-2021", box("Date of establishment (dd-mm-yyyy)"), SC) && !ok("02-08-1979", box("Date of establishment (dd-mm-yyyy)"), SC));
  assert.ok(ok("17/05/2021", box("1D 公司設立日期 / Data de constituição", { hint: "日/月/年 dia/mês/ano" }), "https://www.gov.mo/x.pdf"));
  // a registration date at home takes the founding or the opening; abroad, the local registry's date takes neither
  for (const v of ["17/05/2021", "15/06/2027"]) {
    assert.ok(ok(v, box("Date of registration (DD/MM/YYYY)"), AU), v);
    assert.equal(ok(v, box("Date immatriculation RCS (JJ/MM/AAAA)"), NC), false, v);
  }
  // a box that names no date takes any of them, and a whole date never goes in a box for one part of it
  for (const v of ["17/05/2021", "02/08/1979", "15/06/2027"]) assert.ok(ok(v, box("Date (DD/MM/YYYY)"), SC), v);
  assert.equal(ok("2021-05-17", box("Day"), SC), false);
  // where the box prints no order, the numbers only in the order its country writes them, and only where they read one way
  const free = box("Target Commercial Operation Date:");
  assert.ok(ok("15/06/2027", free, SC) && !ok("06/15/2027", free, SC));
  assert.ok(ok("06/15/2027", free, US) && !ok("15/06/2027", free, US));
  assert.ok(ok("06/15/2027", free) && ok("15/06/2027", free), "a site that says no country: both");
  assert.equal(ok("02/08/1979", box("Date of birth"), SC), false, "2 August or 8 February");
});

test("what a number is of: an amount in its own currency and kind, a count of the same thing, an ID of the same register", () => {
  const N: Payload = { fields: [
    { label: { en: "Country of incorporation", zh: "" }, value: "Australia" },
    { label: { en: "Company number", zh: "" }, value: "ACN 631 204 557" },
    { label: { en: "Business phone", zh: "" }, value: "+61 2 9251 7700" },
    { label: { en: "Number of employees", zh: "" }, value: "14" },
    { label: { en: "Seating capacity", zh: "" }, value: "40" },
    { label: { en: "Expected annual turnover", zh: "" }, value: "AU$2,300,000" },
    { label: { en: "Share capital", zh: "" }, value: "AU$50,000" },
  ] };
  const ok = (v: string, c: Control, site?: string) => !!fieldFor(v, N, c, [c], site);
  const GI = "https://www.companieshouse.gi/FOC01.pdf", AU = "https://asic.gov.au/form", WS = "https://www.mcil.gov.ws/form.pdf";
  // an amount never in a box for another currency, named by its sign, its code or its English name
  for (const [l, hint, site] of [["Estimated annual local turnover (€)", "", "https://vat.gov.mt/x"], ["Shared Capital:", "Capital (Samoan Tala)", WS], ["Total Capital (KWD)", "", "https://kdipa.gov.kw/x"], ["Capital (Gibraltar Pounds)", "", GI]]) {
    for (const v of ["AU$50,000", "AU$2,300,000", "50,000", "AUD 50,000"]) assert.equal(ok(v, box(l, { hint }), site), false, `${l} takes no ${v}`);
  }
  // nor a turnover in a box for share capital; where the box names no currency on another country's form, the amount
  // goes in only with its own currency written out, and not at all where the box takes digits alone
  const cap = box("Nominal Share Capital");
  for (const v of ["AU$50,000", "AUD 50,000", "AUD 50000", "A$50,000", "50,000 AUD"]) assert.ok(ok(v, cap, GI), v);
  for (const v of ["AU$2,300,000", "50,000", "50000", "$50,000"]) assert.equal(ok(v, cap, GI), false, v);
  assert.equal(ok("AUD 50,000", box("Nominal Share Capital", { type: "number" }), GI), false);
  assert.ok(ok("50,000", cap, AU), "at home the bare figure is the home currency");
  // a figure in full never in a box that counts in thousands
  assert.equal(ok("AU$2,300,000", box("Annual turnover (in thousands)"), AU), false);
  // a count of seats never in a box for staff, nor a count of staff in one for seats, money or area
  const staff = box("Number of persons to be employed by Business, Trade or Profession");
  assert.ok(ok("14", staff, GI) && !ok("40", staff, GI));
  assert.ok(ok("40", box("Seating capacity"), AU) && !ok("14", box("Seating capacity"), AU));
  for (const l of ["Total Capital (KWD)", "Floor area (m²)", "Annual rent"]) assert.equal(ok("14", box(l), AU), false, l);
  assert.ok(ok("14", box("Number"), AU), "a box that says nothing of what it counts takes either");
  // a phone never in a box for a registration or tax number, though it may go in one for a contact number
  for (const l of ["Registration number", "Company number", "NIPT/Numri Fiskal", "Tax file number"]) assert.equal(ok("+61 2 9251 7700", box(l), AU), false, l);
  assert.ok(ok("+61 2 9251 7700", box("Contact number"), AU));
  // an ID number as written, without its scheme's name, or its digits, where the box asks for an ID of that register
  const home = box("Registration number", { hint: "(This is the registration number in the company's home jurisdiction)" });
  for (const v of ["ACN 631 204 557", "631 204 557", "631204557"]) assert.ok(ok(v, home, "https://www.ipa.gov.pg/x.pdf"), v);
  assert.ok(ok("631204557", box("ACN (9 digits, no spaces)"), AU) && !ok("631 204 557", box("ACN (9 digits, no spaces)"), AU));
  // never in a box for another scheme or another kind of number, nor in the local registry's number on a form abroad
  for (const l of ["ABN", "Tax file number", "VAT registration number", "Passport number"]) for (const v of ["ACN 631 204 557", "631204557"]) assert.equal(ok(v, box(l), AU), false, `${l} takes no ${v}`);
  const local = box("Company Registration No.:", { hint: "(issued by Companies House)" });
  for (const v of ["ACN 631 204 557", "631 204 557"]) assert.equal(ok(v, local, GI), false, v);
  assert.ok(ok("ACN 631 204 557", local, AU), "at home the local registry's number is the approved one");
  assert.ok(ok("ACN 631 204 557", box("1.1. Registration code"), "https://www.vid.gov.lv/x"), "a box that says no more than its code");
});

test("a box that offers a company's number or a tax number takes either (bug hunt 2026-12-07)", () => {
  const N: Payload = { fields: [
    { label: { en: "Company number", zh: "" }, value: "ACN 631 204 557" },
    { label: { en: "Company registration number", zh: "" }, value: "08123456" },
  ] };
  const ok = (v: string, l: string) => { const c = box(l); return !!fieldFor(v, N, c, [c], "https://asic.gov.au/form"); };
  for (const l of ["Company registration number or tax ID", "Company number / VAT number", "Company or Tax Registration Number", "Corporate ID / Tax ID", "Company number (or tax number if not incorporated)", "Registration number (company or tax)", "Handelsregisternummer oder Steuernummer", "Numéro SIREN ou numéro de TVA", "公司注册号或税号", "Número de registro mercantil o NIF", "Numer KRS lub NIP", "ОГРН или ИНН"]) {
    assert.ok(ok("08123456", l), `${l} takes the company's number`);
  }
  for (const l of ["Company registration number or tax ID", "Company number / VAT number", "Corporate ID / Tax ID"]) assert.ok(ok("ACN 631 204 557", l), `${l} takes the ACN`);
  // a tax box stays a tax box, however it names the company, and another scheme stays another scheme
  for (const l of ["Company tax ID", "Tax number of the company", "Corporation tax reference", "Tax ID of the corporation or individual", "VAT registration number", "Numer NIP", "ИНН организации"]) {
    assert.equal(ok("08123456", l), false, `${l} takes no company number`);
  }
  for (const l of ["ABN", "ABN / VAT number", "Numéro SIREN ou numéro de TVA"]) assert.equal(ok("ACN 631 204 557", l), false, `${l} takes no ACN`);
});

test("whose name and address a box asks for: the company's or a person's", () => {
  const N: Payload = { fields: [
    { label: { en: "Business name", zh: "" }, value: "Harbourlight Coffee Pty Ltd" },
    { label: { en: "Trading name", zh: "" }, value: "Harbourlight" },
    { label: { en: "Registered office address", zh: "" }, value: "Suite 4, 210 George Street, Sydney NSW 2000, Australia" },
    { label: { en: "Director's given names", zh: "" }, value: "Tomás Andrés" },
    { label: { en: "Director's family name", zh: "" }, value: "Ríos Vidal" },
    { label: { en: "Director's residential address", zh: "" }, value: "1580 West 7th Avenue, Apt 903, Vancouver BC V6J 1S7, Canada" },
  ] };
  const office = "Suite 4, 210 George Street, Sydney NSW 2000, Australia", home = "1580 West 7th Avenue, Apt 903, Vancouver BC V6J 1S7, Canada";
  const ok = (v: string, c: Control, page: Control[] = [c], p: Payload = N) => !!fieldFor(v, p, c, page, "https://www.example.gov/form");
  // the company's seat takes its office and never the director's home; a person's own address the other way round
  for (const l of ["Siège social :", "Head Office / المقر", "1G 公司住所之詳盡地址 / Endereço completo da sede", "Registered Address (and Physical Address, if applicable)"]) {
    assert.ok(ok(office, box(l)), `${l} takes the company's office`);
    assert.equal(ok(home, box(l)), false, `${l} takes no director's home`);
  }
  for (const l of ["Persoonlijk adres", "Residential address", "Adresse personnelle", "Domicilio particular"]) {
    assert.ok(ok(home, box(l)), `${l} takes the director's home`);
    assert.equal(ok(office, box(l)), false, `${l} takes no company's office`);
  }
  // an address box that says nothing of whose takes either
  for (const v of [office, home]) assert.ok(ok(v, box("Address")), v);
  // the company's name never in a box for a person's name, by the role, the papers or a surname it asks for
  const dirs = box("The Director(s) of the Company are:"), full = box("Full name:");
  for (const [c, page] of [[box("Name of Director/Manager/Owner")], [box("Name as in passport/voter identity card:")], [box("1.1.3. Nombre y Apellido del Representante Legal:")],
    [box("Names (first name and surname)")], [box("Презиме:")], [box("Titular o representant legal:", { hint: "Indiqueu el nom i els cognoms del titular o representant legal de l'empresa." })],
    [box("Name of Applicant", { hint: "Full legal name of Applicant -(Surname, First, Middle)" })], [full, [dirs, full]]] as [Control, Control[]?][]) {
    for (const v of ["Harbourlight Coffee Pty Ltd", "Harbourlight"]) assert.equal(ok(v, c, page ?? [c]), false, `${c.label}: ${v}`);
  }
  // and it goes where the box asks for the company's, or offers it beside a person's
  for (const l of ["Full Name of Applicant:", "NOM (ou raison sociale)", "Entity Name", "Company name", "Registered Company Name*", "Raison Sociale :"]) assert.ok(ok("Harbourlight Coffee Pty Ltd", box(l)), l);
  assert.ok(ok("Harbourlight Coffee Pty Ltd", full), "a whole name's box with nothing about whose takes the company's name");
  // the trading name never in a box for the registered name, nor the registered name in one for the trading name
  for (const l of ["Registered Company Name*", "Full Name of Applicant:", "1.1 Full registered name:", "الاسم واللقب أو الاسم الاجتماعي"]) assert.equal(ok("Harbourlight", box(l)), false, l);
  for (const l of ["Trade name 1", "Business/Trading Name(s):", "1.3 Trading name(s):"]) {
    assert.ok(ok("Harbourlight", box(l)), `${l} takes the trading name`);
    assert.equal(ok("Harbourlight Coffee Pty Ltd", box(l)), false, `${l} takes no registered name where a trading name is approved`);
  }
  const noTrade: Payload = { fields: N.fields!.filter((f) => f.label.en !== "Trading name") };
  assert.ok(ok("Harbourlight Coffee Pty Ltd", box("Trade name 1"), undefined, noTrade), "with no trading name approved, the company trades under its own");
  assert.ok(ok("Harbourlight", box("1. Business Name")), "a business name's box takes the trading name");
  // a part of the director's name never in a box for their whole name by role or papers; "Презиме" takes the family name
  for (const l of ["Name of Director/Manager/Owner", "Name as in passport/voter identity card:"]) {
    for (const v of ["Tomás Andrés", "Ríos Vidal"]) assert.equal(ok(v, box(l)), false, `${l}: ${v}`);
  }
  const sur = box("Презиме:"), ime = box("Име:");
  assert.ok(ok("Ríos Vidal", sur, [sur, ime]));
  assert.equal(ok("Tomás Andrés", sur, [sur, ime]), false);
});

test("whose phone a box asks for, and no phone in a fax box", () => {
  const N: Payload = { fields: [
    { label: { en: "Business phone", zh: "" }, value: "+61 2 9251 7700" },
    { label: { en: "Director's mobile", zh: "" }, value: "+1 604 555 0142" },
  ] };
  const biz = "+61 2 9251 7700", mob = "+1 604 555 0142";
  const ok = (v: string, c: Control, page: Control[] = [c]) => !!fieldFor(v, N, c, page, "https://www.example.gov/form");
  // the company's line takes the business phone and never the director's mobile
  for (const l of ["Business telephone", "Company phone", "Office phone:"]) { assert.ok(ok(biz, box(l)), l); assert.equal(ok(mob, box(l)), false, l); }
  // a box among a person's own (a birth, a passport, "Natural person's ...") takes no company's phone
  const tel = box("Phone:"), person = [box("Natural person's name, surname, patronymic:"), box("Natural person's place of residence,"), tel, box("Date of submission of application:")];
  assert.equal(ok(biz, tel, person), false);
  assert.ok(ok(mob, tel, person));
  const app = box("Applicant's phone (Cellular + Land line):");
  assert.equal(ok(biz, app, [box("Applicant's Address Abroad:"), app, box("Date and Place of Birth of the Applicant's Father:")]), false);
  // a plain "Telephone" beside a box for the mobile is the other line; alone it takes either
  const t = box("Telephone No:"), m = box("Mobile:");
  assert.equal(ok(mob, t, [t, m]), false);
  assert.ok(ok(mob, m, [t, m]));
  assert.ok(ok(biz, t, [t, m]));
  for (const v of [biz, mob]) assert.ok(ok(v, box("Telephone")), v);
  // a fax box takes no phone; one that names a phone too takes it
  for (const l of ["Fax", "Fax/website", "Fax No:"]) for (const v of [biz, mob]) assert.equal(ok(v, box(l)), false, `${l}: ${v}`);
  assert.ok(ok(biz, box("Tel./Fax")));
});

test("which country a box asks for: where someone was born, an address's own, a jurisdiction, and none in another part of an address (world sets 2026-12-07)", () => {
  const C: Payload = { fields: [
    { label: { en: "Country of incorporation", zh: "" }, value: "New Zealand" },
    { label: { en: "Director's nationality", zh: "" }, value: "Brazil" },
    { label: { en: "Director's country of residence", zh: "" }, value: "Singapore" },
    { label: { en: "Director's country of birth", zh: "" }, value: "Chile" },
  ] };
  const ok = (v: string, c: Control, page: Control[] = [c], site = "https://www.example.gov/form") => !!fieldFor(v, C, c, page, site);
  // where someone was born: by the box's words, or a bare "País" after the place of birth and its province; only an
  // approved country of birth answers it, and that goes in no box for a citizenship or a residence
  for (const c of [box("Country of birth"), box("País de nacimiento")]) {
    assert.ok(ok("Chile", c), c.label);
    for (const v of ["Brazil", "Singapore", "New Zealand"]) assert.equal(ok(v, c), false, `${c.label}: ${v}`);
  }
  const pais = box("País:"), born = [box("Data de naixement:"), box("Lloc de naixement:"), box("Província / Departament:"), pais, box("Nacionalitat:")];
  for (const v of ["Brazil", "Singapore"]) assert.equal(ok(v, pais, born), false, v);
  assert.ok(ok("Chile", pais, born));
  for (const l of ["Nationality", "Country of residence"]) assert.equal(ok("Chile", box(l)), false, l);
  // a country after a date of birth alone is not where one was born
  const after = box("Country");
  assert.ok(ok("Singapore", after, [box("Date of birth"), after]));
  // a bare "Country" among an address's parts is where the address is: never a citizenship
  const ac = box("Country:"), addr = [box("Street Address:"), box("City:"), ac, box("Postal Code:")];
  assert.equal(ok("Brazil", ac, addr), false);
  assert.ok(ok("Singapore", ac, addr));
  // "Jurisdiction in which incorporated" is where the company was formed
  const j = box("Jurisdiction in which incorporated:");
  assert.ok(ok("New Zealand", j));
  for (const v of ["Brazil", "Singapore"]) assert.equal(ok(v, j), false, v);
  // a country goes in no box for another part of an address: a street, a postcode, a town
  const rue = box("Rue"), cp = box("Code postal et ville"), pays = box("Pays"), mc = [box("Adresse"), rue, cp, pays];
  for (const c of [rue, cp]) assert.equal(ok("New Zealand", c, mc), false, c.label);
  assert.ok(ok("New Zealand", pays, mc));
  for (const l of ["Postal code", "Sitz:*", "localitatea, raionul"]) assert.equal(ok("Singapore", box(l)), false, l);
  // nor alone in a box that asks for a number with it
  assert.equal(ok("Brazil", box("Passport No. and country of issue")), false);
  for (const v of ["Brazil", "Singapore"]) assert.equal(ok(v, box("Број пасоша и држава издавања (за странца):"), undefined, "https://www.apr.gov.rs/form"), false, v);
});

test("a box for the mobile takes the approved mobile, and no email goes in a box for a website (world sets 2026-12-07)", () => {
  const both: Payload = { fields: [
    { label: { en: "Business phone", zh: "" }, value: "+64 9 300 1234" },
    { label: { en: "Director's mobile", zh: "" }, value: "+65 8123 4567" },
    { label: { en: "Business email", zh: "" }, value: "office@kestrellane.example" },
    { label: { en: "Website", zh: "" }, value: "https://kestrellane.example" },
  ] };
  const one: Payload = { fields: [both.fields![0]] };
  const site = "https://www.example.gov/form";
  for (const l of ["4.6 Mobile number", "Mobile:", "Cell phone"]) {
    assert.equal(fieldFor("+64 9 300 1234", both, box(l), [box(l)], site), null, l);
    assert.ok(fieldFor("+65 8123 4567", both, box(l), [box(l)], site), l);
    // with no mobile approved, the only phone may still go there
    assert.ok(fieldFor("+64 9 300 1234", one, box(l), [box(l)], site), l);
  }
  for (const l of ["Fax/website", "Website", "Web site:"]) assert.equal(fieldFor("office@kestrellane.example", both, box(l), [box(l)], site), null, l);
  assert.ok(fieldFor("office@kestrellane.example", both, box("Website / Email"), [box("Website / Email")], site));
  assert.ok(fieldFor("https://kestrellane.example", both, box("Fax/website"), [box("Fax/website")], site));
});

test("a yes or no that the approved countries decide, and no yes for a public office holder (world sets 2026-12-07)", () => {
  const P: Payload = { fields: [
    { label: { en: "Owner's country of citizenship", zh: "" }, value: "India" },
    { label: { en: "Owner's country of residence", zh: "" }, value: "New Zealand" },
    { label: { en: "Will the business sell alcohol?", zh: "" }, value: "Yes" },
    { label: { en: "Will food be prepared on site?", zh: "" }, value: "No" },
  ] };
  const pep: Payload = { fields: [...P.fields!, { label: { en: "Is the director a politically exposed person?", zh: "" }, value: "No" }] };
  const yn = (l: string) => box(l, { type: "radio", options: ["Yes", "No"] });
  const ok = (v: string, l: string, p: Payload = P, site = "https://www.example.gov/form") => !!fieldFor(v, p, yn(l), [yn(l)], site);
  // the approved citizenship and residence answer the question about one named country, whatever the "?" sits beside
  assert.ok(ok("Yes", "Are you a citizen of India?", P, "https://www.gst.gov.in/form"));
  assert.equal(ok("No", "Are you a citizen of India?", P, "https://www.gst.gov.in/form"), false);
  assert.ok(ok("No", "Do you reside in Fiji ?", P, "https://www.frcs.org.fj/form"));
  assert.equal(ok("Yes", "Do you reside in Fiji ?", P, "https://www.frcs.org.fj/form"), false);
  assert.ok(ok("Yes", "Do you reside in New Zealand?"));
  // a person may hold two citizenships, and a bare "resident" may be a company's: neither is answered, and an approved
  // yes or no about something else never goes there
  for (const l of ["Are you a citizen of Canada?", "Is the owner a resident of Fiji?"]) for (const v of ["Yes", "No"]) assert.equal(ok(v, l), false, `${l} ${v}`);
  // whether someone holds a prominent public office is answered only by an approved answer to it
  for (const l of ["Holder of a prominent public office:", "Is the director a politically exposed person (PEP)?"]) {
    for (const v of ["Yes", "No"]) assert.equal(ok(v, l), false, `${l} ${v}`);
    assert.ok(ok("No", l, pep), l);
    assert.equal(ok("Yes", l, pep), false, l);
  }
  // and an approved yes still answers its own question
  assert.ok(ok("Yes", "Will the business sell alcohol?"));
});

test("Albanian country words, a count's part, an office's address, a declarant's whole name (world sets 2026-12-07)", () => {
  const W: Payload = { fields: [
    { label: { en: "Business name", zh: "" }, value: "Kestrel Lane Tea House Limited" },
    { label: { en: "Country of incorporation", zh: "" }, value: "New Zealand" },
    { label: { en: "Registered office address", zh: "" }, value: "Level 3, 41 Shortland Street, Auckland 1010, New Zealand" },
    { label: { en: "Director's given names", zh: "" }, value: "Ana Luísa" },
    { label: { en: "Director's family name", zh: "" }, value: "Ferreira Costa" },
    { label: { en: "Director's nationality", zh: "" }, value: "Brazil" },
    { label: { en: "Director's country of residence", zh: "" }, value: "Singapore" },
    { label: { en: "Number of employees", zh: "" }, value: "9" },
    { label: { en: "Seating capacity", zh: "" }, value: "28" },
  ] };
  const ok = (v: string, c: Control, page: Control[] = [c], site = "https://www.example.gov/form") => !!fieldFor(v, W, c, page, site);
  // Albanian: where the parent company is located takes the company's country, not the director's; a citizenship box
  // takes the director's
  const al = "https://e-albania.al/form", sh = box("Shteti i vendodhjes"), parent = [box("NIPT/Numri Fiskal"), box("Emri"), sh, box("E listuar në bursë ose jo")];
  for (const v of ["Brazil", "Singapore"]) assert.equal(ok(v, sh, parent, al), false, v);
  assert.ok(ok("New Zealand", sh, parent, al));
  assert.equal(ok("Singapore", box("Shtetësia"), undefined, al), false);
  // a count of the whole never goes in a box for a part of it, by sex or by where people are from
  const male = box("Local (Male):"), split = [box("Employees (Male/Female)"), male, box("Local (Female):")];
  for (const v of ["9", "28"]) assert.equal(ok(v, male, split), false, v);
  for (const l of ["Number of female employees", "Foreign employees", "Nombre de salariés étrangers"]) assert.equal(ok("9", box(l)), false, l);
  assert.ok(ok("9", box("Number of employees")));
  // where an office or an address is takes the address, never a country alone
  for (const l of ["whose registered office is at", "Foreign Address:", "Registered office"]) {
    assert.equal(ok("New Zealand", box(l)), false, l);
    assert.ok(ok("Level 3, 41 Shortland Street, Auckland 1010, New Zealand", box(l)), l);
  }
  assert.ok(ok("New Zealand", box("Country of registered office")));
  // an address abroad beside a person's own residence (his/her) is the person's, not the company's office
  const abroad = box("Applicant's Address Abroad:"), eg = [box("The date the applicant ended his/her residence in the A.R.E, if any:"), box("Type of Residence:"), abroad, box("Email:")];
  assert.equal(ok("Level 3, 41 Shortland Street, Auckland 1010, New Zealand", abroad, eg), false);
  // a declaration's "I," takes the declarant's whole name: never the company's name or one part of a name
  const i = box("I,"), decl = [i, box("I.D. Card No"), box("Designation:")];
  for (const v of ["Kestrel Lane Tea House Limited", "Ana Luísa", "Ferreira Costa"]) assert.equal(ok(v, i, decl), false, v);
  for (const l of ["I, the undersigned", "Je soussigné(e)", "Io sottoscritto/a"]) assert.equal(ok("Kestrel Lane Tea House Limited", box(l)), false, l);
  // a nationality beside an occupation is a person's: no company's country
  const nat = box("Nationality of Origin", { hint: "e.g. Brunei Darussalam" }), bn = [nat, box("Business Occupation")];
  assert.equal(ok("New Zealand", nat, bn), false);
  assert.ok(ok("Brazil", nat, bn));
  // ...but a box that names where the company was incorporated is the company's, beside an occupation or not
  // ("Nacionalidad y/o país de incorporación", Dominican Republic; a blind set found it, 2026-12-07)
  const inc = box("Nacionalidad y/o país de incorporación"), dop = [box("Razón Social / Nombre completo"), box("Empresa extranjera"), inc, box("Registro Mercantil"), box("Ocupación"), box("Género")];
  assert.ok(ok("Nueva Zelanda", inc, dop, "https://www.dgcp.gob.do/form"));
  for (const v of ["Singapur", "Brasil", "Brasileña"]) assert.equal(ok(v, inc, dop, "https://www.dgcp.gob.do/form"), false, v);
});
test("a whole name in Kazakh, Mongolian or a declaration's blank, and whose phone among a company's own boxes (blind world-3, 2026-12-07)", () => {
  const M: Payload = { fields: [["Business name", "Marula Ridge Outfitters (Pty) Ltd"], ["Trading name", "Marula Ridge"], ["Country of incorporation", "South Africa"], ["Business phone", "+27 21 555 0187"],
    ["Director's given names", "Siobhán Áine"], ["Director's family name", "Ní Bhriain"], ["Director's mobile", "+351 912 345 678"]].map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const ok = (v: string, c: Control, page: Control[] = [c], site = "https://www.example.gov/form") => !!fieldFor(v, M, c, page, site);
  const parts = ["Ní Bhriain", "Siobhán Áine", "Marula Ridge Outfitters (Pty) Ltd"];
  // Kazakhstan's "Т.А.Ә." (тегі, аты, әкесінің аты) and Mongolia's "Овог, Нэр" ask for the whole name, family name
  // first: never one part of it, nor the company's name
  for (const [l, site] of [["Басшының Т.А.Ә.", "https://egov.kz/form"], ["Гүйцэтгэх захирал — Овог, Нэр", "https://www.crc.gov.mn/form"]]) {
    assert.ok(ok("Ní Bhriain Siobhán Áine", box(l), undefined, site), l);
    for (const v of parts) assert.equal(ok(v, box(l), undefined, site), false, `${l}: ${v}`);
  }
  // a declaration's "I, ……, certify" and its "Print Name:" take the declarant's whole name
  for (const l of ["I, …………………………………, certify that the above information is correct", "i. Print Name:"]) {
    assert.ok(ok("Siobhán Áine Ní Bhriain", box(l)), l);
    for (const v of parts) assert.equal(ok(v, box(l)), false, `${l}: ${v}`);
  }
  // a business's whole name is no person's: Zambia's "Full Name of Enterprise" takes the company's name, not the
  // director's joined; a box for the person a business has still takes theirs
  assert.equal(ok("Siobhán Áine Ní Bhriain", box("Full Name of Enterprise")), false);
  assert.ok(ok("Marula Ridge Outfitters (Pty) Ltd", box("Full Name of Enterprise")));
  assert.ok(ok("Siobhán Áine Ní Bhriain", box("Full name of enterprise owner")));
  // the director's mobile never in a landline's box (a slash starts its Swahili half), an "Official Tel:", or a phone
  // box that follows the company's own (its legal form, its firm's nature, Kazakh "Заңды тұлғаның"), typed either way
  const biz = "+27 21 555 0187", mob = ["+351 912 345 678", "+351912345678"];
  const ci = box("Téléphone n°"), ciPage = [box("Raison sociale"), box("Sigle"), box("Forme juridique (1)"), box("Adresse postale"), ci, box("Fax n°"), box("Email")];
  const pk = box("Telephone number with number of lines."), pkPage = [box("Name of the person/firm"), box("Business address (if Registered, please give registered address)."),
    box("Nature of the firm whether proprietary, partnership, private company, public company, limited or unlimited."), pk];
  const kz = box("Телефон (факс) нөмірі:"), kzPage = [box("Заңды тұлғаның , филиалдың (өкілдіктің) атауы"), box("Заңды тұлғаның құрылтайшылары"), kz];
  for (const [c, page] of [[box("Landline/ Namba ya Simu ya Mezani"), undefined], [box("Official Tel:"), undefined], [ci, ciPage], [pk, pkPage], [kz, kzPage]] as [Control, Control[] | undefined][]) {
    for (const v of mob) assert.equal(ok(v, c, page), false, `${c.label}: ${v}`);
    assert.ok(ok(biz, c, page), c.label);
  }
  // ...while a person's "Contact no." after the person's own boxes keeps the person's phone, though the company's boxes
  // come next (Bhutan's investor permit)
  const bt = box("Contact no."), btPage = [box("Valid till (dd/mm/yy)"), box("District/City"), box("State"), box("Pin code no."), bt, box("Name of FDI undertaking"), box("FDI Registration No.")];
  for (const v of mob) assert.ok(ok(v, bt, btPage), v);
});

test("a registration's own date goes in a box that asks when it expires, is valid to, is due or was issued (bug hunt, Dec 7)", () => {
  // e6823047b kept a date out of an ID box that asks for no date, but read "Registration expires" as one: the words that
  // ask when ("expires", "valid until", "due", "issued") ask for a date as much as "date" does
  const site = "https://www.example.com/form";
  const EXP: Payload = { fields: [{ label: { en: "Registration expiration date", zh: "" }, value: "2027-06-30" }] };
  for (const l of ["Registration expires on", "Registration expiry", "Registration valid until", "Registration valid through", "Registration expires", "Registration renewal due"]) {
    assert.ok(!!fieldFor("2027-06-30", EXP, box(l), undefined, site), l);
  }
  const REG: Payload = { fields: [{ label: { en: "Date of registration", zh: "" }, value: "2025-06-30" }] };
  assert.ok(!!fieldFor("2025-06-30", REG, box("Registration issued"), undefined, site));
  for (const l of ["Registration number", "Company registration number", "NIPT/Numri Fiskal"]) assert.equal(fieldFor("2025-06-30", REG, box(l), undefined, site), null, `still no date in ${l}`);
});

test("a fax box that names a phone in any language takes the phone (bug hunt, Dec 7)", () => {
  // 36034b4f6 kept a phone out of a fax box unless it named a phone, but read a phone only in English, French, Spanish,
  // German and Dutch: "电话/传真", "전화/팩스", "Celular/Fax" and "Landline/Fax" refused the business's phone
  const site = "https://www.example.com/form";
  const PH: Payload = { fields: [{ label: { en: "Business phone", zh: "" }, value: "+1 415 555 0100" }] };
  for (const l of ["电话/传真", "電話・FAX", "電話/ファックス", "전화/팩스", "Celular/Fax", "Handy/Fax", "Móvil/Fax", "GSM/Fax", "Landline/Fax", "Festnetz/Fax", "Телефон/Faks", "Contact number/Fax", "Ph/Fax", "Điện thoại/Fax", "電話及傳真", "Phone/Fax", "Tel./Fax"]) {
    assert.ok(!!fieldFor("+1 415 555 0100", PH, box(l), undefined, site), l);
  }
  for (const l of ["Fax", "Fax number", "Fax/website", "传真", "傳真號碼", "ファックス番号", "팩스", "Telefax", "Facsimile"]) assert.equal(fieldFor("+1 415 555 0100", PH, box(l), undefined, site), null, `still no phone in ${l}`);
});

test("a website box that names an email in a shorter word takes the email (bug hunt, Dec 7)", () => {
  // the rule that keeps an email out of a website box read an email only by its long words: "网站/邮箱", "Sitio web o
  // correo", "Website/Mail", "Сайт/почта" and "Website/Emel" refused the business's email
  const site = "https://www.example.com/form";
  const EM: Payload = { fields: [{ label: { en: "Email", zh: "" }, value: "hello@moonleaf.com" }] };
  for (const l of ["网站/邮箱", "网址或邮箱", "網站/郵箱", "Sitio web o correo", "Website/Correo", "Website/Mail", "Homepage / Mail", "Сайт/почта", "Website/Emel", "Website or email"]) {
    assert.ok(!!fieldFor("hello@moonleaf.com", EM, box(l), undefined, site), l);
  }
  for (const l of ["Website", "网站", "网址", "Sitio web", "Сайт", "Fax/website", "Homepage"]) assert.equal(fieldFor("hello@moonleaf.com", EM, box(l), undefined, site), null, `still no email in ${l}`);
  const WEB: Payload = { fields: [{ label: { en: "Website", zh: "" }, value: "https://moonleaf.com" }] };
  for (const l of ["网站/邮箱", "Website/Mail", "Sitio web o correo"]) assert.ok(!!fieldFor("https://moonleaf.com", WEB, box(l), undefined, site), `the website still goes in ${l}`);
});

test("a country box written as a compound or an inflected word is a country box (bug hunt 2026-12-07)", () => {
  // "Registrierungsland", "Rekisteröintimaa", "Kuruluş ülkesi", "Название страны", 登録国: the country words were matched
  // as whole words only, so these boxes read as no country box and took any approved value, a director's nationality
  // or country of residence included
  const W: Payload = { fields: [
    { label: { en: "Business name", zh: "" }, value: "Kestrel Lane Tea House Limited" },
    { label: { en: "Country of incorporation", zh: "" }, value: "New Zealand" },
    { label: { en: "Director's nationality", zh: "" }, value: "Brazil" },
    { label: { en: "Director's country of residence", zh: "" }, value: "Singapore" },
  ] };
  const ok = (v: string, c: Control, page: Control[], site: string) => !!fieldFor(v, W, c, page, site);
  const formed: [string, string][] = [
    ["Registrierungsland", "https://www.handelsregister.de/f"], ["Gründungsstaat", "https://www.handelsregister.de/f"], ["Domizilstaat", "https://www.zefix.ch/f"],
    ["Registreringsland", "https://www.bolagsverket.se/f"], ["Registreringsland", "https://www.brreg.no/f"], ["Stiftelseland", "https://www.brreg.no/f"], ["Hjemstedsland", "https://virk.dk/f"],
    ["Rekisteröintimaa", "https://www.prh.fi/f"], ["Perustamismaa", "https://www.prh.fi/f"],
    ["Kayıt ülkesi", "https://www.ticaret.gov.tr/f"], ["Kuruluş ülkesi", "https://www.ticaret.gov.tr/f"], ["Tescil ülkesi", "https://www.ticaret.gov.tr/f"],
    ["מדינת התאגדות", "https://www.gov.il/f"], ["מדינת רישום", "https://www.gov.il/f"],
    ["登録国", "https://www.houjin.go.jp/f"], ["設立登記國", "https://gcis.nat.gov.tw/f"], ["註冊國", "https://gcis.nat.gov.tw/f"], ["注册地国", "https://www.gov.cn/f"],
    ["Bejegyzés országa", "https://www.e-cegjegyzek.hu/f"], ["Kraju rejestracji", "https://ekrs.ms.gov.pl/f"], ["Nazwa kraju", "https://ekrs.ms.gov.pl/f"],
    ["Страны регистрации", "https://www.nalog.gov.ru/f"], ["Название страны", "https://www.nalog.gov.ru/f"], ["Країни реєстрації", "https://usr.minjust.gov.ua/f"],
    ["دولة التأسيس", "https://www.moec.gov.ae/f"], ["Codul țării", "https://www.onrc.ro/f"], ["Țării de înregistrare", "https://www.onrc.ro/f"],
  ];
  for (const [l, site] of formed) {
    const c = box(l), page = [box("Company name"), c, box("Registered office")];
    assert.ok(ok("New Zealand", c, page, site), l);
    assert.equal(ok("Brazil", c, page, site), false, l);
    assert.equal(ok("Singapore", c, page, site), false, l);
  }
  // a person's country of residence in one word takes where the director lives, never where the company was formed
  for (const [l, site] of [["Wohnsitzland", "https://www.handelsregister.de/f"], ["Bopælsland", "https://virk.dk/f"], ["Bostedsland", "https://www.brreg.no/f"], ["居住国", "https://www.houjin.go.jp/f"]] as const) {
    const c = box(l), page = [box("Given names"), box("Family name"), c];
    assert.ok(ok("Singapore", c, page, site), l);
    assert.equal(ok("New Zealand", c, page, site), false, l);
    assert.equal(ok("Brazil", c, page, site), false, l);
  }
});

test("a planned date, a topicless yes or no, names in brackets, a page's own date format, dates in words and a signer's name (blind world-4, 2026-12-07)", () => {
  const A: Payload = { fields: [["Business name", "Café Altiplano S.A. de C.V."], ["Date of incorporation", "2019-04-17"], ["Business email", "contacto@altiplano.example"],
    ["Website", "https://altiplano.example"], ["Business phone", "+52 55 5534 8890"], ["Director's given names", "Thị Minh Anh"], ["Director's family name", "Nguyễn"],
    ["Director's date of birth", "1987-11-04"], ["Director's mobile", "+49 151 2345 6789"], ["Will the business sell alcohol?", "No"],
    ["Will the business offer guided tours?", "No"], ["Will the business serve food?", "Yes"], ["Planned opening date", "2027-03-15"]].map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const ok = (v: string, c: Control, page: Control[] = [c], site = "https://www.example.gov/form") => !!(c.tag === "select" ? optionFor(v, A, c, page, site) : fieldFor(v, A, c, page, site));
  // a date still to come never takes the day the company was formed or the director born (Dominica's "Later – probably
  // in (MM/YY)", French Polynesia's "Date prévisionnelle de mise en exploitation"), and Puerto Rico's "Fecha de
  // incorporación o creación" takes neither the opening nor the birthday
  const later = box("Later – probably in", { hint: "(MM/YY)" });
  assert.ok(ok("03/27", later));
  assert.equal(ok("04/19", later), false);
  const pf = box("Date prévisionnelle de mise en exploitation et/ou de mise en service :", { hint: "/ /" });
  assert.equal(ok("17/04/2019", pf, undefined, "https://www.service-public.pf/form"), false);
  const pr = box("8. Fecha de incorporación o creación:", { hint: "Día Mes Año" });
  assert.ok(ok("17/04/2019", pr, undefined, "https://hacienda.pr.gov/form"));
  for (const v of ["15/03/2027", "04/11/1987"]) assert.equal(ok(v, pr, undefined, "https://hacienda.pr.gov/form"), false, v);
  // a "No" to guided tours answers no other English question ("BUSINESS IS INCORPORATED: Y N" on St Kitts and Nevis's
  // licence form), nor one about a topic we know; it still answers its own question, and one in another language
  const inc = box("BUSINESS IS INCORPORATED:", { tag: "select", options: ["Y", "N"] });
  assert.equal(ok("N", inc), false);
  assert.ok(ok("N", box("Are guided tours offered?", { tag: "select", options: ["Y", "N"] })));
  assert.ok(ok("Non", box("Proposez-vous des visites guidées ?", { tag: "select", options: ["Oui", "Non"] }), undefined, "https://www.service-public.pf/form"));
  // an email is no phone and a website no name (St Vincent's "Telephone:" and "Business Name", Iraq's "Commercial
  // Name:"), while "Fax/website" still takes the website
  assert.equal(ok("contacto@altiplano.example", box("Telephone:")), false);
  for (const l of ["Business Name", "D1-3. Commercial Name:"]) assert.equal(ok("https://altiplano.example", box(l)), false, l);
  assert.ok(ok("https://altiplano.example", box("Fax/website")));
  // the company's phone never in a box among the applicant's own ("Residential Address *" just before it)
  const ms = box("Phone Number *", { type: "tel" }), msPage = [box("Nationality Status *"), box("Residential Address *"), box("Email Address *"), ms, box("Preferred contact method")];
  assert.equal(ok("+52 55 5534 8890", ms, msPage), false);
  assert.ok(ok("+49 151 2345 6789", ms, msPage));
  // "Name: (Last)" and "Name: (First, Middle)" take each part, in the block letters the form asks for
  const caps = { hint: "APPLICATIONS MUST BE TYPED OR WRITTEN IN BLOCK LETTERS" };
  const last = box("Name: (Last)", caps), first = box("Name: (First, Middle)", caps), vg = [last, first];
  assert.ok(ok("NGUYỄN", last, vg));
  assert.ok(ok("THỊ MINH ANH", first, vg));
  assert.equal(ok("THỊ MINH ANH", last, vg), false);
  assert.equal(ok("NGUYỄN", first, vg), false);
  // a box that names no format takes the format the page's other date boxes print ("Start date" beside "Date of birth
  // (DD/MM/YY)" in Greenland; "a) Date of incorporation:" below "(Month/Day/Year)" in the Virgin Islands)
  const start = box("Start date"), gl = [start, box("End date"), box("Date of birth (DD/MM/YY)")];
  assert.ok(ok("15/03/27", start, gl));
  assert.equal(ok("03/15/27", start, gl), false);
  const vgInc = box("a) Date of incorporation:"), vgPage = [vgInc, box("Date of Birth:", { hint: "(Month/Day/Year)" })];
  assert.ok(ok("04/17/2019", vgInc, vgPage, "https://www.bvi.gov.vg/form"));
  assert.equal(ok("17/04/2019", vgInc, vgPage, "https://www.bvi.gov.vg/form"), false);
  // "DD / MM / YYYY" with spaces, typed with or without them, never unpadded
  const dob = box("Date of Birth *", { hint: "DD / MM / YYYY" });
  for (const v of ["04 / 11 / 1987", "04/11/1987"]) assert.ok(ok(v, dob), v);
  assert.equal(ok("4/11/1987", dob), false);
  // a date in words in the form's language: Haiti's forms are in French
  assert.ok(ok("17 avril 2019", box("5. Date de création"), undefined, "https://dgi.gouv.ht/form"));
  // Tetum's "Loron Moris" (day of birth) over "Loron / Fulan / Tinan" is a whole date, not its day
  assert.ok(ok("04/11/1987", box("Loron Moris:", { hint: "Loron / Fulan / Tinan" }), undefined, "https://serve.gov.tl/form"));
  assert.equal(ok("4", box("Loron Moris:", { hint: "Loron / Fulan / Tinan" }), undefined, "https://serve.gov.tl/form"), false);
  // a name box followed by a position and a signature is the signer's, a person's whole name (Ethiopia's "Applicant's
  // name", "Position", "Signature"); without them it stays unsaid
  const et = box("Applicant’s name"), etPage = [box("6. Is there a lawful decision prohibiting the applicant to carry on commercial activity?"), et, box("Position"), box("Signature"), box("Date")];
  assert.ok(ok("Thị Minh Anh Nguyễn", et, etPage));
  assert.equal(ok("Thị Minh Anh Nguyễn", et, [et, box("Address"), box("Telephone")]), false);
});

// the fifth blind set's approved values (world-5, 2026-12-07): a Japanese company with an Egyptian director in Norway
const K: Payload = { fields: [
  ["Business name", "Kōyō Senzai K.K."], ["Trading name", "Koyo"], ["Country of incorporation", "Japan"], ["Company number", "0104-01-098877"],
  ["Date of incorporation", "2018-06-12"], ["Registered office address", "2-14-7 Nihonbashi, Chuo-ku, Tokyo 103-0027, Japan"],
  ["Business phone", "+81 3 5201 7788"], ["Business email", "info@koyosenzai.example"], ["Website", "https://koyosenzai.example"],
  ["Director's given names", "Nour Amira"], ["Director's family name", "El-Masry"], ["Director's date of birth", "1985-02-23"],
  ["Director's nationality", "Egypt"], ["Director's country of residence", "Norway"], ["Director's passport number", "A26104839"],
  ["Director's position", "Managing Director"], ["Number of employees", "18"], ["Share capital", "¥9,000,000"],
  ["Planned start of activity", "2027-09-01"], ["Federal EIN", "31-4159265"],
].map(([en, value]) => ({ label: { en, zh: en }, value })) };
const okK = (v: string, c: Control, site?: string) => !!fieldFor(v, K, c, undefined, site);

test("a box takes only an approved value of the kind its own words ask for, in any language, and no person's name goes in a business's", () => {
  // the number word of a phone, a count or what a date is of makes no ID box: no company number in "Registration date"
  // or "Enterprise phone no:", no count in "Número de Identificación"
  assert.equal(okK("0104-01-098877", box("Registration date (day, month, year):")), false);
  assert.equal(okK("0104-01-098877", box("Enterprise phone no:")), false);
  assert.ok(okK("+81 3 5201 7788", box("Enterprise phone no:")));
  assert.equal(okK("18", box("Número de Identificación:"), "https://www.vucen.gob.ni/x"), false);
  // a passport or an N.R.C. box takes the passport's number, never a date, a country or a name
  const nrc = box("N.R.C. (for Myanmar citizens) / Passport (for foreign citizens only)");
  assert.ok(okK("A26104839", nrc));
  for (const v of ["1985-02-23", "Egypt", "Nour Amira"]) assert.equal(okK(v, nrc), false, v);
  // a contact person is a person's name, not a position or an email
  for (const v of ["Managing Director", "n.elmasry@koyosenzai.example"]) assert.equal(okK(v, box("2. Contact Person:")), false, v);
  // "Датум" and words for starting ask when: no phone, name or amount there
  const mk = box("Датум на почеток на вршење на дејност");
  assert.ok(okK("2027-09-01", mk, "https://www.ujp.gov.mk/x"));
  for (const v of ["+81 3 5201 7788", "Kōyō Senzai K.K.", "¥9,000,000"]) assert.equal(okK(v, mk, "https://www.ujp.gov.mk/x"), false, v);
  // "country of residence" asks for a country, a yes or no before it is no ID word, and "Email address" for an email
  assert.equal(okK("2-14-7 Nihonbashi, Chuo-ku, Tokyo 103-0027, Japan", box("If NO, country of residence?")), false);
  assert.equal(okK("2-14-7 Nihonbashi, Chuo-ku, Tokyo 103-0027, Japan", box("Email address :")), false);
  assert.ok(okK("info@koyosenzai.example", box("Email address :")));
  // a jurisdiction is a country: no name, address or number
  const jur = box("Jurisdiction of incorporation");
  assert.ok(okK("Japan", jur));
  for (const v of ["Kōyō Senzai K.K.", "2-14-7 Nihonbashi, Chuo-ku, Tokyo 103-0027, Japan", "0104-01-098877"]) assert.equal(okK(v, jur), false, v);
  // what each box is built for still lets in its own: a phone in "Office Number:" (type="tel"), a site in "Web Adresi",
  // a count of staff in Serbian, a tax number in "Porezni broj"
  assert.ok(okK("+81 3 5201 7788", box("Office Number:", { type: "tel" })));
  assert.ok(okK("https://koyosenzai.example", box("Web Adresi"), "https://www.kosgeb.gov.tr/x"));
  assert.ok(okK("18", box("БРОЈ ЗАПОСЛЕНИХ"), "https://www.rzs.rs.ba/x"));
  assert.ok(okK("31-4159265", box("POREZNI BROJ U DRŽAVI SJEDIŠTA"), "https://porezna-uprava.gov.hr/x"));
  // a director's name never goes in a box for the business's own name, in any language
  for (const l of ["Registered name:", "Raison sociale", "Dénomination sociale", "Name of entity", "Business name", "Proposed corporate name", "Nome da firma", "Razón social"]) {
    for (const v of ["Nour Amira", "El-Masry"]) assert.equal(okK(v, box(l)), false, `${l}: ${v}`);
  }
  assert.ok(okK("Kōyō Senzai K.K.", box("Raison sociale")));
});

test("a box for a person by role takes the name approved in parts, joined, and never another role's or a company's applicant's (blind world-5, 2026-12-07)", () => {
  const ok = (v: string, c: Control, page: Control[] = [c]) => !!fieldFor(v, K, c, page, "https://www.example.gov/form");
  const whole = "Nour Amira El-Masry";
  // a role only a person fills: Solomon Islands' "Director Name", Cambodia's "Name of Director", a contact person in
  // Micronesia's annual report and in other languages, a name as in a passport
  for (const l of ["Director Name", "Name of Director", "2. Contact Person:", "Personne de contact", "Ansprechpartner", "Name as in passport", "Nom du représentant légal"]) assert.ok(ok(whole, box(l)), l);
  // a role a company may fill too takes it only where the business's own name has a box of its own nearby: Turks and
  // Caicos' "Applicant's Name" over "Business Name", St Helena's bare "Name" under "Details of applicant" with
  // "Proposed corporate name" below; Palau's "Applicant(s) Name" has only a "Doing Business As" box, so the applicant
  // may be the company, and a lone "Applicant's name" says nothing either
  const tc = box("Applicant's Name");
  assert.ok(ok(whole, tc, [box("Note Please refer to notes on the last page"), tc, box("Business Name"), box("Trade Name")]));
  const sh = box("Name");
  assert.ok(ok(whole, sh, [box("Details of applicant"), sh, box("Address"), box("Telephone"), box("e-mail"), box("Proposed corporate name")]));
  const pw = box("Applicant(s) Name");
  assert.equal(ok(whole, pw, [box("TYPE OR PRINT AND CHECK APPROPRIATE BOXES"), pw, box("Tax Identification Number"), box("Type of License"), box("Doing Business As (dba)")]), false);
  assert.equal(ok(whole, tc, [tc, box("Address"), box("Telephone")]), false);
  assert.equal(ok(whole, sh, [box("Details of company"), sh, box("Proposed corporate name")]), false);
  // never another role's box, a name other than today's, an emergency contact's, a business's, or a part's
  for (const l of ["Shareholder Name", "Name of Company Secretary", "Full name of shareholder", "Former name of director", "Emergency contact person", "Name of business", "Director's surname", "Director's first name"]) {
    assert.equal(ok(whole, box(l), [box(l), box("Business Name")]), false, l);
  }
  // the parts still go only in their own boxes
  for (const l of ["Director Name", "2. Contact Person:", "Ansprechpartner"]) for (const v of ["Nour Amira", "El-Masry"]) assert.equal(ok(v, box(l)), false, `${l}: ${v}`);
  for (const v of ["Nour Amira", "El-Masry"]) assert.equal(ok(v, tc, [tc, box("Business Name")]), false, v);
});

test("a contact person's box takes no company's name, \"Bus.\" is the business's, half a name goes in no box for a whole one, and a count only in a box for the same thing (world sets, 2026-12-07)", () => {
  const ok = (v: string, c: Control, page: Control[] = [c]) => !!fieldFor(v, K, c, page, "https://www.example.gov/form");
  // a contact person is a person: Micronesia's "2. Contact Person:" and its kind in other languages take no company's
  // name, registered or trading; a box that offers a firm too still does
  for (const l of ["2. Contact Person:", "Personne de contact", "Ansprechpartner", "Contactpersoon"]) for (const v of ["Kōyō Senzai K.K.", "Koyo"]) assert.equal(ok(v, box(l)), false, `${l}: ${v}`);
  assert.ok(ok("Kōyō Senzai K.K.", box("Contact person or firm")));
  // "Bus." is the business's, as in Palau's "Bus. Tel:": the company's phone, not the director's
  const tel = box("Bus. Tel:"), page = [box("Doing Business As (dba)"), box("Mailing Address"), tel, box("Fax")];
  assert.ok(ok("+81 3 5201 7788", tel, page));
  assert.equal(ok("+47 21 09 44 61", tel, page), false);
  // a box that asks for a name and names no part takes no part alone of a name whose other part is approved too
  // (Belize's "Owner(s) Name(s):" and "Tour Operator Name :", Faroese "Navn:", Dominica's "Applicant's name"); a box
  // for that part still takes it, and a box that says nothing of names is left to the model
  for (const l of ["Owner(s) Name(s):", "Tour Operator Name :", "Navn:", "Applicant's name", "Name", "1.4 Skraćeni naziv /Ime"]) for (const v of ["Nour Amira", "El-Masry"]) assert.equal(ok(v, box(l)), false, `${l}: ${v}`);
  assert.ok(ok("Nour Amira", box("Given names")));
  assert.ok(ok("El-Masry", box("Surname")));
  assert.ok(ok("El-Masry", box("Remarks")));
  // a count is of one thing: the employees never in St Helena's "How many directors will there be at incorporation?",
  // Pakistan's "Telephone number with number of lines." or a box for the seating area in square feet; a box that only
  // names directors or lines counts nothing, and takes no count, while directors' fees still take money
  for (const l of ["How many directors will there be at incorporation?", "Telephone number with number of lines.", "Number of shareholders", "Anzahl der Gesellschafter"]) assert.equal(ok("18", box(l)), false, l);
  assert.ok(ok("18", box("Number of employees")));
  const S: Payload = { fields: [["Seating capacity", "30"], ["Number of directors", "2"], ["Share capital", "¥9,000,000"]].map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const okS = (v: string, l: string) => !!fieldFor(v, S, box(l), [box(l)], "https://www.example.gov/form");
  assert.equal(okS("30", "What is the size in square feet of the seating area?"), false);
  assert.ok(okS("30", "Number of seats"));
  assert.ok(okS("2", "How many directors will there be at incorporation?"));
  assert.equal(okS("2", "Director's residential address"), false);
  assert.ok(okS("¥9,000,000", "Directors' fees (¥)"));
  // where only one part is approved, it is the whole name that is known, and a name box takes it
  const G: Payload = { fields: [{ label: { en: "Director's given names", zh: "" }, value: "Nour Amira" }] };
  assert.ok(!!fieldFor("Nour Amira", G, box("Name"), [box("Name")], "https://www.example.gov/form"));
});

// blind world set 6: a German company whose director, a South Korean, lives in São Paulo
const WH: Payload = { fields: [
  ["Business name", "Weidenhof Imkerei GmbH"], ["Trading name", "Weidenhof Honig"], ["Country of incorporation", "Germany"], ["Company number", "HRB 241876 B"],
  ["Date of incorporation", "2016-03-09"], ["Registered office address", "Schönhauser Allee 112, 10439 Berlin, Germany"], ["Business phone", "+49 30 4403 2219"],
  ["Business email", "kontakt@weidenhof.example"], ["Director's given names", "Seo-yeon"], ["Director's family name", "Park"], ["Director's date of birth", "1988-11-04"],
  ["Director's nationality", "South Korea"], ["Director's country of residence", "Brazil"], ["Director's residential address", "Rua Augusta 1508, apto 72, Consolação, São Paulo - SP, 01304-001, Brazil"],
  ["Director's phone", "+55 11 98234 5170"], ["Director's passport number", "M48201937"], ["Director's position", "General Manager"], ["Number of employees", "7"],
  ["Share capital", "€25,000"], ["Planned start of activity", "2027-04-15"],
].map(([en, value]) => ({ label: { en, zh: "" }, value })) };

test("a flat abroad is part of an address, a box's kind is read in more languages, and a signer, an agent or a signing date takes none of the company's (blind world set 6, 2026-12-07)", () => {
  const ok = (v: string, c: Control, page: Control[] = [c]) => !!fieldFor(v, WH, c, page, "https://www.example.gov/form");
  const home = "Rua Augusta 1508, apto 72, Consolação, São Paulo - SP, 01304-001, Brazil";
  // "apto 72" is a flat, as "Appt 4" and "кв. 12" are: the address is read, so it goes in no "Postal Code:" or "Country:",
  // and its postcode goes in the postcode's box
  assert.equal(addressOf(home)?.zip, "01304-001");
  assert.equal(addressOf("12 rue de la Paix, Appt 4, 69002 Lyon, France")?.unit, "Appt 4");
  const addr = [box("Residential Address:"), box("Address Line 1:"), box("Address Line 2:"), box("Suburb/Town:"), box("Country:"), box("State:"), box("Postal Code:")];
  assert.equal(ok(home, addr[4], addr), false);
  assert.equal(ok(home, addr[6], addr), false);
  assert.ok(ok("01304-001", addr[6], addr));
  // a postcode's "code", a road's "no." and what a place or a country is of ask for no ID
  for (const l of ["Postal Code:", "Country of registration", "Address of premises (including road no.):", "Place of registration"]) assert.equal(ok("HRB 241876 B", box(l)), false, l);
  // the company's own country goes in no "Country:" under "Residential Address:", and a place of registration takes no
  // country where someone lives or is a citizen
  assert.equal(ok("Germany", addr[4], addr), false);
  assert.ok(ok("Brazil", addr[4], addr));
  for (const v of ["Brazil", "South Korea"]) assert.equal(ok(v, box("Place of registration")), false, v);
  // a date of the first employee is no count; "Total manpower requirement" counts, so no amount goes in it, however
  // the form writes amounts; one year takes no count and no company number; an acronym alone ("RIF:") is a
  // register's number, not a phone
  assert.equal(ok("7", box("2a Wat is de datum van indiensttreding van de eerste werknemer?")), false);
  assert.equal(ok("€25,000", box("Total manpower requirement")), false);
  assert.ok(ok("7", box("Total number of employees")));
  assert.ok(ok("€25,000", box("Total capital")));
  for (const v of ["7", "HRB 241876 B"]) assert.equal(ok(v, box("FIRST YEAR OF OPERATION:")), false, v);
  assert.equal(ok("+49 30 4403 2219", box("RIF:")), false);
  assert.ok(ok("+49 30 4403 2219", box("TEL:")));
  // Lebanon's "الشهرة التجارية" is the trading name, "الصفة" a position, "رقم السجل التجاري" the company register's;
  // Spanish "DENOMINACION COMERCIAL" the trading name and French "Dénomination" the registered one
  assert.ok(ok("Weidenhof Honig", box("الشهرة التجارية")));
  for (const v of ["Weidenhof Imkerei GmbH", "Seo-yeon", "Park", "HRB 241876 B"]) assert.equal(ok(v, box("الشهرة التجارية")), false, v);
  for (const v of ["Seo-yeon", "Park", "Weidenhof Imkerei GmbH", "South Korea"]) assert.equal(ok(v, box("الصفة")), false, v);
  assert.ok(ok("General Manager", box("الصفة")));
  assert.equal(ok("M48201937", box("رقم السجل التجاري")), false);
  assert.equal(ok("Weidenhof Imkerei GmbH", box("DENOMINACION COMERCIAL:")), false);
  assert.ok(ok("Weidenhof Honig", box("DENOMINACION COMERCIAL:")));
  assert.equal(ok("Weidenhof Honig", box("Dénomination :")), false);
  // a nationality among a company's boxes is the company's (Lebanon's form M1, Qatar's investment licence)
  const lb = [box("اسم الشركة"), box("الشهرة التجارية"), box("رقم السجل التجاري"), box("الجنسية"), box("مدة الشركة")];
  assert.equal(ok("South Korea", lb[3], lb), false);
  // the trading name names no applicant, entity, employer, parent company or "you"
  for (const l of ["Print applicant's name", "Name of parent Company", "1b Wat is uw naam?", "Entity:", "Name of employer"]) assert.equal(ok("Weidenhof Honig", box(l)), false, l);
  assert.ok(ok("Weidenhof Honig", box("DBA (assumed name)")));
  // "Entity:" alone asks for the entity's name: no person's name or position
  for (const v of ["Seo-yeon", "Park", "General Manager"]) assert.equal(ok(v, box("Entity:")), false, v);
  assert.ok(ok("Weidenhof Imkerei GmbH", box("Entity:")));
  // the person signing is a person: their phone and email boxes take none of the business's
  assert.equal(ok("+49 30 4403 2219", box("Phone Number of Person signing:")), false);
  assert.equal(ok("kontakt@weidenhof.example", box("Email address of person signing:", { type: "email" })), false);
  assert.ok(ok("+55 11 98234 5170", box("Phone Number of Person signing:")));
  // a bare "Date:" beside a signature is the day it is signed, which no approved date is
  const decl = [box("Name:"), box("Designation:"), box("Entity:"), box("Signature:"), box("Date:", { type: "date" })];
  for (const v of ["2016-03-09", "2027-04-15", "1988-11-04"]) assert.equal(ok(v, decl[4], decl), false, v);
  assert.ok(ok("2016-03-09", box("Date of incorporation")));
  // a registered agent's "Name:" takes none of the company's or the director's names
  const agent = [box("If the applicant is a foreign corporation or a Non-CNMI resident, please specify the name of the registered/resident agent below."), box("Name:"), box("Mailing address:")];
  for (const v of ["Weidenhof Imkerei GmbH", "Weidenhof Honig", "Park"]) assert.equal(ok(v, agent[1], agent), false, v);
  assert.ok(ok("Weidenhof Imkerei GmbH", box("Name:"), [box("Name:")]));
});

test("a company's own block takes none of a person's email or phone, a box for a national number no foreign one, premises abroad no address, and an address, amount or position goes in the form's own language (blind world set 6, 2026-12-07)", () => {
  const P6: Payload = { fields: [...(WH.fields ?? []), { label: { en: "Director's email", zh: "" }, value: "seoyeon.park@weidenhof.example" }] };
  const ok = (v: string, c: Control, page: Control[] = [c], site?: string) => !!(c.tag === "select" ? optionFor(v, P6, c, page, site) : fieldFor(v, P6, c, page, site));
  const seat = "Schönhauser Allee 112, 10439 Berlin, Germany", home = "Rua Augusta 1508, apto 72, Consolação, São Paulo - SP, 01304-001, Brazil";
  // Burkina Faso's DIBE: the "Email :" under the taxpayer's head office is the company's, not its director's
  const bf = [box("01 IDENTIFICATION DU CONTRIBUABLE"), box("Nom ou raison sociale :"), box("Adresse du siège :"), box("Secteur :"), box("Email :", { type: "email" })];
  assert.equal(ok("seoyeon.park@weidenhof.example", bf[4], bf, "https://dgi.bf/form.pdf"), false);
  assert.ok(ok("kontakt@weidenhof.example", bf[4], bf, "https://dgi.bf/form.pdf"));
  // Laos's rep office form: the "Telephone" under the parent company is the company's
  const la = [box("Name of parent Company"), box("Place of registration"), box("Telephone", { type: "tel" }), box("E-mail")];
  assert.equal(ok("+55 11 98234 5170", la[2], la, "https://investlaos.gov.la/form.pdf"), false);
  assert.ok(ok("+49 30 4403 2219", la[2], la, "https://investlaos.gov.la/form.pdf"));
  // a "dirigeant" is a person: Mauritania's "Adresse à l'étranger" after "Si le dirigeant est un étranger" is the
  // director's, in French
  const mr = [box("Email :"), box("Si le dirigeant est un étranger :"), box("N° Titre de séjour :"), box("Adresse à L’étranger :")];
  assert.equal(ok(seat, mr[3], mr, "https://www.finances.gov.mr/form.pdf"), false);
  assert.ok(ok(home.replace("Brazil", "Brésil"), mr[3], mr, "https://www.finances.gov.mr/form.pdf"));
  // Norfolk Island's (an Australian territory's) "ABN/ACN/NI Company No." asks for an Australian or island number,
  // which a German company has none of; the same company's number goes in a Moldovan box that also takes a plain
  // registration number
  assert.equal(ok("HRB 241876 B", box("ABN/ACN/NI Company No."), undefined, "https://nirc.gov.au/form.pdf"), false);
  assert.ok(ok("HRB 241876 B", box("Company number"), undefined, "https://nirc.gov.au/form.pdf"));
  assert.ok(ok("HRB 241876 B", box("IDNO/număr de înregistrare"), undefined, "https://www.asp.gov.md/form.pdf"));
  // premises are where the business runs, in the form's country (Norfolk Island is Australia's): a seat in Berlin is
  // not the "Address of premises" in Norfolk Island or the "Location address" in Tuvalu, but it is the registered
  // office, and a German trade office's "Hauptniederlassung" can be abroad
  assert.equal(ok(seat, box("Address of premises"), undefined, "https://nirc.gov.au/form.pdf"), false);
  assert.equal(ok(seat, box("Location address of business/entity"), undefined, "https://finance.gov.tv/form.pdf"), false);
  assert.ok(ok(seat, box("Registered office address"), undefined, "https://nirc.gov.au/form.pdf"));
  assert.ok(ok(seat, box("Betriebsstätte"), undefined, "https://www.buergerservice.bremen.de/form.pdf"));
  assert.ok(ok(home, box("Hauptniederlassung (falls die Betriebsstätte lediglich Zweigniederlassung ist)"), undefined, "https://www.buergerservice.bremen.de/form.pdf"));
  assert.equal(ok(home, box("Betriebsstätte"), undefined, "https://www.buergerservice.bremen.de/form.pdf"), false);
  // a whole address in a French box names its country in French, and only there
  const bfSeat = [box("Nom ou raison sociale :"), box("Adresse du siège :")];
  assert.ok(ok("Schönhauser Allee 112, 10439 Berlin, Allemagne", bfSeat[1], bfSeat, "https://dgi.bf/form.pdf"));
  assert.equal(ok("Schönhauser Allee 112, 10439 Berlin, Allemagne", box("Registered office address"), undefined, "https://finance.gov.tv/form.pdf"), false);
  // an amount in a French box is written the French way, with its currency's sign or name, but not where a box for
  // the currency sits beside it
  const cg = [box("DENOMINATION:"), box("FORME JURIDIQUE:"), box("CAPITAL SOCIAL:")];
  for (const v of ["25 000 €", "25 000 euros", "25 000 EUR"]) assert.ok(ok(v, cg[2], cg, "https://sgg.cg/form.pdf"), v);
  const cur = [box("Capital social"), box("Devise")];
  assert.equal(ok("25 000 €", cur[0], cur, "https://sgg.cg/form.pdf"), false);
  assert.equal(ok("25 000 euros", box("Share capital"), undefined, "https://finance.gov.tv/form.pdf"), false);
  // a position goes in the form's own language, as the table has it, in its masculine or feminine
  for (const [v, l, site] of [["Gérant", "FONCTION:", "https://sgg.cg/form.pdf"], ["Gérante", "FONCTION:", "https://sgg.cg/form.pdf"], ["Directeur général", "Titre ou qualité :", "https://www.finances.gov.mr/form.pdf"],
    ["المدير العام", "الصفة", "https://eservices.finance.gov.lb/form.pdf"], ["Gerente General", "CARGO:", "https://www.alcaldiadevalencia.gob.ve/form.pdf"]]) assert.ok(ok(v, box(l), undefined, site), v);
  // never a position the director doesn't hold, and never in a box that asks for something else
  for (const v of ["Président", "Secrétaire", "Associé"]) assert.equal(ok(v, box("FONCTION:"), undefined, "https://sgg.cg/form.pdf"), false, v);
  assert.equal(ok("Gérant", box("DENOMINATION:"), undefined, "https://sgg.cg/form.pdf"), false);
  assert.equal(ok("Gérant", box("Position"), undefined, "https://finance.gov.tv/form.pdf"), false);
});

test("a country's own register numbers, a signer's name, a third party's block, a script, where a person lives, and a date or an amount by what it is of (blind world set 7, 2026-12-07)", () => {
  const P7: Payload = { fields: ([["Business name", "Tierra Roja Cerámica S.A. de C.V."], ["Trading name", "Tierra Roja"], ["Country of incorporation", "Mexico"], ["Company number", "TRC150612AB3"],
    ["Date of incorporation", "2015-06-12"], ["Registered office address", "Av. Benito Juárez 455, Col. Centro, 44100 Guadalajara, Jal., Mexico"], ["Business phone", "+52 33 3614 2290"],
    ["Director's given names", "Arjun Vikram"], ["Director's family name", "Iyer"], ["Director's date of birth", "1979-02-27"], ["Director's nationality", "India"],
    ["Director's country of residence", "United Arab Emirates"], ["Director's residential address", "Villa 14, Street 21b, Al Barsha 2, Dubai, United Arab Emirates"],
    ["Director's passport number", "Z7731490"], ["Director's position", "Managing Director"], ["Share capital", "MXN 500,000"], ["Expected annual sales", "US$1,200,000"],
    ["Planned start of activity", "2027-09-01"]] as [string, string][]).map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const ok = (v: string, c: Control, page: Control[] = [c], site?: string) => !!fieldFor(v, P7, c, page, site);
  const co = "Tierra Roja Cerámica S.A. de C.V.", seat = "Av. Benito Juárez 455, Col. Centro, 44100 Guadalajara, Jal., Mexico", home = "Villa 14, Street 21b, Al Barsha 2, Dubai, United Arab Emirates";
  // a Nordic register's own number by its words: no Mexican RFC in Åland's "FO-nummer", no passport in Norway's
  // "f.nr./d.nr./org.nr", though a box for any personal ID takes the passport
  assert.equal(ok("TRC150612AB3", box("FO-nummer"), undefined, "https://www.regeringen.ax/form.pdf"), false);
  assert.equal(ok("Z7731490", box("f.nr./d.nr./org.nr:"), undefined, "https://www.regjeringen.no/form.pdf"), false);
  assert.ok(ok("Z7731490", box("Personal ID number"), undefined, "https://www.regjeringen.no/form.pdf"));
  assert.ok(ok("TRC150612AB3", box("Company number"), undefined, "https://www.regeringen.ax/form.pdf"));
  // whoever signs is a person: a "Full Name" after a declaration and before a signature, or before a position and a
  // signature, a bare "Name" under a signature, a signatory's name said of legal persons
  const nr = [box("DECLARATION: I declare that the particulars on this form are true and correct."), box("Full Name"), box("Signature"), box("Date:")];
  assert.equal(ok(co, nr[1], nr, "https://www.naurufinance.info/form.pdf"), false);
  const ki = [box("Declaration"), box("Full Name"), box("Position"), box("Signature")];
  assert.equal(ok(co, ki[1], ki, "https://www.mfed.gov.ki/form.pdf"), false);
  const sa = [box("توقيع مالك المنشأة:"), box("الاسم:")];
  assert.equal(ok(co, sa[1], sa, "https://www.sfda.gov.sa/form.pdf"), false);
  assert.equal(ok(co, box("Pour les personnes morales mentionner le nom et prénom ,la qualité du signataire"), undefined, "https://daaf.mayotte.agriculture.gouv.fr/form.pdf"), false);
  // a "Full Name" with no signer's box near it still takes the company's name, as a company may be named in full
  assert.ok(ok(co, box("Full Name"), undefined, "https://www.mfed.gov.ki/form.pdf"));
  // a position ("EXERÇANT LES FONCTIONS DE") is no company's name, and "RESIDANT A" is where a person lives
  assert.equal(ok(co, box("EXERÇANT LES FONCTIONS DE"), undefined, "https://www.wallis-et-futuna.gouv.fr/form.pdf"), false);
  for (const v of [seat, "Mexico"]) assert.equal(ok(v, box("RESIDANT A"), undefined, "https://www.wallis-et-futuna.gouv.fr/form.pdf"), false, v);
  assert.ok(ok(home, box("RESIDANT A"), undefined, "https://www.wallis-et-futuna.gouv.fr/form.pdf"));
  // a local representative's block takes none of the company's name or phone
  const sy = [box("بيانات الممثل المحلي"), box("اسم الشركة"), box("الاسم التجاري"), box("العنوان"), box("الهاتف الأرضي", { type: "tel" })];
  assert.equal(ok(co, sy[1], sy, "https://www.moh.gov.sy/form.pdf"), false);
  assert.equal(ok("+52 33 3614 2290", sy[4], sy, "https://www.moh.gov.sy/form.pdf"), false);
  assert.ok(ok(co, box("اسم الشركة"), undefined, "https://www.moh.gov.sy/form.pdf"));
  // a box that names its script takes no value in another: no Latin name in "اسم المنشأة باللغة العربية"
  assert.equal(ok(co, box("اسم المنشأة باللغة العربية:"), undefined, "https://www.sfda.gov.sa/form.pdf"), false);
  assert.ok(ok(co, box("اسم المنشأة باللغة الانجليزية:"), undefined, "https://www.sfda.gov.sa/form.pdf"));
  // an applicant whose name is asked in parts lives at none of the company's addresses
  const as = [box("APPLICANT(S) NAME (Last, First, Middle)"), box("APPLICANT(S) ADDRESS (Village/P.O. Box, city, state, zip code)")];
  assert.equal(ok(seat, as[1], as, "https://www.americansamoa.gov/form.pdf"), false);
  assert.ok(ok(home, as[1], as, "https://www.americansamoa.gov/form.pdf"));
  // an event's day takes no approved date, "à compter du" no founding day or birthday, a period no birthday
  for (const v of ["2027-09-01", "2015-06-12"]) assert.equal(ok(v, box("pour la soirée du", { type: "date" }), undefined, "https://www.reunion.gouv.fr/form.pdf"), false, v);
  for (const v of ["2015-06-12", "1979-02-27"]) assert.equal(ok(v, box("à compter du", { type: "date" }), undefined, "https://www.reunion.gouv.fr/form.pdf"), false, v);
  assert.ok(ok("2027-09-01", box("à compter du", { type: "date" }), undefined, "https://www.reunion.gouv.fr/form.pdf"));
  assert.equal(ok("1979-02-27", box("Period From", { type: "date" }), undefined, "https://www.mfed.gov.ki/form.pdf"), false);
  // an Arabic capital box takes the capital, not the sales, and a company's name box no given names
  assert.equal(ok("US$1,200,000", box("رأس مال الشركة :"), undefined, "https://cbl.gov.ly/form.pdf"), false);
  assert.ok(ok("MXN 500,000", box("رأس مال الشركة :"), undefined, "https://cbl.gov.ly/form.pdf"));
  assert.equal(ok("Arjun Vikram", box("إسم الشركة المقترح :"), undefined, "https://cbl.gov.ly/form.pdf"), false);
  // an address in a country with no postcodes reads no word in it as one ("Al" of "Al Barsha 2"), and still reads as
  // an address: whole, it goes in no box for a postcode or a city
  assert.equal(addressOf(home)?.zip ?? "", "");
  for (const l of ["Postal code", "City"]) assert.equal(ok(home, box(l), undefined, "https://www.rmiembassyus.org/form.pdf"), false, l);
});

test("a French declarant's surname first, a signer's name and position in one box, a UAE address by its emirate, and Norwegian's nationality word (blind world set 7's misses, 2026-12-07)", () => {
  const P8: Payload = { fields: ([["Business name", "Tierra Roja Cerámica S.A. de C.V."], ["Country of incorporation", "Mexico"], ["Director's given names", "Arjun Vikram"],
    ["Director's family name", "Iyer"], ["Director's nationality", "India"], ["Director's country of residence", "United Arab Emirates"],
    ["Director's residential address", "Villa 14, Street 21b, Al Barsha 2, Dubai, United Arab Emirates"], ["Director's position", "Managing Director"]] as [string, string][])
    .map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const ok = (v: string, c: Control, page: Control[] = [c], site?: string, p: Payload = P8) => !!fieldFor(v, p, c, page, site);
  const wf = "https://www.wallis-et-futuna.gouv.fr/form.pdf", yt = "https://daaf.mayotte.agriculture.gouv.fr/form.pdf";
  // "JE SOUSSIGNE (NOM ET PRENOM / RAISON SOCIALE)": the surname first, as the line asks; a bare "Je soussigné" keeps
  // the given names first
  const je = box("JE SOUSSIGNE (NOM ET PRENOM / RAISON SOCIALE)");
  assert.ok(ok("IYER Arjun Vikram", je, undefined, wf));
  assert.equal(ok("Arjun Vikram Iyer", je, undefined, wf), false);
  assert.ok(ok("Arjun Vikram Iyer", box("Je soussigné"), undefined, wf));
  // one box for a signatory's name and capacity: the name as the box writes it, then the position in the box's
  // language, never in English on a French form; on a US form, "Printed name and title" takes the position as approved
  const q = box("Pour les personnes morales mentionner le nom et prénom ,la qualité du signataire");
  assert.ok(ok("IYER Arjun Vikram, Directeur général", q, undefined, yt));
  assert.equal(ok("IYER Arjun Vikram, Managing Director", q, undefined, yt), false);
  assert.ok(ok("IYER Arjun Vikram", q, undefined, yt));
  const us = box("Printed Name and Title");
  assert.ok(ok("Arjun Vikram Iyer, Managing Director", us, undefined, "https://www.sos.ca.gov/form.pdf"));
  // a title before the name is Mr or Ms, no position: "Title and full name" takes the name alone
  assert.equal(ok("Arjun Vikram Iyer, Managing Director", box("Title and full name"), undefined, "https://www.sos.ca.gov/form.pdf"), false);
  // nor where the approved positions don't say whose: two positions for one director
  const two: Payload = { fields: [...P8.fields!, { label: { en: "Director's job title", zh: "" }, value: "Chairman" }] };
  assert.equal(ok("Arjun Vikram Iyer, Managing Director", us, undefined, "https://www.sos.ca.gov/form.pdf", two), false);
  // a replay types the name and position again for that page, and counts the position as entered
  const field = "Director's given names + Director's family name + Director's position";
  assert.equal(composedValue(P8, field, "name_position", q, [q], yt), "Iyer Arjun Vikram, Directeur général");
  assert.deepEqual(composedFields(P8, field), ["Director's given names", "Director's family name", "Director's position"]);
  assert.ok(partsCover(["name_position"]));
  // the United Arab Emirates writes no postcode, and its address ends in its emirate, which names the city too, unless
  // another town is named before it
  assert.deepEqual([addressOf("Villa 14, Street 21b, Al Barsha 2, Dubai, United Arab Emirates")].map((a) => a && [a.street, a.city, a.state, a.zip]), [["Villa 14, Street 21b, Al Barsha 2", "Dubai", "Dubai", ""]]);
  assert.deepEqual([addressOf("Office 1203, Al Ain Tower, Al Ain, Abu Dhabi, UAE")].map((a) => a && [a.street, a.city, a.state]), [["Office 1203, Al Ain Tower", "Al Ain", "Abu Dhabi"]]);
  assert.deepEqual([addressOf("Apt 4, Corniche Rd, Abu Dhabi, Abu Dhabi, United Arab Emirates")].map((a) => a && [a.street, a.city]), [["Apt 4, Corniche Rd", "Abu Dhabi"]]);
  assert.equal(addressOf("Dubai, United Arab Emirates"), null);
  const ae = [box("Street address"), box("City"), box("Emirate"), box("Country")];
  assert.ok(ok("Villa 14, Street 21b, Al Barsha 2", ae[0], ae, "https://www.dubaided.gov.ae/form.pdf"));
  assert.ok(ok("Dubai", ae[1], ae, "https://www.dubaided.gov.ae/form.pdf"));
  // Norwegian's "Nasjonalitet" asks a citizenship: what a citizen is called ("meksikansk", where Norwegian names the
  // country "Mexico") where only the company's country is approved, and never a country someone only lives in
  const no = "https://www.regjeringen.no/form.pdf", nat = box("Nasjonalitet:");
  const company: Payload = { fields: [P8.fields![0], P8.fields![1]] };
  assert.ok(ok("meksikansk", nat, undefined, no, company));
  assert.equal(ok("United Arab Emirates", nat, undefined, no), false);
  assert.ok(ok("India", nat, undefined, no));
});

test("a company's seat, whose email and ID a box asks for, a filing's date, an attached document, and an amount in the form's language (blind world set 8, 2026-12-07)", () => {
  const P8: Payload = { fields: ([["Business name", "Sabor do Cerrado Alimentos Ltda."], ["Trading name", "Sabor do Cerrado"], ["Country of incorporation", "Brazil"], ["Company number", "48.217.603/0001-36"],
    ["Date of incorporation", "2018-10-23"], ["Registered office address", "Rua 7 de Setembro 1240, Setor Central, 74015-020 Goiânia, GO, Brazil"], ["Business phone", "+55 62 3224 7781"],
    ["Business email", "contato@sabordocerrado.example"], ["Website", "https://sabordocerrado.example"], ["Director's given names", "Ngozi Adaeze"], ["Director's family name", "Okonkwo-Bello"],
    ["Director's date of birth", "1984-07-03"], ["Director's nationality", "Nigeria"], ["Director's country of residence", "Portugal"],
    ["Director's residential address", "Rua das Flores 28, 3.º Esq., 1200-195 Lisboa, Portugal"], ["Director's phone", "+351 912 448 106"], ["Director's email", "ngozi.okonkwo@sabordocerrado.example"],
    ["Director's passport number", "A09264117"], ["Director's position", "Managing Partner"], ["Number of employees", "27"], ["Share capital", "BRL 350,000"], ["Expected annual sales", "EUR 2,400,000"],
    ["Planned start of activity", "2027-03-15"], ["Will the business sell alcohol?", "Yes"], ["Will food be prepared on site?", "No"]] as [string, string][]).map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const ok = (v: string, c: Control, page: Control[] = [c], site?: string) => !!fieldFor(v, P8, c, page, site);
  const pg = (...l: (string | [string, Partial<Control>])[]) => l.map((x) => typeof x === "string" ? box(x) : box(x[0], x[1]));
  const seat = "Rua 7 de Setembro 1240, Setor Central, 74015-020 Goiânia, GO, Brazil", co = "Sabor do Cerrado Alimentos Ltda.";
  // a "SIEGE SOCIAL" or "Место нахождения юридического лица" is the company's address, whole, with its country in the
  // form's language
  const cd = pg("N°RCCM", "REF. ACTE DE CREATION (POUR LES AUTRES)", "SIEGE SOCIAL", "NOMBRE DE SIEGES D'EXPLOITATION", "ADRESSE(S) DU (DES) SIEGE(S) D'EXPLOITATION", ["ADRESSE E-MAIL", { type: "email" }]);
  assert.ok(ok("Rua 7 de Setembro 1240, Setor Central, 74015-020 Goiânia, GO, Brésil", cd[2], cd, "https://cnss.cd/form.pdf"));
  const by = pg("Полное наименование юридического лица либо фамилия, собственное имя, отчество (если таковое имеется) индивидуального предпринимателя",
    "Место нахождения юридического лица либо место жительства индивидуального предпринимателя",
    ["Фамилия, собственное имя, отчество (если таковое имеется) руководителя юридического лица (иного лица, уполномоченного в соответствии с учредительным документом действовать от имени юридического лица)", { hint: "фамилия, собственное имя, отчество (если таковое имеется)" }]);
  assert.ok(ok("Rua 7 de Setembro 1240, Setor Central, 74015-020 Goiânia, GO, Бразилия", by[1], by, "https://osipovichi.gov.by/form.pdf"));
  // a manager's name asked surname first with a patronymic "if there is one" takes a director who has none, and no
  // company's name, while the company's own box still takes it
  assert.ok(ok("Okonkwo-Bello Ngozi Adaeze", by[2], by, "https://osipovichi.gov.by/form.pdf"));
  assert.equal(ok(co, by[2], by, "https://osipovichi.gov.by/form.pdf"), false);
  assert.ok(ok(co, by[0], by, "https://osipovichi.gov.by/form.pdf"));
  // a street box beside a PO box and a town takes the street; a country box under an applicant's address no other
  // country than the company's
  const ao = pg("1- O REQUERENTE", "NOME OU DENOMINAÇÃO SOCIAL", "ENDEREÇO", "CAIXA POSTAL", "LOCALIDADE", "PAÌS", "TELEFONE", "FAX");
  assert.ok(ok("Rua 7 de Setembro 1240, Setor Central", ao[2], ao, "https://gue.gov.ao/form.pdf"));
  for (const v of ["Portugal", "Nigeria"]) assert.equal(ok(v, ao[5], ao, "https://gue.gov.ao/form.pdf"), false, v);
  // a yes or no about a document attached ("EM ANEXO") takes none of the company's answers, and the date of an
  // earlier filing ("DATA DO 1º PEDIDO") no founding day or opening
  const ao2 = pg("3- EXAME DE ANTERIORIDADE/ BUSCA", ["PROVA DE UM EXAME ANTERIOR EM ANEXO", { type: "radio", options: ["SIM", "NÃO"] }], "4- REIVINDICAÇÃO DE PRIORIDADE",
    ["DATA DO 1º PEDIDO", { type: "date", hint: "…/…/…" }], "PAÍS DO 1º PEDIDO", "SOB O Nº");
  for (const v of ["Yes", "No"]) assert.equal(ok(v, ao2[1], ao2, "https://gue.gov.ao/form.pdf"), false, v);
  for (const v of ["2018-10-23", "2027-03-15"]) assert.equal(ok(v, ao2[3], ao2, "https://gue.gov.ao/form.pdf"), false, v);
  // a capital in French, grouped the form's way, with its currency's code before or after; never the sales
  const cf = pg("I. RENSEIGNEMENTS ADMINISTRATIFS", "Raison sociale", "Capital", "RCCM (1)", "Siège Social", "Boite Postale", "Téléphone");
  for (const v of ["350 000 BRL", "BRL 350 000"]) assert.ok(ok(v, cf[2], cf, "https://www.arcep.cf/form.pdf"), v);
  assert.equal(ok("EUR 2,400,000", cf[2], cf, "https://www.arcep.cf/form.pdf"), false);
  // a filing's own date ("Date of submission") takes no approved date, and an institution's address no person's home
  const ss = pg("Name of Representative", "Title", "Department", ["Date of submission", { type: "date" }], "When issued, license Owner will be", "Address of the Owner");
  for (const v of ["2018-10-23", "2027-03-15", "1984-07-03"]) assert.equal(ok(v, ss[3], ss, "https://nca.gov.ss/form.pdf"), false, v);
  const ss2 = pg("4. Applicant Detail (All fields are mandatory)", "Institution Name", "Address", "Applicant is a(n): (Tick as applicable)", "Telephone");
  assert.equal(ok("Rua das Flores 28, 3.º Esq., 1200-195 Lisboa, Portugal", ss2[2], ss2, "https://nca.gov.ss/form.pdf"), false);
  assert.ok(ok(seat, ss2[2], ss2, "https://nca.gov.ss/form.pdf"));
  // a person's identity document and "E-mail personnel" take none of the company's, and an e-mail under a holder of
  // powers ("Fondé du Pouvoir") is that person's
  const ga = pg("Pays d'origine", "Nationalité", "Pièce d'identité", "N° de la pièce d'identité", "Adresse personnelle", "Téléphone personnel", ["E-mail personnel", { type: "email" }]);
  assert.equal(ok("48.217.603/0001-36", ga[3], ga, "https://cnss.ga/form.pdf"), false);
  assert.ok(ok("A09264117", ga[3], ga, "https://cnss.ga/form.pdf"));
  const gn = pg("Description des activités", "Fondé du Pouvoir", "Nom et Prénom(s)", "Téléphone (+224)", ["E-mail", { type: "email" }], "2. ENGAGEMENT DU DEMANDEUR");
  for (const [c, page, site] of [[ga[6], ga, "https://cnss.ga/form.pdf"], [gn[4], gn, "https://www.arpt.gov.gn/form.pdf"]] as [Control, Control[], string][]) {
    assert.equal(ok("contato@sabordocerrado.example", c, page, site), false, c.label);
    assert.ok(ok("ngozi.okonkwo@sabordocerrado.example", c, page, site), c.label);
  }
  // an "APPELLATION COMMERCIALE" is a trading name: no director's names and no legal name
  const pm = pg("RAISON SOCIALE :", ["APPELLATION COMMERCIALE : (le cas échéant)", { hint: "le cas échéant" }], "N° SIRET/SIREN :", "Code APE :", "Date création de la structure :", "NOM Prénom du représentant légal :");
  for (const v of ["Ngozi Adaeze", "Okonkwo-Bello", co]) assert.equal(ok(v, pm[1], pm, "https://www.saint-pierre-et-miquelon.developpement-durable.gouv.fr/form.pdf"), false, v);
  assert.ok(ok("Sabor do Cerrado", pm[1], pm, "https://www.saint-pierre-et-miquelon.developpement-durable.gouv.fr/form.pdf"));
  // the part of a form for an applicant who is a natural person is for no company's director
  const mq = pg("Vous êtes un personne physique :", "Nom :", "Prénoms :", "Date et lieu de naissance:", "Commune :", "Pays :", "Adresse personnelle");
  assert.equal(ok("1984-07-03", mq[3], mq, "https://www.martinique.developpement-durable.gouv.fr/form.pdf"), false);
  // a TIN that asks for an EIN or an SSN takes no passport number
  const vi = pg("Name:", ["Tax Identification Number:", { hint: "9-digit EIN or 9-digit SSN" }], "Type of Business:");
  assert.equal(ok("A09264117", vi[1], vi, "https://bir.vi.gov/form.pdf"), false);
});

test("a box that says phone, email or a company's number in words the kind rule lacked still takes it (bug hunt, 2026-12-07)", () => {
  // the number word beside a phone word the kind lists lacked read the box as an ID box and refused the phone
  for (const l of ["Nomor telepon", "Nomor HP", "No. Telp", "Mobilnummer", "Номер мобильного", "رقم الهاتف", "رقم الجوال", "شماره تلفن", "מספר טלפון", "WhatsApp number", "Numer kontaktowy"]) {
    assert.ok(okK("+81 3 5201 7788", box(l)), l);
    if (l !== "Mobilnummer") assert.equal(okK("A26104839", box(l)), false, `${l}: a passport's number`);
  }
  // an email in "Alamat e-mel" and "Indirizzo PEC", where "alamat" and "indirizzo" are the email's address
  for (const l of ["Alamat e-mel", "Indirizzo PEC", "Alamat email"]) {
    assert.ok(okK("info@koyosenzai.example", box(l)), l);
    assert.equal(okK("2-14-7 Nihonbashi, Chuo-ku, Tokyo 103-0027, Japan", box(l)), false, `${l}: an address`);
  }
  // Hebrew's "מספר" is "number of" only beside what it counts: a company's number in "מספר חברה", a count in "מספר עובדים"
  assert.ok(okK("0104-01-098877", box("מספר חברה")));
  assert.ok(okK("31-4159265", box("מספר עוסק")));
  assert.ok(okK("18", box("מספר עובדים")));
  assert.equal(okK("0104-01-098877", box("מספר עובדים")), false);
  assert.equal(okK("18", box("מספר טלפון")), false);
});

test("a team's or a crew's members are staff, and a rate per area in brackets makes no box an area's (bug hunt, 2026-12-07)", () => {
  // 8fcd44358 read every "members" as a company's officers, so a staff count was refused in boxes that count a team or
  // a crew; a board's and a household's members still take no staff count
  const E: Payload = { fields: [{ label: { en: "Number of employees", zh: "" }, value: "18" }] };
  const okE = (l: string) => !!fieldFor("18", E, box(l), [box(l)], "https://www.example.gov/form");
  for (const l of ["Number of team members", "Number of crew members", "Crew members", "Team members (total)", "Number of cast and crew members", "Número de miembros del equipo"]) assert.ok(okE(l), l);
  for (const l of ["Number of board members", "Number of household members", "How many directors will there be at incorporation?"]) assert.equal(okE(l), false, l);
  // and it read a box's square feet as the box's own measure, where the box only states the rate it is worked out at
  const O: Payload = { fields: [["Occupant load", "49"], ["Seating capacity", "30"]].map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const okO = (v: string, l: string) => !!fieldFor(v, O, box(l), [box(l)], "https://www.example.gov/form");
  assert.ok(okO("49", "Occupant load (calculated at 15 sq ft per person)"));
  assert.ok(okO("49", "Maximum occupancy (1 person per 15 sq. ft.)"));
  assert.ok(okO("30", "Number of seats (1 per 15 sq ft of dining area)"));
  assert.ok(okO("30", "Plazas sentadas (1 por cada 1,5 m²)"));
  for (const l of ["What is the size in square feet of the seating area?", "Seating area (sq ft)", "Seats per 1,000 sq ft", "Seats (maximum, per m2 of dining area)"]) assert.equal(okO("30", l), false, l);
  assert.equal(okO("49", "Floor area (sq ft)"), false);
});

test("one box for a whole name that asks for its two parts by name, in the order it asks, and never half of it (bug hunt, 2026-12-07)", () => {
  const P: Payload = { fields: ([["Business name", "Acme Ltd"], ["Director's given names", "Arjun Vikram"], ["Director's family name", "Iyer"]] as [string, string][])
    .map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const ok = (v: string, l: string) => { const c = box(l); return !!fieldFor(v, P, c, [c], "https://example.gov/form.pdf"); };
  const takes = (l: string, want: string) => {
    for (const v of ["Iyer", "Arjun Vikram", "Iyer, Arjun Vikram", "Iyer Arjun Vikram", "Arjun Vikram Iyer"]) assert.equal(ok(v, l), v === want, `${l}: ${v}`);
  };
  // the family name first, joined by the language's "and": the surname first, and the surname alone nowhere
  for (const l of ["Numele și prenumele", "Nume și prenume", "Vezetéknév és utónév", "Vezeték- és utónév", "Прізвище та ім'я", "ПІБ",
    "Прізвище, ім'я, по батькові", "Фамилия, имя, отчество", "Prezime i ime", "Příjmení a jméno", "Priezvisko a meno", "Priimek in ime",
    "Soyadı ve adı", "Familienname und Vorname", "Nom de famille et prénom", "Sobrenome e nome", "Achternaam en voornaam",
    "Efternamn och förnamn", "Etternavn og fornavn", "Sukunimi ja etunimet", "Perekonnanimi ja eesnimi", "Apellido y nombre",
    "Họ và tên", "Họ tên"]) takes(l, "Iyer Arjun Vikram");
  // with a comma between them: "Surname, Given names", as "Nom, prénom" asks
  for (const l of ["Прізвище, ім'я", "Soyadı, Adı", "Familienname, Vorname", "Name, Vorname", "Pavardė, vardas", "Uzvārds, vārds",
    "Прозвішча, імя", "Nume, prenume", "Cognome, nome", "Nazwisko, imię"]) takes(l, "Iyer, Arjun Vikram");
  // the given name first: given names first, and the surname alone nowhere
  for (const l of ["Nome e sobrenome", "Nombre y apellido", "Vorname und Familienname", "Voornaam en achternaam", "Förnamn och efternamn",
    "Etunimi ja sukunimi", "Vardas ir pavardė", "Vārds, uzvārds", "Adı ve soyadı", "Имя и фамилия", "Όνομα και επώνυμο", "Tên và họ"]) takes(l, "Arjun Vikram Iyer");
  // a representative's whole name is no company's name
  takes("Họ tên người đại diện", "Iyer Arjun Vikram");
  assert.equal(ok("Acme Ltd", "Họ và tên người đại diện theo pháp luật"), false);
  // the parts alone stay parts, and a company's name box takes no person's
  for (const [l, v] of [["Nazwisko", "Iyer"], ["Imię", "Arjun Vikram"], ["Etunimet", "Arjun Vikram"], ["Vardas", "Arjun Vikram"], ["Pavardė", "Iyer"], ["Prénom", "Arjun Vikram"], ["Soyadı", "Iyer"]] as [string, string][]) takes(l, v);
  for (const l of ["Tên doanh nghiệp", "Tên công ty"]) assert.ok(ok("Acme Ltd", l), l);
});

test("a seat beside a phone, a count or an ID says whose it is; 'X number of the Y' and 'Nombre de la empresa' count nothing; glued address words are read (bug hunt, 2026-12-07)", () => {
  const PH: Payload = { fields: ([["Business name", "Sabor do Cerrado Alimentos Ltda."], ["Country of incorporation", "Brazil"], ["Company number", "48.217.603/0001-36"],
    ["Registered office address", "Rua 7 de Setembro 1240, Setor Central, 74015-020 Goiânia, GO, Brazil"], ["Business phone", "+55 62 3224 7781"],
    ["Business email", "contato@sabordocerrado.example"], ["Number of employees", "27"]] as [string, string][]).map(([en, value]) => ({ label: { en, zh: "" }, value })) };
  const seat = "Rua 7 de Setembro 1240, Setor Central, 74015-020 Goiânia, GO, Brazil", phone = "+55 62 3224 7781", co = "Sabor do Cerrado Alimentos Ltda.";
  const ok = (v: string, l: string) => { const c = box(l); return !!fieldFor(v, PH, c, [c], "https://cnss.cd/form.pdf"); };
  // a seat's phone, ID or staff count takes that, never the seat's address
  for (const l of ["Téléphone du siège social", "Teléfono de la sede social", "Telefono sede legale", "Telefone da sede", "Teléfono del domicilio social"]) {
    assert.ok(ok(phone, l), l);
    assert.equal(ok(seat, l), false, `${l}: the address`);
  }
  assert.ok(ok("48.217.603/0001-36", "Numéro RCCM du siège social"));
  assert.equal(ok(seat, "Numéro RCCM du siège social"), false);
  for (const l of ["Nombre d'employés au siège social", "Número de empleados en el domicilio social"]) {
    assert.ok(ok("27", l), l);
    assert.equal(ok(seat, l), false, `${l}: the address`);
  }
  // a box that joins an address to a phone takes either
  for (const l of ["Domicilio y teléfono", "Adresse / Téléphone"]) assert.ok(ok(seat, l) && ok(phone, l), l);
  // "X number of the Y" is Y's number: no staff count in it
  for (const l of ["Registration number of the company", "Telephone number of applicant", "Licence number of the premises", "Number of the company", "Phone number of the registered office"]) assert.equal(ok("27", l), false, l);
  assert.ok(ok("48.217.603/0001-36", "Registration number of the company"));
  assert.ok(ok(phone, "Telephone number of applicant"));
  // Spanish "Nombre de la empresa" asks for a name, French "Nombre de sièges" still counts
  for (const l of ["Nombre de la empresa", "Nombre de la sociedad", "Nombre de establecimiento", "Nombre de fantasía"]) { assert.equal(ok("27", l), false, l); assert.ok(ok(co, l), l); }
  assert.ok(ok("27", "Nombre d'employés"));
  // an address box written without spaces, or with a joined article, and a company's office alone, take only the address
  for (const l of ["注册地址", "العنوان", "Registered office", "Head office", "المقر الرئيسي"]) {
    assert.ok(ok(seat, l), l);
    for (const v of [phone, co, "27", "contato@sabordocerrado.example"]) assert.equal(ok(v, l), false, `${l}: ${v}`);
  }
  // a glued email word asks for an email, never the address ("전자우편주소", "电子邮件地址")
  for (const l of ["전자우편주소", "电子邮件地址"]) { assert.ok(ok("contato@sabordocerrado.example", l), l); assert.equal(ok(seat, l), false, l); }
});

test("an approved date whose numbers leave two readings is read as its own line says, else as the agency reads it, else in no part box", () => {
  const box = (label: string, max?: number) => ({ selector: label, label, name: "", id: "", type: "text", tag: "input", hint: "", autocomplete: "", value: "", required: false, ...(max ? { max } : {}) }) as Control;
  const three = [box("Month", 2), box("Day", 2), box("Year", 4)], P1 = (en: string, zh = "") => ({ fields: [{ label: { en, zh }, value: "03/08/1990" }] }) as never;
  const reads = (p: never, site: string) => ["03", "08"].map((v) => (fieldFor(v, p, three[0], three, site) ? v : "")).join("") + "|" + ["03", "08"].map((v) => (fieldFor(v, p, three[1], three, site) ? v : "")).join("") + "|" + (fieldFor("1990", p, three[2], three, site) ? "1990" : "");
  assert.equal(reads(P1("Date of birth (mm/dd/yyyy)"), "https://x.test/"), "03|08|1990");
  assert.equal(reads(P1("Date of birth (dd/mm/yyyy)"), "https://x.test/"), "08|03|1990");
  assert.equal(reads(P1("Date of birth", "出生日期（日/月/年）"), "https://evisa.test/"), "08|03|1990");
  assert.equal(reads(P1("Date of birth"), "https://dos.ny.gov/"), "03|08|1990", "a US agency reads the month first");
  assert.equal(reads(P1("Date of birth"), "https://aca-prod.accela.com/SF"), "03|08|1990");
  assert.equal(reads(P1("Date of birth"), "https://x.test/"), "||", "nobody can tell: it goes to the person");
  assert.equal(reads(P1("Date of birth (dd/mm/yyyy)"), "https://dos.ny.gov/"), "08|03|1990", "what the owner approved wins over the agency's habit");
});

test("a box's name in the page's code: the site's machinery isn't English", () => {
  const box = (label: string, over: Partial<Control>) => ({ selector: label, label, name: "", id: "", type: "text", tag: "input", hint: "", autocomplete: "", value: "", required: false, ...over }) as Control;
  const p = { fields: [{ label: { en: "Surname", zh: "姓" }, value: "Chen" }, { label: { en: "Given names", zh: "名" }, value: "Mei" }] } as never;
  assert.ok(fieldFor("Chen", p, box("Surname:", { id: "ctl00_PlaceHolderMain_attributes_txtLast", name: "ctl00$PlaceHolderMain$attributes$txtLast" })), "every box on an Accela portal carries the platform's own words");
  assert.equal(fieldFor("Chen", p, box("Father's surname", {})), null, "somebody else's surname is still somebody else's");
  assert.deepEqual(["ctl00_PlaceHolderMain_q1", "q12_year", "q12y", "mat-input-4", "applicant[last_name]", "address1"].map(plainName), ["", "year", "", "input", "applicant_last_name", "address1"]);
});
