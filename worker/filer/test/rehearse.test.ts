// The rehearsal fleet's own judgement (src/rehearse.ts): which filings are kept back, which page is a form and which only
// looks things up, and which link leads to the filing. No browser: page states as the worker reads them.
import assert from "node:assert/strict";
import test from "node:test";
import { held, leadsTo, looksUp, formBoxes } from "../src/rehearse.ts";
import type { PageState } from "../src/guards.ts";

const page = (o: Partial<PageState>): PageState => ({ url: "https://agency.example.gov/food", title: "", headings: [], text: "", controls: [], buttons: [], links: [], ...o }) as PageState;
const link = (text: string, href: string) => ({ selector: href, text, href });
const btn = (text: string) => ({ selector: text, text }) as PageState["buttons"][number];
const t = { id: "x", url: "https://agency.example.gov/food", hosts: ["portal.example.net"], title: "Food establishment permit", country: "US" };

test("a filing kept back stays kept back, and about one in four is", () => {
  assert.equal(held("fda-ffr"), held("fda-ffr"));
  const n = Array.from({ length: 4000 }, (_, i) => held(`form-${i}`)).filter(Boolean).length;
  assert.ok(n > 880 && n < 1120, `${n} of 4000`);
});
test("a licence search is not an application, and an application with a search box is", () => {
  assert.equal(looksUp(page({ title: "License Lookup", buttons: [btn("Search"), btn("Clear")] })), true);
  assert.equal(looksUp(page({ title: "Permits", buttons: [btn("Find")] })), true);
  assert.equal(looksUp(page({ title: "Business license application", buttons: [btn("Search"), btn("Continue")] })), false);
  assert.equal(looksUp(page({ title: "Business license application", buttons: [btn("Submit application")] })), false);
});
test("the site's own search and feedback boxes are nobody's application", () => {
  const box = (label: string) => ({ selector: label, label, name: "", id: "", type: "text", tag: "input" }) as unknown as PageState["controls"][number];
  assert.deepEqual(formBoxes(page({ controls: [box("Search this site"), box("Was this page helpful?"), box("Legal business name")] })).map((c) => c.label), ["Legal business name"]);
});
test("the link that leads to the filing: by its name, by \"apply online\", on the portal its destination names; never the site's furniture", () => {
  const to = (links: PageState["links"]) => leadsTo(page({ links }), t, new Set(["https://agency.example.gov/food"]));
  assert.equal(to([link("News", "https://agency.example.gov/news"), link("Food establishment permit application", "https://agency.example.gov/food/apply")]), "https://agency.example.gov/food/apply");
  assert.equal(to([link("Apply online", "https://agency.example.gov/a")]), "https://agency.example.gov/a");
  assert.equal(to([link("Log in to apply online", "https://agency.example.gov/a"), link("Contact us", "https://agency.example.gov/c")]), null);
  assert.equal(to([link("Apply online", "https://ads.example.com/a")]), null, "another company's site");
  assert.equal(to([link("Apply online", "https://portal.example.net/new")]), "https://portal.example.net/new");
});
