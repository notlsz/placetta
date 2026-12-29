// What happens to a paid visa order when nobody is looking (supabase/migrations/20261223120000_visa_sweep.sql): the
// application is made and mailed whether or not the traveler's page stayed open, a failed email is sent again, a
// traveler who paid and left is asked for the trip, and once an hour Stripe's paid visa checkouts are compared with ours
// so a webhook that never came is still an order. The page's own request (visa/index.ts "details") uses the same
// prepareAndTell, so there is one way an application is made. Since 2026-12-29 it also sends back the fees the page promises
// back (refund.ts) and the reminders after an application is prepared (tell.ts). Pure apart from what it's given; tested in sweep_test.ts.
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { preparedText, type Prepared } from "../../../src/visas/prepare.ts";
import { preparedFor, tripAt, unmatchedVisa, visaFromSession, type Data, type TripDetails } from "./order.ts";
import { refund, type Reason, type Stripe } from "./refund.ts";
import { refundEmail, reminder, type About, type Letter, type Remind } from "./tell.ts";
import { checkedOf } from "../../../src/visas/checked.ts";
import { CHECK_ROUTE } from "../../../src/visas/sell.ts";
import { recordVisa, unmatched } from "./record.ts";
import { startFromSession } from "../buy/logic.ts";
import { recordStart } from "../buy/record.ts";

type Rpc = { rpc(fn: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }> };
export type Deps = { db: Rpc; env: (k: string) => string | undefined; data: Data; site: string; f?: typeof fetch; stripe?: Stripe };
export type Due = { kind: "prepare" | "refund" | "refunded" | Remind; cents?: number; reason?: string | null; session: string; ref: string; route: string; to: string; from: string; email: string | null; lang: string; details: TripDetails | null; prepared: boolean; checked?: unknown; due: string };
type Order = Pick<Due, "session" | "ref" | "route" | "to" | "from" | "email" | "lang" | "checked">;

export const placeName = (data: Data, code: string, l: 0 | 1) => data.places.find((p) => p.code === code)?.name[l] ?? data.more?.find((m) => m[0] === code)?.[1 + l] ?? code;
/** The application made from the trip, kept on the order, and sent to the traveler and the team. `mailed` is false when
 *  the traveler's copy didn't go: the order stays due and the sweep sends it again. */
export async function prepareAndTell(d: Deps, o: Order, trip: TripDetails, again = false): Promise<{ prepared: Prepared | null; status: string; mailed: boolean }> {
  const l = o.lang === "zh" ? 1 : 0, place = placeName(d.data, o.to, l), prepared = preparedFor(o, trip, d.data, o.email);
  let status = "preparing", mailed = false;
  // a trip Odelia checks first goes out once she has read the rule: until then the page shows the traveler's own lines
  // and that she is reading, and nothing is called prepared
  const read = o.route !== CHECK_ROUTE || !!checkedOf(o.checked);
  if (prepared && read) {
    const { data: m } = await d.db.rpc("visa_order_prepared", { p_session: o.session, p_ready: prepared.ready,
      p_note: `Prepared by Odelia: ${prepared.filled} of ${prepared.of} lines answered${prepared.blocks.length ? `; to settle: ${prepared.blocks.join(", ")}` : ""}.` });
    status = (m as { status?: string } | null)?.status ?? status;
  }
  const mail = systemMailReady(d.env), from = d.env("MAIL_FROM") ?? "", opt = { f: d.f ?? fetch };
  // the team hears once, when the trip arrives; a second try is only the traveler's copy
  if (mail && !again) await sendEmail(d.env, { from, to: [d.env("ORDERS_ALERT_TO") || d.env("INTENT_ALERT_TO") || "jim.lau@placetta.com"],
    subject: `Trip details in: ${o.ref}${!prepared ? " (not prepared yet)" : status === "ready" ? " (ready)" : " (prepared, waits for the traveler)"}`,
    text: Object.entries(trip).map(([k, v]) => `${k}: ${v}`).join("\n") + (prepared ? `\n\n${preparedText(prepared, 0, placeName(d.data, o.to, 0), o.ref)}` : "") }, opt);
  if (prepared && read && mail && o.email) {
    const replyTo = d.env("SUPPORT_REPLY_TO") || d.env("ORDERS_REPLY_TO") || "support@placetta.com";
    const r = await sendEmail(d.env, { from, to: [o.email], replyTo, subject: l ? `你的${place}签证申请已准备好（${o.ref}）` : `Your ${place} visa application is ready to send (${o.ref})`, text: preparedText(prepared, l, place, o.ref, tripAt(o.session, d.site)) }, opt);
    // an address that can't take mail is done trying: the page showed the application, and the team has it
    mailed = r.ok || r.status === 422;
  } else mailed = !!prepared && read && !o.email;
  if (mailed) await d.db.rpc("visa_order_mailed", { p_session: o.session });
  // no mail can go out at all yet: looked at again in an hour, not a failed try. With the mail off an order used up its
  // twelve in an hour and would never have been written to once it came on (2026-12-24)
  else if (prepared && read && !mail) await d.db.rpc("visa_order_wait", { p_session: o.session });
  return { prepared, status, mailed };
}

