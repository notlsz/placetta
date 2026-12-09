// deno test supabase/functions/billing/simple_test.ts
// The simple model: the price a filing is shown before approval, the server's check on the approval, the price ladder
// (2026-12-09), what's never charged, the chain plan's minimum, and the exact Stripe prices it may charge from.
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { isChain, licenseFactsOf, planQuantity, simpleApproval, simplePriceOk, simpleQuote } from "./logic.ts";
import { complexOf, licenseTierOf, SIMPLE, SIMPLE_PRICE_ENV, typicalOpeningUsd } from "../../../src/pricing.ts";

const all = () => true, none = () => false;
const facts = (name: string, fee: number | null = null) => ({ name, govFeeUsd: fee });

Deno.test("the founder's numbers", () => {
  assertEquals([SIMPLE.planStoreMonthUsd, SIMPLE.licenseOnApprovalUsd, SIMPLE.complexOnApprovalUsd, SIMPLE.renewalUsd, SIMPLE.previewUsd, SIMPLE.chainMinStores], [149, 149, 999, 99, 0, 10]);
  assertEquals([SIMPLE.majorUsd, SIMPLE.careUsd, SIMPLE.regulatedFromUsd, SIMPLE.brandFromYearUsd], [2500, 5000, 10000, 25000]);
  assertEquals(SIMPLE_PRICE_ENV.plan.cents, 178800);
  assertEquals([SIMPLE_PRICE_ENV.major.cents, SIMPLE_PRICE_ENV.care.cents, SIMPLE_PRICE_ENV.major.interval, SIMPLE_PRICE_ENV.care.interval], [250000, 500000, null, null]);
  // a restaurant in San José: 9 licenses, the health plan check and the tenant improvement's building permit
  assertEquals(typicalOpeningUsd(), 9 * 149 + 999 + 2500);
});

Deno.test("the price ladder: each license priced by how hard it is", () => {
  for (const n of ["Food facility plan check", "Food establishment plan review", "USDA import permit", "TTB importer's basic permit", "MSB registration (FinCEN)", "Massage establishment license", "Seller of travel registration"]) assertEquals(licenseTierOf(n), "complex", n);
  for (const n of ["Alcoholic beverage license", "Conditional use permit to sell alcohol", "Building permit for a tenant improvement", "Building permit for the build-out (DOB alteration)", "Building plan review", "Federal firearms license (FFL)", "Contractor's license", "Real estate broker license"]) assertEquals(licenseTierOf(n), "major", n);
  for (const n of ["Pharmacy license", "DEA registration", "Child care center license", "Home health agency license"]) assertEquals(licenseTierOf(n), "care", n);
  for (const n of ["State money transmitter license", "Money service operator licence"]) assertEquals(licenseTierOf(n), "regulated", n);
  for (const n of ["Seller's permit", "Health permit to operate a food facility", "Sign permit", "City of San José Business Tax Certificate", "Alcohol dealer registration", "Application for Employer Identification Number (EIN)", "Tobacco retailer license"]) assertEquals(licenseTierOf(n), "license", n);
  assertEquals(complexOf("Alcoholic beverage license")?.id, "liquor");
});

Deno.test("what staff complete and inspections inside a permit are never charged", () => {
  for (const n of ["Food handler cards for staff", "Certified food protection manager", "Building final inspection", "Food Protection Certificate (course and exam)"]) assertEquals(licenseTierOf(n), "free", n);
  // found by the liquor-license journey: New York's community board notice is a step of the liquor license (charged once),
  // not a second complex license; France's hygiene training and the EU's hygiene rules have nothing to file
  for (const n of ["Community board notice for the liquor license", "Food hygiene training (the operator and at least one staff member)", "EU food hygiene rules (Regulation (EC) 852/2004)"]) assertEquals(licenseTierOf(n), "free", n);
  assertEquals(licenseTierOf("Restaurant wine license (beer and wine)"), "major");
});

