// npm test: a portal Placetta has no steps for starts from the closest form of the same kind elsewhere (nearest.ts),
// as an outline only: nothing from the other site (its host, buttons, city or fee) reaches the model.
import { test } from "node:test";
import assert from "node:assert";
import { analogLines, countryOf, kindOf, nearestForm, outlineOfRow, type Outline } from "../src/nearest.ts";
import { PLAYBOOKS } from "../src/playbooks.ts";

test("every form with a playbook has a kind, so each can serve as another portal's outline", () => {
  for (const p of PLAYBOOKS) for (const official of Object.keys(p.forms)) assert.ok(kindOf(official, p.name), `${official} has no kind`);
});

test("an unseen city's food permit starts from a food permit, a new state's LLC from an LLC, a new country's e-visa from a visa", () => {
  const near = (official: string, title: string, host = "portal.example.gov") => nearestForm({ official, title, labels: [], host }, PLAYBOOKS);
  assert.equal(near("lyon-food", "Food establishment registration")?.kind, "food permit");
  assert.equal(near("tx-llc", "Certificate of Formation, limited liability company")?.kind, "llc or corporation");
  assert.equal(near("visa-ke-eta", "Electronic travel authorization (eVisa)")?.kind, "visa");
  assert.equal(near("nyc-sales-tax", "Sales tax certificate of authority")?.kind, "sales tax");
  assert.equal(near("ny-btr", "Business tax receipt")?.kind, "business tax");
});

test("no outline when nothing shares the kind: a wrong outline is worse than none", () => {
  assert.equal(nearestForm({ official: "fish-1", title: "Recreational fishing license", labels: [], host: "h.gov" }, PLAYBOOKS), null);
});

test("a portal's own playbook is never its own analog, nor the same form id", () => {
  const sj = PLAYBOOKS.find((p) => p.host === "sjpermits.org")!;
  const a = nearestForm({ official: "sj-building-ti", title: "Building permit, tenant improvement", labels: [], host: "sjpermits.org" }, PLAYBOOKS);
  assert.ok(a && a.host !== sj.host && a.official !== "sj-building-ti");
});

test("the closer the approved lines are to a form's steps, the higher it ranks", () => {
  const plain = nearestForm({ official: "x-food", title: "food permit", labels: [], host: "x.gov" }, PLAYBOOKS)!;
  const close = nearestForm({ official: "x-food", title: "food permit", labels: ["zoning use permit", "sales tax license", "licensed establishment", "entity registration"], host: "x.gov" }, PLAYBOOKS)!;
  assert.ok(close.score > plain.score);
  assert.equal(close.official, "den-food-license");
});

