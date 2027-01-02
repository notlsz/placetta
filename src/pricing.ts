/* The price list the growth mechanics read: the published prices, as the landing page (site/index.html) and the plans
   sheet (src/cloud/Plans.tsx) already show them; the owner prices the founder approved on 2026-10-22 (APPROVED,
   MODULE_PRICES); and the few numbers still waiting on the founder (PROPOSED). docs/PRICING.md has the whole list, the
   Stripe prices to create, and the margin estimates behind each one.

   APPROVED and MODULE_PRICES are for signed-in owners only. None of them is on the landing page and none may go there.
   The app shows each one to an owner before anything is charged, and nothing is charged without that owner's approval.
   Each is charged only from its own Stripe price (an env var named below); when that price is missing, or Stripe's
   amount differs from the one here, the team sends a quote instead and nothing is charged.

   No imports: the billing function (Deno) reads this file as it is. */

/** On the landing page today. Changing one of these changes a public price: don't, without the founder. */
export const PUBLISHED = {
  essentialsMonth: 149,      // a location a month, billed yearly
  proMonth: 299,             // a location a month, billed yearly
  openingRetail: 3500,
  openingFood: 6500,
  entryMarket: 299,          // one time, a market
  hqFromYear: 25000,         // headquarters plans from $25,000 a year
  packUsd: 49,               // an Odelia pack
  packCreditUsd: 25,         // what a pack adds to the allowance
  guarantee: 2500,           // open-by-date guarantee, a store
} as const;

/** Approved by the founder on 2026-10-22. Owners only, never on the landing page. */
export const APPROVED = {
  /** Filings outside a plan's own licenses and renewals that Odelia completes on her own (a sales tax return, a simple
   *  renewal by email, fax or an automated portal): this many included each month for every paid location. */
  includedAutomatedPerLocationMonth: 2,
  /** One automated filing past that allowance: one Odelia pack, at the published $49 pack price. */
  packsPerAutomatedFiling: 1,
  /** One filing that needs Placetta's team (a wet signature, mail, or a portal Odelia can't work on her own). No
   *  allowance covers it. Stripe price: STRIPE_PRICE_FILING_ASSISTED. */
  assistedFilingUsd: 199,
  /** Brand plan billed to headquarters: people on the franchisees' teams included per location, and the yearly price
   *  for each person past that (STRIPE_PRICE_HQ_PERSON). Headquarters' own people who only look at the dashboard are
   *  never counted (the landing page says headquarters pays nothing extra to see every store). */
  includedPeoplePerLocation: 3,
  personYearUsd: 240,
  /** Contract terms, billed yearly. A two or three year term takes this much off the per-location plan price, from its
   *  own Stripe price (STRIPE_PRICE_LOCATION_2Y and the rest, see TERM_PRICE_ENV). */
  terms: [1, 2, 3] as number[],
  termDiscountPct: { 1: 0, 2: 5, 3: 10 } as Record<number, number>,
} as const;

/** Not confirmed yet. */
export const PROPOSED = {
  /** FOUNDER TO CONFIRM. The monthly cap a new workspace starts with: $0, so nothing past the allowance is ever charged
   *  until an owner sets a cap. */
  defaultFilingCapUsd: 0,
  /** FOUNDER TO CONFIRM. The highest monthly cap an owner may set in the app; higher goes through the team. */
  maxFilingCapUsd: 5000,
  /** FOUNDER TO CONFIRM. The hours an owner would have spent, used only for the value report's labelled estimate. */
  hoursPerFiling: 3,
  hoursPerRenewal: 1,
  hoursPerEntityReport: 1,
} as const;

/* ------------------------------------------------------------------ modules, by unit */

/** What a module's price counts. */
export type ModuleUnit = "entity_state" | "state" | "licensed_location" | "company" | "country";
/** usd: the list price for one unit, per `per`. Monthly prices are billed yearly on the plan (12 months at once, the
 *  way the per-location plans are); one-time prices go on the next invoice. */