Deno.test("a quote: $149, $999 (charged on the agency's decision), $2,500 and $5,000 (paid on approving the filing), a $99 renewal, included on the plan, or a team quote", () => {
  const base = { renewal: false, paid: null, chain: false, onPlan: false, automated: false, priceOk: all };
  assertEquals(simpleQuote(facts("Sign permit", 445), base).cents, 14900);
  assert(simpleQuote(facts("Sign permit", 445), base).line.en.includes("($445) is passed through at cost"));
  assertEquals(simpleQuote(facts("Food facility plan check"), base).cents, 99900);
  assertEquals([simpleQuote(facts("Alcoholic beverage license"), base).tier, simpleQuote(facts("Alcoholic beverage license"), base).cents], ["major", 250000]);
  assertEquals([simpleQuote(facts("Pharmacy license"), base).tier, simpleQuote(facts("Pharmacy license"), base).cents], ["care", 500000]);
  assert(simpleQuote(facts("Alcoholic beverage license"), base).line.en.includes("refunded in full"));
  // a regulated license is never priced online, even with every Stripe price set
  const reg = simpleQuote(facts("State money transmitter license"), base);
  assert(reg.tier === "regulated" && !reg.priceOk && reg.cents === 0 && reg.line.en.includes("Nothing is charged"));
  assertEquals(simpleQuote(facts("Sign permit"), { ...base, renewal: true }).tier, "renewal");
  assertEquals(simpleQuote(facts("Sign permit"), { ...base, renewal: true }).cents, 9900);
  const chain = simpleQuote(facts("Sign permit"), { ...base, chain: true, onPlan: true });
  assertEquals([chain.tier, chain.cents], ["chain", 0]);
  // the chain includes the $149 and $999 licenses and every renewal; a major or care license is still charged
  assertEquals(simpleQuote(facts("Food facility plan check"), { ...base, chain: true, onPlan: true }).tier, "chain");
  assertEquals(simpleQuote(facts("Sign permit"), { ...base, chain: true, onPlan: true, renewal: true }).tier, "chain");
  assertEquals([simpleQuote(facts("Alcoholic beverage license"), { ...base, chain: true, onPlan: true }).tier, simpleQuote(facts("Alcoholic beverage license"), { ...base, chain: true, onPlan: true }).cents], ["major", 250000]);
  assertEquals(simpleQuote(facts("Pharmacy license"), { ...base, chain: true, onPlan: true }).cents, 500000);
  // a comp includes everything
  assertEquals(simpleQuote(facts("Pharmacy license"), { ...base, comped: true }).tier, "chain");
  // the store plan: a renewal Odelia files on her own is included; one that needs the team is $99; a new license is $149
  assertEquals(simpleQuote(facts("Sign permit"), { ...base, onPlan: true, automated: true, renewal: true }).tier, "plan");
  assertEquals(simpleQuote(facts("Sign permit"), { ...base, onPlan: true, automated: true, renewal: true }).cents, 0);
  assertEquals(simpleQuote(facts("Sign permit"), { ...base, onPlan: true, automated: false, renewal: true }).cents, 9900);
  assertEquals(simpleQuote(facts("Sign permit"), { ...base, onPlan: false, automated: true, renewal: true }).cents, 9900);
  assertEquals(simpleQuote(facts("Sign permit"), { ...base, onPlan: true, automated: true }).cents, 14900);
  const q = simpleQuote(facts("Sign permit"), { ...base, priceOk: none });
  assert(!q.priceOk && q.line.en.includes("the team sends a quote") && q.line.en.includes("Nothing is charged"));
  const free = simpleQuote(facts("Food handler cards for staff"), { ...base, priceOk: none });
  assert(free.priceOk && free.cents === 0);
  const paid = simpleQuote(facts("Sign permit"), { ...base, paid: { tier: "license", cents: 29900 } });   // paid up front at $299, before outcome pricing: keeps its price
  assert(paid.paid && paid.line.en.startsWith("Paid"));
});

Deno.test("the approval must be the exact price and kind shown", () => {
  const q = simpleQuote(facts("Sign permit"), { renewal: false, paid: null, chain: false, onPlan: false, automated: false, priceOk: all });
  assertEquals(simpleApproval(q, { tier: "license", cents: 14900 }), { ok: true });
  assertEquals((simpleApproval(q, { tier: "license", cents: 14899 }) as { code: string }).code, "price_changed");
  assertEquals((simpleApproval(q, { tier: "renewal", cents: 14900 }) as { code: string }).code, "price_changed");
  assertEquals((simpleApproval(q, {}) as { code: string }).code, "price_changed");
});

Deno.test("the store plan bills every store; at 10 or more, every $149 and $999 license is included", () => {
  assertEquals(planQuantity(0), 1);
  assertEquals(planQuantity(37), 37);
  assertEquals(isChain(9), false);
  assertEquals(isChain(10), true);
});

Deno.test("only the exact Stripe price is charged", () => {
  assert(simplePriceOk("license", { unit_amount: 14900, currency: "usd", recurring: null }));
  assert(!simplePriceOk("license", { unit_amount: 14900, currency: "usd", recurring: { interval: "year" } }));
  assert(!simplePriceOk("complex", { unit_amount: 99800, currency: "usd", recurring: null }));
  assert(simplePriceOk("major", { unit_amount: 250000, currency: "usd", recurring: null }));
  assert(!simplePriceOk("major", { unit_amount: 99900, currency: "usd", recurring: null }));
  assert(simplePriceOk("care", { unit_amount: 500000, currency: "usd", recurring: null }));
  assert(!simplePriceOk("care", { unit_amount: 500000, currency: "usd", recurring: { interval: "year" } }));
  assert(simplePriceOk("plan", { unit_amount: 178800, currency: "usd", recurring: { interval: "year", interval_count: 1 } }));
  assert(!simplePriceOk("plan", { unit_amount: 14900, currency: "usd", recurring: { interval: "month" } }));
  assert(!simplePriceOk("renewal", null));
});

