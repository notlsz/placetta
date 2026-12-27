// What happens to a paid visa order when nobody is looking (supabase/migrations/20261223120000_visa_sweep.sql): the
// application is made and mailed whether or not the traveler's page stayed open, a failed email is sent again, a
// traveler who paid and left is asked for the trip, and once an hour Stripe's paid visa checkouts are compared with ours
// so a webhook that never came is still an order. The page's own request (visa/index.ts "details") uses the same
// prepareAndTell, so there is one way an application is made. Pure apart from what it's given; tested in sweep_test.ts.
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { preparedText, type Prepared } from "../../../src/visas/prepare.ts";
import { preparedFor, tripAt, visaFromSession, type Data, type TripDetails } from "./order.ts";
import { checkedOf } from "../../../src/visas/checked.ts";
import { CHECK_ROUTE } from "../../../src/visas/sell.ts";
import { recordVisa } from "./record.ts";
import { startFromSession } from "../buy/logic.ts";
import { recordStart } from "../buy/record.ts";

type Rpc = { rpc(fn: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }> };
export type Deps = { db: Rpc; env: (k: string) => string | undefined; data: Data; site: string; f?: typeof fetch };
export type Due = { kind: "prepare" | "nudge"; session: string; ref: string; route: string; to: string; from: string; email: string | null; lang: string; details: TripDetails | null; prepared: boolean; checked?: unknown; due: string };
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
      p_note: prepared.ready ? "Prepared by Odelia: every line of the online form answered." : `Prepared by Odelia: ${prepared.of - prepared.filled} line(s) open, ${prepared.warn.length} to check.` });
    status = (m as { status?: string } | null)?.status ?? status;
  }
  const mail = systemMailReady(d.env), from = d.env("MAIL_FROM") ?? "", opt = { f: d.f ?? fetch };
  // the team hears once, when the trip arrives; a second try is only the traveler's copy
  if (mail && !again) await sendEmail(d.env, { from, to: [d.env("ORDERS_ALERT_TO") || d.env("INTENT_ALERT_TO") || "jim.lau@placetta.com"],
    subject: `Trip details in: ${o.ref}${!prepared ? " (prepare it)" : status === "ready" ? " (ready, spot check)" : " (prepared, finish it)"}`,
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

/** The reminder to a traveler who paid and left before giving the trip. */
export function nudgeEmail(o: Order, place: string, site: string): { subject: string; text: string } {
  const url = tripAt(o.session, site);
  return o.lang === "zh"
    ? { subject: `还差一步：你的${place}签证订单 ${o.ref}`, text: `你的订单 ${o.ref} 已付款。只差行程信息，大约一分钟，Odelia 收到后立即准备申请：\n\n${url}\n\n我们从不索要护照号码。如不再需要，回复此邮件即可。\n\n快哉` }
    : { subject: `One step left: your ${place} visa order ${o.ref}`, text: `Your order ${o.ref} is paid. All that's left is your trip, about a minute, and Odelia prepares the application the moment you send it:\n\n${url}\n\nWe never ask for your passport number. If you don't need it any more, reply to this email.\n\nPlacetta` };
}

/** Every order with something due, a few at a time. One that fails stays due, and doesn't stop the rest. */
export async function sweep(d: Deps, limit = 25, side = 5): Promise<{ took: number; prepared: number; nudged: number; failed: number }> {
  const { data, error } = await d.db.rpc("visa_orders_due", { p_limit: limit });
  if (error) throw new Error(`visa_orders_due: ${error.message}`);
  const due = [...((data ?? []) as Due[])], n = { took: due.length, prepared: 0, nudged: 0, failed: 0 };
  const one = async (o: Due) => {
    if (o.kind === "prepare" && o.details) { (await prepareAndTell(d, o, o.details, o.prepared)).mailed ? n.prepared++ : n.failed++; return; }
    if (o.kind !== "nudge" || !o.email || !systemMailReady(d.env)) { n.failed++; return; }
    const m = nudgeEmail(o, placeName(d.data, o.to, o.lang === "zh" ? 1 : 0), d.site);
    const r = await sendEmail(d.env, { from: d.env("MAIL_FROM")!, to: [o.email], replyTo: d.env("SUPPORT_REPLY_TO") || d.env("ORDERS_REPLY_TO") || "support@placetta.com", ...m }, { f: d.f ?? fetch });
    if (!r.ok && r.status !== 422) { n.failed++; return; }
    await d.db.rpc("visa_order_nudged", { p_session: o.session }); n.nudged++;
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
      const v = visaFromSession(s), p = v ? null : startFromSession(s as Record<string, unknown>);
      if (v) { await recordVisa(d.db as never, d.env, v, d.data, d.f ?? fetch); seen++; }
      // the store plan paid on /start: a webhook that never came is still a paid plan
      if (p) { await recordStart(d.db as never, d.env, p, d.f ?? fetch); seen++; }
    }
    if (!r.has_more || !list.length) break;
    after = String(list[list.length - 1].id);
  }
  return seen;
}
