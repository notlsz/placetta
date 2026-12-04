import type { Bi } from "../bi";
import DATA from "./adjacent.json";

/* Who meets your buyer before you do.

   A furniture store's buyer has just bought a home, finished a build or hired a designer: the agent, the builder, the
   remodeler and the designer all see that buyer weeks before the store does. A lead search that starts from "people who
   might want furniture" finds strangers; one that starts from the adjacent trades finds the few businesses who can send
   a buyer every month, and the businesses that buy in bulk themselves. That is the whole method here.

   For each kind of business: who buys, the moment they buy, the adjacent businesses (each is either a buyer itself or a
   partner who refers buyers), what to offer so they act, where they are listed in public, and the public signals that
   say a purchase is weeks away. `heat` orders the work by how soon money can change hands, because the only measure of
   a lead is whether it became a sale (src/leadgen/leads.ts keeps that score and reorders this list by what has actually
   closed for this business).

   The leads are businesses and professionals, with the contact details they publish for business. A household that
   just bought a home is never a row: it is reached through the agent, builder or building that already serves it.
   Nothing here is a fact about one city; the searches are where Odelia starts reading, and every lead she saves cites
   the page it came from.

   The words live in adjacent.json (kinds and signals by id, and each trade's list of them), so Odelia's server copy
   carries them packed (scripts/build-agent.mjs keeps that bundle under 4 MB). To add a kind of business: its entry in
   the JSON, and its matcher in MATCH below. `npm run test:leads` checks every entry is complete in both languages. */

/** 3: can buy or refer within weeks. 2: this season. 1: a relationship that pays over months. */
export type Heat = 1 | 2 | 3;
export type Adjacent = {
  id: string;
  /** buyer: they place the order themselves. partner: they send you their clients. */
  role: "buyer" | "partner";
  heat: Heat;
  name: Bi;
  /** why they see your buyer first, or why they buy */
  why: Bi;
  /** what to put in front of them so they act */
  offer: Bi;
  /** where they are listed in public */
  find: Bi;
  /** where to start reading; {city} is filled in */
  search: string[];
};
export type Signal = { id: string; heat: Heat; what: Bi; means: Bi; find: Bi; search: string[] };
export type Trade = {
  id: string; match: RegExp; name: Bi;
  /** who pays you */
  buyer: Bi;
  /** the moment they buy */
  moment: Bi;
  adjacent: Adjacent[]; signals: Signal[];
};

