// The store plan bought from /start, before there is an account (docs/PRICING.md, "Paying before an account"). Pure
// functions: the order checked, the Stripe Checkout for it, the purchase as the database keeps it once Stripe says it's
// paid, the email that follows, and what each refusal says. buy/index.ts and the Stripe webhook do the calls.
// The prices and the renewal terms are src/pricing.ts's, the same the app shows and charges. Tested in logic_test.ts.
import { LICENSE_LINE, planChargeUsd, planCheckoutText, planDescription, planNameOf, planTerms, type PlanInterval } from "../../../src/pricing.ts";
import { planIntervalOf } from "../billing/logic.ts";

export const START_KIND = "store_start";
/** More than this is a conversation, not a checkout: the page offers one from ten. */
export const MAX_STORES = 50;
export const SESSION = /^cs_(test|live)_[A-Za-z0-9]{8,200}$/;
export type StartOrder = { stores: number; interval: PlanInterval; line: string; lang: "en" | "zh"; consentAt: string; track: Record<string, string> };
type Say = { error: string; zh: string };

/** One line of their words, as they typed it on the site: what they're opening and where. Never markup, never more than a line. */
export const lineOf = (v: unknown): string => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 160) : "");

/** The order from the page's request, or why not. The page never names a price: it says how many stores and how they're billed. */
export function startOrder(b: Record<string, unknown>, now = new Date()): StartOrder | Say {
  const stores = Number(b.stores);
  if (!Number.isInteger(stores) || stores < 1 || stores > MAX_STORES) return { error: `Choose 1 to ${MAX_STORES} stores. For more, write to support@placetta.com.`, zh: `请选择 1 至 ${MAX_STORES} 家门店。如需更多，请写信至 support@placetta.com。` };
  const interval = planIntervalOf(b.interval);
  if (!interval) return { error: "Choose yearly or monthly.", zh: "请选择按年或按月。" };
  // California's Automatic Renewal Law: the box next to the terms, ticked by the person, before anything is opened
  if (b.renewal_consent !== true) return { error: "Agree to the renewal terms first.", zh: "请先同意续费条款。" };
  // the website's visitor, session and first source (site/track.js), so the payment is credited to what brought them
  const id = (x: unknown) => (typeof x === "string" && /^[a-z0-9-]{8,36}$/i.test(x) ? x : ""), track: Record<string, string> = {};
  if (id(b.sid)) track.pl_sid = id(b.sid);
  if (id(b.vid)) track.pl_vid = id(b.vid);
  if (typeof b.src === "string" && b.src.trim()) track.pl_src = b.src.replace(/[^\w./:-]/g, "").slice(0, 80);
  return { stores, interval, line: lineOf(b.line), lang: b.lang === "zh" ? "zh" : "en", consentAt: now.toISOString(), track };
}

/** The Stripe Checkout for one order: the approved price, one unit a store, the renewal terms they agreed to kept with it.
 *  Stripe takes the email with the payment, so the page asks for none and sends none: one that is sent can't be corrected
 *  on Stripe's page (docs.stripe.com/payments/accept-a-payment, "Collect customer email"), and a slip in it would send the
 *  receipt and the way in to no one. Paid, Stripe sends them to the app, which opens their workspace with it; back without
 *  paying, the page has what they chose. */
export function startCheckoutParams(o: StartOrder, price: string, site: string): Record<string, string> {
  const plan = planNameOf(o.interval);
  const meta: Record<string, string> = { kind: START_KIND, plan, interval: o.interval, stores: String(o.stores), line: o.line, lang: o.lang, renewal_consent: o.consentAt,
    renewal_terms: planTerms(o.interval, o.stores).en, ...(o.interval === "year" ? { term_years: "1" } : {}), ...o.track };
  return {
    mode: "subscription",
    success_url: `${site}/app/?paid={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/start?back=1`,
    "line_items[0][price]": price, "line_items[0][quantity]": String(o.stores),
    "custom_text[submit][message]": planCheckoutText(o.interval, o.stores)[o.lang],
    "subscription_data[description]": planDescription(o.interval),
    billing_address_collection: "auto",
    locale: o.lang === "zh" ? "zh" : "auto",
    ...Object.fromEntries(Object.entries(meta).filter(([, v]) => v).map(([k, v]) => [`metadata[${k}]`, v])),
    "subscription_data[metadata][kind]": START_KIND, "subscription_data[metadata][plan]": plan, "subscription_data[metadata][interval]": o.interval,
  };
}

/** The same order for the wallet buttons on the page itself (Apple Pay, Google Pay, Link), as /visas does it
 *  (visa/order.ts visaExpressParams): the same price and metadata, without what only Stripe's own page draws. */
const HOSTED_ONLY = ["success_url", "cancel_url", "locale", "custom_text[submit][message]"];
export function startExpressParams(o: StartOrder, price: string, site: string): Record<string, string> {
  const p = startCheckoutParams(o, price, site);
  for (const k of HOSTED_ONLY) delete p[k];
  return { ...p, ui_mode: "elements", return_url: `${site}/app/?paid={CHECKOUT_SESSION_ID}`, "metadata[via]": "express" };
}

