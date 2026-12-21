// visa: /visas sells Odelia's preparation of a visa here (src/visas/sell.ts: what, where, how much), and its thank-you
// page reads the order back. Open without signing in (supabase/config.toml), like gift and intent. The order is checked
// against the same published data the page draws from (site/data/visas.json), so the page never names a price or a
// route Stripe charges for. An order is recorded when Stripe says the Checkout is paid: by the webhook, or here, by
// asking Stripe, when the traveler arrives first. Either way it's recorded once, and the team and the traveler are told
// once (visa_order_record says which call made it).
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { ensurePaymentMethodsDaily, client } from "../_shared/stripe_catalog.ts";
import { EXPRESS_VERSION, preparedFor, tripDetails, visaCheckoutParams, visaExpressParams, visaFromSession, visaOrder, type Data } from "./order.ts";
import { configStore } from "../_shared/stripe_db.ts";
import { preparedText } from "../../../src/visas/prepare.ts";
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { recordVisa } from "./record.ts";
import data from "../../../site/data/visas.json" with { type: "json" };

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const SITE = env("SITE_ORIGIN") ?? "https://www.placetta.com";
const ORIGINS = /^https:\/\/(www\.)?placetta\.com$|^https:\/\/[a-z0-9-]+\.vercel\.app$|^https:\/\/[a-z0-9-]+\.pages\.dev$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const SESSION = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;
const cors = (origin: string | null) => ({ "Access-Control-Allow-Origin": origin && ORIGINS.test(origin) ? origin : SITE, "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type", Vary: "Origin" });

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json" } });
  const fail = (status: number, message: string, zh: string) => json(status, { error: { message, message_zh: zh } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return fail(405, "Use POST.", "请使用 POST。");
  if (!env("STRIPE_SECRET_KEY")) return fail(503, "Visa orders aren't open yet. Nothing was charged.", "签证订单尚未开放，未收取任何费用。");
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b) return fail(400, "Send JSON.", "请发送 JSON。");
  const stripe = client(env);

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
    return json(200, { ok: true, order: order ?? null });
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
    const o = order as { route: string; to: string; from: string } | null;
    const prepared = o ? preparedFor(o, d.details, data as unknown as Data, email) : null;
    const place = o ? ((data as unknown as Data).places.find((p) => p.code === o.to)?.name[l] ?? o.to) : "";
    // ready on its own when Odelia answered every line of the government's online form and nothing needs fixing first;
    // otherwise it stays preparing and the team finishes it (supabase/migrations/20261220100000_visa_ready.sql)
    let status = "preparing";
    if (r.saved && prepared) {
      const { data: m } = await admin.rpc("visa_order_prepared", { p_session: sid, p_ready: prepared.ready,
        p_note: prepared.ready ? "Prepared by Odelia: every line of the online form answered." : `Prepared by Odelia: ${prepared.of - prepared.filled} line(s) open, ${prepared.warn.length} to check.` });
      status = (m as { status?: string } | null)?.status ?? status;
    }
    if (r.saved && systemMailReady(env)) {
      await sendEmail(env, { from: env("MAIL_FROM")!, to: [env("ORDERS_ALERT_TO") || env("INTENT_ALERT_TO") || "jim.lau@placetta.com"],
        subject: `Trip details in: ${r.ref}${!prepared ? " (prepare it)" : status === "ready" ? " (ready, spot check)" : " (prepared, finish it)"}`,
        text: Object.entries(d.details).map(([k, v]) => `${k}: ${v}`).join("\n") + (prepared ? `\n\n${preparedText(prepared, 0, place, r.ref)}` : "") }).catch(() => null);
      if (prepared && email) await sendEmail(env, { from: env("MAIL_FROM")!, to: [email], ...(env("SUPPORT_REPLY_TO") ? { replyTo: env("SUPPORT_REPLY_TO") } : {}),
        subject: l ? `你的${place}签证申请已准备好（${r.ref}）` : `Your ${place} visa application is ready to send (${r.ref})`,
        text: preparedText(prepared, l as 0 | 1, place, r.ref) }).catch(() => null);
    }
    return json(200, { ok: true, ref: r.ref, saved: r.saved, status, prepared });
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
      const s = await stripe.post("checkout/sessions", visaExpressParams(o, SITE), undefined, EXPRESS_VERSION);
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
      // checkout goes ahead without it
      const p = visaCheckoutParams(o, SITE);
      const s = await stripe.post("checkout/sessions", { ...p, "payment_method_options[wechat_pay][client]": "web" })
        .catch((e) => /wechat/i.test((e as Error).message) ? stripe.post("checkout/sessions", p) : Promise.reject(e));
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
