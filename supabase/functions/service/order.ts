// A paid one-click service (src/services/sell.ts holds what is sold, its price and its deadline). Pure functions: the
// order checked here and never by the page's word for a price, its Stripe Checkout, the order as the database keeps it
// once Stripe says it's paid, and the emails that follow. service/index.ts and the Stripe webhook do the calls. Tested in
// order_test.ts. Built like the visa orders (../visa/order.ts).
import { openNow, renewalChecks, type RenewalDetails, type Service, serviceOf } from "../../../src/services/sell.ts";

export type ServiceOrder = { service: Service; qty: number; lang: "en" | "zh"; track: Record<string, string> };

/** The order from the page's request, or why not. */
export function serviceOrder(b: Record<string, unknown>, now = new Date()): ServiceOrder | { error: string; zh: string } {
  const service = serviceOf(b.service);
  if (!service) return { error: "That service isn't on the list.", zh: "列表中没有这项服务。" };
  if (!openNow(service, now)) return { error: "Orders for the 2026 renewal are closed. If your registration has expired, write to support@placetta.com about registering again.", zh: "2026 年续期订单已截止。如注册已过期，请写信至 support@placetta.com 咨询重新注册。" };
  const qty = Number(b.qty ?? 1);
  if (!Number.isInteger(qty) || qty < 1 || qty > service.max) return { error: `Choose 1 to ${service.max} facilities.`, zh: `请选择 1 至 ${service.max} 处设施。` };
  const id = (x: unknown) => typeof x === "string" && /^[a-z0-9-]{8,36}$/i.test(x) ? x : "";
  const track: Record<string, string> = {};
  if (id(b.sid)) track.pl_sid = id(b.sid);
  if (id(b.vid)) track.pl_vid = id(b.vid);
  if (typeof b.src === "string" && b.src.trim()) track.pl_src = b.src.replace(/[^\w./:-]/g, "").slice(0, 80);
  return { service, qty, lang: b.lang === "zh" ? "zh" : "en", track };
}