export type PaidStart = { session: string; subscription: string; customer: string; email: string | null; stores: number; interval: PlanInterval; line: string; lang: "en" | "zh"; cents: number };
const idOf = (x: unknown): string => (typeof x === "string" ? x : x && typeof x === "object" && typeof (x as { id?: unknown }).id === "string" ? (x as { id: string }).id : "");
/** A checkout from /start that was finished, paid or with the money still on its way (a bank debit completes first and is
 *  paid days later); null when it isn't one of ours or was left. */
export function finishedStart(s: Record<string, unknown>): PaidStart | null {
  const m = (s.metadata ?? {}) as Record<string, unknown>, session = idOf(s), subscription = idOf(s.subscription);
  if (m.kind !== START_KIND || s.mode !== "subscription" || !session || !subscription) return null;
  const stores = Number(m.stores), interval = planIntervalOf(m.interval);
  if (!Number.isInteger(stores) || stores < 1 || !interval) return null;
  const given = (s.customer_details as { email?: unknown } | null | undefined)?.email ?? s.customer_email;
  return { session, subscription, customer: idOf(s.customer), email: typeof given === "string" && given.includes("@") ? given.toLowerCase().slice(0, 254) : null,
    stores, interval, line: lineOf(m.line), lang: m.lang === "zh" ? "zh" : "en", cents: Math.max(0, Math.round(Number(s.amount_total) || 0)) };
}

/** The same once it's paid: the row the database keeps. Nothing is kept, sent or opened before the money is there. */
export const startFromSession = (s: Record<string, unknown>): PaidStart | null => (s.payment_status === "paid" || s.payment_status === "no_payment_required" ? finishedStart(s) : null);

/** Where the payer opens the plan: the app, with Stripe's session id. It is the plan's key, so it's only ever in their
 *  own browser, their own email and the team's task. */
export const openAt = (session: string, site: string) => `${site}/app/?paid=${encodeURIComponent(session)}`;

const usd = (n: number) => n.toLocaleString("en-US");
/** The email to the payer, once: their way in, and the renewal terms and how to cancel, to keep (Automatic Renewal Law). */
export function startEmail(p: PaidStart, site: string): { subject: string; text: string } {
  const url = openAt(p.session, site), t = planTerms(p.interval, p.stores), n = usd(planChargeUsd(p.interval, p.stores));
  return p.lang === "zh"
    ? { subject: "您的快哉门店方案已付款", text: `谢谢您。您的门店方案已付款：${p.stores} 家门店，每${p.interval === "month" ? "月" : "年"} ${n} 美元。\n\n请从这里打开您的工作区并设置密码：\n${url}\n\n${p.line ? `Odelia 已收到您的计划：${p.line}。` : "Odelia 会先问您要开什么店、开在哪里。"}每一份申请都经您批准后才会提交。\n\n${t.zh}\n${LICENSE_LINE.zh}\n\n上面的链接可以打开您的方案，请勿转发。如有疑问，或这笔付款并非由您完成，请直接回复本邮件。\n\n快哉 Placetta` }
    : { subject: "Your Placetta store plan is paid", text: `Thank you. Your store plan is paid: ${p.stores} store${p.stores === 1 ? "" : "s"}, $${n} a ${p.interval}.\n\nOpen your workspace here and set a password:\n${url}\n\n${p.line ? `Odelia has your plan: ${p.line}.` : "Odelia starts by asking what you're opening and where."} You approve every filing before it goes in.\n\n${t.en}\n${LICENSE_LINE.en}\n\nThe link above opens your plan, so keep it private. Questions, or this payment wasn't yours? Reply to this email.\n\nPlacetta` };
}

/** Why a paid plan can't be opened in a workspace, in the person's words. */
export const REFUSALS: Record<string, { status: number; en: string; zh: string }> = {
  unknown: { status: 404, en: "We can't find that payment. Open the link in the email we sent you, or write to support@placetta.com.", zh: "找不到这笔付款。请打开我们发给您的邮件中的链接，或写信至 support@placetta.com。" },
  open: { status: 409, en: "That checkout wasn't finished, so nothing was charged.", zh: "该笔结账尚未完成，未收取任何费用。" },
  clearing: { status: 409, en: "Your bank is still sending the payment. Your workspace opens on the plan once it arrives.", zh: "您的银行仍在处理这笔付款。到账后，工作区会自动开通方案。" },
  ended: { status: 409, en: "That plan was canceled. Nothing more will be charged.", zh: "该方案已取消，不会再收取费用。" },
  opened: { status: 409, en: "That plan is already open in another workspace. Sign in with the account that opened it, or write to support@placetta.com.", zh: "该方案已在另一个工作区开通。请用开通时的账户登录，或写信至 support@placetta.com。" },
  not_owner: { status: 403, en: "Only an owner of this workspace can open the plan here.", zh: "只有此工作区的所有者可以在这里开通方案。" },
  already_subscribed: { status: 409, en: "This workspace already has the store plan.", zh: "此工作区已开通门店方案。" },
};
