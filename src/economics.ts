/* What it costs Placetta to deliver what it sells, and the limits that keep it from losing money: the inputs to
   docs/UNIT-ECONOMICS.md (scripts/econ/measure.ts measures the AI side from the requests Placetta builds and prices it
   here) and the guardrails the server reads (supabase/functions/_shared/ai_gate.ts, the margin watch in migration
   20261025090000_margin_guard.sql, the online grader in src/qa/grade.ts).

   Three kinds of number, each labelled where it is:
     VENDOR     a list price read from the vendor's own page, with the page and the day it was read
     ASSUME     an estimate of how customers and the team behave. FOUNDER TO CONFIRM. Each says where it came from
     GUARDRAIL  a limit that protects margin. FOUNDER TO CONFIRM. None blocks a filing already in motion
   Nothing here is a price Placetta charges (those are in src/pricing.ts and never change from here).

   No imports: the Deno functions read this file as it is. */

export type Cited = { usd: number; per: string; source: string; read: string };
const READ = "2026-10-22";

/** List prices, read from each vendor's own page (or, where marked, a page that quotes it). */
export const VENDOR = {
  // Stripe: https://stripe.com/pricing as quoted by https://flexprice.io/blog/stripe-pricing-breakdown-2026 (read 2026-10-22)
  stripeCardPct: { usd: 0.029, per: "of each card payment", source: "https://stripe.com/pricing", read: READ } as Cited,
  stripeCardFixed: { usd: 0.30, per: "card payment", source: "https://stripe.com/pricing", read: READ } as Cited,
  stripeBillingPct: { usd: 0.007, per: "of subscription billing volume", source: "https://stripe.com/pricing", read: READ } as Cited,
  stripeAchPct: { usd: 0.008, per: "of an ACH debit, capped at $5", source: "https://stripe.com/pricing", read: READ } as Cited,
  stripeAchCap: { usd: 5, per: "ACH debit", source: "https://stripe.com/pricing", read: READ } as Cited,
  // Telnyx: https://telnyx.com/pricing.md (read 2026-10-22)
  faxPage: { usd: 0.007, per: "fax page sent", source: "https://telnyx.com/pricing", read: READ } as Cited,
  smsMessage: { usd: 0.004, per: "SMS sent, from", source: "https://telnyx.com/pricing", read: READ } as Cited,
  smsCarrier: { usd: 0.012, per: "SMS, highest 10DLC carrier fee listed (T-Mobile)", source: "https://telnyx.com/pricing", read: READ } as Cited,
  phoneNumberMonth: { usd: 1, per: "US number a month", source: "https://telnyx.com/pricing", read: READ } as Cited,
  // Lob, Startup plan, effective 2026-07-12: https://help.lob.com/print-and-mail/ready-to-get-started/pricing-details
  letter: { usd: 0.89, per: "black and white first class letter", source: "https://help.lob.com/print-and-mail/ready-to-get-started/pricing-details", read: READ } as Cited,
  letterPage: { usd: 0.09, per: "additional page", source: "https://help.lob.com/print-and-mail/ready-to-get-started/pricing-details", read: READ } as Cited,
  certified: { usd: 6.95, per: "certified mail", source: "https://help.lob.com/print-and-mail/ready-to-get-started/pricing-details", read: READ } as Cited,
  // Browserbase: https://docs.browserbase.com/account/plans
  browserbasePlan: { usd: 99, per: "month, Startup, 500 browser hours", source: "https://docs.browserbase.com/account/plans", read: READ } as Cited,
  browserHour: { usd: 0.10, per: "browser hour past the plan's", source: "https://docs.browserbase.com/account/plans", read: READ } as Cited,
  // hosting
  supabasePro: { usd: 25, per: "month, Pro organization", source: "https://supabase.com/pricing (quoted by jetadmin.io, July 2026)", read: READ } as Cited,
  vercelPro: { usd: 20, per: "month, Pro platform fee with one seat", source: "https://vercel.com/docs/plans/pro-plan", read: READ } as Cited,
  renderWorker: { usd: 7, per: "month, 0.5 CPU and 512 MB (the filer worker)", source: "https://render.com/pricing", read: READ } as Cited,
  resendPro: { usd: 20, per: "month, 50,000 emails", source: "https://resend.com/pricing", read: READ } as Cited,
} as const;

