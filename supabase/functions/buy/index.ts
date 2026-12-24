// buy: the store plan from /start, paid before there is an account, as /visas sells a visa. Open without signing in
// (supabase/config.toml); only "claim" needs a session, and checks it.
//   checkout   a Stripe Checkout for the stores and billing chosen, at the approved price only
//   express    the same order for the page's wallet buttons (Apple Pay, Google Pay, Link)
//   receipt    what the payer's own link bought, for the screen after paying
//   claim      gives the paid plan to a workspace its caller owns, once (public.store_start_claim), and puts the plan on
// The page never names a price and never sees a card. A purchase is kept when Stripe says it's paid: by the webhook, or
// here when the payer arrives first (record.ts). Never a payment the database can't keep.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { accessRpc } from "../_shared/access.ts";
import { client, ensurePaymentMethodsDaily, ensureWebhook, openCheckout, verifiedSimplePrice } from "../_shared/stripe_catalog.ts";
import { applySubscription } from "../_shared/stripe_apply.ts";
import { configStore, stripeDb } from "../_shared/stripe_db.ts";
import { LIVE_SUB } from "../billing/logic.ts";
import { EXPRESS_VERSION } from "../visa/order.ts";
import { fixEmail } from "../../../src/emailFix.ts";
import { planItemOf } from "../../../src/pricing.ts";
import { finishedStart, type PaidStart, REFUSALS, SESSION, START_KIND, startCheckoutParams, startExpressParams, startFromSession, startOrder, type StartOrder } from "./logic.ts";
import { recordStart } from "./record.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const SITE = env("SITE_ORIGIN") ?? "https://www.placetta.com";
const ORIGINS = /^https:\/\/(www\.)?placetta\.com$|^https:\/\/[a-z0-9-]+\.pages\.dev$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const cors = (origin: string | null) => ({ "Access-Control-Allow-Origin": origin && ORIGINS.test(origin) ? origin : SITE, "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", Vary: "Origin" });
// Stripe's publishable key is public by design (every browser that pays gets it); the function's setting, when there is one, wins
const PLACETTA_PK = "pk_live_51UPv07PBvzo7Z3OoLx3E3eKoBZE5H5hGtKeqaBs3pU7pqTNlloIYfu2XJNg6Go5KmmSUnYEvFZpf99481qRJlnx100HYtrmw1d";

type Row = { session: string; subscription: string; email: string | null; stores: number; interval: string; line: string; lang: string; cents: number; workspace: string | null; state: "paid" | "opened" | "ended" };