/** Its Stripe Checkout: one line, the published price for each unit, and what isn't Placetta's said on the page itself. */
export function serviceCheckoutParams(o: ServiceOrder, origin: string): Record<string, string> {
  const s = o.service, zh = o.lang === "zh", back = `${origin}${zh ? "/zh" : ""}${s.page}`;
  return {
    mode: "payment",
    success_url: `${origin}/fda-renewal-thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: back,
    submit_type: "pay",
    billing_address_collection: "auto",
    "line_items[0][quantity]": String(o.qty),
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(s.usd * 100),
    "line_items[0][price_data][product_data][name]": zh ? s.name.zh : s.name.en,
    "line_items[0][price_data][product_data][description]": zh
      ? "快哉的服务费，按设施计。FDA 对续期不收任何费用。如无法在截止日期前为您提交，服务费全额退还。"
      : "Placetta's fee, per facility. The FDA charges nothing for a renewal. Your fee back in full if we can't submit it before the deadline.",
    "custom_text[submit][message]": zh
      ? "快哉是私营公司，不是 FDA，与 FDA 无隶属关系。您也可以在 FDA 官网免费自行办理。"
      : "Placetta is a private company, not the FDA, and isn't connected with it. You can also renew by yourself, free, on the FDA's site.",
    "invoice_creation[enabled]": "true",
    locale: zh ? "zh" : "auto",
    "metadata[kind]": "service", "metadata[service]": s.id, "metadata[qty]": String(o.qty), "metadata[usd]": String(s.usd * o.qty), "metadata[lang]": o.lang,
    ...Object.fromEntries(Object.entries(o.track).map(([k, v]) => [`metadata[${k}]`, v])),
    "payment_intent_data[metadata][kind]": "service",
    "payment_intent_data[description]": `${s.name.en}, ${o.qty} ${s.unit.en}${o.qty === 1 ? "" : "s"}`.replace("facilitys", "facilities"),
  };
}

const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Readable order numbers: PS-XXXX-XXXX (no 0, O, 1, I or L). */
export function serviceRef(rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const out: string[] = [];
  while (out.length < 8) for (const b of rand(12)) if (b < 248 && out.length < 8) out.push(ALPHA[b % 31]);
  return `PS-${out.slice(0, 4).join("")}-${out.slice(4).join("")}`;
}

export type PaidService = { session: string; cents: number; service: Service; qty: number; email: string | null; lang: "en" | "zh" };
/** A paid service Checkout, as the row the database keeps; null when it isn't one, isn't paid, or isn't its price. */
export function serviceFromSession(s: { id?: unknown; payment_status?: unknown; amount_total?: unknown; currency?: unknown; metadata?: Record<string, unknown> | null; customer_details?: { email?: unknown } | null; customer_email?: unknown }): PaidService | null {
  const m = s.metadata ?? {}, service = serviceOf(m.service), qty = Number(m.qty);
  if (m.kind !== "service" || s.payment_status !== "paid" || typeof s.id !== "string" || !service) return null;
  if (!Number.isInteger(qty) || qty < 1 || qty > service.max) return null;
  const cents = Number(s.amount_total);
  if (cents !== service.usd * 100 * qty || String(s.currency ?? "").toLowerCase() !== "usd") return null;
  const email = typeof s.customer_details?.email === "string" ? s.customer_details.email : typeof s.customer_email === "string" ? s.customer_email : null;
  return { session: s.id, cents, service, qty, email, lang: m.lang === "zh" ? "zh" : "en" };
}

const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;
/** The two emails of a paid order: the buyer's (what happens next) and the team's (what to do, by when). */
export function paidEmails(v: PaidService, ref: string, site: string) {
  const link = `${site}/fda-renewal-thanks?session_id=${v.session}`;
  const buyer = v.lang === "zh"
    ? { subject: `您的 FDA 续期订单 ${ref}`, text: `已收到您的订单 ${ref}：${v.service.name.zh}，${v.qty} 处设施，${usd(v.cents)}。\n\n接下来请告诉我们要续期的设施（约两分钟）：\n${link}\n\n我们会先核对注册信息和邓白氏编码（DUNS），把准备好的每一项发给您确认；随后约一次简短通话，由您本人登录 FDA 网站，您点头后提交，FDA 的确认信息归您保存。我们从不索取您的密码。FDA 的截止时间是 12 月 31 日晚 11:59（美国东部时间）。\n\n如无法在截止日期前为您提交，服务费全额退还。有任何问题，直接回复本邮件即可。\n\n快哉是私营公司，与 FDA 无隶属关系。` }
    : { subject: `Your FDA renewal order ${ref}`, text: `We have your order ${ref}: ${v.service.name.en}, ${v.qty} ${v.qty === 1 ? "facility" : "facilities"}, ${usd(v.cents)}.\n\nNext, tell us which ${v.qty === 1 ? "facility" : "facilities"} to renew (about two minutes):\n${link}\n\nWe check the registration and the DUNS number first, and send you every line for your approval. Then, on a short call, you sign in to the FDA's site yourself and it goes in when you say yes; the FDA's confirmation is yours to keep. We never take your password. The FDA's deadline is December 31 at 11:59 PM Eastern.\n\nIf we can't submit it before the deadline, your fee comes back in full. Questions: just reply to this email.\n\nPlacetta is a private company and isn't connected with the FDA.` };
  const team = { subject: `Paid: FDA renewal ${ref}, ${v.qty} ${v.qty === 1 ? "facility" : "facilities"}, submit by Dec 31`,
    text: `${ref}\n${v.service.name.en}\n${v.qty} at ${usd(v.service.usd * 100)}: ${usd(v.cents)}\nBuyer: ${v.email ?? "no email"} (${v.lang})\nStripe Checkout: ${v.session}\n\nTheir details come next, from the thank-you page. If they haven't come within 2 hours, write to them.\n1. Compare the DUNS record's name and address with the registration.\n2. Send the buyer every line and get a yes.\n3. Book a 15-minute call: the buyer signs in at https://www.access.fda.gov/ themselves, and the renewal goes in while they watch. Never take their password or PIN.\n4. Send them the FDA's confirmation and mark the order done.` };
  return { buyer, team };
}

/** The email the team works from once the facilities are in, and the buyer's copy of what is still open. */
export function detailEmails(d: RenewalDetails, ref: string, lang: "en" | "zh") {
  const checks = renewalChecks(d);
  const lines = d.facilities.map((f, i) => [`${i + 1}. ${f.name}`, `   ${f.address}`, `   FDA registration: ${f.number || "not given"}`, `   DUNS: ${f.duns || "not given"}`, `   Outside the US: ${f.foreign ? `yes, U.S. agent: ${f.agent || "not given"}` : "no"}`, `   Changed since the last renewal: ${f.changed || "nothing said"}`].join("\n")).join("\n\n");
  const team = { subject: `Facilities in: ${ref}${checks.some((c) => c.level === "stop") ? " (something to settle first)" : " (ready to prepare)"}`,
    text: `${ref}\nContact: ${d.contact}, ${d.email}${d.phone ? `, ${d.phone}` : ""}\nSays they may renew for the facility: yes\n\n${lines}\n\nBefore submitting:\n${checks.map((c) => `- ${c.level === "stop" ? "STOP: " : ""}${c.en}`).join("\n")}` };
  const zh = lang === "zh";
  const buyer = { subject: zh ? `已收到设施信息（${ref}）` : `We have your facilities (${ref})`,
    text: zh ? `已收到 ${d.facilities.length} 处设施的信息：${d.facilities.map((f) => f.name).join("、")}。\n\n提交之前：\n${checks.map((c) => `- ${c.zh}`).join("\n")}\n\n我们会把准备好的每一项发给您确认，您确认后才会提交。请勿通过邮件发送密码。`
      : `We have ${d.facilities.length === 1 ? d.facilities[0].name : `${d.facilities.length} facilities: ${d.facilities.map((f) => f.name).join(", ")}`}.\n\nBefore it goes in:\n${checks.map((c) => `- ${c.en}`).join("\n")}\n\nWe send you every line for your approval and submit only after you say yes. Please never send a password by email.` };
  return { team, buyer, checks };
}