/** Model prices are in supabase/functions/_shared/ai_cost.ts (Anthropic and Gemini read from their pages on 2026-10-22). */

/** Fixed platform cost a month, before the first customer: hosting, email, the fax number, the filer's browser. */
export const fixedMonthUsd = () =>
  VENDOR.supabasePro.usd + VENDOR.vercelPro.usd + VENDOR.renderWorker.usd + VENDOR.resendPro.usd + VENDOR.phoneNumberMonth.usd + VENDOR.browserbasePlan.usd;

/** Estimates of how customers and the team behave. FOUNDER TO CONFIRM, every one. */
export const ASSUME = {
  /** FOUNDER TO CONFIRM. Loaded cost of an hour of Placetta's team (docs/PRICING.md, "Team time"). */
  teamHourUsd: 60,
  /** FOUNDER TO CONFIRM. Chat turns a store's people send Odelia in a month: a normal store, a heavy one. No production
   *  data yet; 20 is one question every working day or so. */
  chatTurnsPerStoreMonth: 20,
  heavyChatTurnsPerStoreMonth: 200,
  /** FOUNDER TO CONFIRM. The monitor's weekly rule check per store (role watch, with web research on Haiku). Its cost
   *  isn't measurable offline (web search results come from Anthropic): docs/AI_COSTS.md budgets about $0.11 a check. */
  watchRunsPerStoreMonth: 4,
  watchRunUsd: 0.11,
  /** FOUNDER TO CONFIRM. Texts a store gets a month (deadline and renewal alerts). */
  smsPerStoreMonth: 4,
  /** FOUNDER TO CONFIRM. Pages a faxed or mailed filing has (a filled form plus a cover page). */
  pagesPerFiling: 4,
  /** FOUNDER TO CONFIRM. A portal filing: the worker's browser time and its model steps (the worker stops at 80). */
  portalBrowserMinutes: 10,
  portalSteps: 30,
  /** FOUNDER TO CONFIRM. Team minutes per filing, by how it goes (docs/PRICING.md's estimates: half an hour on a new
   *  license, five hours on a complex one, half an hour on a renewal the team sends). The first 10 filings of each form
   *  wait for a two-key review (FILER_TWO_KEY). */
  teamMinutes: { automated: 5, twoKeyReview: 10, team: 45, owner: 15, complex: 300, renewalAutomated: 5, renewalTeam: 30 },
  /** FOUNDER TO CONFIRM. Renewals a store files a year, and the share Odelia can send on her own: both measured by
   *  scripts/econ/measure.ts from the registry and the destinations, so these are only the fallback when it can't. */
  renewalsPerStoreYear: 6,
  /** FOUNDER TO CONFIRM. Thinking tokens a Gemini 3 call adds. Gemini 3 always thinks and bills it as output; the
   *  offline fixtures can't measure it. The first live eval should (ai_events now records it). */
  thinkingTokensPerCall: 0,
  /** FOUNDER TO CONFIRM. Minutes an owner spends on one touch of a filing, by kind: approving it, uploading a page,
   *  picking up what Odelia handed back, answering (paying an agency link, replying). No production timing yet; the
   *  measured outcomes (migration 20261105091400_outcomes.sql outcome_rules) turn touches into hours with these. */
  ownerTouchMinutes: { approval: 2, upload: 5, hand_back: 15, answer: 5 },
} as const;

/** The gates on a measured number: the website shows one only with 20 real filings behind it, and the opening
 *  estimate uses an agency's observed time only with 5 (outcome_rules public_min_n, agency_min_n). */
export const OUTCOME_GATES = { publicMinN: 20, agencyMinN: 5 } as const;

/* ------------------------------------------------------------------ the store ceiling (founder, 2026-10-22) */

/** The most AI and running cost one store on the $149 store plan may cost Placetta in a month, so the plan leaves about
 *  $100. Set by the founder; the soft line is where Odelia moves to saver mode. */
export const MAX_COST_PER_STORE_MONTH_USD = 50;
export const SOFT_COST_PER_STORE_MONTH_USD = 35;

/** A store's running cost a month that isn't AI: Stripe on its yearly plan invoice (by card, the dearer way), its
 *  alert texts, and the delivery of the renewals Odelia sends on her own (about 2 a year: fax pages, the filer's
 *  browser and model, scripts/econ/measure.ts). Team minutes are not in it: they are funded by the $299, $999 and $99
 *  fees (docs/UNIT-ECONOMICS.md, "The $50 ceiling"). */
