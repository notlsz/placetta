import { SIMPLE, PLAN_STORE_YEAR_USD } from "./pricing.ts";

/* Placetta's three referral programs and its gift card: every term in one place, in English and Chinese. The pages
   (/refer, /giftcards), the checkout (supabase/functions/billing/gift.ts) and the ledger (migration
   20261217090000_rewards.sql) read these numbers from here, and scripts/rewards-test.ts holds what each one may cost.

   The founder, 2026-12-17: "match airbnb or make it competitive ... make all 3 very competitive while allowing us to
   make more money". Airbnb's host referral pays the referrer only, and only once the new host's first stay is done.
   The same two rules keep these profitable: every reward waits for the friend's first payment to clear, and every
   cash reward is a share of what that friend actually pays, capped.

   Government is different by law. A federal employee may not accept a gift from someone who does business with their
   agency (5 CFR 2635.202), and most states and cities have the same rule. So no person is ever paid or given anything
   for a referral: the benefit is a price term in the agency's own agreement, written down, offered to every agency
   on the same terms. */

export type Bi = { en: string; zh: string };
const B = (en: string, zh: string): Bi => ({ en, zh });

/** Days after the friend's first payment before any reward is earned: the refund and chargeback window. */
export const HOLD_DAYS = 60;

/* ---------------------------------------------------------------- businesses: licenses and permits */
export const BUSINESS = {
  /** cash to the referrer for each store the friend puts on the store plan */
  cashPerStoreUsd: 100,
  /** the most cash one referred business can earn the referrer: ten stores */
  cashMaxUsd: 1000,
  /** a friend on month-to-month earns the referrer cash only after this many paid months */
  monthlyPaidMonths: 3,
  /** the friend: one month free on the store plan for each store, up to this many stores */
  friendFreeMonthStores: 10,
  /** the referrer: one month free on their own plan for each business that pays, up to this many months a year */
  referrerFreeMonthsPerYear: 12,
  /** a friend who never takes the plan but pays for a license: the referrer's cash for it */
  cashPerLicenseUsd: 25,
} as const;

/** What one referred business earns each side, in dollars, by its plan and store count. */
export function businessReward(o: { stores: number; interval: "year" | "month" | "none"; licensesPaid?: number }) {
  const n = Math.max(0, Math.min(Math.floor(o.stores), 2000));
  // A free month on the yearly plan is worth a twelfth of the year ($1,490 / 12 = $124), not a monthly-plan month.
  const monthUsd = o.interval === "month" ? SIMPLE.planStoreMonthlyUsd : Math.round(PLAN_STORE_YEAR_USD / 12);
  const friendCreditUsd = o.interval === "none" ? 0 : monthUsd * Math.min(n, BUSINESS.friendFreeMonthStores);
  const cashUsd = o.interval === "none"
    ? Math.min(BUSINESS.cashPerLicenseUsd * Math.max(0, o.licensesPaid ?? 0), BUSINESS.cashMaxUsd)
    : Math.min(BUSINESS.cashPerStoreUsd * n, BUSINESS.cashMaxUsd);
  const firstYearUsd = o.interval === "none" ? SIMPLE.licenseOnApprovalUsd * Math.max(0, o.licensesPaid ?? 0)
    : o.interval === "month" ? SIMPLE.planStoreMonthlyUsd * 12 * n : PLAN_STORE_YEAR_USD * n;
  return { friendCreditUsd, cashUsd, referrerFreeMonth: o.interval !== "none", firstYearUsd };
}

/* ---------------------------------------------------------------- travelers: visas */
export const TRAVEL = {
  /** off the friend's first visa order */
  friendOffUsd: 15,
  /** cash to the referrer once the friend's visa order is paid and done */
  cashUsd: 15,
  /** both apply only to an order of at least this much */
  minOrderUsd: 50,
  /** the most one person earns from travelers in a calendar year */
  cashMaxYearUsd: 500,
} as const;

/* ---------------------------------------------------------------- government: agencies, never people */
export const GOV = {
  /** the referred agency: a second permit type added to its 90-day pilot at no charge */
  referredExtraPermitTypes: 1,
  /** the referring agency: months of service at no charge after its own pilot, for each agency that signs a pilot */
  referrerMonthsPerAgency: 3,
  /** at most this many such months, in total */
  referrerMonthsMax: 12,
  pilotUsd: 9500,
  pilotDays: 90,
} as const;

/* ---------------------------------------------------------------- the gift card */
export const GIFT = {
  amountsUsd: [50, 100, 250, 500, 1000],
  minUsd: 25,
  maxUsd: 5000,
  /** the designs a buyer picks, each a 3D picture (site/img/gift/<id>.webp) and a solid color */
  designs: [
    { id: "open", name: B("Grand opening", "开业大吉"), color: "#E8F0E3" },
    { id: "travel", name: B("Bon voyage", "一路顺风"), color: "#E1ECF8" },
    { id: "thanks", name: B("Thank you", "谢谢你"), color: "#F7E7D9" },
    { id: "party", name: B("Congratulations", "恭喜"), color: "#F3E3F0" },
  ],
} as const;
export type GiftDesign = (typeof GIFT.designs)[number]["id"];
export const giftAmountOk = (usd: number) => Number.isInteger(usd) && usd >= GIFT.minUsd && usd <= GIFT.maxUsd;

/** What a gift card pays for, and the rules on it, as the page and the receipt state them. */
export const GIFT_TERMS: Bi[] = [
  B("Pays for anything Placetta sells: the store plan, licenses and permits, renewals, visas, Odelia packs and the partner services sold on Placetta.", "可用于快哉的任何服务：门店方案、执照与许可、续期、签证、Odelia 加量包，以及在快哉上销售的合作伙伴服务。"),
  B("Never expires. No fees of any kind.", "永不过期，没有任何费用。"),
  B("Added to a Placetta account as credit, and used before any card is charged.", "兑换后作为余额存入快哉账户，扣款时优先使用。"),
  B("Not reloadable, and not exchangeable for cash except where the law requires it.", "不可充值；除法律要求外，不可兑换现金。"),
  B("Agency fees are paid to the agency at cost; a gift card can cover them when Placetta pays them for you.", "机构收取的官方费用按原价支付；由快哉代付时，可用礼品卡抵扣。"),
];
