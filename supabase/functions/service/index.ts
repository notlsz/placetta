// service: one-click services with a fixed price (src/services/sell.ts), sold from their own page and read back on its
// thank-you page. Open without signing in (supabase/config.toml), like visa and gift. An order is checked here against
// the catalog, so the page never names a price Stripe charges; it's recorded when Stripe says it's paid, by the webhook
// or here, whichever comes first, and the buyer and the team are told once.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { client, ensurePaymentMethodsDaily, openCheckout } from "../_shared/stripe_catalog.ts";
import { configStore } from "../_shared/stripe_db.ts";
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { serviceDetails, serviceOf } from "../../../src/services/sell.ts";
import { detailEmails, serviceCheckoutParams, serviceFromSession, serviceOrder } from "./order.ts";
import { recordService } from "./record.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const SITE = env("SITE_ORIGIN") ?? "https://www.placetta.com";
const ORIGINS = /^https:\/\/(www\.)?placetta\.com$|^https:\/\/[a-z0-9-]+\.vercel\.app$|^https:\/\/[a-z0-9-]+\.pages\.dev$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const SESSION = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;
const cors = (origin: string | null) => ({ "Access-Control-Allow-Origin": origin && ORIGINS.test(origin) ? origin : SITE, "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type", Vary: "Origin" });
type Row = { ref: string; service: string; qty: number; cents: number; status: string; details: boolean };

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json" } });
  const fail = (status: number, message: string, zh: string) => json(status, { error: { message, message_zh: zh } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return fail(405, "Use POST.", "请使用 POST。");
  if (!env("STRIPE_SECRET_KEY")) return fail(503, "Orders aren't open yet. Nothing was charged.", "订单尚未开放，未收取任何费用。");
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b) return fail(400, "Send JSON.", "请发送 JSON。");
  const stripe = client(env);
  const bySession = async (sid: string) => (await admin.rpc("service_order_by_session", { p_session: sid })).data as Row | null;

  if (b.action === "checkout") {
    const o = serviceOrder(b);
    if ("error" in o) return fail(400, o.error, o.zh);
    // never take a payment the database can't record
    const { error: notReady } = await admin.rpc("service_order_by_session", { p_session: "cs_test_readinessprobe0" });
    if (notReady) return fail(503, "Orders aren't open yet. Nothing was charged.", "订单尚未开放，未收取任何费用。");
    (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(ensurePaymentMethodsDaily(env, configStore(admin)).catch(() => null));
    try {
      // Stripe's page in Placetta's name, PLACETTA on the card statement, and WeChat Pay where Stripe takes it: whatever it
      // refuses of those, the checkout goes ahead without (openCheckout)
      const s = await openCheckout(stripe, serviceCheckoutParams(o, SITE), undefined, { "payment_method_options[wechat_pay][client]": "web" });
      return json(200, { ok: true, url: s.url });
    } catch (e) {
      console.error("service checkout:", (e as Error).message.slice(0, 200));
      return fail(502, "Stripe didn't answer. Nothing was charged. Try again in a minute.", "Stripe 未响应，未收取任何费用。请稍后再试。");
    }
  }

  const sid = String(b.session_id ?? "");
  if (b.action === "receipt" || b.action === "details") {
    if (!SESSION.test(sid)) return fail(400, "Unknown order.", "订单无效。");
    let order = await bySession(sid);
    if (!order) {
      // the buyer is back before the webhook: ask Stripe, and record it if it's paid
      const s = await stripe.get(`checkout/sessions/${encodeURIComponent(sid)}`).catch(() => null), v = s ? serviceFromSession(s) : null;
      if (v) { await recordService(admin, env, v); order = await bySession(sid); }
    }
    if (b.action === "receipt") return json(200, { ok: true, order });
    if (!order) return fail(404, "That order isn't open. Write to support@placetta.com with your order number.", "找不到这笔订单。请附上订单号写信至 support@placetta.com。");
    const sold = serviceOf(order.service);
    if (!sold) return fail(404, "That order isn't open. Write to support@placetta.com with your order number.", "找不到这笔订单。请附上订单号写信至 support@placetta.com。");
    const d = serviceDetails(sold.id, b.details, order.qty);
    if ("error" in d) return fail(400, d.error, d.zh);
    const lang = b.lang === "zh" ? "zh" : "en";
    const { data: got, error } = await admin.rpc("service_order_details", { p_session: sid, p_details: d.details });
    if (error || !got) return fail(404, "That order isn't open. Write to support@placetta.com with your order number.", "找不到这笔订单。请附上订单号写信至 support@placetta.com。");
    const r = got as { ref: string; saved: boolean }, m = detailEmails(sold.id, d.details, r.ref, lang);
    if (r.saved && systemMailReady(env)) {
      const from = env("MAIL_FROM")!;
      await sendEmail(env, { from, to: [env("ORDERS_ALERT_TO") || env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: m.team.subject, text: m.team.text, replyTo: d.details.email }).catch(() => null);
      await sendEmail(env, { from, to: [d.details.email], subject: m.buyer.subject, text: m.buyer.text, replyTo: env("ORDERS_REPLY_TO") || "support@placetta.com" }).catch(() => null);
    }
    return json(200, { ok: true, ref: r.ref, saved: r.saved, checks: m.checks });
  }
  return fail(400, "Unknown action.", "未知操作。");
});