export type ModulePrice = { usd: number; unit: ModuleUnit; per: "month" | "year" | "once" };

/** Approved by the founder on 2026-10-22. Each is billed from STRIPE_PRICE_MODULE_<ID> (src/modules.ts). */
export const MODULE_PRICES: Record<string, ModulePrice> = {
  entity: { usd: 299, unit: "entity_state", per: "year" },        // a legal entity in each state it's registered in
  sales_tax: { usd: 49, unit: "state", per: "month" },            // each state where returns are filed
  alcohol: { usd: 79, unit: "licensed_location", per: "month" },  // each location holding a liquor license
  imports: { usd: 499, unit: "company", per: "month" },           // the importing company; its customs broker still files the entries
  abroad: { usd: 1500, unit: "country", per: "once" },            // each new country, plus the normal location prices; notary and government fees at cost
  security: { usd: 500, unit: "company", per: "month" },          // SSO, SCIM, audit export and roles
};

/** The amount of one unit of a module's Stripe price, in cents: a year of a monthly price, else the price itself. */
export const moduleStripeCents = (p: ModulePrice): number => Math.round(p.usd * 100) * (p.per === "month" ? 12 : 1);
/** The interval of a module's Stripe price: "year" for anything recurring, null for one time. */
export const moduleStripeInterval = (p: ModulePrice): "year" | null => (p.per === "once" ? null : "year");

/* ------------------------------------------------------------------ multi-year terms */

/** The Stripe price for each tier on a two or three year term, from its env var. A one-year term uses the plan's own
 *  price (supabase/functions/_shared/stripe_catalog.ts). */
export const TERM_PRICE_ENV: Record<"essentials" | "pro", Record<number, string>> = {
  essentials: { 2: "STRIPE_PRICE_LOCATION_2Y", 3: "STRIPE_PRICE_LOCATION_3Y" },
  pro: { 2: "STRIPE_PRICE_LOCATION_PRO_2Y", 3: "STRIPE_PRICE_LOCATION_PRO_3Y" },
};
/** A location's year on a term, in cents: the published monthly price × 12, less the term's discount, to the cent. */
export function termYearCents(tier: "essentials" | "pro", years: number): number {
  const month = tier === "pro" ? PUBLISHED.proMonth : PUBLISHED.essentialsMonth;
  return Math.round(month * 12 * 100 * (100 - (APPROVED.termDiscountPct[years] ?? 0)) / 100);
}

/** The other Stripe prices the approved list needs, by env var, with the amount Stripe must have, in cents. */
export const OWNER_PRICE_ENV = {
  filingAssisted: { env: "STRIPE_PRICE_FILING_ASSISTED", cents: APPROVED.assistedFilingUsd * 100, interval: null },
  hqPerson: { env: "STRIPE_PRICE_HQ_PERSON", cents: APPROVED.personYearUsd * 100, interval: "year" },
} as const;

/** Whether a Stripe price is exactly the one this list expects: amount, currency and interval. A price that differs
 *  by a cent is never charged; the team quotes instead. */
export function stripePriceMatches(p: { unit_amount?: number | null; currency?: string | null; recurring?: { interval?: string | null; interval_count?: number | null } | null; active?: boolean } | null | undefined,
  want: { cents: number; interval: "year" | "month" | null }): boolean {
  if (!p || p.active === false || p.unit_amount !== want.cents || String(p.currency ?? "").toLowerCase() !== "usd") return false;
  if (want.interval === null) return !p.recurring;
  return p.recurring?.interval === want.interval && (p.recurring?.interval_count ?? 1) === 1;
}

