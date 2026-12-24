// Recording a paid service order, from the webhook or from the thank-you page, whichever comes first: the database keeps
// it once (service_order_record, which files the team's task in the same step), and only the call that made it sends the
// two emails. Shared by service/index.ts and stripe-webhook/index.ts, as ../visa/record.ts is for visas.
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { type PaidService, paidEmails, serviceRef } from "./order.ts";

type Rpc = { rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }> };
export async function recordService(db: Rpc, env: (k: string) => string | undefined, v: PaidService, f: typeof fetch = fetch): Promise<string | null> {
  const { data: got, error } = await db.rpc("service_order_record", { p_session: v.session, p_ref: serviceRef(), p_cents: v.cents, p_service: v.service.id, p_qty: v.qty,
    p_email: v.email, p_lang: v.lang, p_due: v.service.deadline, p_title: `FDA renewal: ${v.qty} ${v.qty === 1 ? "facility" : "facilities"}, submit by Dec 31` });
  if (error) throw new Error(`service_order_record: ${error.message}`);
  const r = got as { ref: string; created: boolean } | null;
  if (!r?.created) return r?.ref ?? null;
  const m = paidEmails(v, r.ref, env("SITE_ORIGIN") ?? "https://www.placetta.com");
  if (systemMailReady(env)) {
    const from = env("MAIL_FROM")!;
    if (v.email) await sendEmail(env, { from, to: [v.email], subject: m.buyer.subject, text: m.buyer.text, replyTo: env("ORDERS_REPLY_TO") || "support@placetta.com" }, { f }).catch(() => null);
    await sendEmail(env, { from, to: [env("ORDERS_ALERT_TO") || env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: m.team.subject, text: m.team.text }, { f }).catch(() => null);
  }
  const hook = env("ORDERS_SLACK_WEBHOOK") || env("INTENT_SLACK_WEBHOOK");
  if (hook) await f(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: m.team.subject + "\n" + m.team.text }) }).catch(() => null);
  return r.ref;
}
