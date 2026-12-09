// Which licensed trades a business line names (a pharmacy, a gun shop, a daycare and the rest). The trades and their
// federal licences are data in tradeData.ts, kept apart so Odelia's server copy carries them packed (LESSONS
// 2026-12-09 "the seven bug-hunt fixes put Odelia's server function over its size line").
import { TRADES, type TradeKey } from "./tradeData";
import { servedOut } from "./served";
export { TRADE_KEYS, TRADES, TRADE_FORMS, type Trade, type TradeKey } from "./tradeData";

/** A maker, a brand, a supplier, a wholesaler, a school, a software firm or a marketing agency for a trade is not the trade. */
const NOT_TRADE = /(?<!\b(?:nursery|after) |\b(?:pre|after)-)\bschools?\b|\b(?:manufactur\w*|factor(?:y|ies)|makers?|brands?|suppl(?:y|ies)|equipment|kits?|box(?:es)?|subscriptions?|wholesal\w*|distribut\w*|importers?|exporters?|apps?|software|saas|platform|marketing|advertising|seo|photograph\w*|videograph\w*|recruit\w* for|consult\w* for|repairs? for|cleaning for|janitorial|accounting for|insurance for|law firm for|staffing for|school of|academy|academies|courses?|classes|training (?:center|school|program|academy)|bootcamp|podcast|magazine|blog|youtube|tiktok)\b|工厂|批发|经销|软件|培训/i;

/** The licensed trades a business line names. */
export function tradesOf(what: string): TradeKey[] {
  // the trade a firm serves isn't its own: "Pharmacy consulting", "Hotel cleaning service" (servedOut)
  const w = servedOut((what || "").trim());
  if (!w || NOT_TRADE.test(what)) return [];
  return TRADES.filter(t => t.re.test(w) && !t.not?.test(w)).map(t => t.key);
}

/** The needs a line's trades set: one each (src/forms/registry.ts Needs). */
export function tradeNeeds(what: string): Partial<Record<TradeKey, boolean>> {
  return Object.fromEntries(tradesOf(what).map(k => [k, true]));
}