/** What a business says it does, to its trade. English words are whole words ("spa" is not "Spanish"). */
const MATCH: Record<string, RegExp> = {
  "furniture": /\b(?:furniture|sofas?|mattress\w*|home furnishings?|home decor|lighting store)\b|家具|家居|床垫|沙发|灯具/i,
  "restaurant": /\b(?:restaurants?|diner|bistro|eatery|grill|noodles?|dumplings?|sushi|ramen|bbq|barbecue)\b|餐厅|餐馆|饭店|酒楼|面馆|烧烤|料理/i,
  "hot-pot": /\b(?:hot ?pot|shabu)\b|火锅|涮/i,
  "milk-tea": /\b(?:milk tea|bubble tea|boba|tea shop|tea house|tea|juice bar|smoothies?)\b|奶茶|茶饮|茶|果汁/i,
  "bakery": /\b(?:baker(?:y|ies)|cakes?|pastr(?:y|ies)|desserts?|patisserie|cafes?|coffee)\b|烘焙|面包|蛋糕|甜品|咖啡/i,
  "salon": /\b(?:nails?|salons?|spas?|beauty|lash(?:es)?|brows?|hair|barbers?|barbershop|massage|waxing)\b|美甲|美容|美发|理发|按摩|美睫|水疗/i,
  "grocery": /\b(?:grocer(?:y|ies)?|supermarkets?|market|butcher|deli)\b|超市|杂货|生鲜|菜市|肉铺|海鲜/i,
  "toys-gifts": /\b(?:toys?|gifts?|lifestyle|stationery|collectibles?|blind box(?:es)?|plush|hobby|game store|kids|children'?s?|baby)\b|玩具|礼品|文创|潮玩|盲盒|文具|母婴|童装/i,
  "wholesale": /\b(?:wholesal\w*|distribut\w*|import\w*|export\w*|warehouse|suppliers?|trading compan(?:y|ies)|restaurant supply)\b|批发|经销|进口|出口|仓|供应链|贸易/i,
  "ecommerce": /\b(?:e-?commerce|online (?:store|shop|seller|retail\w*)|shopify|amazon|etsy|tiktok shop|dtc|direct.to.consumer|lingerie|apparel|clothing|fashion|cosmetics?|skincare|jewel\w*)\b|电商|网店|跨境|独立站|内衣|服装|饰品|护肤|美妆/i,
  "contractor": /\b(?:contractors?|construction|remodel\w*|renovat\w*|plumb\w*|electric\w*|hvac|roof\w*|paint\w*|flooring|landscap\w*|cleaning|pest control|handyman)\b|装修|施工|建筑|水电|暖通|屋顶|油漆|地板|园林|保洁/i,
  "services": /\b(?:agency|consult\w*|account\w*|bookkeep\w*|legal|law firm|marketing|design studio|software|saas|it services|staffing|insurance|logistics|freight|printing|photograph\w*)\b|咨询|会计|记账|律所|营销|设计|软件|人力|保险|物流|货运|印刷|摄影/i,
};

type Raw = { id: string; name: Bi; buyer: Bi; moment: Bi; adjacent: string[]; signals: string[] };
const D = DATA as unknown as { trades: Raw[]; general: Raw; kinds: Record<string, Omit<Adjacent, "id">>; signals: Record<string, Omit<Signal, "id">> };
const KIND = Object.fromEntries(Object.entries(D.kinds).map(([id, k]) => [id, { id, ...k } as Adjacent]));
const SIGNAL = Object.fromEntries(Object.entries(D.signals).map(([id, g]) => [id, { id, ...g } as Signal]));
const trade = (r: Raw, match: RegExp): Trade => ({ id: r.id, match, name: r.name, buyer: r.buyer, moment: r.moment, adjacent: r.adjacent.map(id => KIND[id]), signals: r.signals.map(id => SIGNAL[id]) });

export const TRADES: Trade[] = D.trades.map(r => trade(r, MATCH[r.id] ?? /$^/));
/** When the business fits no trade above: the same method as questions, and the signals any business can use. */
export const GENERAL: Trade = trade(D.general, /$^/);

/** The trade a business is in, from what it says it does. The most specific match wins ("hot pot restaurant" is hot pot). */
export function tradeOf(what: string): Trade {
  const t = (what ?? "").trim();
  if (!t) return GENERAL;
  // "hot pot restaurant", "furniture import warehouse": the trade named first; "restaurant supply" over "restaurant":
  // of two that start at the same word, the longer name
  let best: Trade | null = null, at = Infinity, len = 0;
  for (const tr of TRADES) { const m = tr.match.exec(t); if (m && (m.index < at || (m.index === at && m[0].length > len))) { best = tr; at = m.index; len = m[0].length; } }
  return best ?? GENERAL;
}

const fill = (q: string, city: string, what: string) => q.replace(/\{city\}/g, city || "").replace(/\{what\}/g, what || "").replace(/\s+/g, " ").trim();

export type Results = Record<string, { reached: number; won: number; value: number }>;
export type PlanRow = { id: string; role: Adjacent["role"]; heat: Heat; name: Bi; why: Bi; offer: Bi; find: Bi; search: string[]; reached: number; won: number; value: number };
export type LeadPlan = { trade: string; name: Bi; buyer: Bi; moment: Bi; adjacent: PlanRow[]; signals: (Signal & { search: string[] })[]; general: boolean };

/** The search plan for a business: its adjacent businesses, ordered by what has actually closed for it (won value, then
 *  wins, then how soon they can buy), and the signals to read. Pure: no call, no cost. */
export function leadPlan(what: string, city = "", results: Results = {}): LeadPlan {
  const t = tradeOf(what), short = what.trim().slice(0, 60);
  const rows: PlanRow[] = t.adjacent.map(a => ({ ...a, search: a.search.map(q => fill(q, city, short)), reached: results[a.id]?.reached ?? 0, won: results[a.id]?.won ?? 0, value: results[a.id]?.value ?? 0 }));
  const idx = new Map(rows.map((r, i) => [r.id, i] as const));
  // a kind that was tried five times and never closed drops below the untried ones
  const cold = (r: PlanRow) => r.reached >= 5 && r.won === 0;
  rows.sort((a, b) => Number(cold(a)) - Number(cold(b)) || b.value - a.value || b.won - a.won || b.heat - a.heat || idx.get(a.id)! - idx.get(b.id)!);
  return { trade: t.id, name: t.name, buyer: t.buyer, moment: t.moment, adjacent: rows, signals: t.signals.map(s => ({ ...s, search: s.search.map(q => fill(q, city, short)) })), general: t === GENERAL };
}

/** Every adjacent kind by id, for a saved lead's label. */
export const KINDS: Record<string, Adjacent> = KIND;
