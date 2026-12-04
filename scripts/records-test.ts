// npm run test:records: Odelia reads the owner's own exports (src/records.ts): a calendar (.ics) with repeating events,
// payroll and vendor payments as CSV and Excel. Rows are matched by words and dates, money is added up by code, and an
// account or Social Security number never comes back whole.

import { dayOf, masked, moneyOf, queryEvents, queryTable, readCsv, readIcs, readXlsx } from "../src/records";
import { xlsx } from "../src/xlsx";

let n = 0, fails = 0;
const ok = (c: unknown, m: string, x?: unknown) => { n++; if (c) console.log("ok  ", m); else { console.error("FAIL", m, x === undefined ? "" : JSON.stringify(x).slice(0, 700)); fails++; } };
const eq = (a: unknown, b: unknown, m: string) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

console.log("\n# Days and money as apps write them");
eq(["2026-03-05", "3/5/2026", "03/05/26", "Mar 5, 2026", "5 March 2026", "2026/3/5", "05.03.2026", "2026-03-05T14:00:00", "Payroll", "13/45/2026", ""].map(dayOf),
  ["2026-03-05", "2026-03-05", "2026-03-05", "2026-03-05", "2026-03-05", "2026-03-05", "2026-03-05", "2026-03-05", null, null, null], "a day in every way the apps write one, and nothing that isn't");
eq(["$1,234.56", "-12", "(45.00)", "1.234,56", "USD 80", "Net 30", "", "12.5%"].map(moneyOf), [1234.56, -12, -45, 1234.56, 80, null, null, 12.5], "an amount, a negative in brackets, a European decimal comma; words aren't money");
eq([masked("123-45-6789", "SSN"), masked("000123456789", "Account number"), masked("021000021", "Routing"), masked("4111 1111 1111 1111", "Card"), masked("(415) 555-0134", "Phone"), masked("14155550134", "Mobile phone"), masked("$1,234.56", "Amount"), masked("Sunrise Packaging", "Vendor"), masked("123456789", "Memo")],
  ["•••• 6789", "•••• 6789", "•••• 0021", "•••• 1111", "(415) 555-0134", "14155550134", "$1,234.56", "Sunrise Packaging", "•••• 6789"], "account, routing, card and Social Security numbers show their last four; a phone, an amount and a name are left as they are");

console.log("\n# A vendor payments export from QuickBooks: a report title above the table, quoted commas, Windows line ends");
const vendorCsv = "﻿Lucky Leaf Tea LLC\r\nVendor Payments\r\nJanuary - March 2026\r\n\r\nDate,Vendor,Memo,Check No,Account,Amount\r\n01/05/2026,Sunrise Packaging,\"Cups, lids\",1042,000123456789,\"$1,200.50\"\r\n01/20/2026,Golden Dairy,Milk,1043,000123456789,860.00\r\n02/05/2026,Sunrise Packaging,Straws,1051,000123456789,(40.00)\r\n03/02/2026,Sunrise Packaging,\"Cups, lids\",1060,000123456789,\"1,310.00\"\r\n";
const vt = readCsv(vendorCsv);
eq(vt.columns, ["Date", "Vendor", "Memo", "Check No", "Account", "Amount"], "the header is found under the report's title lines");
eq(vt.rows.length, 4, "every payment is a row");
const sun = queryTable(vt, { words: ["sunrise"] });
ok(sun.matched === 3 && (sun.totals as Record<string, number>).Amount === 2470.5 && sun.date_column === "Date" && !("Check No" in (sun.totals as object)), "a vendor's payments are found by its name and added up by code; a check number isn't money", sun);
ok(sun.rows.every(r => r.Account === "•••• 6789") && sun.rows[0].Memo === "Cups, lids", "the bank account shows its last four; a quoted comma stays in its cell", sun.rows[0]);
const q1 = queryTable(vt, { from: "2026-01-01", to: "2026-01-31" });
ok(q1.matched === 2 && (q1.totals as Record<string, number>).Amount === 2060.5, "January's payments, by the dates in the file", q1);
const lim = queryTable(vt, { limit: 1 });
ok(lim.rows.length === 1 && lim.matched === 4 && (lim.totals as Record<string, number>).Amount === 3330.5, "listing one row still adds up every match", lim);
let threw = "";
try { queryTable(readCsv("Vendor,Amount\nA,1\nB,2"), { from: "2026-01-01" }); } catch (e) { threw = (e as Error).message; }
ok(/no column of dates/.test(threw), "a date range on a file with no dates is said, not ignored", threw);
const euro = readCsv("Datum;Lieferant;Betrag\n05.03.2026;Bäckerei Moll;1.234,50\n06.03.2026;Bäckerei Moll;10,00\n");
ok(queryTable(euro, { words: ["moll"], from: "2026-03-01", to: "2026-03-31" }).matched === 2 && (queryTable(euro, { words: ["moll"] }).totals as Record<string, number>).Betrag === 1244.5, "a European export: semicolons, day-first dates, decimal commas", queryTable(euro, {}));