/** Checked before each checkout, at most every ten minutes for one running copy: Stripe can reach us, or the payment would never arrive. */
let heardAt = 0;
async function webhookReady(): Promise<boolean> {
  if (Date.now() - heardAt < 600_000) return true;
  const how = await ensureWebhook(env, configStore(admin), `${env("SUPABASE_URL")}/functions/v1/stripe-webhook`);
  if (how === "manual") return false;
  heardAt = Date.now();
  return true;
}
/** The order's approved price, once everything a payment needs is in place; else why not. */
async function priced(o: StartOrder): Promise<{ price: string } | { status: number; en: string; zh: string }> {
  const [{ error: noTable }, heard, price] = await Promise.all([admin.rpc("store_start_by_session", { p_session: "cs_test_readinessprobe0" }), webhookReady(), verifiedSimplePrice(planItemOf(o.interval), env)]);
  if (noTable || !heard) return { status: 503, en: "The store plan can't be paid here yet. Nothing was charged. Write to support@placetta.com and we'll set it up with you.", zh: "暂时无法在此支付门店方案，未收取任何费用。请写信至 support@placetta.com，我们为您开通。" };
  if (price) return { price };
  await admin.from("team_tasks").upsert({ kind: "billing", title: `The store plan's ${o.interval}ly price is missing or different in Stripe: nobody can pay on /start`, detail: { interval: o.interval }, dedupe: `start-price:${o.interval}:${new Date().toISOString().slice(0, 10)}` },
    { onConflict: "dedupe", ignoreDuplicates: true });
  return { status: 409, en: "That plan can't be paid online right now. Nothing was charged. Write to support@placetta.com and we'll send you an invoice.", zh: "该方案暂时无法在线支付，未收取任何费用。请写信至 support@placetta.com，我们会给您发送账单。" };
}
/** The purchase behind a payer's link: ours, or asked of Stripe when they arrive before the webhook. */
async function purchase(sid: string, stripe: ReturnType<typeof client>): Promise<{ row: Row } | { row: null; code: string; coming?: PaidStart }> {
  const find = async () => (await admin.rpc("store_start_by_session", { p_session: sid })).data as Row | null;
  const had = await find();
  if (had) return { row: had };
  const s = await stripe.get(`checkout/sessions/${encodeURIComponent(sid)}`).catch(() => null) as Record<string, unknown> | null;
  if (!s || (s.metadata as Record<string, unknown> | null)?.kind !== START_KIND) return { row: null, code: "unknown" };
  const p = startFromSession(s);
  // the bank is still sending it: who they are and what they chose is known all the same, so they can set up while it comes
  if (!p) return s.status === "complete" ? { row: null, code: "clearing", coming: finishedStart(s) ?? undefined } : { row: null, code: "open" };
  await recordStart(admin, env, p);
  const row = await find();
  return row ? { row } : { row: null, code: "unknown" };
}
// one visitor changing their mind makes a few checkouts, never dozens a minute
const hits = new Map<string, number[]>();
function tooMany(req: Request): boolean {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "?", now = Date.now(), had = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  had.push(now); hits.set(ip, had);
  if (hits.size > 5000) hits.clear();
  return had.length > 40;
}

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  const fail = (status: number, code: string, en: string, zh: string) => json(status, { error: { code, message: en, message_zh: zh } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return fail(405, "method", "Use POST.", "请使用 POST。");
  if (!env("STRIPE_SECRET_KEY")) return fail(503, "not_configured", "Payments aren't open yet. Nothing was charged.", "支付尚未开放，未收取任何费用。");
  if (tooMany(req)) return fail(429, "rate_limited", "Too many tries. Wait a minute, then try again.", "尝试次数过多，请稍候再试。");
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b || typeof b !== "object") return fail(400, "bad_request", "Send JSON.", "请发送 JSON。");
  const stripe = client(env);

  if (b.action === "checkout" || b.action === "express") {
    const o = startOrder(b);
    if ("error" in o) return fail(400, "bad_order", o.error, o.zh);
    const pk = env("STRIPE_PUBLISHABLE_KEY") ?? PLACETTA_PK, wallet = b.action === "express";
    if (wallet && !/^pk_(live|test)_[A-Za-z0-9]+$/.test(pk)) return json(200, { ok: true, express: false });
    try {
      const p = await priced(o);
      if ("status" in p) return wallet ? json(200, { ok: true, express: false }) : fail(p.status, "not_now", p.en, p.zh);
      if (wallet) { const s = await stripe.post("checkout/sessions", startExpressParams(o, p.price, SITE), undefined, EXPRESS_VERSION); return json(200, { ok: true, express: true, pk, client_secret: s.client_secret }); }
      // Stripe's page in Placetta's name and colour, never the account's other business (openCheckout); the ways to pay are
      // switched on after the answer, so they never slow a checkout
      const s = await openCheckout(stripe, startCheckoutParams(o, p.price, SITE));
      (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(ensurePaymentMethodsDaily(env, configStore(admin)).catch(() => null));
      return json(200, { ok: true, url: s.url });
    } catch (e) {
      console.error(`buy ${b.action}:`, (e as Error).message.slice(0, 200));
      return wallet ? json(200, { ok: true, express: false }) : fail(502, "upstream_error", "Stripe didn't answer. Nothing was charged. Try again in a minute.", "Stripe 未响应，未收取任何费用。请稍后再试。");
    }
  }

  if (b.action === "receipt" || b.action === "claim") {
    const sid = String(b.session_id ?? ""), no = (code: string) => { const r = REFUSALS[code] ?? REFUSALS.unknown; return fail(r.status, code, r.en, r.zh); };
    if (!SESSION.test(sid)) return no("unknown");
    try {
      if (b.action === "receipt") {
        const p = await purchase(sid, stripe);
        // the email is the one the payer typed on Stripe's page; the link that shows it is theirs
        const x = p.row ?? p.coming;
        return json(200, { ok: true, state: p.row ? p.row.state : p.code, ...(x ? { email: x.email, stores: x.stores, interval: x.interval, line: x.line, lang: x.lang } : {}) });
      }
      const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, ""), { data: { user } } = await admin.auth.getUser(jwt);
      if (!user) return fail(401, "unauthorized", "Sign in first.", "请先登录。");
      const ws = String(b.workspace_id ?? "");
      if (!/^[0-9a-f-]{36}$/i.test(ws)) return no("not_owner");
      const { data: role, error: noRole } = await accessRpc(admin, ws, user.id, jwt);
      if (!noRole && role === "mfa_required") return fail(401, "mfa_required", "Finish two-step sign-in to continue.", "请先完成两步验证。");
      if (!noRole && role === "age_required") return fail(403, "age_required", "Confirm you are 18 or older to continue. Sign in again to answer.", "请先确认您已年满 18 岁。请重新登录并作答。");
      if (noRole || role !== "owner") return no("not_owner");
      const p = await purchase(sid, stripe);
      if (!p.row) return no(p.code);
      const sub = await stripe.get(`subscriptions/${encodeURIComponent(p.row.subscription)}`) as Record<string, unknown> & { status: string; metadata?: Record<string, string> };
      if (!LIVE_SUB.has(String(sub.status))) { await admin.rpc("store_start_ended", { p_sub: p.row.subscription }); return no("ended"); }
      const { data: got, error } = await admin.rpc("store_start_claim", { p_session: sid, p_ws: ws, p_user: user.id });
      if (error) throw new Error(`store_start_claim: ${error.message}`);
      const c = got as { ok: boolean; code?: string; interval?: string; stores?: number };
      if (!c.ok) return no(c.code ?? "unknown");
      // later events name the workspace themselves; billing knows the subscription either way (stripe_apply wsOfSubscription)
      await stripe.post(`subscriptions/${encodeURIComponent(p.row.subscription)}`, { "metadata[workspace_id]": ws }).catch((e) => console.error("buy claim metadata:", (e as Error).message.slice(0, 160)));
      // an address mistyped on Stripe's page ("...@gmail.con") takes no receipt: the account was made on the right one
      // (src/emailFix.ts asked), and Stripe is told it
      const customer = typeof sub.customer === "string" ? sub.customer : "";
      if (customer && user.email && fixEmail(p.row.email ?? "")?.to.toLowerCase() === user.email.toLowerCase()) {
        await stripe.post(`customers/${encodeURIComponent(customer)}`, { email: user.email }).catch((e) => console.error("buy claim email:", (e as Error).message.slice(0, 160)));
      }
      await applySubscription(stripeDb(admin), { ...sub, metadata: { ...(sub.metadata ?? {}), workspace_id: ws } }, p.row.state === "opened" ? "customer.subscription.updated" : "customer.subscription.created", new Date().toISOString(), env);
      if (c.interval === "year") { const { error: e } = await admin.rpc("billing_term_apply", { p_ws: ws, p_years: 1 }); if (e) console.error("buy claim term:", e.message); }
      return json(200, { ok: true, workspace_id: ws, stores: c.stores, interval: c.interval });
    } catch (e) {
      console.error(`buy ${b.action}:`, (e as Error).message.slice(0, 200));
      return fail(502, "upstream_error", "We couldn't reach the payment service. Your payment is safe. Try again in a minute.", "暂时无法连接支付服务。您的付款已妥善保存，请稍后再试。");
    }
  }
  return fail(400, "bad_request", "Unknown action.", "未知操作。");
});
