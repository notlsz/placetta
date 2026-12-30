// visa: /visas sells Odelia's preparation of a visa here (src/visas/sell.ts: what, where, how much), and its thank-you
// page reads the order back. Open without signing in (supabase/config.toml), like gift and intent. The order is checked
// against the same published data the page draws from (site/data/visas.json), so the page never names a price or a
// route Stripe charges for. An order is recorded when Stripe says the Checkout is paid: by the webhook, or here, by
// asking Stripe, when the traveler arrives first. Either way it's recorded once, and the team and the traveler are told
// once (visa_order_record says which call made it).
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { cardNamed, client, ensurePaymentMethodsDaily, openCheckout } from "../_shared/stripe_catalog.ts";
import { askedTrip, EXPRESS_VERSION, preparedFor, tripDetails, visaCheckoutParams, visaExpressParams, visaFromSession, visaOrder, type Data } from "./order.ts";
import { configStore } from "../_shared/stripe_db.ts";
import { placeName, prepareAndTell, reconcile, sweep, type Deps } from "./sweep.ts";
import { preparedText } from "../../../src/visas/prepare.ts";
import { recordVisa } from "./record.ts";
import data from "../../../site/data/visas.json" with { type: "json" };

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const SITE = env("SITE_ORIGIN") ?? "https://www.placetta.com";
const ORIGINS = /^https:\/\/(www\.)?placetta\.com$|^https:\/\/[a-z0-9-]+\.vercel\.app$|^https:\/\/[a-z0-9-]+\.pages\.dev$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const deps: Deps = { db: admin as unknown as Deps["db"], env, data: data as unknown as Data, site: SITE };
const SESSION = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;
const cors = (origin: string | null) => ({ "Access-Control-Allow-Origin": origin && ORIGINS.test(origin) ? origin : SITE, "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type", Vary: "Origin" });

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json" } });
  const fail = (status: number, message: string, zh: string) => json(status, { error: { message, message_zh: zh } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return fail(405, "Use POST.", "请使用 POST。");
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b) return fail(400, "Send JSON.", "请发送 JSON。");
  // a trip nobody has an answer for yet: Odelia reads that government's own pages now, free, and the page asks again until
  // she has (visa_read_ask, migration 20261224070000: what stands is given at once, and how many readings may start)
  if (b.action === "ask") {
    const t = askedTrip(b, data as unknown as Data);
    if (!t) return fail(400, "This trip already has an answer on the page.", "这一行程在页面上已有答案。");
    const { data: got, error } = await admin.rpc("visa_read_ask", { p_to: t.to, p_from: t.from, p_ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() });
    return json(200, { ok: true, ...(error || !got ? { state: "none" } : got as Record<string, unknown>) });
  }
  if (!env("STRIPE_SECRET_KEY")) return fail(503, "Visa orders aren't open yet. Nothing was charged.", "签证订单尚未开放，未收取任何费用。");
  const stripe = client(env);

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
    let { data: order } = await admin.rpc("visa_order_by_session", { p_session: sid });
    if (!order) {
      // the traveler is back before the webhook: ask Stripe, and record it if it's paid
      const s = await stripe.get(`checkout/sessions/${encodeURIComponent(sid)}`).catch(() => null);
      const v = s ? visaFromSession(s) : null;
      if (v) { await recordVisa(admin, env, v, data as unknown as Data); ({ data: order } = await admin.rpc("visa_order_by_session", { p_session: sid })); }
    }
    // a trip she checks first: she starts reading that government's pages the moment the traveler lands here
    if ((order as { checking?: boolean } | null)?.checking) await admin.rpc("visa_check_start", { p_session: sid });
    // an application already prepared, on whatever device this link is opened: the email read on a phone is opened again on
    // the computer, where one button types the answers into the government's form (src/fillPage.ts)
    const o = order as { route: string; to: string; from: string; ref: string; checked?: unknown } | null;
    const { data: row } = o ? await admin.from("visa_orders").select("details, email, lang").eq("stripe_session", sid).maybeSingle() : { data: null };
    const prepared = o && row?.details ? preparedFor(o, row.details, data as unknown as Data, row.email ?? null) : null, l = row?.lang === "zh" ? 1 : 0;
    return json(200, { ok: true, order: order ?? null, ...(prepared ? { prepared, text: preparedText(prepared, l, placeName(data as unknown as Data, o!.to, l), o!.ref) } : {}) });
  }

  // the trip details, given on the thank-you page right after paying: checked, kept on the order, and the team told
  // once; Odelia starts from them instead of the team writing to ask
  if (b.action === "details") {
    const sid = String(b.session_id ?? "");
    if (!SESSION.test(sid)) return fail(400, "Unknown order.", "订单无效。");
    const d = tripDetails(b.details);
    if ("error" in d) return fail(400, d.error, d.zh);
    const { data: got, error } = await admin.rpc("visa_order_details", { p_session: sid, p_details: d.details });
    if (error || !got) return fail(404, "That order isn't open. Write to support@placetta.com with your order number.", "找不到这笔订单。请附上订单号写信至 support@placetta.com。");
    const r = got as { ref: string; saved: boolean };
    // Odelia prepares it now: the government's form with every line answered, back to the page at once and to the
    // traveler's inbox, with no account (src/visas/prepare.ts). The email is the one Stripe took with the payment.
    const { data: order } = await admin.rpc("visa_order_by_session", { p_session: sid });
    const s = await stripe.get(`checkout/sessions/${encodeURIComponent(sid)}`).catch(() => null) as { customer_details?: { email?: string } | null; metadata?: Record<string, string> } | null;
    const email = s?.customer_details?.email ?? null, l = s?.metadata?.lang === "zh" ? 1 : 0;
    const o = order as { route: string; to: string; from: string; checked?: unknown } | null;
    // prepared, kept and mailed the way the sweep does it (sweep.ts); if this stops half way, or the email fails, the
    // order stays due and the sweep finishes it. A second send of the same trip only draws the application again.
    const row = o && { session: sid, ref: r.ref, route: o.route, to: o.to, from: o.from, email, lang: l ? "zh" : "en", checked: o.checked };
    const { prepared, status, mailed } = !row ? { prepared: null, status: "preparing", mailed: false }
      : r.saved ? await prepareAndTell(deps, row, d.details) : { prepared: preparedFor(row, d.details, data as unknown as Data, email), status: "preparing", mailed: false };
    // `text` is the traveler's copy to keep; `mailed` is said only when it went, so the page never promises an inbox
    return json(200, { ok: true, ref: r.ref, saved: r.saved, status, prepared, mailed: mailed && !!email,
      text: prepared && o ? preparedText(prepared, l, placeName(data as unknown as Data, o.to, l), r.ref) : null });
  }

  // one tap on /visas (Apple Pay, Google Pay, Link): a session the wallet buttons on the page pay, priced here exactly as
  // the hosted one. Without a publishable key it answers express:false, and the page keeps its one button to Stripe.
  if (b.action === "express") {
    // Stripe's publishable key is public by design (every browser that pays gets it); the account's, read from its own
    // Checkout link on 2026-12-21. The function's setting, when there is one, wins.
    const pk = env("STRIPE_PUBLISHABLE_KEY") ?? PLACETTA_PK;
    if (!/^pk_(live|test)_[A-Za-z0-9]+$/.test(pk)) return json(200, { ok: true, express: false });
    const o = visaOrder(b, data as unknown as Data);
    if ("error" in o) return fail(400, o.error, o.zh);
    const { error: notReady } = await admin.rpc("visa_order_by_session", { p_session: "cs_test_readinessprobe0" });
    if (notReady) return fail(503, "Visa orders aren't open yet. Nothing was charged.", "签证订单尚未开放，未收取任何费用。");
    try {
      await walletDomains(stripe);
      const s = await stripe.post("checkout/sessions", cardNamed(visaExpressParams(o, SITE)), undefined, EXPRESS_VERSION);
      return json(200, { ok: true, express: true, pk, client_secret: s.client_secret });
    } catch (e) {
      console.error("visa express:", (e as Error).message.slice(0, 200));
      return json(200, { ok: true, express: false });
    }
  }

  if (b.action === "checkout") {
    const o = visaOrder(b, data as unknown as Data);
    if ("error" in o) return fail(400, o.error, o.zh);
    // never take a payment the database can't record: until the visa orders migration is applied, nothing is sold
    const { error: notReady } = await admin.rpc("visa_order_by_session", { p_session: "cs_test_readinessprobe0" });
    if (notReady) return fail(503, "Visa orders aren't open yet. Nothing was charged.", "签证订单尚未开放，未收取任何费用。");
    // the ways to pay are switched on in Stripe once a day (Alipay, WeChat Pay, bank debits: _shared/stripe_catalog.ts),
    // after the answer so it never slows a checkout
    const methods = ensurePaymentMethodsDaily(env, configStore(admin)).catch(() => null);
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
});

const PLACETTA_PK = "pk_live_51UPv07PBvzo7Z3OoLx3E3eKoBZE5H5hGtKeqaBs3pU7pqTNlloIYfu2XJNg6Go5KmmSUnYEvFZpf99481qRJlnx100HYtrmw1d";

/** Apple Pay, Google Pay and Link show only on a domain registered with Stripe: both of ours, once, remembered in
 *  stripe_config so it isn't asked again. A domain already there is not an error. */
async function walletDomains(stripe: ReturnType<typeof client>) {
  const store = configStore(admin);
  if (await store.get("wallet_domains") === "1") return;
  for (const d of ["www.placetta.com", "placetta.com"]) {
    await stripe.post("payment_method_domains", { domain_name: d }, `placetta-pmd-${d}`).catch((e) => {
      if (!/already|exists/i.test((e as Error).message)) throw e;
    });
  }
  await store.set("wallet_domains", "1");
}
