// The live form bench's reading of one page (src/formbench.ts), without a browser: which boxes count, what the rules
// read in them from the made-up business, what's left for the queue, and a page that stops for a person.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { benchPage, boxesOf, detailOf, markdownOf, robotsAllows, totalsOf, type BenchForm } from "../src/formbench.ts";
import type { Control, PageState } from "../src/guards.ts";
import type { Payload } from "../src/types.ts";

const mock: Payload = JSON.parse(readFileSync(new URL("../bench/mock.json", import.meta.url), "utf8"));
const forms: BenchForm[] = JSON.parse(readFileSync(new URL("../bench/forms.json", import.meta.url), "utf8")).forms;
const c = (label: string, x: Partial<Control> = {}): Control => ({ selector: `#${label.replace(/\W+/g, "-")}`, tag: "input", type: "text", label, name: "", id: "", autocomplete: "", value: "", ...x });
const page = (controls: Control[], x: Partial<PageState> = {}): PageState => ({ url: "https://www.example.gv.at/abfrage", title: "Abfrage", headings: [], controls, buttons: [], links: [], text: "", frames: [], markers: [], ...x });
const form: BenchForm = { url: "https://www.example.gv.at/abfrage", country: "AT", agency: "An agency", what: "a query", lang: "de", verified: "browser" };

test("the bench's list: official pages only, every one named, no page twice", () => {
  assert.ok(forms.length >= 30);
  assert.equal(new Set(forms.map((f) => f.url)).size, forms.length);
  for (const f of forms) {
    assert.match(f.url, /^https:\/\//, f.url);
    assert.match(f.country, /^[A-Z]{2}$/, f.url);
    assert.ok(f.agency && f.what, f.url);
  }
  assert.ok(new Set(forms.map((f) => f.country)).size >= 20, "twenty countries or more");
});

test("a page's boxes: what a person fills, never a button, a hidden field, a password or an upload", () => {
  const s = page([c("Familienname"), c("token", { type: "hidden" }), c("Suchen", { type: "submit" }), c("Kennwort", { type: "password" }), c("Datei", { type: "file" }), c("Bundesland", { tag: "select", type: "select", options: ["Wien", "Tirol"] })]);
  assert.deepEqual(boxesOf(s).map((x) => x.label), ["Familienname", "Bundesland"]);
});

test("what the rules read on a page from the made-up business, and the boxes left for the queue", () => {
  const r = benchPage(form, page([c("Geburtsdatum (TT.MM.JJJJ)"), c("Lieblingsfarbe")]), mock);
  assert.equal(r.status, "read");
  assert.equal(r.boxes, 2);
  assert.equal(r.read, 1);
  assert.ok(r.readings.some((x) => x.value === "23.07.1988" && x.field === "Owner's date of birth"), JSON.stringify(r.readings));
  // a birth date's box takes the birthday alone: a fiscal year's end is no one's birthday
  assert.deepEqual(r.readings.map((x) => x.field), ["Owner's date of birth"]);
  assert.equal(r.ambiguous, 0, "the rules alone choose the birthday");
  // a box that says only "Date" takes any approved date, so the model still chooses
  const any = benchPage(form, page([c("Datum (TT.MM.JJJJ)")]), mock);
  assert.equal(any.read, 1);
  assert.equal(any.ambiguous, 1, "any approved date fits a plain date box by the rules alone, so the model still chooses");
  // and a founding date's box never takes the fiscal year's end
  const founded = benchPage(form, page([c("Gründungsdatum (TT.MM.JJJJ)")]), mock);
  assert.ok(!founded.readings.some((x) => x.field === "Fiscal year end"), JSON.stringify(founded.readings));
  assert.deepEqual(r.unknown.map((x) => x.label), ["Lieblingsfarbe"]);
  // the log's detail names each box and the field it was read from, never the made-up value itself
  const d = detailOf([r]);
  assert.match(d, /read  "Geburtsdatum \(TT\.MM\.JJJJ\)" <- Owner's date of birth \(date\)/);
  assert.match(d, /queue "Lieblingsfarbe" text/);
  assert.ok(!d.includes("23.07.1988"));
  // a page with no box says what it showed instead
  const none = benchPage(form, page([], { title: "Just a moment...", text: "Checking your browser" }), mock);
  assert.match(detailOf([none]), /no box\. title "Just a moment\.\.\.".*text "Checking your browser"/);
  // a CAPTCHA is a stop, and the page is never worked
  const w = benchPage(form, page([c("Name")], { frames: ["https://www.google.com/recaptcha/api2/anchor?k=x"] }), mock);
  assert.equal(w.status, "stopped");
  assert.equal(w.stop, "captcha");
});

test("the totals and the summary count pages that didn't open apart from those that did", () => {
  const a = benchPage(form, page([c("Datum (TT.MM.JJJJ)"), c("Lieblingsfarbe")]), mock);
  const e = { ...a, url: "https://x.example.gov/", country: "US", status: "error" as const, error: "net::ERR_TIMED_OUT", boxes: 0, read: 0, ambiguous: 0, readings: [], unknown: [] };
  const t = totalsOf([a, e]);
  assert.deepEqual(t, { pages: 2, opened: 1, stopped: 0, errors: 1, skipped: 0, boxes: 2, read: 1, ambiguous: 1, countries: 1 });
  assert.match(markdownOf([a, e]).split("\n")[0], /^\*\*1 of 2 real agency pages opened\*\* \(1 countries\), 0 stopping for a person\. Of their 2 boxes, the rules alone read 1 \(50%\)/);
});

test("a page robots.txt closes to robots is never opened: the longest rule wins, an Allow on a tie", () => {
  const txt = ["# a comment", "User-agent: Googlebot", "Disallow: /", "", "User-agent: *", "Disallow: /forms/", "Allow: /forms/public/", "Disallow: /*.pdf$", "Disallow: /search?", ""].join("\n");
  assert.equal(robotsAllows(txt, "/"), true);
  assert.equal(robotsAllows(txt, "/forms/apply"), false);
  assert.equal(robotsAllows(txt, "/forms/public/apply"), true, "the longer Allow wins");
  assert.equal(robotsAllows(txt, "/guide.pdf"), false);
  assert.equal(robotsAllows(txt, "/guide.pdf.html"), true, "$ ends the rule");
  assert.equal(robotsAllows(txt, "/search?q=1"), false);
  assert.equal(robotsAllows("", "/anything"), true, "no file closes nothing");
  assert.equal(robotsAllows("User-agent: *\nDisallow:\n", "/x"), true, "an empty Disallow closes nothing");
  assert.equal(robotsAllows("User-agent: *\nDisallow: /\n", "/x"), false);
  // a group naming several robots, "*" among them, binds "*"
  assert.equal(robotsAllows("User-agent: bingbot\nUser-agent: *\nDisallow: /x\n", "/x/y"), false);
  // the counted page is closed: it's left unopened, and counted apart from pages that opened
  const sk = { url: "https://closed.example.gov/form", country: "XX", agency: "Closed", status: "skipped" as const, boxes: 0, read: 0, ambiguous: 0, readings: [], unknown: [] };
  const t = totalsOf([sk]);
  assert.equal(t.opened, 0);
  assert.equal(t.skipped, 1);
  assert.match(markdownOf([sk]), /closed to robots, not opened/);
});