/* ================================================================== the simple model (approved 2026-10-22)

   The model every new workspace sees (the founder's update of 2026-10-22): one subscription, the store plan, at $149 a
   store a month billed yearly, for tracking, renewal monitoring, alerts, the document vault, Odelia's chat and every
   renewal Odelia files on her own; each new license on top at $149, $999 for a fixed list of complex licenses, each
   charged when the agency decides it (outcome pricing, 2026-10-28, OUTCOME_RULE; before it, $299 paid at approval); a renewal
   that needs Placetta's team, or for a store without the plan, $99 after a one-tap approval; 10 or more stores on the
   plan: every new license included too (the chain plan); the plan preview free; government fees passed through at
   cost. docs/PRICING.md has the Stripe prices to create and the margin math,
   docs/PRICING-RESEARCH.md the research each number was checked against, docs/SALES-PLAYBOOK.md how the team quotes.

   Grandfathering: a workspace that was already a customer when this model shipped (billing.price_model = 'legacy', set
   once by migration 20261023120000_simple_pricing) keeps its plan and everything above. Every other workspace is on
   this model ('simple'). Nothing below changes a legacy workspace's price. */

/** The simple list. Public: the landing page shows these. Changing one changes a public price: don't, without the founder. */
export const SIMPLE = {
  planStoreMonthUsd: 149,   // the store plan, a store a month, month to month, cancel anytime: tracking, renewal
                            // monitoring, alerts, the document vault, Odelia's chat, and every renewal Odelia files on her own
  planStoreMonthlyUsd: 149, // the listed price month to month (founder, 2026-12-13: "change listed price to 149"; was $179)
  planStoreYearUsd: 1490,   // the same plan billed yearly, a store: two months free (2026-12-13; was $1,788)
  /* Outcome pricing, the founder's decision of 2026-10-28, after Sierra and Decagon (pay per resolution), as he
     corrected it the same day. Approving the filing saves the owner's card with Stripe and charges nothing. Then:
       approved by the agency (with its confirmation or the license)   charged
       rejected through Placetta's fault                               not charged; anything paid for it is refunded, and
                                                                       the team pays back an agency fee it cost (Terms 2026-12-09)
       rejected, not Placetta's fault (REJECTION_REASONS)              charged, when the team marks the reason
     Off session and once only: one charge per filing, its id the idempotency key, so an approval and a rejection can
     never both charge. The owner sees the reason and can dispute it with one tap. Before 2026-10-28 a new license was
     $299, paid when the owner approved the filing; a charge opened at that price keeps it. */
  licenseOnApprovalUsd: 149, // a new license, permit or registration, filed and tracked, charged on the agency's decision (OUTCOME_RULE)
  complexOnApprovalUsd: 999, // a new license on COMPLEX_LIST, charged the same way
  renewalUsd: 99,           // a renewal the plan doesn't include (it needs Placetta's team, or the store has no plan), after a one-tap approval
  previewUsd: 0,            // the plan preview: every license a store needs, with fees and timelines, free
  chainMinStores: 10,       // 10 or more stores on the plan: every new license is included too
} as const;

/** The next price of a new license (not a complex one), decided by the founder on 2026-12-29 and published with its day. A workspace that first paid
 *  (billing.first_paid_at) before that moment keeps today's price for its new licenses. docs/PRICING.md, "The next price", has what must ship by then. */
export const NEXT_LICENSE = { usd: 199, from: "2027-02-01T08:00:00Z", day: { en: "February 1", zh: "2 月 1 日" } } as const;

/** A store plan year, the amount its Stripe price must have: $1,490. */
export const PLAN_STORE_YEAR_USD = SIMPLE.planStoreYearUsd;
/** What yearly saves against month to month, a store a year: $149 × 12 − $1,490 = $298. */
export const PLAN_STORE_YEAR_SAVES_USD = SIMPLE.planStoreMonthlyUsd * 12 - SIMPLE.planStoreYearUsd;
/** How a store plan is billed: yearly ($1,490 at checkout) or monthly ($149, cancel anytime). */
export type PlanInterval = "year" | "month";
export const planItemOf = (interval: PlanInterval) => (interval === "month" ? "planMonthly" as const : "plan" as const);
/** The subscription's plan name: the yearly store plan keeps "store"; month to month is "store_monthly", so the yearly
 *  renewal notice (supabase/functions/monitor/renewal_notice.ts) never goes to a plan that renews every month. */
