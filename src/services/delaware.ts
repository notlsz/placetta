/* Delaware's franchise tax for a stock corporation, counted both ways the law allows (the founder, 2026-12-24: "figure out
   how we can actually make money and get our first order"). One file for the page's calculator (src/site/delaware.ts), the
   checkout and its emails (supabase/functions/service), and their tests, so no two of them can disagree.

   Every number is the state's own, read 2026-12-24:
     both methods, their minimums, the $200,000 most, the worked examples, "Use the method that results in the lesser tax":
       https://corp.delaware.gov/frtaxcalc/
     March 1, online only, the $50 report fee, $200 and 1.5% a month when late: https://corp.delaware.gov/paytaxes/
     who signs, all the directors, a saved session good for two weeks: https://corp.delaware.gov/faqs/
     part of a year, a change of stock, no business done: 8 Del. C. § 503(c) to (f), https://delcode.delaware.gov/title8/c005/
     an LLC files no report and pays $400 by June 1: https://corp.delaware.gov/alt-entitytaxinstructions/
   A company listed on an exchange with $750 million in revenue or assets can owe $250,000; that one is for its lawyers. */

export const DE_TAX = {
  /** Authorized shares: 5,000 or fewer, up to 10,000, then each further 10,000 or part of it. */
  small: 175, mid: 250, step: 85,
  /** Assumed par value capital: each $1,000,000 or part of it, and the least this way can come to. */
  perMillion: 400, least: 400,
  most: 200_000, reportFee: 50, llc: 400,
  /** From this much, Delaware expects the year's tax in four payments. */
  quarterly: 5_000,
  latePenalty: 200, lateMonth: 0.015,
} as const;
/** The year the report due March 1, 2027 is for. */
export const DE_YEAR = 2026;

export type ShareClass = { shares: number; par: number | null };
export type DeInput = {
  /** Every class of stock the charter authorizes. par null: stock without par value. */
  classes: ShareClass[];
  /** All issued shares, treasury shares included; and total assets as Form 1120, Schedule L reports them. */
  issued: number; assets: number;
  /** Incorporated during the tax year: the day, as YYYY-MM-DD. Before it: leave out. */
  formed?: string | null;
};
export type DeResult = {
  /** The tax on the state's own bill, which goes by authorized shares. */
  byShares: number;
  /** The tax by assumed par value capital; null when it can't be counted (no par value, or no issued shares given). */
  byAssets: number | null;
  /** The lesser of the two: what the law asks for. */
  tax: number; lower: "assets" | "shares";
  /** Days of the tax year the company existed, when it wasn't all of them. */
  days: number | null;
};

const ceilDiv = (a: bigint, b: bigint) => (a + b - 1n) / b;
/** Dollars (or a price a share) in billionths, exactly, so a boundary at a whole million is never crossed by rounding. */
const nano = (x: number) => BigInt(Math.round(x * 1e6)) * 1000n + BigInt(Math.round((x * 1e6 - Math.round(x * 1e6)) * 1000));

export function taxByShares(authorized: number): number {
  const n = Math.ceil(authorized);
  if (n <= 5_000) return DE_TAX.small;
  if (n <= 10_000) return DE_TAX.mid;
  return Math.min(DE_TAX.most, DE_TAX.mid + DE_TAX.step * Math.ceil((n - 10_000) / 10_000));
}

/** Assumed par: total assets over issued shares, "carrying to 6 decimal places". Shares with a par value at or under it
 *  count at it, the others at their own par value. */
export function taxByAssets(classes: ShareClass[], issued: number, assets: number): number | null {
  if (!classes.length || classes.some((c) => c.par === null) || !(issued > 0) || !(assets >= 0)) return null;
  const micro = (BigInt(Math.round(assets * 100)) * 10_000n * 2n + BigInt(Math.round(issued))) / (BigInt(Math.round(issued)) * 2n);
  let capital = 0n;
  for (const c of classes) { const own = nano(c.par!), at = micro * 1000n; capital += BigInt(Math.round(c.shares)) * (own > at ? own : at); }
  const millions = ceilDiv(capital, 1_000_000n * 1_000_000_000n);
  return Math.min(DE_TAX.most, Math.max(DE_TAX.least, Number(millions) * DE_TAX.perMillion));
}

const DAY = 86_400_000;
/** The days a company formed on this day existed in the tax year; null when that's the whole year or the date isn't in it. */
export function daysInYear(formed: string | null | undefined, year = DE_YEAR): number | null {
  if (!formed || !/^\d{4}-\d{2}-\d{2}$/.test(formed) || +formed.slice(0, 4) !== year) return null;
  const t = Date.parse(formed + "T00:00:00Z");
  if (!Number.isFinite(t) || new Date(t).toISOString().slice(0, 10) !== formed || formed.endsWith("-01-01")) return null;
  return Math.round((Date.UTC(year + 1, 0, 1) - t) / DAY);
}
const yearDays = (year: number) => Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / DAY);

export function franchiseTax(i: DeInput, year = DE_YEAR): DeResult {
  const days = daysInYear(i.formed, year), part = (x: number) => (days === null ? x : Math.round((x * 100 * days) / yearDays(year)) / 100);
  const s = taxByShares(i.classes.reduce((n, c) => n + c.shares, 0)), a = taxByAssets(i.classes, i.issued, i.assets);
  const lower = a !== null && a < s ? "assets" : "shares";
  return { byShares: part(s), byAssets: a === null ? null : part(a), tax: part(lower === "assets" ? a! : s), lower, days };
}

/** A number as people write it: "10,000,000", "10M", "$250k", "1.5 million", "1000万", "1亿", full-width digits. Null when
 *  it isn't one number. */
export function readNumber(x: string): number | null {
  const s = x.normalize("NFKC").toLowerCase().replace(/[\s,'_$]|usd|美元|股/g, "");
  if (!s) return null;
  const m = s.match(/^(\d+(?:\.\d+)?|\.\d+)(k|m|mm|mn|million|b|bn|billion|千|万|萬|百万|百萬|千万|千萬|亿|億)?$/);
  if (!m) return null;
  const by: Record<string, number> = { k: 1e3, 千: 1e3, 万: 1e4, 萬: 1e4, 百万: 1e6, 百萬: 1e6, m: 1e6, mm: 1e6, mn: 1e6, million: 1e6, 千万: 1e7, 千萬: 1e7, 亿: 1e8, 億: 1e8, b: 1e9, bn: 1e9, billion: 1e9 };
  const n = Number(m[1]) * (m[2] ? by[m[2]] : 1);
  // 1.1 * 1e6 is 1100000.0000000002: a share count or a dollar amount is written back as it was meant
  return Number.isFinite(n) ? Number(n.toPrecision(15)) : null;
}
export const dollars = (n: number) => "$" + n.toLocaleString("en-US", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
