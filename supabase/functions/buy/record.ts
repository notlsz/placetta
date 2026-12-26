// Recording a store plan paid on /start, from the webhook, from the payer's return, or from the hourly look at Stripe
// (visa/sweep.ts reconcile), whichever comes first: the database keeps it once (store_start_record, with the team's task),
// and only the call that made it writes to anyone. Shared by buy, visa and stripe-webhook.
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { startEmail, type PaidStart } from "./logic.ts";

type Rpc = { rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }> };
export async function recordStart(db: Rpc, env: (k: string) => string | undefined, p: PaidStart, f: typeof fetch = fetch): Promise<boolean> {
  const { data, error } = await db.rpc("store_start_record", { p_session: p.session, p_sub: p.subscription, p_customer: p.customer, p_email: p.email, p_stores: p.stores,
    p_interval: p.interval, p_line: p.line, p_lang: p.lang, p_cents: p.cents });
  if (error) throw new Error(`store_start_record: ${error.message}`);
  if ((data as { created?: boolean } | null)?.created !== true) return false;
  const site = env("SITE_ORIGIN") ?? "https://www.placetta.com", m = startEmail(p, site);
  const team = `Paid on the website: ${p.stores} store${p.stores === 1 ? "" : "s"}, $${(p.cents / 100).toLocaleString("en-US")} a ${p.interval}${p.line ? `\n${p.line}` : ""}\n${p.email ?? "no email"}\nThe task closes when they open their workspace.`;
  if (systemMailReady(env)) {
    const from = env("MAIL_FROM")!;
    if (p.email) await sendEmail(env, { from, to: [p.email], subject: m.subject, text: m.text, replyTo: env("SUPPORT_REPLY_TO") || env("ORDERS_REPLY_TO") || "support@placetta.com" }, { f }).catch(() => null);
    await sendEmail(env, { from, to: [env("ORDERS_ALERT_TO") || env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: `Store plan sold: $${(p.cents / 100).toLocaleString("en-US")}`, text: team }, { f }).catch(() => null);
  }
  const hook = env("ORDERS_SLACK_WEBHOOK") || env("INTENT_SLACK_WEBHOOK");
  if (hook) await f(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: team }) }).catch(() => null);
  return true;
}