/** One letter to the traveler: gone (or to an address that can't take mail, which is done trying), failed, or not yet
 *  because no mail can go out at all, which is looked at again in an hour and uses up no try. */
async function write(d: Deps, o: { session: string; email: string | null }, m: Letter): Promise<boolean> {
  if (!o.email) return true;
  if (!systemMailReady(d.env)) { await d.db.rpc("visa_order_wait", { p_session: o.session }); return false; }
  const r = await sendEmail(d.env, { from: d.env("MAIL_FROM")!, to: [o.email], replyTo: d.env("SUPPORT_REPLY_TO") || d.env("ORDERS_REPLY_TO") || "support@placetta.com", ...m }, { f: d.f ?? fetch });
  return r.ok || r.status === 422;
}
/** The fee back and the traveler told, once. "asked" is a refund Stripe hasn't made yet: the sweep asks again. */
export async function refundAndTell(d: Deps, o: About & { email: string | null }, reason: Reason): Promise<"sent" | "already" | "asked" | "no"> {
  const r = await refund(d.db, d.stripe ?? null, d.env, o.session, reason);
  if (r === "sent") await tellRefund(d, { ...o, reason });
  return r;
}
async function tellRefund(d: Deps, o: About & { email: string | null }): Promise<boolean> {
  const sent = await write(d, o, refundEmail(o, placeName(d.data, o.to, o.lang === "zh" ? 1 : 0)));
  if (sent) await d.db.rpc("visa_refund_mailed", { p_session: o.session });
  return sent;
}

/** Every order with something due, a few at a time. One that fails stays due, and doesn't stop the rest. */
export async function sweep(d: Deps, limit = 25, side = 5): Promise<{ took: number; prepared: number; nudged: number; refunded: number; failed: number }> {
  const { data, error } = await d.db.rpc("visa_orders_due", { p_limit: limit });
  if (error) throw new Error(`visa_orders_due: ${error.message}`);
  const due = [...((data ?? []) as Due[])], n = { took: due.length, prepared: 0, nudged: 0, refunded: 0, failed: 0 };
  const one = async (o: Due) => {
    if (o.kind === "prepare") { o.details && (await prepareAndTell(d, o, o.details, o.prepared)).mailed ? n.prepared++ : n.failed++; return; }
    if (o.kind === "refund") { (await refundAndTell(d, o, (o.reason ?? "team") as Reason)) === "sent" ? n.refunded++ : n.failed++; return; }
    if (o.kind === "refunded") { if (!(await tellRefund(d, o))) n.failed++; return; }
    if (!(await write(d, o, reminder(o.kind, o, placeName(d.data, o.to, o.lang === "zh" ? 1 : 0), d.site)))) { n.failed++; return; }
    if (o.kind === "nudge") await d.db.rpc("visa_order_nudged", { p_session: o.session });
    else await d.db.rpc("visa_order_reminded", { p_session: o.session, p_kind: o.kind });
    n.nudged++;
  };
  await Promise.all(Array.from({ length: side }, async () => {
    for (let o = due.shift(); o; o = due.shift()) await one(o).catch((e) => { n.failed++; console.error("visa sweep", (e as Error).message.slice(0, 160)); });
  }));
  return n;
}

type Session = Parameters<typeof visaFromSession>[0];
/** Stripe's paid visa checkouts of the last day and a bit, each recorded if it isn't yet (visa_order_record keeps one
 *  once, and only the call that made it writes to anyone). */
export async function reconcile(d: Deps, stripe: { get(path: string): Promise<unknown> }, now = Date.now(), pages = 10): Promise<number> {
  let seen = 0, after = "";
  for (let i = 0; i < pages; i++) {
    const r = await stripe.get(`checkout/sessions?status=complete&limit=100&created[gte]=${Math.floor(now / 1000) - 26 * 3600}${after ? `&starting_after=${encodeURIComponent(after)}` : ""}`) as { data?: Session[]; has_more?: boolean };
    const list = r.data ?? [];
    for (const s of list) {
     // one that breaks is logged and asked about again next hour; the ones after it are still kept
     try {
      const v = visaFromSession(s), p = v ? null : startFromSession(s as Record<string, unknown>), u = unmatchedVisa(s);
      if (u) await unmatched(d.db as never, u);
      if (v) { await recordVisa(d.db as never, d.env, v, d.data, d.f ?? fetch); seen++; }
      // the store plan paid on /start: a webhook that never came is still a paid plan
      if (p) { await recordStart(d.db as never, d.env, p, d.f ?? fetch); seen++; }
     } catch (e) { console.error("visa reconcile:", String(s.id).slice(0, 16), (e as Error).message.slice(0, 160)); }
    }
    if (!r.has_more || !list.length) break;
    after = String(list[list.length - 1].id);
  }
  return seen;
}