export const planNameOf = (interval: PlanInterval) => (interval === "month" ? "store_monthly" as const : "store" as const);
/** What the store plan charges for n stores, at checkout and on each renewal, in dollars. */
export const planChargeUsd = (interval: PlanInterval, n: number) => (interval === "month" ? SIMPLE.planStoreMonthlyUsd : PLAN_STORE_YEAR_USD) * Math.max(1, n);
/** The renewal terms shown next to the button and kept on the Stripe checkout, by interval (California's Automatic
 *  Renewal Law: what renews, how often, at what price, and how to cancel online). */
export function planTerms(interval: PlanInterval, n: number): { en: string; zh: string } {
  const k = Math.max(1, n), usd = planChargeUsd(interval, k), s = `${k} store${k === 1 ? "" : "s"}`, $ = "$" + usd.toLocaleString("en-US");
  return interval === "month"
    ? { en: `${s}: ${$} a month. Renews every month at the same price until you cancel. Cancel anytime in Settings, Billing.`,
        zh: `${k} 家门店：每月 ${usd.toLocaleString("en-US")} 美元。每月按同一价格自动续费，直到您取消。可随时在“设置 > 账单”中取消。` }
    : { en: `${s}: ${$} a year. Renews every year at the same price until you turn auto-renew off in Settings, Billing.`,
        zh: `${k} 家门店：每年 ${usd.toLocaleString("en-US")} 美元。每年按同一价格自动续费，可随时在“设置 > 账单”中关闭。` };
}

/** What each new license costs on the plan, wherever the plan is paid (/start, the app's pay screen, the email after
 *  paying), as the Terms say it under "Charged on the agency's decision": when the agency decides, not before. */
export const LICENSE_LINE = {
  en: `Each new license is $${SIMPLE.licenseOnApprovalUsd} ($${SIMPLE.complexOnApprovalUsd} for a liquor license, building plan review or import permit). You're charged when the agency decides, not before, and nothing if it's turned down because of our mistake. Government fees at cost.`,
  zh: `每项新执照 ${SIMPLE.licenseOnApprovalUsd} 美元（酒类执照、建筑图纸审查或进口许可为 ${SIMPLE.complexOnApprovalUsd} 美元），机构作出决定时才收取；如因我们的失误被退回，则不收费。政府费用按成本收取。`,
} as const;

/** What Stripe's checkout page says above its button (custom_text.submit.message; it reads Markdown bold). Stripe's
 *  own headline is the total for every store, so this leads with the price of one store, then the count and the
 *  total, then the renewal terms word for word as the app showed them (the founder, 2026-12-16: "don't make it say
 *  the price of multiple stores, still say per store"). Every number here is the one Stripe charges: it may add to
 *  Stripe's own lines, never differ from them. */
export function planCheckoutText(interval: PlanInterval, n: number): { en: string; zh: string } {
  const k = Math.max(1, n), usd = (v: number) => v.toLocaleString("en-US"), t = planTerms(interval, k);
  const one = interval === "month"
    ? { en: `**$${usd(SIMPLE.planStoreMonthlyUsd)} a store a month.**`, zh: `**每家门店每月 ${usd(SIMPLE.planStoreMonthlyUsd)} 美元。**` }
    : { en: `**$${usd(PLAN_STORE_YEAR_USD)} a store a year, billed yearly (two months free).**`, zh: `**每家门店每年 ${usd(PLAN_STORE_YEAR_USD)} 美元，按年付费（免两个月）。**` };
  return { en: `${one.en} ${t.en}`, zh: `${one.zh}${t.zh}` };
}
/** The subscription's own description, shown in Stripe's customer portal. No store count: that changes as stores do. */
export function planDescription(interval: PlanInterval): string {
  return interval === "month"
    ? `Placetta store plan: $${SIMPLE.planStoreMonthlyUsd} a store a month. One line, one unit per store.`
    : `Placetta store plan: $${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} a store a year, billed yearly (two months free). One line, one unit per store.`;
}