export function runningCostPerStoreMonth(): number {
  const stripe = stripeFee(149 * 12, "subscription_card") / 12;
  const sms = ASSUME.smsPerStoreMonth * (VENDOR.smsMessage.usd + VENDOR.smsCarrier.usd);
  const ownRenewals = (2 / 12) * (ASSUME.portalSteps * 0.0041 + (ASSUME.portalBrowserMinutes / 60) * VENDOR.browserHour.usd + ASSUME.pagesPerFiling * VENDOR.faxPage.usd);
  return Math.round((stripe + sms + ownRenewals) * 100) / 100;
}
/** What's left of the ceiling for AI: the store plan's hard AI allowance a store, and where saver mode starts. These
 *  are the numbers in ai_rules() (store_plan_month, store_plan_soft); agent-test checks they agree. */
export const storeAiBudget = () => ({
  hard: Math.floor(MAX_COST_PER_STORE_MONTH_USD - runningCostPerStoreMonth()),
  soft: Math.floor(SOFT_COST_PER_STORE_MONTH_USD - runningCostPerStoreMonth()),
});

/** Limits that protect margin. FOUNDER TO CONFIRM, every one. None stops a filing already approved or in motion: the
 *  gate refuses new Odelia work only, and filings, deadlines and reminders carry on (ai_gate.ts refusal text). */
export const GUARDRAIL = {
  /** FOUNDER TO CONFIRM. A workspace whose AI cost this month is more than this share of its plan revenue this month
   *  opens a staff alert (the margin watch): about $15 a store, well before the $44 hard AI allowance, so staff see a
   *  pattern while it is still cheap. */
  aiShareOfRevenueAlert: 0.10,
  /** FOUNDER TO CONFIRM. A workspace with no revenue this month (the free plan preview) alerts past this many dollars. */
  aiNoRevenueAlertUsd: 5,
  /** FOUNDER TO CONFIRM. Team minutes on one filing past its budget (ASSUME.teamMinutes for its kind) by this factor
   *  open a staff alert. */
  teamOverBudgetFactor: 1.5,
  /** FOUNDER TO CONFIRM. The share of finished runs the online grader checks (no model: plain checks, so it costs nothing). */
  graderSampleRate: 0.2,
  /** FOUNDER TO CONFIRM. A source page whose proof was read longer ago than this is re-checked first by the sweeper. */
  sweepStaleDays: 90,
} as const;

/** The online grader's share of runs, for the server (src/server/agent-entry.ts). */
export const GRADER_SAMPLE_RATE = GUARDRAIL.graderSampleRate;

/** What a payment costs in Stripe fees: a card, or a yearly subscription invoice paid by card or by ACH. */
export function stripeFee(amountUsd: number, how: "card" | "subscription_card" | "subscription_ach" = "card"): number {
  const card = amountUsd * VENDOR.stripeCardPct.usd + VENDOR.stripeCardFixed.usd;
  const ach = Math.min(amountUsd * VENDOR.stripeAchPct.usd, VENDOR.stripeAchCap.usd);
  const billing = how === "card" ? 0 : amountUsd * VENDOR.stripeBillingPct.usd;
  return Math.round(((how === "subscription_ach" ? ach : card) + billing) * 100) / 100;
}

/** Team cost of some minutes. */
export const teamUsd = (minutes: number) => Math.round((minutes / 60) * ASSUME.teamHourUsd * 100) / 100;

/** The staff alert rule for AI cost against revenue: true when the month's AI cost is past the share (or, with no
 *  revenue, past the dollar line). Read by the margin watch's tests so the SQL and this agree. */
export function aiCostAlert(costUsd: number, revenueUsd: number): boolean {
  if (revenueUsd <= 0) return costUsd > GUARDRAIL.aiNoRevenueAlertUsd;
  return costUsd > revenueUsd * GUARDRAIL.aiShareOfRevenueAlert;
}

/** The kinds of filing work the team budget is kept for. */
export type TeamKind = keyof typeof ASSUME.teamMinutes;
/** True when a filing's team minutes are past its budget by the guardrail's factor. */
export const teamOverBudget = (minutes: number, kind: TeamKind) => minutes > ASSUME.teamMinutes[kind] * GUARDRAIL.teamOverBudgetFactor;

