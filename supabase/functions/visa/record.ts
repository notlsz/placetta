// Recording a paid visa order, from the webhook or from the thank-you page, whichever comes first: the database keeps
// it once (visa_order_record, which files the team's task in the same step), and only the call that made it sends the
// two emails. Shared by visa/index.ts and stripe-webhook/index.ts.
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { orderRef, visaEmails, type Data, type PaidVisa } from "./order.ts";

type Rpc = { rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }> };
export async function recordVisa(db: Rpc, env: (k: string) => string | undefined, v: PaidVisa, data: Data, f: typeof fetch = fetch): Promise<string | null> {
  const z = v.lang === "zh" ? 1 : 0, extra = data.more?.find((m) => m[0] === v.to);
  const place = data.places.find((p) => p.code === v.to), route = place?.routes.find((r) => r.id === v.route), pass = data.passports.find((p) => p[0] === v.from);
  const names = { route: route?.name[z] ?? (v.route === "check" ? (z ? "签证核查与准备" : "Visa check and preparation") : v.route), place: place?.name[z] ?? extra?.[1 + z] ?? v.to, passport: pass?.[1] ?? v.from };
  const mail = visaEmails(v, "", names);
  const { data: got, error } = await db.rpc("visa_order_record", { p_session: v.session, p_ref: orderRef(), p_cents: v.cents, p_route: v.route, p_to: v.to, p_from: v.from,
    p_tier: v.tier, p_travel: v.travel, p_email: v.email, p_lang: v.lang, p_due: mail.due, p_title: `Prepare visa: ${names.place}, ${v.tier}, due ${mail.due}${v.ngo ? `, nonprofit rate: confirm ${v.ngo}` : ""}`.slice(0, 200) });
  if (error) throw new Error(`visa_order_record: ${error.message}`);
  const r = got as { ref: string; created: boolean } | null;
  if (!r?.created) return r?.ref ?? null;
  const m = visaEmails(v, r.ref, names);
  if (systemMailReady(env)) {
    const from = env("MAIL_FROM")!;
    if (v.email) await sendEmail(env, { from, to: [v.email], subject: m.traveler.subject, text: m.traveler.text, replyTo: env("ORDERS_REPLY_TO") || "support@placetta.com" }, { f }).catch(() => null);
    await sendEmail(env, { from, to: [env("ORDERS_ALERT_TO") || env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: m.team.subject, text: m.team.text }, { f }).catch(() => null);
  }
  const hook = env("ORDERS_SLACK_WEBHOOK") || env("INTENT_SLACK_WEBHOOK");
  if (hook) await f(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: m.team.subject + "\n" + m.team.text }) }).catch(() => null);
  return r.ref;
}

/** A paid visa Checkout that makes no order (order.ts unmatchedVisa): on the team's list once, so no payment is dropped. */
export async function unmatched(db: Rpc, u: { session: string; detail: Record<string, unknown> }): Promise<void> {
  console.error("visa: a paid checkout matches no order", u.session.slice(0, 16));
  const { error } = await db.rpc("visa_order_unmatched", { p_session: u.session, p_detail: u.detail });
  if (error) throw new Error(`visa_order_unmatched: ${error.message}`);
}
