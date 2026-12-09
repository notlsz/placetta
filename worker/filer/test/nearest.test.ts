// npm test: a portal Placetta has no steps for starts from the closest form of the same kind elsewhere (nearest.ts),
// as an outline only: nothing from the other site (its host, buttons, city or fee) reaches the model.
import { test } from "node:test";
import assert from "node:assert";
import { analogLines, kindOf, nearestForm } from "../src/nearest.ts";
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
    const lines = analogLines({ host: p.host, name: p.name, official, kind: kindOf(official, p.name)!, score: 1, form }).join("\n");
    assert.ok(!lines.includes(p.host) && !lines.includes(official), `${official}: names its site`);
    assert.ok(!/\$\d|button:|link:|label:|"/.test(lines), `${official}: carries a fee, a selector or a quote`);
    assert.ok(/need_person/.test(lines) && /never this site's steps/.test(lines), `${official}: the outline says it is only an outline`);
  }
});