/* ------------------------------------------------------------------ the floor per license (founder, 2026-12-10) */

/* "Use first principles cut the cost per license end to end down by 10,000x. Calculate the fundamentals." The founder's
   ledger baseline is $73 a license (migration 20261207090000_overhead_ledger.sql, the conservative count), so 10,000x is
   $0.0073. This is the arithmetic, part by part, from what each part physically is: minutes of a person, tokens of a
   model, seconds of a machine, a sheet of paper, a share of a fixed bill, a payment rail. Docs: docs/UNIT-ECONOMICS.md,
   "First principles: the floor per license". Read 2026-12-09 or 2026-12-10 where marked; production numbers are from
   agent_runs over 30 days (51 runs), read-only. */

/** What one license costs to deliver, part by part. Collecting the price (the payment rail) is kept apart: it scales
 *  with the price, not with the work, so no change to the work moves it. */
export type LicenseInputs = {
  /** a person's minutes on this license (filling, checking, sending, chasing) */
  teamMinutes: number;
  /** a person's minutes on the form itself, once (the two-key review of its first filings, a re-check when it
   *  changes), and how many licenses that form carries a year: the review is spread over them */
  formReviewMinutes: number; licensesPerFormYear: number;
  /** model runs on this license and what one costs (tokens times the model's price) */
  modelRuns: number; runUsd: number;
  /** how it reaches the agency */
  route: "team" | "browser" | "direct" | "email" | "fax" | "mail";
  /** licenses Placetta delivers a month: the fixed platform bill is spread over them */
  licensesPerMonth: number;
};

/** A model run's cost from its tokens, at $ a million: input, cache write (5 minutes), cache read, output. */
export function runUsd(t: { write: number; read: number; out: number; fresh?: number }, p: { in: number; out: number }): number {
  return ((t.fresh ?? 0) * p.in + t.write * p.in * 1.25 + t.read * p.in * 0.1 + t.out * p.out) / 1e6;
}
/** Production, 30 days to 2026-12-09: a run writes about 52K tokens to the cache (the instructions and tools, cold
 *  because runs are rarely five minutes apart), reads 133K, writes 1,771 out. Sonnet 5.5 at $2 / $10: $0.13 a run,
 *  measured $0.125 on average and $0.169 on a filing run. The cache write is about 80% of it. */
export const PROD_RUN = { write: 52_000, read: 133_000, out: 1_771 };
export const MODEL_PRICE = { sonnet: { in: 2, out: 10 }, haiku: { in: 0.1, out: 0.5 } } as const;

/** The seconds and cents of each route, beyond any person's minutes. */
const ROUTE_USD = {
  team: 0,
  // the filer's browser, 10 minutes at Browserbase's $0.10 an hour, plus its 30 model steps at $0.0070 each
  // (scripts/econ/measure.ts, 2026-12-10: 3,190 tokens a step, up from 1,732 on 2026-10-31)
  browser: (10 / 60) * 0.10 + 30 * 0.0070,
  // the same portal answered by its own requests, recorded once from the browser run: about 5 seconds of an edge function
  direct: 0.00002,
  // one message on Resend Pro ($20 for 50,000)
  email: 20 / 50_000,
  // four pages at Telnyx's $0.007
  fax: 4 * 0.007,
  // Lob, black and white first class letter, print and postage, Developer plan (read 2026-12-09)
  mail: 1.066,
} as const;

/** Compute per license that isn't a model: about 100 edge-function calls ($2 a million) and the rows it leaves. */
const COMPUTE_USD = 100 * (2 / 1e6) + 0.00005;

/** The delivery cost of one license, part by part, and the total. Payment is apart (collectUsd). */
export function licenseCost(i: LicenseInputs) {
  const team = (i.teamMinutes / 60) * ASSUME.teamHourUsd;
  const review = (i.formReviewMinutes / Math.max(1, i.licensesPerFormYear) / 60) * ASSUME.teamHourUsd;
  const ai = i.modelRuns * i.runUsd;
  const route = ROUTE_USD[i.route];
  const fixed = fixedMonthUsd() / Math.max(1, i.licensesPerMonth);
  const parts = { team, review, ai, route, fixed, compute: COMPUTE_USD };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return { parts, total };
}

