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
  planStoreMonthUsd: 149,   // the store plan, a store a month, billed yearly: tracking, renewal monitoring, alerts, the
                            // document vault, Odelia's chat, and every renewal Odelia files on her own
  planStoreMonthlyUsd: 179, // the same plan month to month, cancel anytime (founder, 2026-10-23)
  /* Outcome pricing, the founder's decision of 2026-10-28, after Sierra and Decagon (pay per resolution), as he
     corrected it the same day. Approving the filing saves the owner's card with Stripe and charges nothing. Then:
       approved by the agency (with its confirmation or the license)   charged
       rejected through Placetta's fault                               not charged; anything paid for it is refunded
       rejected, not Placetta's fault (REJECTION_REASONS)              charged, when the team marks the reason
     Off session and once only: one charge per filing, its id the idempotency key, so an approval and a rejection can
     never both charge. The owner sees the reason and can dispute it with one tap. Before 2026-10-28 a new license was
     $299, paid when the owner approved the filing; a charge opened at that price keeps it.

     Priced by how hard the license is (the founder, 2026-12-09: "we cant just say all complex licenses are 999. some
     licenses cost thousands, some even more"): the LADDER below. The $149 and $999 tiers keep outcome pricing; a major
     ($2,500) or a health and care license ($5,000) is paid when the owner approves the filing and refunded in full if
     it's turned down because of Placetta's mistake (the attorney's flat fee, which nobody pays after the license); a
     regulated license is quoted by the team before any work, from $10,000 a state. docs/PRICING-RESEARCH.md has the
     anchors each price sits under. */
  licenseOnApprovalUsd: 149, // a new license, permit or registration, filed and tracked, charged on the agency's decision (OUTCOME_RULE)
  complexOnApprovalUsd: 999, // a new license on the complex tier of the LADDER, charged the same way
  majorUsd: 2500,           // alcohol, a building permit, a licensed trade: paid when the owner approves the filing
  careUsd: 5000,            // a health or care license (a pharmacy, child care, a care home or clinic, DEA): paid the same way
  regulatedFromUsd: 10000,  // a regulated license (a state money transmitter license, lending, gaming): quoted, from this, a state
  renewalUsd: 99,           // a renewal the plan doesn't include (it needs Placetta's team, or the store has no plan), after a one-tap approval
  previewUsd: 0,            // the plan preview: every license a store needs, with fees and timelines, free
  chainMinStores: 10,       // 10 or more stores on the plan: every $149 and $999 license is included too, and every renewal
  brandFromYearUsd: 25000,  // franchisors and brands: one yearly agreement for every location, from this, sold by demo
} as const;

/** A store plan year, the amount its Stripe price must have: $149 × 12. */
export const PLAN_STORE_YEAR_USD = SIMPLE.planStoreMonthUsd * 12;
/** What yearly saves against month to month, a store a year: ($179 − $149) × 12. */
export const PLAN_STORE_YEAR_SAVES_USD = (SIMPLE.planStoreMonthlyUsd - SIMPLE.planStoreMonthUsd) * 12;
/** How a store plan is billed: yearly ($149 a month, $1,788 at checkout) or monthly ($179, cancel anytime). */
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

/** The priced tiers of a new license, by how hard it is. Each one is matched on the license's name; a name no tier
 *  matches is a standard license ($149). The first tier that matches wins, so the most expensive comes first. */
export type PricedTier = "license" | "complex" | "major" | "care";
export type LadderTier = PricedTier | "regulated";
export type LadderItem = { tier: LadderTier; id: string; name: { en: string; zh: string }; match: RegExp; not?: RegExp };
/** The examples each tier is shown with, on the landing page, the plans sheet and in Odelia's facts. */
export const LADDER_TIERS: { tier: LadderTier; usd: number; from?: boolean; collect: "on_approval" | "upfront" | "quote"; name: { en: string; zh: string }; examples: { en: string; zh: string } }[] = [
  { tier: "license", usd: SIMPLE.licenseOnApprovalUsd, collect: "on_approval", name: { en: "Most licenses", zh: "大多数执照" },
    examples: { en: "a business license, a seller's permit, a health permit, an EIN", zh: "营业执照、销售许可、卫生许可、EIN" } },
  { tier: "complex", usd: SIMPLE.complexOnApprovalUsd, collect: "on_approval", name: { en: "Complex licenses", zh: "复杂执照" },
    examples: { en: "an import permit, a health plan check, an FDA drug or device registration", zh: "进口许可、卫生图纸审查、FDA 药品或器械注册" } },
  { tier: "major", usd: SIMPLE.majorUsd, collect: "upfront", name: { en: "Major licenses", zh: "重大执照" },
    examples: { en: "a liquor license, a building permit, a licensed trade such as a contractor or a car dealer", zh: "酒类执照、建筑许可、持牌行业（如承包商、汽车经销商）" } },
  { tier: "care", usd: SIMPLE.careUsd, collect: "upfront", name: { en: "Health and care licenses", zh: "医疗与护理执照" },
    examples: { en: "a pharmacy, child care, a care home or clinic, a DEA registration", zh: "药房、托儿机构、护理机构或诊所、DEA 注册" } },
  { tier: "regulated", usd: SIMPLE.regulatedFromUsd, from: true, collect: "quote", name: { en: "Regulated licenses", zh: "受监管执照" },
    examples: { en: "a state money transmitter license, lending, gaming", zh: "州汇款牌照、放贷、博彩" } },
];
export const ladderOf = (t: LadderTier) => LADDER_TIERS.find(x => x.tier === t)!;