Deno.test("a filing's facts: its name and the agency's fee, from the saved workspace only", () => {
  const apps = [{ id: "a", name: { en: "Sign permit" }, fees: [{ amount: 400 }, { amount: 45 }] }, { id: "b", name: { en: "EIN" }, fees: [] }];
  assertEquals(licenseFactsOf(apps, "a"), { name: "Sign permit", govFeeUsd: 445 });
  assertEquals(licenseFactsOf(apps, "b"), { name: "EIN", govFeeUsd: null });
  assertEquals(licenseFactsOf(apps, "z"), null);
  assertEquals(licenseFactsOf("nope", "a"), null);
});

Deno.test("the store plan, yearly or month to month: each from its own exact Stripe price", async () => {
  const { planCheckoutParams, planIntervalOf } = await import("./logic.ts");
  const { PLAN_STORE_YEAR_SAVES_USD, planChargeUsd, planItemOf, planNameOf, planTerms } = await import("../../../src/pricing.ts");
  assertEquals([SIMPLE.planStoreMonthUsd, SIMPLE.planStoreMonthlyUsd, PLAN_STORE_YEAR_SAVES_USD], [149, 179, 360]);
  assertEquals(SIMPLE_PRICE_ENV.planMonthly, { env: "STRIPE_PRICE_STORE_MONTHLY", lookup: "placetta_store_plan_month", cents: 17900, interval: "month" });
  // the yearly price never passes for monthly, nor the other way round, nor a $179 yearly or a $1,788 monthly price
  const price = (unit_amount: number, interval: string) => ({ unit_amount, currency: "usd", active: true, type: "recurring", recurring: { interval, interval_count: 1, usage_type: "licensed" }, billing_scheme: "per_unit" });
  assert(simplePriceOk("planMonthly", price(17900, "month")));
  assert(simplePriceOk("plan", price(178800, "year")));
  assert(!simplePriceOk("planMonthly", price(178800, "year")));
  assert(!simplePriceOk("planMonthly", price(17900, "year")));
  assert(!simplePriceOk("plan", price(17900, "month")));
  assert(!simplePriceOk("plan", price(178800, "month")));
  // the interval asked for: yearly when unsaid (an older app), monthly when asked, anything else refused
  assertEquals([planIntervalOf(undefined), planIntervalOf("year"), planIntervalOf("month"), planIntervalOf("week"), planIntervalOf(12)], ["year", "year", "month", null, null]);
  assertEquals([planItemOf("year"), planItemOf("month"), planNameOf("year"), planNameOf("month")], ["plan", "planMonthly", "store", "store_monthly"]);
  assertEquals([planChargeUsd("year", 3), planChargeUsd("month", 3), planChargeUsd("month", 0)], [5364, 537, 179]);
  // the renewal terms match the interval
  const m = planTerms("month", 2), y = planTerms("year", 2);
  assert(m.en.includes("$358 a month") && m.en.includes("Renews every month") && m.en.includes("Cancel anytime in Settings, Billing"), m.en);
  assert(!/year/i.test(m.en), m.en);
  assert(y.en.includes("$3,576 a year") && y.en.includes("Renews every year"), y.en);
  assert(m.zh.includes("每月") && y.zh.includes("每年"));
  const pm = planCheckoutParams({ ws: "w1", back: "https://app.placetta.com/app", price: "price_m", qty: 2, interval: "month", consentAt: "2026-10-23T00:00:00Z" });
  assertEquals([pm["metadata[plan]"], pm["subscription_data[metadata][plan]"], pm["metadata[interval]"], pm["line_items[0][price]"], pm["line_items[0][quantity]"], pm["metadata[term_years]"]], ["store_monthly", "store_monthly", "month", "price_m", "2", undefined]);
  assertEquals(pm["metadata[renewal_terms]"], m.en);
  const py = planCheckoutParams({ ws: "w1", back: "https://app.placetta.com/app", price: "price_y", qty: 2, interval: "year", consentAt: "2026-10-23T00:00:00Z" });
  assertEquals([py["metadata[plan]"], py["metadata[term_years]"], py["metadata[renewal_terms]"]], ["store", "1", y.en]);
});

Deno.test("a store plan billed monthly gets no yearly renewal notice", async () => {
  const { dueNotices } = await import("../monitor/renewal_notice.ts");
  const row = (plan: string) => ({ workspace_id: plan, current_period_end: "2026-11-15", subscription_status: "active", subscription_plan: plan, paid_locations: 1, auto_renew: true, renewal_notice_for: null, hq_paid_by: null, subscription_id: "sub" });
  assertEquals(dueNotices([row("store"), row("store_monthly")], "2026-10-23").map((r) => r.workspace_id), ["store"]);
});
