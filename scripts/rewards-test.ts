/* The referral programs and the gift card (src/rewards.ts). What must hold: no reward costs more than 26% of
   what the referred customer pays in its first year (so "competitive" never turns into a loss); every reward waits
   for a first payment; government rewards never reach a person; the pages state exactly src/rewards.ts's numbers;
   the gift card never expires and charges no fee. Run inside npm run test:home. */
import { readFileSync } from "node:fs";
import { SIMPLE } from "../src/pricing";
import { BUSINESS, GIFT, GIFT_TERMS, GOV, HOLD_DAYS, TRAVEL, businessReward, giftAmountOk } from "../src/rewards";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
const page = (f: string) => { try { return readFileSync(f, "utf8"); } catch { return ""; } };

export function rewardsTests(ok: Ok) {
  // ---- what each referral costs, against the friend's first year
  for (const stores of [1, 2, 5, 10, 25, 200]) for (const interval of ["year", "month"] as const) {
    const r = businessReward({ stores, interval });
    const cost = r.friendCreditUsd + r.cashUsd + (r.referrerFreeMonth ? SIMPLE.planStoreMonthlyUsd : 0);
    ok(cost / r.firstYearUsd <= 0.26, `a referred business with ${stores} store(s), ${interval}ly, costs at most 26% of its first year`, { cost, firstYear: r.firstYearUsd });
    ok(r.cashUsd <= BUSINESS.cashMaxUsd && r.cashUsd === Math.min(stores * BUSINESS.cashPerStoreUsd, BUSINESS.cashMaxUsd), `cash is $${BUSINESS.cashPerStoreUsd} a store, capped at $${BUSINESS.cashMaxUsd}`, r);
  }
  const lic = businessReward({ stores: 0, interval: "none", licensesPaid: 3 });
  ok(lic.cashUsd === 3 * BUSINESS.cashPerLicenseUsd && lic.cashUsd / lic.firstYearUsd <= 0.2 && lic.friendCreditUsd === 0, "a business that only buys licenses earns a small share of each, and no plan credit", lic);
  ok(businessReward({ stores: 0, interval: "none", licensesPaid: 0 }).cashUsd === 0, "nothing paid, nothing earned");
  ok(TRAVEL.friendOffUsd + TRAVEL.cashUsd <= TRAVEL.minOrderUsd * 0.6, "a traveler's two rewards fit inside the smallest order they apply to", TRAVEL);
  ok(HOLD_DAYS >= 30, "every reward waits out the refund window");
  ok(GOV.referrerMonthsMax <= 12 && GOV.referrerMonthsPerAgency * 1 <= GOV.referrerMonthsMax, "an agency's months are capped");

  // ---- the gift card
  ok(GIFT.amountsUsd.every(giftAmountOk) && !giftAmountOk(GIFT.minUsd - 1) && !giftAmountOk(GIFT.maxUsd + 1) && !giftAmountOk(30.5), "every amount offered can be bought; outside the range or a fraction can't");
  ok(GIFT_TERMS.some(t => /never expires/i.test(t.en) && /no fees/i.test(t.en) && /永不过期/.test(t.zh)), "it never expires and charges no fee, in both languages");

  // ---- the built pages say the terms' own numbers
  const refer = page("site/refer.html"), gift = page("site/giftcards.html"), thanks = page("site/giftcards-thanks.html");
  ok(refer && gift && thanks, "the three pages are built (npm run seo)");
  const money = (n: number) => "$" + n.toLocaleString("en-US");
  for (const [what, n] of [["cash a store", BUSINESS.cashPerStoreUsd], ["the cap", BUSINESS.cashMaxUsd], ["a license", BUSINESS.cashPerLicenseUsd], ["a traveler's discount", TRAVEL.friendOffUsd], ["the traveler minimum", TRAVEL.minOrderUsd], ["a year's traveler cap", TRAVEL.cashMaxYearUsd], ["the pilot", GOV.pilotUsd]] as const)
    ok(refer.includes(money(n)), `/refer states ${what}, ${money(n)}`);
  ok(refer.includes(`${HOLD_DAYS} days`) && refer.includes(`${GOV.referrerMonthsPerAgency} months`) && refer.includes(`${GOV.referrerMonthsMax} months`), "/refer states the hold and the agency months");
  ok(/never to people/.test(refer) && /2635\.202/.test(refer) && /绝不给个人/.test(refer), "/refer says plainly that no person is ever given anything, in both languages");
  for (const n of [...GIFT.amountsUsd, GIFT.minUsd, GIFT.maxUsd]) ok(gift.includes(money(n)), `/giftcards offers ${money(n)}`);
  ok(GIFT.designs.every(d => gift.includes(`value="${d.id}"`) && gift.includes(d.name.en) && gift.includes(d.name.zh)), "/giftcards offers every design, named in both languages");
  ok(GIFT_TERMS.every(t => gift.includes(t.en.replace(/'/g, "&#39;")) || gift.includes(t.en)), "/giftcards prints the terms word for word");
  for (const [f, s] of [["refer", refer], ["giftcards", gift], ["giftcards-thanks", thanks]] as const) {
    const body = s.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<script[\s\S]*?<\/script>/g, "");
    ok(!/[•·—]/.test(body.replace(/<[^>]+>/g, " ")), `/${f}: no bullet, middle dot or em dash in what a person reads`);
    ok(!/99\.97|Fortune 500/i.test(s), `/${f}: no claim the records can't back`);
  }
}