/** What collecting a price costs: a card on its own, an ACH debit on its own, or a share of the store's monthly ACH
 *  invoice (Stripe Invoicing 0.4%, one ACH debit capped at $5 shared by everything on it). */
export function collectUsd(priceUsd: number, how: "card" | "ach" | "invoice_ach", invoiceUsd = 1_000): number {
  if (how === "card") return priceUsd * VENDOR.stripeCardPct.usd + VENDOR.stripeCardFixed.usd;
  if (how === "ach") return Math.min(priceUsd * VENDOR.stripeAchPct.usd, VENDOR.stripeAchCap.usd);
  const share = priceUsd / Math.max(priceUsd, invoiceUsd);
  return priceUsd * 0.004 + Math.min(invoiceUsd * VENDOR.stripeAchPct.usd, VENDOR.stripeAchCap.usd) * share;
}

/** The founder's baseline and his 10,000x mark. */
export const LICENSE_BASELINE_USD = 73;
export const LICENSE_10000X_USD = LICENSE_BASELINE_USD / 10_000;

/** The ladder from today to the floor, one lever at a time; each step keeps every step before it. */
export function licenseLadder() {
  const sonnet = runUsd(PROD_RUN, MODEL_PRICE.sonnet);
  const haikuWarm = runUsd({ write: 0, read: PROD_RUN.write + PROD_RUN.read, out: PROD_RUN.out }, MODEL_PRICE.haiku);
  // the route mix measured over 566 licenses (scripts/econ/measure.ts, 2026-12-10): 24.2% with the team at 45 minutes,
  // 11.5% handed over as an owner's or a professional's packet at 15, 64.3% sent by Placetta at 5. Before 2026-12-10 it
  // counted forms signed in ink as the team's (55% with the team, 31.3 minutes) and the ladder added the form checks
  // on top of minutes that already held them: $43.51 then, both corrected here
  const teamMin = 0.242 * ASSUME.teamMinutes.team + 0.115 * ASSUME.teamMinutes.owner + 0.643 * ASSUME.teamMinutes.automated;
  // Placetta's check of a form's first filings, for the 64.3% it sends: each of a form's first ten checked, at ten minutes
  const checkMin = 0.643 * 10 * ASSUME.teamMinutes.twoKeyReview;
  const today: LicenseInputs = {
    teamMinutes: Math.round(teamMin * 10) / 10, formReviewMinutes: checkMin, licensesPerFormYear: 10, modelRuns: 2, runUsd: sonnet,
    route: "browser", licensesPerMonth: 100,
  };
  const steps: { lever: string; inputs: LicenseInputs }[] = [{ lever: "today (estimate, 100 licenses a month)", inputs: today }];
  const add = (lever: string, change: Partial<LicenseInputs>) =>
    steps.push({ lever, inputs: { ...steps[steps.length - 1].inputs, ...change } });
  // built 2026-12-10: a form leaves Placetta's check after three clean checks in a row (file/logic.ts reviewDue)
  add("Placetta's check ends after a form's third clean check in a row, not its tenth (built)", { formReviewMinutes: checkMin * 0.3 });
  add("no person on a routine license: a form that has passed its two-key review goes out on its own", { teamMinutes: 0 });
  add("the portal answered by its own requests, recorded once from the browser run, not a browser each time", { route: "direct" });
  add("the playbook fills and checks in code; a model only for what it has never seen (1 run in 10), on Haiku with the cache warm", { modelRuns: 0.1, runUsd: haikuWarm });
  add("volume: 100,000 licenses a month spread the $172 platform bill", { licensesPerMonth: 100_000 });
  add("a form's review once, 10 minutes after the grader, over 1,500 licenses a form a year", { formReviewMinutes: 10, licensesPerFormYear: 1_500 });
  return steps.map((s) => ({ lever: s.lever, inputs: s.inputs, ...licenseCost(s.inputs) }));
}

/** The licenses a form must carry a year for the ladder's last step to reach $0.0073 (the review is the last part
 *  that isn't a fraction of a cent): everything else at the floor, the review's minutes spread thinner. */
export function formVolumeFor10000x(): number {
  const last = licenseLadder().at(-1)!;
  const rest = last.total - last.parts.review;
  const room = LICENSE_10000X_USD - rest;
  return room <= 0 ? Infinity : Math.ceil((last.inputs.formReviewMinutes / 60) * ASSUME.teamHourUsd / room);
}