/** What puts a license on a tier above $149. Read from the plan's own row names (src/plan/preview.ts,
 *  src/forms/trades.ts, src/licenses/major.ts). */
export const LADDER: LadderItem[] = [
  // regulated: quoted before any work. FinCEN's MSB registration is a federal form, so it's complex, below.
  { tier: "regulated", id: "money", name: { en: "State money transmitter licenses", zh: "州汇款牌照" },
    match: /\bmoney transmi(tter|ssion) licen[cs]e|\b(money transmitter|money services?|money service operator) licen[cs]e|\bbitlicense|virtual currency licen[cs]e|汇款牌照|货币服务(经营者)?牌照|货币转移执照|金钱服务经营者牌照/i },
  { tier: "regulated", id: "lending", name: { en: "Lending licenses", zh: "放贷牌照" },
    match: /\b(lender|lending|consumer (loan|finance|credit)|mortgage (lender|broker)|money ?lender)s?'? licen[cs]e|放贷牌照|放债人牌照/i },
  { tier: "regulated", id: "gaming", name: { en: "Gaming licenses", zh: "博彩牌照" },
    match: /\b(gaming|casino|gambling|sports ?betting|wagering|lottery retailer) licen[cs]e|博彩牌照|赌场牌照/i },
  { tier: "regulated", id: "cannabis", name: { en: "Cannabis licenses", zh: "大麻牌照" },
    match: /\b(cannabis|marijuana|dispensary) licen[cs]e|大麻牌照/i },
  // health and care: $5,000, paid when filed
  { tier: "care", id: "pharmacy", name: { en: "Pharmacy licenses", zh: "药房执照" },
    match: /\bpharmacy (licen[cs]e|permit|registration)|药房(执照|许可)/i, not: /software|technician/i },
  { tier: "care", id: "dea", name: { en: "DEA registrations", zh: "DEA 注册" }, match: /\bDEA registration|\bdrug enforcement administration|DEA 注册/i },
  { tier: "care", id: "child_care", name: { en: "Child care licenses", zh: "托儿执照" },
    match: /\bchild ?care (licen[cs]e|cent(er|re) licen[cs]e)|\bday ?care licen[cs]e|托儿(所)?(执照|牌照|许可)|幼儿中心/i },
  { tier: "care", id: "care_home", name: { en: "Care home, home care and clinic licenses", zh: "护理机构、居家护理与诊所执照" },
    match: /\b(home health|home care) (or home care )?agency licen[cs]e|\bhome (health|care) agency|\bassisted living|care facility licen[cs]e|\bhealth ?care facility licen[cs]e|\bnursing (home|facility) licen[cs]e|护理(机构|院)(执照|牌照)|安老院|诊所(执照|牌照)/i },
  // major: $2,500, paid when filed
  { tier: "major", id: "liquor", name: { en: "Liquor licenses", zh: "酒类执照" },
    match: /\b(liquor|alcoholic beverage|beer and wine|wine and beer)\b|sell alcohol|\balcohol (licen[cs]e|permit)|\b(beer|wine|spirits|malt beverage|mixed beverage) (licen[cs]e|permit)|\bon-sale (general|beer)|酒类|酒牌|售酒/i,
    not: /dealer registration|server (training|permit|card)|responsible beverage|community board|\bnotice\b|通知|liability|tasting room permit|special event|one-day|temporary/i },
  { tier: "major", id: "building", name: { en: "Building permits", zh: "建筑许可" },
    match: /\bbuilding plan (check|review)|\bbuilding permit|tenant improvement|build-?out permit|DOB alteration|建筑(图纸审查|许可)|装修许可/i },
  { tier: "major", id: "trade", name: { en: "Licensed trades", zh: "持牌行业执照" },
    match: /\bfirearms? (dealer|licen[cs]e)|\bfederal firearms|\bmotor vehicle dealer|\bcar dealer licen[cs]e|\bpawn ?broker|\bcontractor('?s)? licen[cs]e|\breal estate broker|\bprivate security licen[cs]e|\bsecurity (guard )?(company|agency) licen[cs]e|household goods mover|\bemployment agency licen[cs]e|\bfuneral (establishment|home) licen[cs]e|\bdistilled spirits plant|\bDDTC registration|枪支|汽车经销商|当铺|承包商执照|房地产经纪|保安|殡仪/i },
  // complex: $999, charged on the agency's decision
  { tier: "complex", id: "import", name: { en: "Import permits", zh: "进口许可" },
    match: /\bimport (permit|licen[cs]e)|permit to import|importer('?s)? (registration|license|number|basic permit)|进口许可|进口执照/i },
  { tier: "complex", id: "plan_check", name: { en: "Health plan checks", zh: "卫生图纸审查" },
    match: /plan (check|review)|图纸审查/i },
  { tier: "complex", id: "federal", name: { en: "FDA drug and device registrations, TTB and FinCEN registrations", zh: "FDA 药品与器械注册、TTB 与 FinCEN 注册" },
    match: /\b(drug establishment|device(?: establishment)?) registration|\bdevice registration and listing|brewer'?s notice|tobacco manufacturer|\bMSB registration|money services business registration|FDA.{0,6}(药品|器械).{0,10}注册|货币服务企业注册/i },
  { tier: "complex", id: "studio", name: { en: "Massage, tattoo, lodging, veterinary and travel licenses", zh: "按摩、纹身、住宿、兽医与旅行社执照" },
    match: /\bmassage establishment|\btattoo|body art licen[cs]e|\blodging licen[cs]e|\bhotel licen[cs]e|veterinary premises|seller of travel|按摩(院|店)?(执照|牌照)|纹身|旅馆(执照|牌照)|旅行社/i },
];
/** Kept for the code that still asks for the complex list by its old name: every item above $149. */
export const COMPLEX_LIST = LADDER;
export type ComplexId = string;

/** Never charged: an inspection that is part of a permit already paid for, a notice that is a step of a license already
 *  priced (New York's 30-day community board notice is part of the liquor license), a certificate or training staff
 *  earn themselves (a course and an exam), insurance bought from an insurer (workers' compensation), and rules with
 *  nothing to file (the EU's food hygiene regulation). Placetta tracks them for free. */
export const NOT_CHARGED = /\b(final|pre-?opening|routine) inspection\b|\binspection$|food handler (cards?|certificates?)|food (protection |safety )?manager|food protection certificate|allergen awareness|workers'? comp(ensation)?|工伤保险|食品安全经理|food hygiene (training|rules)|community board notice|食品经理|食品处理员|食品卫生培训|社区委员会通知/i;

export type LicenseTier = PricedTier | "regulated" | "renewal" | "free";
/** What a quote can be: a priced tier, or included (in the store plan: a renewal Odelia files on her own; in the chain
 *  plan: everything). */
export type QuoteTier = LicenseTier | "plan" | "chain";
/** The ladder item a name matches (the most expensive first), or null for a standard license. */
export const complexOf = (name: string) => LADDER.find(c => c.match.test(name) && !(c.not && c.not.test(name))) ?? null;
/** What one filing costs on the simple model, from its name and whether that license was approved before (a renewal). */
export function licenseTierOf(name: string, renewal = false): LicenseTier {
  if (NOT_CHARGED.test(name)) return "free";
  if (renewal) return "renewal";
  return complexOf(name)?.tier ?? "license";
}
/** Outcome pricing (2026-10-28): a new license and a complex one are charged on the agency's decision (OUTCOME_RULE),
 *  never when the owner approves the filing. A major or a health and care license, and a renewal the plan doesn't
 *  include, are charged when the owner approves it (a major or care one refunded in full if it's turned down because
 *  of Placetta's mistake). */
export const chargedOnApproval = (t: QuoteTier): t is "license" | "complex" => t === "license" || t === "complex";
/** Paid when the owner approves the filing: the ladder's two top online tiers. */
export const paidWhenFiled = (t: QuoteTier): t is "major" | "care" => t === "major" || t === "care";
/** What 10 or more stores on the plan include: every $149 and $999 license, and every renewal. */
export const chainIncludes = (t: LicenseTier): boolean => t === "license" || t === "complex" || t === "renewal";

/** Why an agency rejected a filing, as the Placetta team marks it (filings.rejection_reason). Placetta's fault: nothing
 *  is charged and anything paid is refunded. Not Placetta's fault: the license price is charged when it's marked. */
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
export const tierUsd = (t: LicenseTier): number => (t === "complex" ? SIMPLE.complexOnApprovalUsd : t === "major" ? SIMPLE.majorUsd : t === "care" ? SIMPLE.careUsd
  : t === "regulated" ? SIMPLE.regulatedFromUsd : t === "renewal" ? SIMPLE.renewalUsd : t === "free" ? 0 : SIMPLE.licenseOnApprovalUsd);
/** The rule for a license paid when filed, in the owner's words. */
export const UPFRONT_RULE = {
  short: { en: "when you approve the filing. If it's turned down because of a mistake on our side, it's refunded in full.",
    zh: "在您批准申报时收取。如因我们的失误被退回，全额退款。" },
  other: { en: "A protest or a hearing, if the agency calls one, is quoted separately.", zh: "如机构要求听证或有人提出异议，另行报价。" },
} as const;

/** The Stripe price for each simple item: its env var when set, else the active price with its lookup key. The code
 *  never makes these: until the founder creates one (at exactly this amount), the team sends a quote for that item and
 *  nothing is charged. A price found either way is charged only when Stripe's amount, currency and interval match. */
export const SIMPLE_PRICE_ENV = {
  /** $149, charged when the agency approves. Its own price and lookup key: the $299 price from before (placetta_license,
   *  STRIPE_PRICE_LICENSE) is never charged for a new approval. */
  license: { env: "STRIPE_PRICE_LICENSE_ON_APPROVAL", lookup: "placetta_license_on_approval", cents: SIMPLE.licenseOnApprovalUsd * 100, interval: null },
  /** $999, the same price as before (the existing placetta_license_complex price), now charged when the agency approves */
  complex: { env: "STRIPE_PRICE_LICENSE_COMPLEX", lookup: "placetta_license_complex", cents: SIMPLE.complexOnApprovalUsd * 100, interval: null },
  /** $2,500 and $5,000, new (2026-12-09): paid when the owner approves the filing, refunded in full if it's turned
   *  down because of Placetta's mistake. Until the founder creates them, the team sends a quote for these. */
  major: { env: "STRIPE_PRICE_LICENSE_MAJOR", lookup: "placetta_license_major", cents: SIMPLE.majorUsd * 100, interval: null },
  care: { env: "STRIPE_PRICE_LICENSE_CARE", lookup: "placetta_license_care", cents: SIMPLE.careUsd * 100, interval: null },
  renewal: { env: "STRIPE_PRICE_RENEWAL", lookup: "placetta_renewal", cents: SIMPLE.renewalUsd * 100, interval: null },
  plan: { env: "STRIPE_PRICE_STORE_PLAN", lookup: "placetta_store_plan_year", cents: PLAN_STORE_YEAR_USD * 100, interval: "year" },
  planMonthly: { env: "STRIPE_PRICE_STORE_MONTHLY", lookup: "placetta_store_plan_month", cents: SIMPLE.planStoreMonthlyUsd * 100, interval: "month" },
  /** an Odelia pack: $49 once, $25 more allowance, for a workspace on the store plan */
  pack: { env: "STRIPE_PRICE_PACK", lookup: "placetta_odelia_pack", cents: PUBLISHED.packUsd * 100, interval: null },
} as const;
export type SimpleItem = keyof typeof SIMPLE_PRICE_ENV;

/** Prices from before the simple model. Never offered, never charged and never made by the code; Stripe may still have
 *  them active, and the founder archives them there (billing health lists any that are still active). */
export const LEGACY_LOOKUPS = ["placetta_entry", "placetta_essentials_year", "placetta_pro_year", "placetta_opening_retail", "placetta_opening_food", "placetta_guarantee"] as const;

/** The store plan item a Stripe price is, by its id (the env var) or its lookup key; else null. */
export function storePlanItemOf(p: { id?: string; lookup_key?: string | null } | null | undefined, env: (k: string) => string | undefined): "plan" | "planMonthly" | null {
  if (!p) return null;
  for (const k of ["plan", "planMonthly"] as const) {
    const d = SIMPLE_PRICE_ENV[k];
    if ((p.id && env(d.env) === p.id) || (p.lookup_key && p.lookup_key === d.lookup)) return k;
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
  complex: 1,    // the food facility plan check (a health plan check, $999)
  major: 1,      // the building permit for the tenant improvement ($2,500)
} as const;
export const typicalOpeningUsd = (): number => TYPICAL_OPENING.licenses * SIMPLE.licenseOnApprovalUsd + TYPICAL_OPENING.complex * SIMPLE.complexOnApprovalUsd + TYPICAL_OPENING.major * SIMPLE.majorUsd;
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
  if (tier === "chain") return { en: `Included: with ${SIMPLE.chainMinStores} or more stores on the plan, every ${usd0(SIMPLE.licenseOnApprovalUsd)} and ${usd0(SIMPLE.complexOnApprovalUsd)} license and every renewal is.` + gov.en, zh: `已包含：方案内有 ${SIMPLE.chainMinStores} 家及以上门店，每项 ${SIMPLE.licenseOnApprovalUsd} 美元和 ${SIMPLE.complexOnApprovalUsd} 美元的执照及每次续期都包含在内。` + gov.zh };
  if (tier === "plan") return { en: "Included in your store plan: Odelia files this renewal on her own." + gov.en, zh: "已包含在门店方案中：此次续期由 Odelia 自行提交。" + gov.zh };
  if (tier === "free") return { en: "Free: Placetta tracks it and your team completes it.", zh: "免费：快哉负责跟踪，由您的团队完成。" };
  if (tier === "regulated") return { en: `A regulated license, from ${usd0(SIMPLE.regulatedFromUsd)} a state: the team sends you a quote before any work starts. Nothing is charged until you approve it.` + gov.en,
    zh: `受监管执照，每州 ${SIMPLE.regulatedFromUsd.toLocaleString("en-US")} 美元起：开工前团队会向您报价，您批准前不收取任何费用。` + gov.zh };
  const usd = tierUsd(tier);
  if (paid) return { en: `Paid: ${usd0(usd)}. Approve and it's filed.` + gov.en, zh: `已付款：${usd.toLocaleString("en-US")} 美元。批准后即提交。` + gov.zh };
  const rule = { en: `${usd0(usd)} ${OUTCOME_RULE.short.en} ${OUTCOME_RULE.other.en}`, zh: `${usd} 美元，${OUTCOME_RULE.short.zh}${OUTCOME_RULE.other.zh}` };
  if (authorized) return { en: `${rule.en} Your card is saved with Stripe; nothing has been charged yet.` + gov.en, zh: `${rule.zh}您的银行卡已保存在 Stripe，目前尚未收取任何费用。` + gov.zh };
  const up = (name: { en: string; zh: string }) => ({ en: `${usd0(usd)} ${UPFRONT_RULE.short.en} ${name.en}, filed and tracked to a decision. ${UPFRONT_RULE.other.en}`,
    zh: `${usd.toLocaleString("en-US")} 美元，${UPFRONT_RULE.short.zh}${name.zh}，提交并跟踪至机构决定。${UPFRONT_RULE.other.zh}` });
  const what = tier === "complex" ? { en: `${rule.en} A complex license (${ladderOf("complex").examples.en}), filed and tracked to a decision. ${OUTCOME_RULE.card.en}`, zh: `${rule.zh}复杂执照（${ladderOf("complex").examples.zh}），提交并跟踪至机构决定。${OUTCOME_RULE.card.zh}` }
    : tier === "major" ? up({ en: `A major license (${ladderOf("major").examples.en})`, zh: `重大执照（${ladderOf("major").examples.zh}）` })
    : tier === "care" ? up({ en: `A health or care license (${ladderOf("care").examples.en})`, zh: `医疗或护理执照（${ladderOf("care").examples.zh}）` })
    : tier === "renewal" ? { en: `${usd0(usd)} for this renewal, charged only after you approve it. Renewals Odelia files on her own are included in the $${SIMPLE.planStoreMonthUsd} store plan.`, zh: `本次续期 ${usd} 美元，经您批准后才收费。Odelia 自行提交的续期包含在每月 ${SIMPLE.planStoreMonthUsd} 美元的门店方案中。` }
    : { en: `${rule.en} Filed and tracked to a decision. ${OUTCOME_RULE.card.en}`, zh: `${rule.zh}提交并跟踪至机构决定。${OUTCOME_RULE.card.zh}` };
  if (!priceOk) return { en: `${what.en} Online payment isn't set up for it yet, so the team sends a quote. Nothing is charged.`, zh: `${what.zh}该项暂不能在线支付，团队会向您报价，不会收取任何费用。` };
  return { en: what.en + gov.en, zh: what.zh + gov.zh };
}

/** Odelia's own knowledge of Placetta's prices, for her instructions: the simple list, the same numbers as above. */
export function priceFacts(model: PriceModel = "simple"): string {
  const s = SIMPLE, d = usd0;
  return model === "legacy"
    ? "This workspace is on a plan it bought before October 2026 and keeps it unchanged; for its price, point the person to Settings, Billing. New customers pay per license."
    : `Placetta's prices (new customers): the store plan, ${d(s.planStoreMonthUsd)} a store a month billed yearly (or ${d(s.planStoreMonthlyUsd)} a store month to month, cancel anytime), covers tracking, renewal monitoring, alerts, the document vault, chat with you and every renewal you file on your own. Each new license is priced by how hard it is: most licenses ${d(s.licenseOnApprovalUsd)} (${ladderOf("license").examples.en}); complex licenses ${d(s.complexOnApprovalUsd)} (${ladderOf("complex").examples.en}); both charged on the agency's decision: when it's approved, or when it's turned down for a reason that isn't Placetta's mistake (zoning, ineligible by law, wrong or incomplete information from the business, or the business withdrew it); turned down because of a Placetta mistake, nothing is charged; approving the filing saves the owner's card with Stripe and charges nothing that day. Major licenses ${d(s.majorUsd)} (${ladderOf("major").examples.en}) and health and care licenses ${d(s.careUsd)} (${ladderOf("care").examples.en}) are paid when the owner approves the filing and refunded in full if it's turned down because of a Placetta mistake; a protest or a hearing is quoted separately. Regulated licenses (${ladderOf("regulated").examples.en}) are quoted by the team before any work, from ${d(s.regulatedFromUsd)} a state. A renewal that needs Placetta's team, or for a store without the plan, ${d(s.renewalUsd)} after the owner's one-tap approval; ${s.chainMinStores} or more stores on the plan: every ${d(s.licenseOnApprovalUsd)} and ${d(s.complexOnApprovalUsd)} license and every renewal included too; franchisors and brands: one yearly agreement for every location, from ${d(s.brandFromYearUsd)} a year, through a demo with the team; the plan preview is free; government fees passed through at cost, never marked up. Every charge is shown to an owner before approval and nothing is charged without it. No discounts. Never quote any other number.`;
}

/** What a list of new filings comes to on the ladder: the count on each tier and the total charged online. A regulated
 *  license is quoted by the team, so it's counted (quoted) and never added to the total. */
export function ladderTotal(tiers: LicenseTier[]): { n: (t: LicenseTier) => number; usd: number; quoted: number } {
  const n = (t: LicenseTier) => tiers.filter(x => x === t).length;
  const usd = (["license", "complex", "major", "care", "renewal"] as LicenseTier[]).reduce((s, t) => s + n(t) * tierUsd(t), 0);
  return { n, usd, quoted: n("regulated") };
}
const k$ = (n: number) => n.toLocaleString("en-US");
/** The ladder in one line, for notes and Odelia's tools. */
export const LADDER_LINE = {
  en: `$${SIMPLE.licenseOnApprovalUsd} a license and $${SIMPLE.complexOnApprovalUsd} a complex one, each charged on the agency's decision (nothing if it's turned down because of a Placetta mistake); $${k$(SIMPLE.majorUsd)} a major license (alcohol, a building permit, a licensed trade) and $${k$(SIMPLE.careUsd)} a health or care license, paid when the owner approves the filing and refunded in full if it's turned down because of a Placetta mistake; regulated licenses quoted, from $${k$(SIMPLE.regulatedFromUsd)} a state`,
  zh: `每项执照 ${SIMPLE.licenseOnApprovalUsd} 美元，复杂执照 ${SIMPLE.complexOnApprovalUsd} 美元，均在机构决定时收取（如因快哉失误被退回则不收费）；重大执照（酒类、建筑许可、持牌行业）${k$(SIMPLE.majorUsd)} 美元，医疗与护理执照 ${k$(SIMPLE.careUsd)} 美元，在负责人批准申报时收取，如因快哉失误被退回则全额退款；受监管执照另行报价，每州 ${k$(SIMPLE.regulatedFromUsd)} 美元起`,
} as const;
