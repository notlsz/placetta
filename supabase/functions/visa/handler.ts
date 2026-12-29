// visa: /visas sells Odelia's preparation of a visa here (src/visas/sell.ts: what, where, how much), and its thank-you
// page follows the order to the end. Open without signing in (supabase/config.toml), like gift and intent. The order is
// checked against the same published data the page draws from (site/data/visas.json), so the page never names a price or a
// route Stripe charges for. An order is recorded when Stripe says the Checkout is paid: by the webhook, or here, by
// asking Stripe, when the traveler arrives first. Either way it's recorded once, and the team and the traveler are told
// once (visa_order_record says which call made it). Whoever holds the order's own link (the Checkout's id, which Stripe
// gave the buyer) may read where it stands, give or correct the trip, say it was sent and what was decided, and take back
// a fee the page promises back. index.ts wires this to the database and Stripe; scripts/visa-through.ts runs it whole.
import { cardNamed, client, ensurePaymentMethodsDaily, openCheckout, type Store } from "../_shared/stripe_catalog.ts";
import { askedTrip, EXPRESS_VERSION, preparedFor, tripDetails, unmatchedVisa, visaCheckoutParams, visaExpressParams, visaFromSession, visaOrder, type Data, type TripDetails } from "./order.ts";
import { placeName, prepareAndTell, reconcile, refundAndTell, sweep, type Deps } from "./sweep.ts";
import type { Reason } from "./refund.ts";
import { preparedText } from "../../../src/visas/prepare.ts";
import { recordVisa, unmatched } from "./record.ts";
import { systemMailReady } from "../_shared/email.ts";
import data from "../../../site/data/visas.json" with { type: "json" };

const DATA = data as unknown as Data;
const ORIGINS = /^https:\/\/(www\.)?placetta\.com$|^https:\/\/[a-z0-9-]+\.vercel\.app$|^https:\/\/[a-z0-9-]+\.pages\.dev$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const SESSION = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;
type Order = { ref: string; route: string; to: string; from: string; status: string; cents: number; checking?: boolean; checked?: unknown; refund?: { state: string }; owed?: string };
type Own = { details: TripDetails | null; email: string | null; lang: string };
export type VisaDeps = { db: Deps["db"]; env: (k: string) => string | undefined; store: Store; site: string; f?: typeof fetch };
const cors = (origin: string | null, site: string) => ({ "Access-Control-Allow-Origin": origin && ORIGINS.test(origin) ? origin : site, "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type", Vary: "Origin" });