export type ComplexId = "liquor" | "plan_review" | "import";
/** The complex list, fixed: a license is complex only when its name matches one of these. Nothing else costs $999. */
export const COMPLEX_LIST: { id: ComplexId; name: { en: string; zh: string }; match: RegExp; not?: RegExp }[] = [
  { id: "liquor", name: { en: "Liquor licenses", zh: "酒类执照" },
    match: /\b(liquor|alcoholic beverage|beer and wine|wine and beer)\b|sell alcohol|酒类|酒牌|售酒/i, not: /dealer registration|server (training|permit|card)|responsible beverage|community board|\bnotice\b|通知/i },
  { id: "plan_review", name: { en: "Building plan review", zh: "建筑图纸审查" },
    match: /plan (check|review)|building permit|tenant improvement|build-?out permit|DOB alteration|图纸审查|建筑许可|装修许可/i },
  { id: "import", name: { en: "Import permits", zh: "进口许可" },
    match: /\bimport (permit|licen[cs]e)|permit to import|importer (registration|license|number)|进口许可|进口执照/i },
];

/** Never charged: an inspection that is part of a permit already paid for, a notice that is a step of a license already
 *  priced (New York's 30-day community board notice is part of the liquor license), a certificate or training staff
 *  earn themselves (a course and an exam), insurance bought from an insurer (workers' compensation), and rules with
 *  nothing to file (the EU's food hygiene regulation). Placetta tracks them for free. */
export const NOT_CHARGED = /\b(final|pre-?opening|routine) inspection\b|\binspection$|food handler (cards?|certificates?)|food (protection |safety )?manager|food protection certificate|allergen awareness|workers'? comp(ensation)?|工伤保险|食品安全经理|food hygiene (training|rules)|community board notice|食品经理|食品处理员|食品卫生培训|社区委员会通知/i;

export type LicenseTier = "license" | "complex" | "renewal" | "free";
/** What a quote can be: a priced tier, or included (in the store plan: a renewal Odelia files on her own; in the chain
 *  plan: everything). */
export type QuoteTier = LicenseTier | "plan" | "chain";
/** The complex item a name matches, or null. */
export const complexOf = (name: string) => COMPLEX_LIST.find(c => c.match.test(name) && !(c.not && c.not.test(name))) ?? null;
/** What one filing costs on the simple model, from its name and whether that license was approved before (a renewal). */
export function licenseTierOf(name: string, renewal = false): LicenseTier {
  if (NOT_CHARGED.test(name)) return "free";
  if (renewal) return "renewal";
  return complexOf(name) ? "complex" : "license";
}
/** Outcome pricing (2026-10-28): a new license and a complex one are charged on the agency's decision (OUTCOME_RULE),
 *  never when the owner approves the filing. A renewal the plan doesn't include is still charged when the owner approves it. */
export const chargedOnApproval = (t: QuoteTier): t is "license" | "complex" => t === "license" || t === "complex";

/** Why an agency rejected a filing, as the Placetta team marks it (filings.rejection_reason). Placetta's fault: nothing
 *  is charged, anything paid is refunded and the team pays back an agency fee the mistake cost. Not Placetta's fault: the license price is charged when it's marked. */
export type RejectionReason = "placetta_wrong_value" | "placetta_wrong_form" | "placetta_missed_document" | "ineligible" | "zoning" | "owner_info" | "owner_withdrew";
export const REJECTION_REASONS: { id: RejectionReason; ours: boolean; label: { en: string; zh: string } }[] = [
  { id: "placetta_wrong_value", ours: true, label: { en: "A wrong value in the filing, our mistake", zh: "申报中的数值有误，是我们的失误" } },
  { id: "placetta_wrong_form", ours: true, label: { en: "The wrong form, our mistake", zh: "表格选错，是我们的失误" } },
  { id: "placetta_missed_document", ours: true, label: { en: "A document we should have asked for, our mistake", zh: "漏了我们本应提醒的文件，是我们的失误" } },
  { id: "zoning", ours: false, label: { en: "Zoning doesn't allow it", zh: "分区规定不允许" } },
  { id: "ineligible", ours: false, label: { en: "The business isn't eligible by law", zh: "依法不符合申请资格" } },
  { id: "owner_info", ours: false, label: { en: "Information from the business was wrong or incomplete", zh: "企业提供的信息有误或不完整" } },
  { id: "owner_withdrew", ours: false, label: { en: "The business withdrew it", zh: "企业撤回了申请" } },
];
export const rejectionReasonOf = (id: string | null | undefined) => REJECTION_REASONS.find(r => r.id === id) ?? null;

