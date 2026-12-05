// npm run test:banking: the business account's route, what's missing, what goes to the partner and what never does.
import assert from "node:assert/strict";
import { airwallexAccountBody, airwallexStatus, bankRoute, companyFrom, entityOf, missingFor, packetFor, stripeAccountParams, stripeStatus, stripeStructure, usAddress } from "../src/banking";

let n = 0;
const t = (name: string, f: () => void) => { f(); n++; console.log(`ok ${n} ${name}`); };

const facts = [
  { label: { en: "Legal name" }, value: { en: "Golden Ox Tea LLC" } },
  { label: { en: "Entity" }, value: { en: "California limited liability company" } },
  { label: { en: "EIN" }, value: { en: "88-1234567" } },
  { label: { en: "Owner" }, value: { en: "You, sole member" } },
  { label: { en: "Storefront" }, value: { en: "123 Main St, Suite 4, San Jose, CA 95112" } },
  { label: { en: "What you sell" }, value: { en: "Milk tea and packaged snacks" } },
];

t("the company is read from the business facts, and a masked EIN is never sent", () => {
  const c = companyFrom({ facts, country: "US", region: "CA", segment: "restaurant", docs: ["formation", "ein"] });
  assert.equal(c.name, "Golden Ox Tea LLC");
  assert.equal(c.entity, "llc");
  assert.equal(c.members, 1);
  assert.equal(c.taxId, "88-1234567");
  assert.deepEqual(c.address, { line1: "123 Main St", line2: "Suite 4", city: "San Jose", region: "CA", postal: "95112", country: "US" });
  const masked = companyFrom({ facts: facts.map((f) => f.label.en === "EIN" ? { ...f, value: { en: "••-•••4567" } } : f), country: "US", docs: [] });
  assert.equal(masked.taxId, null);
  assert.ok(missingFor(masked, "stripe").includes("tax_id"));
});

t("each entity as people write it, and Stripe's structure for it", () => {
  assert.equal(entityOf("Delaware C corporation"), "corp");
  assert.equal(entityOf("New York professional limited liability company"), "pllc");
  assert.equal(entityOf("Texas limited partnership"), "lp");
  assert.equal(entityOf("California nonprofit public benefit corporation"), "nonprofit");
  assert.equal(entityOf("香港有限公司"), "corp");
  assert.equal(stripeStructure("llc", 1), "single_member_llc");
  assert.equal(stripeStructure("llc", 3), "multi_member_llc");
  assert.equal(stripeStructure("corp"), "private_corporation");
  assert.equal(usAddress("somewhere in town"), null);
});

t("the route: Stripe for a US company only while it is switched on; the bank's file otherwise", () => {
  assert.equal(bankRoute({ country: "US", entity: "llc" }, ["stripe"]), "stripe");
  assert.equal(bankRoute({ country: "US", entity: "llc" }, []), "packet", "off until the founder lists it");
  assert.equal(bankRoute({ country: "US", entity: "sole" }, ["stripe"]), "packet", "a sole proprietor's account is a person's");
  assert.equal(bankRoute({ country: "HK", entity: "corp" }, ["stripe"]), "packet");
});

t("nothing goes to the partner until the formation papers and the EIN letter are on file", () => {
  const c = companyFrom({ facts, country: "US", segment: "restaurant", docs: [] });
  assert.deepEqual(missingFor(c, "stripe"), ["formation_doc", "ein_doc"]);
  assert.deepEqual(missingFor({ ...c, docs: ["formation", "ein"] }, "stripe"), []);
});

t("what Stripe gets: the company, never an owner's number; identity and terms on Stripe's own page", () => {
  const c = companyFrom({ facts, country: "US", segment: "restaurant", docs: ["formation", "ein"] });
  const p = stripeAccountParams(c, { workspace: "w1" });
  assert.equal(p["company[name]"], "Golden Ox Tea LLC");
  assert.equal(p["company[tax_id]"], "881234567");
  assert.equal(p["company[structure]"], "single_member_llc");
  assert.equal(p["capabilities[treasury][requested]"], "true");
  assert.equal(p["controller[stripe_dashboard][type]"], "none");
  assert.equal(p["business_profile[mcc]"], "5812");
  for (const k of Object.keys(p)) assert.ok(!/ssn|id_number|dob|individual|person|representative|tos_acceptance|external_account/.test(k), `${k} is the owner's, on Stripe's page`);
});

t("the application's state comes from Stripe's own answer", () => {
  assert.equal(stripeStatus({ status: "inactive", requirements: { currently_due: ["representative.id_number"] } }, null), "identity");
  assert.equal(stripeStatus({ status: "pending", requirements: { currently_due: [] } }, null), "review");
  assert.equal(stripeStatus({ status: "inactive", requirements: { disabled_reason: "rejected.other" } }, null), "refused");
  assert.equal(stripeStatus({ status: "active" }, { status: "open" }), "open");
});

t("the bank's file says what Placetta has and what the owner brings", () => {
  const us = packetFor(companyFrom({ facts, country: "US", docs: ["formation"] }));
  assert.equal(us.have.length, 1);
  assert.ok(us.bring.some((x) => /EIN/.test(x.en)) && us.bring.some((x) => /ID/.test(x.en)));
  const hk = packetFor({ name: "Golden Ox Ltd", country: "HK", entity: "corp", docs: ["formation"] });
  assert.match(hk.have[0].en, /Certificate of Incorporation/);
});

t("Airwallex: Hong Kong while switched on; the company and the owner's agreement only; its status read as Airwallex says", () => {
  assert.equal(bankRoute({ country: "HK", entity: "corp" }, ["airwallex"]), "airwallex");
  assert.equal(bankRoute({ country: "US", entity: "llc" }, ["stripe", "airwallex"]), "stripe", "Stripe first in the US");
  assert.equal(bankRoute({ country: "HK", entity: "corp" }, []), "packet");
  const hk = { name: "Golden Ox Ltd", country: "HK", entity: "corp" as const, docs: ["formation"], description: "Tea", address: { line1: "1 Queen's Road", city: "Central", country: "HK" } };
  assert.deepEqual(missingFor(hk, "airwallex"), []);
  const b = airwallexAccountBody(hk, { email: "owner@goldenox.hk", workspace: "w1" });
  assert.equal(b.account_details.business_details.business_name, "Golden Ox Ltd");
  assert.equal(b.account_details.business_details.registration_address.country_code, "HK");
  assert.ok(!/passport|identification|date_of_birth|nationality/.test(JSON.stringify(b)), "no owner's identity: that is Airwallex's hosted flow");
  assert.deepEqual(["CREATED", "SUBMITTED", "ACTION_REQUIRED", "ACTIVE", "SUSPENDED"].map(airwallexStatus), ["identity", "review", "identity", "open", "refused"]);
});

console.log(`\n${n} passed`);