console.log("\n# Payroll in Excel");
const payroll = xlsx([{ name: "Payroll", plain: true, cols: [{ title: "", width: 10 }, { title: "", width: 10 }, { title: "", width: 10 }, { title: "", width: 10 }, { title: "", width: 10 }], rows: [
  ["Pay date", "Employee", "SSN", "Hours", "Net pay"],
  [{ v: "2026-11-15", kind: "date" }, "Wei Zhang", "123-45-6789", 80, { v: 2140.25, kind: "money" }],
  [{ v: "2026-11-30", kind: "date" }, "Wei Zhang", "123-45-6789", 76, { v: 2033.5, kind: "money" }],
  [{ v: "2026-11-30", kind: "date" }, "Ana Ruiz", "987-65-4321", 60, { v: 1500, kind: "money" }],
] }]);
const pt = readXlsx(payroll);
eq([pt.sheet, pt.columns], ["Payroll", ["Pay date", "Employee", "SSN", "Hours", "Net pay"]], "the sheet and its header are read");
const wei = queryTable(pt, { words: ["wei"], from: "2026-11-01", to: "2026-11-30" });
ok(wei.matched === 2 && (wei.totals as Record<string, number>)["Net pay"] === 4173.75 && !("Hours" in (wei.totals as object)), "one person's pay for the month, added up; hours aren't money", wei);
ok(wei.rows.every(r => r.SSN === "•••• 6789") && wei.rows[0]["Pay date"] === "2026-11-15", "the Social Security number shows its last four; Excel's serial days read as dates", wei.rows);
threw = "";
try { readXlsx(new Uint8Array([1, 2, 3])); } catch (e) { threw = (e as Error).message; }
ok(/isn't an Excel file/.test(threw), "a file that isn't a workbook is said plainly");

console.log("\n# A calendar exported from Google Calendar");
const ics = [
  "BEGIN:VCALENDAR", "VERSION:2.0",
  "BEGIN:VEVENT", "SUMMARY:Health inspection\\, Flushing store", "DTSTART:20261208T150000Z", "DTEND:20261208T160000Z", "LOCATION:136-20 Roosevelt Ave", "DESCRIPTION:Bring the food handler\\ncertificates", "END:VEVENT",
  "BEGIN:VEVENT", "SUMMARY:Staff meeting", "DTSTART;TZID=America/New_York:20261201T090000", "DTEND;TZID=America/New_York:20261201T093000", "RRULE:FREQ=WEEKLY;BYDAY=TU,TH;COUNT=6", "EXDATE;TZID=America/New_York:20261203T090000", "END:VEVENT",
  "BEGIN:VEVENT", "SUMMARY:Rent due", "DTSTART;VALUE=DATE:20260101", "DTEND;VALUE=DATE:20260102", "RRULE:FREQ=MONTHLY;UNTIL=20270101", "END:VEVENT",
  "BEGIN:VEVENT", "SUMMARY:Grand opening wee", " kend", "DTSTART;VALUE=DATE:20261212", "DTEND;VALUE=DATE:20261214", "END:VEVENT",
  "BEGIN:VEVENT", "SUMMARY:Cancelled tasting", "DTSTART:20261209T170000Z", "STATUS:CANCELLED", "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");
const dec = readIcs(ics, "2026-12-01", "2026-12-31");
eq(dec.map(e => [e.title, e.start]), [
  ["Rent due", "2026-12-01"], ["Staff meeting", "2026-12-01T09:00"], ["Staff meeting", "2026-12-08T09:00"], ["Health inspection, Flushing store", "2026-12-08T15:00Z"], ["Staff meeting", "2026-12-10T09:00"],
  ["Grand opening weekend", "2026-12-12"], ["Staff meeting", "2026-12-15T09:00"], ["Staff meeting", "2026-12-17T09:00"],
], "December's events in order: a weekly meeting on its two days for its six times less the one called off, the monthly rent, a folded title, and no cancelled event");
const insp = dec.find(e => /inspection/.test(e.title))!;
ok(insp.where === "136-20 Roosevelt Ave" && insp.note === "Bring the food handler certificates" && insp.end === "2026-12-08T16:00Z", "an event keeps its place, its note and its end", insp);
eq(dec.find(e => /opening/.test(e.title))!.end, "2026-12-13", "an all-day event ends on its own last day, not the day after");
const rents = readIcs(ics, "2026-01-01", "2026-12-31").filter(e => e.title === "Rent due");
ok(rents.length === 12 && rents.every(r => r.repeats), "a monthly event comes once a month until it ends", rents.map(r => r.start));
eq(queryEvents(dec, { words: ["staff"] }).matched, 5, "events are found by a word in their title");

console.log(fails ? `\n${fails} of ${n} failed` : `\nall ${n} passed`);
process.exit(fails ? 1 : 0);
