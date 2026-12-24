// gift: the website's gift card page (site/giftcards.html) buys a Placetta gift card here, and its thank-you page reads
// the card back. Open without signing in (supabase/config.toml), like intent; every rule is in ../billing/gift.ts and
// src/rewards.ts. A card is issued when Stripe says the Checkout is paid: by the webhook (stripe_apply.ts), or here,
// by asking Stripe, when the buyer arrives first. Redeeming is billing's ("gift_redeem"), for a workspace's owner.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { client, openCheckout } from "../_shared/stripe_catalog.ts";
import { giftCheckoutParams, giftCode, giftFromSession, giftOrder } from "../billing/gift.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const SITE = env("SITE_ORIGIN") ?? "https://www.placetta.com";
const ORIGINS = /^https:\/\/(www\.)?placetta\.com$|^https:\/\/[a-z0-9-]+\.vercel\.app$|^https:\/\/[a-z0-9-]+\.pages\.dev$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const cors = (origin: string | null) => ({ "Access-Control-Allow-Origin": origin && ORIGINS.test(origin) ? origin : SITE, "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type", Vary: "Origin" });
const SESSION = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json" } });
  const fail = (status: number, message: string, zh: string) => json(status, { error: { message, message_zh: zh } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return fail(405, "Use POST.", "请使用 POST。");
  if (!env("STRIPE_SECRET_KEY")) return fail(503, "Gift cards aren't on sale yet. Nothing was charged.", "礼品卡尚未开售。未收取任何费用。");
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b) return fail(400, "Send JSON.", "请发送 JSON。");
  const stripe = client(env);

  if (b.action === "receipt") {
    const sid = String(b.session_id ?? "");
    if (!SESSION.test(sid)) return fail(400, "Unknown receipt.", "收据无效。");
    let { data: card } = await admin.rpc("gift_card_by_session", { p_session: sid });
    if (!card) {
      // the buyer is back before the webhook: ask Stripe, and issue it if it's paid (once per session either way)
      const s = await stripe.get(`checkout/sessions/${encodeURIComponent(sid)}`).catch(() => null);
      const g = s ? giftFromSession(s) : null;
      if (g) {
        await admin.rpc("gift_card_issue", { p_session: g.session, p_code: giftCode(), p_cents: g.cents, p_design: g.design, p_to: g.to, p_from: g.from, p_message: g.message, p_email: g.email });
        ({ data: card } = await admin.rpc("gift_card_by_session", { p_session: sid }));
      }
    }
    return json(200, { ok: true, card: card ?? null });
  }

  if (b.action === "checkout") {
    const o = giftOrder(b);
    if ("error" in o) return fail(400, o.error, "请检查金额和卡面。");
    // never take a payment the database can't turn into a card: until the gift card migration is applied, nothing is sold
    const { error: notReady } = await admin.rpc("gift_card_by_session", { p_session: "cs_test_readinessprobe0" });
    if (notReady) return fail(503, "Gift cards aren't on sale yet. Nothing was charged.", "礼品卡尚未开售。未收取任何费用。");
    try {
      const s = await openCheckout(stripe, giftCheckoutParams(o, SITE));
      return json(200, { ok: true, url: s.url });
    } catch (e) {
      console.error("gift checkout:", (e as Error).message.slice(0, 200));
      return fail(502, "Stripe didn't answer. Nothing was charged. Try again in a minute.", "Stripe 未响应，未收取任何费用。请稍后再试。");
    }
  }
  return fail(400, "Unknown action.", "未知操作。");
});
