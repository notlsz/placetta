// A Stripe on this machine for `npm run test:pay` (scripts/pay-walk.mjs): the prices as the founder made them, webhook
// endpoints with their signing secret, checkouts with a page to pay on, subscriptions, and signed events sent to the
// app's own webhook. It refuses what the real API refuses (a missing price, two emails, a hosted-only field on an
// embedded checkout), so a request that passes here is shaped as Stripe wants it. No money, no network.
import { SIMPLE_PRICE_ENV } from "../../src/pricing.ts";
import { sign } from "../../supabase/functions/stripe-webhook/handler.ts";

const json = (status: number, b: unknown) => new Response(JSON.stringify(b), { status, headers: { "content-type": "application/json" } });
const no = (status: number, message: string) => json(status, { error: { type: "invalid_request_error", message } });
const id = (p: string) => p + crypto.randomUUID().replace(/-/g, "");
/** line_items[0][price]=x to { line_items: { 0: { price: x } } } */
function form(raw: string): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of new URLSearchParams(raw)) { const ks = k.replace(/\]/g, "").split("["); let o = out; ks.forEach((x, i) => { if (i === ks.length - 1) o[x] = v; else o = o[x] ??= {}; }); }
  return out;
}

export function makeStripe(o: { gateway: string; deliver?: (raw: string, sig: string) => Promise<Response> }) {
  const prices = new Map<string, any>(), hooks = new Map<string, any>(), sessions = new Map<string, any>(), subs = new Map<string, any>();
  const products = new Map<string, { id: string; name: string }>();
  for (const [k, d] of Object.entries(SIMPLE_PRICE_ENV)) { products.set(`prod_${k}`, { id: `prod_${k}`, name: k }); prices.set(`price_${k}`, { id: `price_${k}`, object: "price", active: true, lookup_key: d.lookup, unit_amount: d.cents, currency: "usd", product: `prod_${k}`, recurring: d.interval ? { interval: d.interval, interval_count: 1 } : null }); }
  /** A price made in place (price_data): its id, or what Stripe says is wrong with it. */
  const inPlace = (d: any): { id: string } | { bad: string } => {
    if (!d || d.currency !== "usd" || !/^\d+$/.test(String(d.unit_amount ?? ""))) return { bad: "Invalid price_data: currency and a whole unit_amount are required." };
    if (!d.product && !d.product_data?.name || d.product && !products.has(d.product)) return { bad: "No such product" };
    const product = d.product ?? id("prod_"); if (!d.product) products.set(product, { id: product, name: d.product_data.name });
    const p = { id: id("price_"), object: "price", active: true, lookup_key: null, unit_amount: Number(d.unit_amount), currency: "usd", product, recurring: d.recurring?.interval ? { interval: d.recurring.interval, interval_count: 1 } : null };
    prices.set(p.id, p); return { id: p.id };
  };
  /** what the test turns: webhooks held back or lost, a payment that clears later, Stripe not answering */
  const set = { webhooks: "on" as "on" | "off", clears: "now" as "now" | "later", down: false };
  const asked: { method: string; path: string; body: Record<string, any> }[] = [];

  async function send(type: string, object: unknown) {
    const h = [...hooks.values()].find((x) => x.status === "enabled");
    if (set.webhooks === "off" || !h || !h.enabled_events.includes(type)) return;
    const raw = JSON.stringify({ id: id("evt_"), object: "event", type, created: Math.floor(Date.now() / 1000), data: { object } }), t = Math.floor(Date.now() / 1000);
    await o.deliver!(raw, `t=${t},v1=${await sign(raw, h.secret, t)}`);
  }
  const amount = (s: any) => Object.values(s.line_items as Record<string, any>).reduce((n: number, l: any) => n + prices.get(l.price)!.unit_amount * Number(l.quantity), 0);
  const shown = (s: any) => ({ ...s, line_items: undefined });

  /** Pay (or leave) a checkout, as the person on Stripe's page does: where Stripe sends them next. */
  async function pay(sid: string, email = ""): Promise<string> {
    const s = sessions.get(sid), li: any = Object.values(s.line_items)[0], p = prices.get(li.price)!;
    const cus = s.customer ?? id("cus_"), sub = { id: id("sub_"), object: "subscription", status: "active", customer: cus, metadata: { ...(s.subscription_data?.metadata ?? {}) }, cancel_at_period_end: false,
      items: { data: (Object.values(s.line_items) as any[]).filter((l) => prices.get(l.price)!.recurring).map((l) => ({ id: id("si_"), quantity: Number(l.quantity), price: prices.get(l.price)!, current_period_end: Math.floor(Date.now() / 1000) + (p.recurring.interval === "year" ? 365 : 30) * 86400 })) } };
    subs.set(sub.id, sub);
    Object.assign(s, { status: "complete", payment_status: set.clears === "now" ? "paid" : "unpaid", customer: cus, subscription: sub.id, amount_total: amount(s), currency: "usd", customer_details: { email: email || s.customer_email || null } });
    await send("customer.subscription.created", sub); await send("checkout.session.completed", shown(s));
    return String(s.success_url ?? s.return_url).replace("{CHECKOUT_SESSION_ID}", sid);
  }
  async function clears(sid: string) { const s = sessions.get(sid); s.payment_status = "paid"; await send("checkout.session.async_payment_succeeded", shown(s)); }
  async function cancel(sid: string) { const s = sessions.get(sid), sub = subs.get(s.subscription); sub.status = "canceled"; await send("customer.subscription.deleted", sub); }

  /** api.stripe.com */
  function api(url: URL, method: string, raw: string, headers: Headers): Response {
    const path = url.pathname.replace(/^\/v1\//, ""), b = method === "POST" ? form(raw) : {}; asked.push({ method, path, body: b });
    if (set.down) return no(503, "Stripe is down");
    if (!/^Bearer sk_test_/.test(headers.get("authorization") ?? "")) return no(401, "Invalid API Key provided");
    let m: RegExpExecArray | null;
    if (method === "GET" && path === "prices") { const k = url.searchParams.get("lookup_keys[]"); return json(200, { data: [...prices.values()].filter((p) => p.active && p.lookup_key === k) }); }
    if (method === "GET" && (m = /^prices\/(.+)$/.exec(path))) return prices.has(m[1]) ? json(200, prices.get(m[1])) : no(404, "No such price");
    if (path === "webhook_endpoints" && method === "GET") return json(200, { data: [...hooks.values()] });
    if (path === "webhook_endpoints") { const e = { id: id("we_"), url: b.url, status: "enabled", enabled_events: Object.values(b.enabled_events ?? {}), metadata: b.metadata ?? {}, secret: id("whsec_") }; hooks.set(e.id, e); return json(200, e); }
    if ((m = /^webhook_endpoints\/(.+)$/.exec(path))) { const e = hooks.get(m[1]); if (!e) return no(404, "No such webhook endpoint"); if (method === "POST" && b.enabled_events) e.enabled_events = Object.values(b.enabled_events); return json(200, { ...e, secret: undefined }); }
    if (path === "payment_method_configurations") return json(200, { data: [] });
    if (method === "POST" && path === "checkout/sessions") {
      const items: any[] = Object.values(b.line_items ?? {}), embedded = b.ui_mode === "elements";
      if (b.mode !== "subscription" && b.mode !== "payment" && b.mode !== "setup") return no(400, "Missing required param: mode.");
      for (const l of items) if (!l.price && l.price_data) { const x = inPlace(l.price_data); if ("bad" in x) return no(400, x.bad); l.price = x.id; }
      if (!items.length || items.some((l) => !prices.has(l.price))) return no(400, "No such price");
      if (items.some((l) => !/^[1-9]\d*$/.test(l.quantity ?? ""))) return no(400, "Invalid quantity");
      if (b.mode === "subscription" && !items.some((l) => prices.get(l.price).recurring)) return no(400, "You must provide at least one recurring price in subscription mode.");
      if (b.customer && b.customer_email) return no(400, "You may only specify one of these parameters: customer, customer_email.");
      if (embedded ? !b.return_url || b.success_url || b.cancel_url || b.custom_text || b.locale : !b.success_url || b.return_url) return no(400, embedded ? "elements checkouts take return_url and nothing the hosted page draws" : "Missing required param: success_url.");
      if (Object.values(b.metadata ?? {}).some((v) => String(v).length > 500)) return no(400, "Metadata values can have up to 500 characters");
      // the page's own name and colour came with one version of the API; an older one refuses them
      if (b.branding_settings && (headers.get("stripe-version") ?? "") < "2025-09-30") return no(400, "Received unknown parameter: branding_settings");
      if (String(b.custom_text?.submit?.message ?? "").length > 1200) return no(400, "custom_text is too long");
      const s = { id: id("cs_test_"), object: "checkout.session", ...b, metadata: b.metadata ?? {}, status: "open", payment_status: "unpaid", customer: b.customer ?? null, subscription: null } as any;
      sessions.set(s.id, s);
      return json(200, embedded ? { ...shown(s), client_secret: `${s.id}_secret_x` } : { ...shown(s), url: `${o.gateway}/stripe/${s.id}` });
    }
    if (method === "GET" && path === "checkout/sessions") return json(200, { data: [...sessions.values()].filter((s) => s.status === url.searchParams.get("status")).map(shown), has_more: false });
    if (method === "GET" && (m = /^checkout\/sessions\/(.+)$/.exec(path))) return sessions.has(m[1]) ? json(200, shown(sessions.get(m[1]))) : no(404, "No such checkout.session");
    if ((m = /^subscriptions\/(.+)$/.exec(path))) {
      const s = subs.get(m[1]); if (!s) return no(404, "No such subscription"); if (method === "POST" && b.metadata) Object.assign(s.metadata, b.metadata);
      for (const x of Object.values(b.items ?? {}) as any[]) {
        const it = s.items.data.find((i: any) => i.id === x.id); if (!it) return no(404, "No such subscription item");
        if (x.quantity !== undefined) { if (!/^\d+$/.test(x.quantity)) return no(400, "Invalid quantity"); it.quantity = Number(x.quantity); }
        if (x.price_data) { const q = inPlace(x.price_data); if ("bad" in q) return no(400, q.bad); it.price = prices.get(q.id)!; }
      }
      const whole = url.searchParams.getAll("expand[]").includes("items.data.price.product");
      return json(200, whole ? { ...s, items: { data: s.items.data.map((i: any) => ({ ...i, price: { ...i.price, product: products.get(i.price.product) } })) } } : s);
    }
    if (method === "POST" && path === "billing_portal/sessions") return !b.customer ? no(400, "Missing required param: customer.") : !b.return_url ? no(400, "Missing required param: return_url.") : json(200, { id: id("bps_"), object: "billing_portal.session", customer: b.customer, url: `${o.gateway}/stripe/portal?customer=${b.customer}` });
    if (method === "POST" && (m = /^subscription_items\/(.+)$/.exec(path))) { const it = [...subs.values()].flatMap((s) => s.items.data).find((x: any) => x.id === m![1]); if (!it) return no(404, "No such subscription item"); it.quantity = Number(b.quantity); return json(200, it); }
    if (method === "POST" && (m = /^customers\/(.+)$/.exec(path))) return json(200, { id: m[1], email: b.email ?? null });
    if (method === "GET" && /^(customers|payment_methods)/.test(path)) return json(200, { id: "cus_x", data: [], invoice_settings: {} });
    return no(404, `Unrecognized request URL (${method}: /v1/${path})`);
  }
  /** checkout.stripe.com: what's being bought, the words above the button, Pay and Back */
  function page(sid: string): Response {
    const s = sessions.get(sid); if (!s) return new Response("no such checkout", { status: 404 });
    const e = (x: unknown) => String(x ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    return new Response(`<!doctype html><meta name=viewport content="width=device-width"><title>Checkout (a stand-in)</title><body style="font:16px system-ui;max-width:26em;margin:3em auto;padding:0 1em">
<h1 id=total>$${(amount(s) / 100).toLocaleString("en-US")}</h1><p id=qty>${Object.values(s.line_items as any).map((l: any) => e(l.quantity)).join()}</p><p id=msg>${e(s.custom_text?.submit?.message)}</p>
<form method=post><input name=email type=email value="${e(s.customer_email)}" placeholder=email><button name=go value=pay>Pay</button></form><p><a id=back href="${e(s.cancel_url)}">Back</a></p>`, { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  return { api, page, pay, clears, cancel, set, prices, sessions, subs, hooks, asked };
}