/** The rule in the owner's words, for the approval card, the plans sheet and the landing page. */
export const OUTCOME_RULE = {
  short: { en: "when the license is approved. If it's turned down because of a mistake on our side, you pay nothing.",
    zh: "执照获批时收取。如因我们的失误被退回，您无需付费。" },
  other: { en: "If the agency turns it down for another reason (zoning, the law, information it was given, or you withdraw it), the price is charged too.",
    zh: "如机构因其他原因退回（分区规定、法律资格、所提供的信息，或您撤回申请），同样收取该费用。" },
  card: { en: "Nothing is charged today: Stripe saves your card, and Placetta never sees its number.",
    zh: "今天不收取任何费用：您的银行卡由 Stripe 保存，快哉看不到卡号。" },
} as const;
export const tierUsd = (t: LicenseTier): number => (t === "complex" ? SIMPLE.complexOnApprovalUsd : t === "renewal" ? SIMPLE.renewalUsd : t === "free" ? 0 : SIMPLE.licenseOnApprovalUsd);

/** The Stripe price for each simple item: its env var when set, else the active price with its lookup key. The code
 *  never makes these: until the founder creates one (at exactly this amount), the team sends a quote for that item and
 *  nothing is charged. A price found either way is charged only when Stripe's amount, currency and interval match. */
export const SIMPLE_PRICE_ENV = {
  /** $149, charged when the agency approves. Its own price and lookup key: the $299 price from before (placetta_license,
   *  STRIPE_PRICE_LICENSE) is never charged for a new approval. */
  license: { env: "STRIPE_PRICE_LICENSE_ON_APPROVAL", lookup: "placetta_license_on_approval", cents: SIMPLE.licenseOnApprovalUsd * 100, interval: null },
  /** $999, the same price as before (the existing placetta_license_complex price), now charged when the agency approves */
  complex: { env: "STRIPE_PRICE_LICENSE_COMPLEX", lookup: "placetta_license_complex", cents: SIMPLE.complexOnApprovalUsd * 100, interval: null },
  renewal: { env: "STRIPE_PRICE_RENEWAL", lookup: "placetta_renewal", cents: SIMPLE.renewalUsd * 100, interval: null },
  /** New lookup keys for the 2026-12-13 prices, so the $1,788 and $179 prices stay as they are for the stores already on
   *  them (STORE_PLAN_WAS); a new checkout is charged only at the new amount. */
  plan: { env: "STRIPE_PRICE_STORE_PLAN", lookup: "placetta_store_plan_year_1490", cents: PLAN_STORE_YEAR_USD * 100, interval: "year" },
  planMonthly: { env: "STRIPE_PRICE_STORE_MONTHLY", lookup: "placetta_store_plan_month_149", cents: SIMPLE.planStoreMonthlyUsd * 100, interval: "month" },
  /** an Odelia pack: $49 once, $25 more allowance, for a workspace on the store plan */
  pack: { env: "STRIPE_PRICE_PACK", lookup: "placetta_odelia_pack", cents: PUBLISHED.packUsd * 100, interval: null },
} as const;
export type SimpleItem = keyof typeof SIMPLE_PRICE_ENV;

/** Prices from before the simple model. Never offered, never charged and never made by the code; Stripe may still have
 *  them active, and the founder archives them there (billing health lists any that are still active). */
export const LEGACY_LOOKUPS = ["placetta_entry", "placetta_essentials_year", "placetta_pro_year", "placetta_opening_retail", "placetta_opening_food", "placetta_guarantee"] as const;