test("what the model reads carries nothing from the other site: no host, form id, selector, quote or fee", () => {
  for (const p of PLAYBOOKS) for (const [official, form] of Object.entries(p.forms)) {
    const lines = analogLines({ host: p.host, name: p.name, official, kind: kindOf(official, p.name)!, score: 1, source: "guide", steps: form.steps.map((x) => x.do) }).join("\n");
    assert.ok(!lines.includes(p.host) && !lines.includes(official), `${official}: names its site`);
    assert.ok(!/\$\d|button:|link:|label:|"/.test(lines), `${official}: carries a fee, a selector or a quote`);
    assert.ok(/need_person/.test(lines) && /never this site's steps/.test(lines), `${official}: the outline says it is only an outline`);
  }
});

/* ---------------- the learned library: recorded runs and taught playbooks (filer_outlines) ---------------- */

const recorded = (host: string, official: string, steps: unknown[], uses = 1) => outlineOfRow({ host, official, name: `${official} on ${host}`, source: "recorded", verified: true, uses, steps })!;

test("a recorded run becomes kinds of step: login, filling, a declaration, the fee, the send, the confirmation; plain clicks drop out", () => {
  const o = recorded("sos.tx.gov", "tx-llc", [
    { a: "fill", login: true }, { a: "fill" }, { a: "select" }, { a: "check", agree: true }, { a: "check" }, { a: "click" }, { a: "upload" },
    { a: "fill", card: true }, { a: "click", submit: true },
  ]);
  assert.deepEqual(o.steps, ["sign_in", "fill", "choose", "agree", "choose", "upload", "pay", "submit", "receipt"]);
});

test("a taught playbook's kinds are kept as written; anything that isn't a kind, a bad host or an empty outline is dropped", () => {
  assert.deepEqual(outlineOfRow({ host: "demarches.lyon.fr", official: "lyon-food", name: "Lyon", source: "taught", verified: true, uses: 2, steps: ["sign_in", "fill", "rm -rf", 3, "review"] })?.steps, ["sign_in", "fill", "review"]);
  assert.equal(outlineOfRow({ host: "Bad Host!", official: "x", source: "taught", steps: ["fill"] }), null);
  assert.equal(outlineOfRow({ host: "a.gov", official: "x", source: "recorded", steps: [] }), null);
  assert.equal(outlineOfRow({ host: "a.gov", official: "x", source: "nonsense", steps: ["fill"] }), null);
  assert.equal(outlineOfRow({ host: "a.gov", official: "x", source: "recorded", steps: { not: "an array" } }), null);
});

test("a country is read from its own domain; .com and .net say nothing", () => {
  assert.equal(countryOf("evisa.gov.mz"), "mz");
  assert.equal(countryOf("demarches.lyon.fr"), "fr");
  assert.equal(countryOf("sjpermits.org"), null);
  assert.equal(countryOf("boiefiling.fincen.gov"), "us");
  assert.equal(countryOf("aca-prod.accela.com"), null);
});

test("what Odelia filed on live portals widens the outlines: a kind no guide covers gets one from a recorded run", () => {
  const want = { official: "be-liquor", title: "Liquor license", labels: [], host: "liquor.example.gov" };
  assert.equal(nearestForm(want, PLAYBOOKS), null, "no guide is a liquor license");
  // a liquor license isn't a kind yet: the library still needs the kind to match, so nothing is invented
  assert.equal(nearestForm(want, PLAYBOOKS, [recorded("abc.ca.gov", "ca-liquor", [{ a: "fill" }])]), null);
  const llc = nearestForm({ official: "de-llc", title: "Certificate of Formation, LLC", labels: [], host: "icis.corp.delaware.gov" }, PLAYBOOKS,
    [recorded("sos.tx.gov", "tx-llc", [{ a: "fill", login: true }, { a: "fill" }, { a: "click", submit: true }], 20)])!;
  assert.equal(llc.kind, "llc or corporation");
});

test("the same portal's other forms, then the same country, rank above a form of the same kind elsewhere", () => {
  const lib: Outline[] = [
    recorded("other.example.com", "x-food-permit", [{ a: "fill" }]),
    recorded("www.servicepublic.fr", "fr-food-permit", [{ a: "fill", login: true }, { a: "fill" }]),
    recorded("demarches.lyon.fr", "lyon-food-terrace", [{ a: "upload" }, { a: "fill" }]),
  ];
  const want = { official: "lyon-food", title: "Food permit", labels: [], host: "demarches.lyon.fr" };
  assert.equal(nearestForm(want, PLAYBOOKS, lib)!.official, "lyon-food-terrace", "same portal first");
  assert.equal(nearestForm(want, PLAYBOOKS, lib.slice(0, 2))!.official, "fr-food-permit", "then the same country");
  assert.equal(nearestForm({ ...want, official: "lyon-food-terrace" }, PLAYBOOKS, lib.slice(2))!.official === "lyon-food-terrace", false, "never the form's own steps");
});

test("an outline used more, and reviewed, wins a tie", () => {
  const a = recorded("a.example.com", "x-food-1", [{ a: "fill" }], 0), b = recorded("b.example.com", "x-food-2", [{ a: "fill" }], 20);
  assert.equal(nearestForm({ official: "y-food", title: "food permit", labels: [], host: "z.example.net" }, [], [a, b])!.official, "x-food-2");
});