export async function handle(req: Request, dep: VisaDeps): Promise<Response> {
  const { db: admin, env, store, site: SITE } = dep, f = dep.f ?? fetch;
  const h = cors(req.headers.get("origin"), SITE);
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json" } });
  const fail = (status: number, message: string, zh: string) => json(status, { error: { message, message_zh: zh } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return fail(405, "Use POST.", "请使用 POST。");
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b) return fail(400, "Send JSON.", "请发送 JSON。");
  // a trip nobody has an answer for yet: Odelia reads that government's own pages now, free, and the page asks again until
  // she has (visa_read_ask, migration 20261224070000: what stands is given at once, and how many readings may start)
  if (b.action === "ask") {
    const t = askedTrip(b, DATA);
    if (!t) return fail(400, "This trip already has an answer on the page.", "这一行程在页面上已有答案。");
    const { data: got, error } = await admin.rpc("visa_read_ask", { p_to: t.to, p_from: t.from, p_ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() });
    return json(200, { ok: true, ...(error || !got ? { state: "none" } : got as Record<string, unknown>) });
  }
  if (!env("STRIPE_SECRET_KEY")) return fail(503, "Visa orders aren't open yet. Nothing was charged.", "签证订单尚未开放，未收取任何费用。");
  const stripe = client(env, f);
  const deps: Deps = { db: admin, env, data: DATA, site: SITE, f, stripe };
  const orderOf = async (sid: string) => (await admin.rpc("visa_order_by_session", { p_session: sid })).data as Order | null;

  // the database's three-minute job (visa_tick): what paid orders still need, and once an hour Stripe's list against ours
  if (b.action === "sweep") {
    const { data: good } = await admin.rpc("monitor_key_ok", { p_key: req.headers.get("x-monitor-key") ?? "" });
    if (good !== true) return fail(403, "Not allowed.", "无权限。");
    const found = b.reconcile === true ? await reconcile(deps, stripe).catch((e) => { console.error("visa reconcile:", (e as Error).message.slice(0, 200)); return -1; }) : null;
    return json(200, { ok: true, ...(await sweep(deps)), reconciled: found });
  }

  if (b.action === "receipt") {
    const sid = String(b.session_id ?? "");
    if (!SESSION.test(sid)) return fail(400, "Unknown order.", "订单无效。");
    let order = await orderOf(sid);
    if (!order) {
      // the traveler is back before the webhook: ask Stripe, and record it if it's paid. If it isn't, say where the money is
      const s = await stripe.get(`checkout/sessions/${encodeURIComponent(sid)}?expand[]=payment_intent`).catch(() => null);
      const v = s ? visaFromSession(s) : null, u = s ? unmatchedVisa(s) : null;
      if (v) { await recordVisa(admin, env, v, DATA, f); order = await orderOf(sid); }
      else if (u) { await unmatched(admin, u); return json(200, { ok: true, order: null, pay: "paid" }); }
      else if (s?.metadata?.kind === "visa") return json(200, { ok: true, order: null, to: s.metadata.to, from: s.metadata.from,
        // a bank still moving the money, or one that didn't; a page not paid yet, open again where it was; one that ran out
        pay: s.status === "complete" ? (/^(requires_payment_method|canceled)$/.test(String(s.payment_intent?.status ?? "")) ? "failed" : "clearing") : s.status === "open" ? "open" : "expired", ...(s.status === "open" && /^https:\/\/checkout\.stripe\.com\//.test(String(s.url ?? "")) ? { url: s.url } : {}) });
    }
    // a trip she checks first: she starts reading that government's pages the moment the traveler lands here
    if (order?.checking) await admin.rpc("visa_check_start", { p_session: sid });
    // an application already prepared, on whatever device this link is opened: the email read on a phone is opened again on
    // the computer, where one button types the answers into the government's form (src/fillPage.ts)
    const own = order ? (await admin.rpc("visa_order_own", { p_session: sid })).data as Own | null : null;
    // the fee is owed back (no visa needed after all, or its day has passed): made now, while the traveler looks, not at the
    // next sweep. The database says why, and once
    if (order?.owed) { await refundAndTell(deps, { session: sid, ref: order.ref, to: order.to, from: order.from, lang: own?.lang ?? "en", cents: order.cents, email: own?.email ?? null, checked: order.checked }, order.owed as Reason).catch((e) => console.error("visa refund:", (e as Error).message.slice(0, 160))); order = await orderOf(sid); }
    return json(200, { ok: true, order, mail: systemMailReady(env), ...drawn(order, own) });
  }

  // the trip details, given on the thank-you page right after paying, and put right there until the application is sent:
  // checked, kept on the order, and Odelia prepares it now: the government's form with every line answered, back to the
  // page at once and to the traveler's inbox, with no account (src/visas/prepare.ts)
  if (b.action === "details") {
    const sid = String(b.session_id ?? "");
    if (!SESSION.test(sid)) return fail(400, "Unknown order.", "订单无效。");
    const d = tripDetails(b.details);
    if ("error" in d) return fail(400, d.error, d.zh);
    const was = (await admin.rpc("visa_order_own", { p_session: sid })).data as Own | null;
    // the page draws the answers again from the application, which doesn't carry the note: it isn't lost to a correction
    if (was?.details?.note && !d.details.note) d.details.note = was.details.note;
    const { data: got, error } = await admin.rpc("visa_order_details", { p_session: sid, p_details: d.details });
    if (error || !got) return fail(404, "That order isn't open. Write to support@placetta.com with your order number.", "找不到这笔订单。请附上订单号写信至 support@placetta.com。");
    const r = got as { ref: string; saved: boolean; again?: boolean }, o = await orderOf(sid), own = (await admin.rpc("visa_order_own", { p_session: sid })).data as Own | null;
    if (!o || !own) return fail(404, "That order isn't open. Write to support@placetta.com with your order number.", "找不到这笔订单。请附上订单号写信至 support@placetta.com。");
    // prepared, kept and mailed the way the sweep does it (sweep.ts); if this stops half way, or the email fails, the
    // order stays due and the sweep finishes it. A second send of the same trip only draws the application again.
    const done = r.saved ? await prepareAndTell(deps, { session: sid, ref: r.ref, route: o.route, to: o.to, from: o.from, email: own.email, lang: own.lang, checked: o.checked }, d.details, !!r.again) : { status: o.status, mailed: false };
    // `text` is the traveler's copy to keep; `mailed` is said only when it went, so the page never promises an inbox
    return json(200, { ok: true, ref: r.ref, saved: r.saved, status: done.status, mailed: done.mailed && !!own.email, order: await orderOf(sid), ...drawn(o, own) });
  }

  // what happened after the traveler sent it, one press each: sent (with the number that government's site gave them),
  // approved, refused; taken back; or a refused one opened again
  if (b.action === "step") {
    const sid = String(b.session_id ?? ""), step = String(b.step ?? "");
    if (!SESSION.test(sid) || !["submitted", "approved", "refused", "undo", "again"].includes(step)) return fail(400, "Unknown order.", "订单无效。");
    const { data: order, error } = await admin.rpc("visa_order_step", { p_session: sid, p_step: step, p_gov_ref: String(b.gov_ref ?? "").replace(/\s+/g, " ").trim().slice(0, 60) || null });
    if (error || !order) return fail(404, "That order isn't open. Write to support@placetta.com with your order number.", "找不到这笔订单。请附上订单号写信至 support@placetta.com。");
    return json(200, { ok: true, order });
  }

  // the fee back, asked for by the traveler, only where the page offers it: a trip paid twice, or a reason for going that
  // Odelia couldn't confirm this visa covers. Anything else is a person's to answer
  if (b.action === "refund") {
    const sid = String(b.session_id ?? ""), reason = String(b.reason ?? "");
    if (!SESSION.test(sid) || (reason !== "duplicate" && reason !== "purpose")) return fail(400, "Unknown order.", "订单无效。");
    const o = await orderOf(sid), own = o ? (await admin.rpc("visa_order_own", { p_session: sid })).data as Own | null : null;
    const p = o && own?.details ? preparedFor(o, own.details, DATA, own.email) : null;
    const r = !o || !own || (reason === "purpose" && !p?.blocks.includes("purpose")) ? "no" : await refundAndTell(deps, { session: sid, ref: o.ref, to: o.to, from: o.from, lang: own.lang, cents: o.cents, email: own.email }, reason);
    if (r === "no") return fail(409, "This order can't be refunded from here. Write to support@placetta.com with your order number.", "这笔订单无法在此退款。请附上订单号写信至 support@placetta.com。");
    return json(200, { ok: true, order: await orderOf(sid) });
  }

  // is that government's form answering at all? Asked by the page beside its button; the address is ours, never the page's
  if (b.action === "portal") {
    const o = SESSION.test(String(b.session_id ?? "")) ? await orderOf(String(b.session_id)) : null;
    const url = o ? DATA.places.find((x) => x.code === o.to)?.routes.find((x) => x.id === o.route)?.portal : undefined;
    return json(200, { ok: true, up: url ? await portalUp(url, f) : null });
  }

  // one tap on /visas (Apple Pay, Google Pay, Link): a session the wallet buttons on the page pay, priced here exactly as
  // the hosted one. Without a publishable key it answers express:false, and the page keeps its one button to Stripe.
  if (b.action === "express") {
    // Stripe's publishable key is public by design (every browser that pays gets it); the account's, read from its own
    // Checkout link on 2026-12-21. The function's setting, when there is one, wins.
    const pk = env("STRIPE_PUBLISHABLE_KEY") ?? PLACETTA_PK;
    if (!/^pk_(live|test)_[A-Za-z0-9]+$/.test(pk)) return json(200, { ok: true, express: false });
    const o = visaOrder(b, DATA);
    if ("error" in o) return fail(400, o.error, o.zh);
    const { error: notReady } = await admin.rpc("visa_order_by_session", { p_session: "cs_test_readinessprobe0" });
    if (notReady) return fail(503, "Visa orders aren't open yet. Nothing was charged.", "签证订单尚未开放，未收取任何费用。");
    try {
      await walletDomains(stripe, store);
      const s = await stripe.post("checkout/sessions", cardNamed(visaExpressParams(o, SITE)), undefined, EXPRESS_VERSION);
      return json(200, { ok: true, express: true, pk, client_secret: s.client_secret });
    } catch (e) {
      console.error("visa express:", (e as Error).message.slice(0, 200));
      return json(200, { ok: true, express: false });
    }
  }

  if (b.action === "checkout") {
    const o = visaOrder(b, DATA);
    if ("error" in o) return fail(400, o.error, o.zh);
    // never take a payment the database can't record: until the visa orders migration is applied, nothing is sold
    const { error: notReady } = await admin.rpc("visa_order_by_session", { p_session: "cs_test_readinessprobe0" });
    if (notReady) return fail(503, "Visa orders aren't open yet. Nothing was charged.", "签证订单尚未开放，未收取任何费用。");
    // the ways to pay are switched on in Stripe once a day (Alipay, WeChat Pay, bank debits: _shared/stripe_catalog.ts),
    // after the answer so it never slows a checkout
    const methods = ensurePaymentMethodsDaily(env, store, f).catch(() => null);
    (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(methods);
    try {
      // WeChat Pay on Stripe's page needs its web client named; if Stripe refuses that (WeChat Pay not on yet), the
      // checkout goes ahead without it (openCheckout)
      const s = await openCheckout(stripe, visaCheckoutParams(o, SITE), undefined, { "payment_method_options[wechat_pay][client]": "web" });
      return json(200, { ok: true, url: s.url });
    } catch (e) {
      console.error("visa checkout:", (e as Error).message.slice(0, 200));
      return fail(502, "Stripe didn't answer. Nothing was charged. Try again in a minute.", "Stripe 未响应，未收取任何费用。请稍后再试。");
    }
  }
  return fail(400, "Unknown action.", "未知操作。");
}

const PLACETTA_PK = "pk_live_51UPv07PBvzo7Z3OoLx3E3eKoBZE5H5hGtKeqaBs3pU7pqTNlloIYfu2XJNg6Go5KmmSUnYEvFZpf99481qRJlnx100HYtrmw1d";

/** Apple Pay, Google Pay and Link show only on a domain registered with Stripe: both of ours, once, remembered in
 *  stripe_config so it isn't asked again. A domain already there is not an error. */
async function walletDomains(stripe: ReturnType<typeof client>, store: Store) {
  if (await store.get("wallet_domains") === "1") return;
  for (const d of ["www.placetta.com", "placetta.com"]) {
    await stripe.post("payment_method_domains", { domain_name: d }, `placetta-pmd-${d}`).catch((e) => {
      if (!/already|exists/i.test((e as Error).message)) throw e;
    });
  }
  await store.set("wallet_domains", "1");
}

/** The application as the page and the traveler's copy show it, from what the order keeps. */
function drawn(o: Order | null, own: Own | null): { prepared?: ReturnType<typeof preparedFor>; text?: string | null } {
  const l = own?.lang === "zh" ? 1 : 0, p = o && own?.details ? preparedFor(o, own.details, DATA, own.email) : null;
  return p ? { prepared: p, text: preparedText(p, l, placeName(DATA, o!.to, l), o!.ref) } : {};
}

const PORTALS = new Map<string, { at: number; up: boolean }>();
/** Whether a government's site answers. One that refuses a program (403) is there for a person; only silence, or its own
 *  server's error, is down. Kept ten minutes, so no site is asked more often than that however many travelers look. */
export async function portalUp(url: string, f: typeof fetch = fetch, now = Date.now()): Promise<boolean> {
  const had = PORTALS.get(url);
  if (had && now - had.at < 600_000) return had.up;
  const ask = () => f(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; Placetta; +https://www.placetta.com)" }, signal: AbortSignal.timeout(8000) }).then((r) => { r.body?.cancel().catch(() => undefined); return r.status < 500; }).catch(() => false);
  const up = await ask() || await ask();   // one lost packet isn't a site that is down
  PORTALS.set(url, { at: now, up });
  return up;
}
