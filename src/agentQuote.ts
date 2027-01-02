/* Selling to AI agents (the founder, 2026-12-18: "make it so we can sell to agents, instead of just real people").
   An agent buying for a business asks three things: what does it need, what will it cost and how long, and how do I
   order it. plan_preview answers the first; this file answers the other two, for the MCP server (quote, request_order;
   src/mcpServer.ts) and the Partner API (GET /v1/quote, POST /v1/orders; supabase/functions/partner-api).
   Pure: the plan, the price list and today come in; JSON goes out. Nothing here writes, sends or charges: an order is a
   row the caller's server adds to plan_requests, unless AGENT_ORDERS=off (docs/AGENT-COMMERCE.md).
   Every price comes from src/pricing.ts (SIMPLE, licenseTierOf), the same list the landing page and Stripe use. */

import { previewPlan, stateOf } from "./plan/preview";
import { SIMPLE, PLAN_STORE_YEAR_USD, licenseTierOf, tierUsd, OUTCOME_RULE, type PlanInterval } from "./pricing";

export type Lang = "en" | "zh";
export const QUOTE_DAYS = 30;
export const MAX_STORES = 500;
export const ORIGIN = "https://www.placetta.com";
const PARTNER_CODE = /^[A-Z2-9]{8}$/;
/** The same shape the database accepts (plan_requests_sizes_more). */
export const EMAIL = /^[^@\s<>"]{1,64}@[^@\s<>"]+\.[a-z]{2,}$/i;

export class QuoteError extends Error {
  code: string;
  constructor(message: string, code = "invalid_arguments") { super(message); this.code = code; }
}

export type QuoteInput = { business: unknown; place: unknown; stores?: unknown; billing?: unknown; opening?: unknown; partner_code?: unknown; lang?: unknown };
type Checked = { business: string; place: string; stores: number; billing: PlanInterval; opening?: string; code: string; L: Lang };