/** The store plan's prices before 2026-12-13 ($1,788 a year, $179 a month). Never offered to a new checkout, but a store
 *  already subscribed at one keeps it and is still known as on the store plan. */
export const STORE_PLAN_WAS = { plan: "placetta_store_plan_year", planMonthly: "placetta_store_plan_month" } as const;

/** The store plan item a Stripe price is, by its id (the env var) or its lookup key, now or before; else null. */
export function storePlanItemOf(p: { id?: string; lookup_key?: string | null } | null | undefined, env: (k: string) => string | undefined): "plan" | "planMonthly" | null {
  if (!p) return null;
  for (const k of ["plan", "planMonthly"] as const) {
    const d = SIMPLE_PRICE_ENV[k];
    if ((p.id && env(d.env) === p.id) || (p.lookup_key && (p.lookup_key === d.lookup || p.lookup_key === STORE_PLAN_WAS[k]))) return k;
  }
  return null;
}

/** Which model a workspace is on: 'legacy' only when the migration found it was already a customer. */
export type PriceModel = "legacy" | "simple";
export const priceModelOf = (b: { price_model?: string | null } | null | undefined): PriceModel => (b?.price_model === "legacy" ? "legacy" : "simple");

/** The typical restaurant opening the landing page and the sales playbook quote: Placetta's own registry plan for a
 *  restaurant in San José (src/plan/preview.ts), counting only what Placetta files. The two staff certificates and the
 *  final inspection are tracked free (NOT_CHARGED); the food facility plan check and the tenant improvement building
 *  permit are building plan review (complex). */
export const TYPICAL_OPENING = {
  where: { en: "a restaurant in San José, CA", zh: "加州圣何塞的一家餐厅" },
  licenses: 9,   // LLC, statement of information, EIN, seller's permit, business tax certificate, employer registration, fire permit, health permit, sign permit
  complex: 2,    // food facility plan check, building permit for the tenant improvement
} as const;
export const typicalOpeningUsd = (): number => TYPICAL_OPENING.licenses * SIMPLE.licenseOnApprovalUsd + TYPICAL_OPENING.complex * SIMPLE.complexOnApprovalUsd;
/** PermitPlace's 2026 range for a restaurant or food service opening: expediter fees only, before municipal fees. */
export const EXPEDITER_RESTAURANT_USD = { low: 2000, high: 7500, source: "https://permitplace.com/permit-expediter-cost-guide/" } as const;

/** A simple-model charge as the owner sees it before approving: what, how much, and the government fee passed through. */
export type LicenseQuote = {
  tier: QuoteTier;
  cents: number;
  /** false: Stripe doesn't have the approved price yet, so the team sends a quote and nothing is charged */
  priceOk: boolean;
  /** already paid for this filing, so approving files it without charging again */
  paid?: boolean;
  /** outcome pricing: the owner already approved it with a saved card, so it is charged only when the agency approves */
  authorized?: boolean;
  line: { en: string; zh: string };
};
const usd0 = (n: number) => "$" + n.toLocaleString("en-US");
/** The words for a quote, shown before approval. govFee: the agency's own fee, passed through at cost, when known. */
export function licenseQuoteLine(tier: LicenseQuote["tier"], priceOk: boolean, paid = false, govFee?: string | null, authorized = false): { en: string; zh: string } {
  const gov = govFee ? { en: ` The agency's own fee (${govFee}) is passed through at cost, paid to the agency.`, zh: `机构规费（${govFee}）按实际金额代付，直接付给机构。` }
    : { en: " Any agency fee is passed through at cost, paid to the agency.", zh: "如有机构规费，按实际金额代付，直接付给机构。" };
  if (tier === "chain") return { en: `Included: with ${SIMPLE.chainMinStores} or more stores on the plan, every license is.` + gov.en, zh: `已包含：方案内有 ${SIMPLE.chainMinStores} 家及以上门店，每项执照都包含在内。` + gov.zh };
  if (tier === "plan") return { en: "Included in your store plan: Odelia files this renewal on her own." + gov.en, zh: "已包含在门店方案中：此次续期由 Odelia 自行提交。" + gov.zh };
  if (tier === "free") return { en: "Free: Placetta tracks it and your team completes it.", zh: "免费：快哉负责跟踪，由您的团队完成。" };
  const usd = tierUsd(tier);
  if (paid) return { en: `Paid: ${usd0(usd)}. Approve and it's filed.` + gov.en, zh: `已付款：${usd} 美元。批准后即提交。` + gov.zh };
  const rule = { en: `${usd0(usd)} ${OUTCOME_RULE.short.en} ${OUTCOME_RULE.other.en}`, zh: `${usd} 美元，${OUTCOME_RULE.short.zh}${OUTCOME_RULE.other.zh}` };
  if (authorized) return { en: `${rule.en} Your card is saved with Stripe; nothing has been charged yet.` + gov.en, zh: `${rule.zh}您的银行卡已保存在 Stripe，目前尚未收取任何费用。` + gov.zh };
  const what = tier === "complex" ? { en: `${rule.en} A complex license (liquor, building plan review or an import permit), filed and tracked to a decision. ${OUTCOME_RULE.card.en}`, zh: `${rule.zh}复杂执照（酒类、建筑图纸审查或进口许可），提交并跟踪至机构决定。${OUTCOME_RULE.card.zh}` }
    : tier === "renewal" ? { en: `${usd0(usd)} for this renewal, charged only after you approve it. Renewals Odelia files on her own are included in the $${SIMPLE.planStoreMonthUsd} store plan.`, zh: `本次续期 ${usd} 美元，经您批准后才收费。Odelia 自行提交的续期包含在每月 ${SIMPLE.planStoreMonthUsd} 美元的门店方案中。` }
    : { en: `${rule.en} Filed and tracked to a decision. ${OUTCOME_RULE.card.en}`, zh: `${rule.zh}提交并跟踪至机构决定。${OUTCOME_RULE.card.zh}` };
  if (!priceOk) return { en: `${what.en} Online payment isn't set up for it yet, so the team sends a quote. Nothing is charged.`, zh: `${what.zh}该项暂不能在线支付，团队会向您报价，不会收取任何费用。` };
  return { en: what.en + gov.en, zh: what.zh + gov.zh };
}

/** Odelia's own knowledge of Placetta's prices, for her instructions: the simple list, the same numbers as above. */
export function priceFacts(model: PriceModel = "simple"): string {
  const s = SIMPLE;
  return model === "legacy"
    ? "This workspace is on a plan it bought before October 2026 and keeps it unchanged; for its price, point the person to Settings, Billing. New customers pay per license."
    : `Placetta's prices (new customers): the store plan, $${s.planStoreMonthlyUsd} a store a month, cancel anytime (or $${s.planStoreYearUsd.toLocaleString("en-US")} a store a year, two months free), covers tracking, renewal monitoring, alerts, the document vault, chat with you and every renewal you file on your own; each new license, permit or registration filed and tracked to approval $${s.licenseOnApprovalUsd}, charged on the agency's decision: when it's approved, or when it's turned down for a reason that isn't Placetta's mistake (zoning, ineligible by law, wrong or incomplete information from the business, or the business withdrew it); turned down because of a Placetta mistake, nothing is charged and anything paid is refunded; approving saves the owner's card and charges nothing; complex licenses $${s.complexOnApprovalUsd}, charged the same way, only for ${COMPLEX_LIST.map(c => c.name.en.toLowerCase()).join(", ")}; a renewal that needs Placetta's team, or for a store without the plan, $${s.renewalUsd} once the owner approves; ${s.chainMinStores} or more stores on the plan: every new license included too; the plan preview is free; government fees passed through at cost, never marked up. Every charge is shown to an owner before approval and nothing is charged without it. From ${NEXT_LICENSE.day.en}, 2027 a new license is $${NEXT_LICENSE.usd} for stores first paying then. No discounts. Never quote any other number.`;
}