function check(i: QuoteInput): Checked {
  const business = String(i.business ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  const place = String(i.place ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  if (!business || !place) throw new QuoteError("business and place are required.");
  if (/[<>{}]/.test(business + place)) throw new QuoteError("Use plain words for the business and the place.");
  if (!stateOf(place)) throw new QuoteError(`Couldn't tell the US state from "${place}". Give a city and state, e.g. "Flushing, NY".`);
  const stores = i.stores === undefined || i.stores === null || i.stores === "" ? 1 : Number(i.stores);
  if (!Number.isInteger(stores) || stores < 1 || stores > MAX_STORES) throw new QuoteError(`stores is a whole number from 1 to ${MAX_STORES}.`);
  const b = i.billing === undefined || i.billing === null || i.billing === "" ? "year" : String(i.billing);
  if (b !== "year" && b !== "month") throw new QuoteError("billing is year (default, $1,490 a store a year, two months free) or month ($149, cancel anytime).");
  const opening = typeof i.opening === "string" && /^\d{4}-\d{2}-\d{2}$/.test(i.opening) ? i.opening : undefined;
  const code = String(i.partner_code ?? "").trim().toUpperCase();
  if (code && !PARTNER_CODE.test(code)) throw new QuoteError("partner_code is 8 characters (letters and the digits 2 to 9). Leave it out if you don't have one.");
  return { business, place, stores, billing: b, opening, code, L: i.lang === "zh" ? "zh" : "en" };
}

/** A short, stable id for the same question on the same day: an agent that asks twice gets the same quote id. */
export function quoteId(parts: (string | number)[]): string {
  let h = 0x811c9dc5;
  for (const ch of parts.join("|").toLowerCase()) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; }
  return `PQ-${h.toString(36).toUpperCase().padStart(7, "0").slice(-7)}`;
}
/** Filed once for the company (federal and state registrations) or once for each store (city and county permits, and a
 *  state's per-location seller's permit). An estimate: the confirmed plan sets the final count. */
export const perOf = (level: string, name: string): "company" | "store" =>
  level === "city" || level === "county" || /seller'?s permit|per location|each location/i.test(name) ? "store" : "company";
const addDays = (iso: string, n: number) => new Date(Date.parse(iso.slice(0, 10) + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

/** Where a person (or an agent's person) starts: the app, with the business, the place, the quote and any partner. */
export function startUrl(q: { business: string; place: string; code?: string; quote?: string; order?: string }): string {
  const u = new URL("/app/", ORIGIN);
  if (q.code) u.searchParams.set("ref", q.code);
  u.searchParams.set("line", `${q.business} in ${q.place}`.slice(0, 140));
  if (q.quote) u.searchParams.set("quote", q.quote);
  if (q.order) u.searchParams.set("order", q.order);
  return u.toString();
}

/** The priced quote an agent can show its person or put in front of a buyer: every license with Placetta's fee, when
 *  it's charged and the agency's own fee, the store plan, the totals for the first year and the timeline. */
export function agentQuote(input: QuoteInput, today: string) {
  const c = check(input), L = c.L, t = (b: { en?: string; zh?: string } | null | undefined) => (b ? b[L] || b.en || "" : "");
  const p = previewPlan(c.business, c.place, c.opening, { today });
  const chain = c.stores >= SIMPLE.chainMinStores;
  const licenses = p.apps.map((a) => {
    const name = a.name.en ?? "";
    const tier = licenseTierOf(name);
    const fee = tier === "free" || chain ? 0 : tierUsd(tier);
    const vary = a.fees.some((f) => f.tbd);
    return {
      name: t(a.name), agency: t(a.agency), level: a.level, per: perOf(a.level, name),
      placetta_fee_usd: fee,
      placetta_fee_kind: tier === "free" ? "not_charged" : chain ? "included_in_chain_plan" : tier === "complex" ? "complex" : "license",
      agency_fee_usd: vary ? null : a.fees.reduce((s, f) => s + f.amount, 0),
      typical_time: t(a.est) || null,
      source: a.source?.url ?? null,
    };
  });
  // a company files federal and state registrations once; each store files its own city and county permits
  const times = (x: { per: string }) => (x.per === "store" ? c.stores : 1);
  const licenseTotal = licenses.reduce((s, x) => s + x.placetta_fee_usd * times(x), 0);
  const agencyTotal = Math.round(licenses.reduce((s, x) => s + (x.agency_fee_usd ?? 0) * times(x), 0) * 100) / 100;
  const planYear = c.billing === "year" ? PLAN_STORE_YEAR_USD * c.stores : SIMPLE.planStoreMonthlyUsd * 12 * c.stores;
  const planPer = c.billing === "year" ? SIMPLE.planStoreMonthUsd : SIMPLE.planStoreMonthlyUsd;
  const id = quoteId([c.business, c.place, c.stores, c.billing, today]);
  const zh = L === "zh";
  return {
    quote_id: id, issued: today, valid_until: addDays(today, QUOTE_DAYS), currency: "USD",
    business: c.business, place: c.place, stores: c.stores, billing: c.billing,
    store_plan: {
      usd_per_store_per_month: planPer, stores: c.stores,
      charged: c.billing === "year" ? `$${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} a store a year, at checkout` : `$${SIMPLE.planStoreMonthlyUsd} a store a month, at checkout; cancel anytime`,
      first_year_usd: planYear,
      includes: zh ? "跟踪、续期监控、提醒、文件库、Odelia，以及她自行提交的续期。" : "Tracking, renewal monitoring, alerts, the document vault, Odelia, and the renewals she files on her own.",
    },
    licenses,
    totals: {
      placetta_license_fees_usd: licenseTotal,
      store_plan_first_year_usd: planYear,
      placetta_first_year_usd: licenseTotal + planYear,
      agency_fees_known_usd: agencyTotal,
      agency_fees_that_vary: licenses.filter((x) => x.agency_fee_usd === null).reduce((s, x) => s + times(x), 0),
      first_year_all_in_known_usd: Math.round((licenseTotal + planYear + agencyTotal) * 100) / 100,
      due_today_usd: 0,
    },
    when_charged: {
      licenses: zh ? `每项执照${OUTCOME_RULE.short.zh}` : `Each license is charged ${OUTCOME_RULE.short.en}`,
      other_rejections: OUTCOME_RULE.other[L],
      agency_fees: zh ? "政府规费按实际金额，由企业直接支付给各机构。" : "Government fees are paid at cost, by the business directly to each agency.",
      chain: chain ? (zh ? `${c.stores} 家门店在方案内：每项新执照全部包含。` : `${c.stores} ${c.stores === 1 ? "store" : "stores"} on the plan: every new license is included.`) : null,
    },
    timeline: {
      filings: licenses.reduce((s, x) => s + times(x), 0),
      permits_per_store: licenses.filter((x) => x.per === "store").length,
      projected_open: p.projectedOpen ?? null,
      note: zh ? "按办理顺序从今天起推算；机构未公布时限的，快哉从提交之日起跟踪。" : "Counted from today along the permits in filing order; where an agency publishes no time, Placetta tracks it from the day it's filed.",
    },
    order: {
      how: zh ? "调用 request_order（或 POST /v1/orders），并附上企业名称和联系邮箱；或把 start_url 交给本人。" : "Call request_order (or POST /v1/orders) with the company and a contact email, or give your person start_url.",
      start_url: startUrl({ business: c.business, place: c.place, code: c.code, quote: id }),
    },
    terms: `${ORIGIN}/terms`,
    note: zh ? "根据快哉的官方表格登记库估算，提交前会向机构逐项核实；实际执照数量以核实后的计划为准。并非法律意见。" : "Estimated from Placetta's registry of official forms; each license is confirmed with the agency before filing, and the confirmed plan sets the final count. Not legal advice.",
  };
}

export type AgentQuote = ReturnType<typeof agentQuote>;
export type OrderInput = QuoteInput & { company?: unknown; contact_email?: unknown; contact_name?: unknown; agent?: unknown; note?: unknown };

const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** PO-XXXX-XXXX, from random bytes the caller passes in (crypto.getRandomValues in the function). */
export function orderRef(bytes: Uint8Array): string {
  const s = [...bytes.slice(0, 8)].map((b) => ALPHA[b % ALPHA.length]).join("");
  return `PO-${s.slice(0, 4)}-${s.slice(4, 8)}`;
}

/** An agent's order for its person: checked, priced, and shaped as the plan_requests row the server adds. Nothing is
 *  filed or charged: Placetta's team confirms with the contact first, and the person approves every filing. */
export function agentOrder(input: OrderInput, o: { today: string; ref: string; clientId: string; via: "mcp" | "api"; userAgent?: string }) {
  const q = agentQuote(input, o.today), L: Lang = input.lang === "zh" ? "zh" : "en", zh = L === "zh";
  const company = String(input.company ?? "").trim().replace(/\s+/g, " ");
  const email = String(input.contact_email ?? "").trim();
  const name = String(input.contact_name ?? "").trim().replace(/\s+/g, " ");
  const agent = String(input.agent ?? "").trim().replace(/\s+/g, " ");
  const note = String(input.note ?? "").trim();
  if (!company || company.length > 200) throw new QuoteError("company is required: the business's name (200 characters at most).");
  if (!EMAIL.test(email) || email.length > 200) throw new QuoteError("contact_email is required: the email of the person at the business who approves the work.");
  if (name.length > 120 || agent.length > 120) throw new QuoteError("contact_name and agent are 120 characters at most.");
  if (note.length > 500) throw new QuoteError("note is 500 characters at most.");
  if (/[<>{}]/.test(company + name + agent)) throw new QuoteError("Use plain words for the company, the contact and the agent.");
  const code = String(input.partner_code ?? "").trim().toUpperCase();
  const start = startUrl({ business: q.business, place: q.place, code, quote: q.quote_id, order: o.ref });
  const row = {
    client_id: o.clientId, source: `agent:${o.via}`, page_lang: L, preferred_language: L,
    market: q.place, industry: q.business, opening: typeof input.opening === "string" ? input.opening.slice(0, 20) : null,
    locations: String(q.stores), contact_method: "email", email, company,
    answers: { order_ref: o.ref, quote_id: q.quote_id, billing: q.billing, contact_name: name || null, agent: agent || null, note: note || null, partner_code: code || null, totals: q.totals, filings: q.timeline.filings },
    page_url: start.slice(0, 500), user_agent: (o.userAgent ?? "").slice(0, 300) || null,
  };
  const answer = {
    order_ref: o.ref, status: "received", quote_id: q.quote_id, company, business: q.business, place: q.place, stores: q.stores, billing: q.billing,
    totals: q.totals, charged_today_usd: 0, start_url: start,
    what_happens_next: zh
      ? ["快哉团队通过联系邮箱与企业确认订单。", "企业负责人打开 start_url 注册（免费，无需绑卡），该门店的许可计划已在其工作区中。", "Odelia 根据其资料准备每一份申请；每一份都须企业批准后才提交。", "执照获批时才收费；因我们的失误被退回不收费。政府规费由企业直接支付给机构。"]
      : ["Placetta's team confirms the order with the contact by email.", "The person at the business opens start_url and signs up (free, no card); the permit plan for this business is in their workspace.", "Odelia prepares each application from their documents; each one is filed only after the business approves it.", "Each license is charged when it's approved, and nothing if it's turned down through Placetta's mistake. Government fees are paid by the business to each agency."],
    a_person_must: zh ? "由企业本人签署、批准每一份申请并支付；智能体不能代为签署或批准。" : "Sign, approve each filing and pay. An agent can't sign or approve for the business.",
  };
  return { row, answer };
}
