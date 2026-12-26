// deno test supabase/functions/_shared/stripe_catalog.test.ts
import { billingHealth, BRANDING, CARD_NAME, CATALOG, client, ensureCardNames, ensureLicensePrice, ensureWebhook, HOSTED_VERSION, hostedParams, itemOf, openCheckout, priceId, verifiedSimplePrice, VERSION, WEBHOOK_EVENTS } from "./stripe_catalog.ts";
import { LEGACY_LOOKUPS, SIMPLE_PRICE_ENV, storePlanItemOf } from "../../../src/pricing.ts";
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";

type P = { id: string; lookup_key: string; unit_amount: number; currency: string; active: boolean; recurring: { interval: string; interval_count: number } | null };
const price = (id: string, lookup_key: string, cents: number, interval: string | null = null): P =>
  ({ id, lookup_key, unit_amount: cents, currency: "usd", active: true, recurring: interval ? { interval, interval_count: 1 } : null });
/** The live account as the founder left it: the six current prices and the six legacy ones, all active. */
const LIVE: P[] = [
  price("price_m", "placetta_store_plan_month_149", 14900, "month"), price("price_y", "placetta_store_plan_year_1490", 149000, "year"),
  price("price_m179", "placetta_store_plan_month", 17900, "month"), price("price_y1788", "placetta_store_plan_year", 178800, "year"),
  price("price_l", "placetta_license_on_approval", 14900), price("price_l299", "placetta_license", 29900), price("price_c", "placetta_license_complex", 99900), price("price_r", "placetta_renewal", 9900),
  price("price_p", "placetta_odelia_pack", 4900),
  price("price_pro", "placetta_pro_year", 358800, "year"), price("price_ess", "placetta_essentials_year", 178800, "year"), price("price_of", "placetta_opening_food", 650000),
  price("price_or", "placetta_opening_retail", 350000), price("price_g", "placetta_guarantee", 250000), price("price_e", "placetta_entry", 29900),
];

/** A tiny Stripe: prices by lookup key and id, webhook endpoints (get, update, delete, make), idempotency replayed. */
function fakeStripe(seed: { prices?: P[]; endpoints?: { id: string; url: string; status?: string; enabled_events?: string[]; metadata?: Record<string, string> }[] } = {}) {
  const prices = [...(seed.prices ?? [])];
  const endpoints = [...(seed.endpoints ?? [])];
  const idem = new Map<string, unknown>();
  const calls: { method: string; path: string; body?: Record<string, string> }[] = [];
  let n = 0;
  const f = (async (url: string, init?: RequestInit) => {
    const u = new URL(url), path = u.pathname.replace("/v1/", ""), method = init?.method ?? "GET";
    const body = init?.body ? Object.fromEntries(new URLSearchParams(String(init.body))) : undefined;
    calls.push({ method, path: path + u.search, body });
    const ok = (d: unknown) => new Response(JSON.stringify(d), { status: 200 });
    const missing = () => new Response(JSON.stringify({ error: { message: "No such thing" } }), { status: 404 });
    const key = (init?.headers as Record<string, string>)?.["Idempotency-Key"];
    if (key && idem.has(key)) return ok(idem.get(key));
    let out: unknown;
    if (method === "GET" && path === "prices") {
      const lk = u.searchParams.get("lookup_keys[]")!;
      return ok({ data: prices.filter((p) => p.lookup_key === lk && p.active).slice(0, 1) });
    } else if (method === "GET" && path.startsWith("prices/")) {
      const p = prices.find((x) => x.id === decodeURIComponent(path.slice(7)));
      return p ? ok(p) : missing();
    } else if (method === "POST" && path === "prices") {
      // the one price the code may make: a new license, at the approved amount (ensureLicensePrice)
      if (body!.lookup_key !== "placetta_license_on_approval" || body!.unit_amount !== "14900") throw new Error("the code must never make a price");
      const p = price("price_made", body!.lookup_key, Number(body!.unit_amount)); prices.push(p); out = p;
    } else if (method === "GET" && path === "webhook_endpoints") {
      return ok({ data: endpoints });
    } else if (method === "GET" && path.startsWith("webhook_endpoints/")) {
      const e = endpoints.find((x) => x.id === path.split("/")[1]);
      return e ? ok(e) : missing();
    } else if (method === "DELETE") {
      endpoints.splice(endpoints.findIndex((e) => path.endsWith(e.id)), 1); return ok({ deleted: true });
    } else if (method === "POST" && path.startsWith("webhook_endpoints/")) {
      const e = endpoints.find((x) => x.id === path.split("/")[1])!;
      e.enabled_events = Object.entries(body!).filter(([k]) => k.startsWith("enabled_events")).map(([, v]) => v);
      if (body!.disabled === "false") e.status = "enabled";
      out = e;
    } else if (method === "POST" && path === "webhook_endpoints") {
      const e = { id: `we_${++n}`, url: body!.url, status: "enabled", enabled_events: Object.entries(body!).filter(([k]) => k.startsWith("enabled_events")).map(([, v]) => v), metadata: { placetta: body!["metadata[placetta]"] } };
      endpoints.push(e); out = { ...e, secret: `whsec_${n}` };
    } else return missing();
    if (key) idem.set(key, out);
    return ok(out);
  }) as typeof fetch;
  return { f, calls, prices, endpoints };
}
const envOf = (o: Record<string, string>) => (k: string) => o[k];
const memStore = () => { const m = new Map<string, string>(); return { m, get: async (k: string) => m.get(k), set: async (k: string, v: string) => void m.set(k, v) }; };
const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/stripe-webhook";

Deno.test("a STRIPE_PRICE_* secret wins and Stripe isn't asked", async () => {
  const s = fakeStripe();
  assertEquals(await priceId("pack", envOf({ STRIPE_SECRET_KEY: "sk", STRIPE_PRICE_PACK: "price_hand" }), s.f), "price_hand");
  assertEquals(s.calls.length, 0);
});

Deno.test("no Stripe key, no price", async () => {
  assertEquals(await priceId("pack", envOf({}), fakeStripe().f), undefined);
  assertEquals(await verifiedSimplePrice("plan", envOf({}), fakeStripe().f), null);
});

Deno.test("legacy prices are ignored: never looked up, never made, even when active in Stripe", async () => {
  const s = fakeStripe({ prices: LIVE });
  const env = envOf({ STRIPE_SECRET_KEY: "sk_live_x", STRIPE_PRICE_LOCATION: "price_ess" });
  for (const k of ["entry", "essentials", "pro", "retail", "food", "guarantee"] as const) assertEquals(await priceId(k, env, s.f), undefined, k);
  assertEquals(s.calls.length, 0);
  assertEquals(Object.entries(CATALOG).filter(([, d]) => d.legacy).map(([, d]) => d.lookup).sort(), [...LEGACY_LOOKUPS].sort());
  // the current lookup keys don't overlap the legacy ones
  for (const d of Object.values(SIMPLE_PRICE_ENV)) assert(!(LEGACY_LOOKUPS as readonly string[]).includes(d.lookup), d.lookup);
});

Deno.test("the live prices are found by lookup key and checked to the cent; none is made", async () => {
  const s = fakeStripe({ prices: LIVE });
  const env = envOf({ STRIPE_SECRET_KEY: "sk_live_x" });
  assertEquals(await verifiedSimplePrice("plan", env, s.f), "price_y");
  assertEquals(await verifiedSimplePrice("planMonthly", env, s.f), "price_m");
  assertEquals(await verifiedSimplePrice("license", env, s.f), "price_l");
  assertEquals(await verifiedSimplePrice("complex", env, s.f), "price_c");
  assertEquals(await verifiedSimplePrice("renewal", env, s.f), "price_r");
  assertEquals(await verifiedSimplePrice("pack", env, s.f), "price_p");
  assertEquals(await priceId("pack", env, s.f), "price_p");
  assert(!s.calls.some((c) => c.method === "POST"));
  // a price at the wrong amount or interval is never charged (the team quotes instead)
  const off = fakeStripe({ prices: [price("price_bad", "placetta_store_plan_month_149", 17900, "month"), price("price_yr", "placetta_store_plan_year_1490", 149000, "month")] });
  assertEquals(await verifiedSimplePrice("planMonthly", env, off.f), null);
  assertEquals(await verifiedSimplePrice("plan", env, off.f), null);
  // the env var still wins, and is checked the same way
  assertEquals(await verifiedSimplePrice("plan", envOf({ STRIPE_SECRET_KEY: "sk", STRIPE_PRICE_STORE_PLAN: "price_y" }), s.f), "price_y");
  assertEquals(await verifiedSimplePrice("plan", envOf({ STRIPE_SECRET_KEY: "sk", STRIPE_PRICE_STORE_PLAN: "price_m" }), s.f), null);
});

Deno.test("itemOf and storePlanItemOf know a price by its id or its lookup key", () => {
  const env = envOf({ STRIPE_PRICE_LOCATION: "price_ess", STRIPE_PRICE_STORE_PLAN: "price_env_y" });
  assertEquals(itemOf({ id: "price_ess" }, env), "essentials");
  assertEquals(itemOf({ id: "price_x", lookup_key: "placetta_pro_year" }, env), "pro");
  assertEquals(itemOf({ id: "price_y", lookup_key: null }, env), undefined);
  assertEquals(itemOf(undefined, env), undefined);
  assertEquals(storePlanItemOf({ id: "price_m", lookup_key: "placetta_store_plan_month" }, env), "planMonthly");
  assertEquals(storePlanItemOf({ id: "price_y", lookup_key: "placetta_store_plan_year" }, env), "plan");
  assertEquals(storePlanItemOf({ id: "price_env_y" }, env), "plan");
  assertEquals(storePlanItemOf({ id: "price_m2", lookup_key: "placetta_store_plan_month_149" }, env), "planMonthly");
  assertEquals(storePlanItemOf({ id: "price_y2", lookup_key: "placetta_store_plan_year_1490" }, env), "plan");
  assertEquals(storePlanItemOf({ id: "price_l", lookup_key: "placetta_license_on_approval" }, env), null);
});

Deno.test("the webhook: every event the app relies on", () => {
  assertEquals(WEBHOOK_EVENTS, ["checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.async_payment_failed", "customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted", "invoice.paid", "invoice.payment_failed", "charge.refunded", "checkout.session.expired"]);
});

Deno.test("the webhook: env secret, made and kept, events brought up to date, made again if deleted, a lost one replaced, a hand-made one left alone", async () => {
  assertEquals(await ensureWebhook(envOf({ STRIPE_WEBHOOK_SECRET: "whsec_env" }), memStore(), URL_, fakeStripe().f), "env");

  const st = memStore(), s = fakeStripe();
  assertEquals(await ensureWebhook(envOf({ STRIPE_SECRET_KEY: "sk" }), st, URL_, s.f), "created");
  assert(st.m.get("webhook_secret")?.startsWith("whsec_"));
  const made = s.calls.find((c) => c.method === "POST")!.body!;
  assertEquals(WEBHOOK_EVENTS.map((_, i) => made[`enabled_events[${i}]`]), WEBHOOK_EVENTS);
  assertEquals(made.url, URL_);
  assertEquals(await ensureWebhook(envOf({ STRIPE_SECRET_KEY: "sk" }), st, URL_, s.f), "stored");
  assertEquals(s.calls.filter((c) => c.method === "POST").length, 1);

  // an endpoint made before invoice and refund events existed: updated in place, its secret kept
  s.endpoints[0].enabled_events = WEBHOOK_EVENTS.slice(0, 4);
  const secret = st.m.get("webhook_secret");
  assertEquals(await ensureWebhook(envOf({ STRIPE_SECRET_KEY: "sk" }), st, URL_, s.f), "updated");
  assertEquals(s.endpoints[0].enabled_events, WEBHOOK_EVENTS);
  assertEquals(st.m.get("webhook_secret"), secret);
  // deleted by hand in Stripe: made again, with a new secret
  s.endpoints.splice(0, 1);
  assertEquals(await ensureWebhook(envOf({ STRIPE_SECRET_KEY: "sk" }), st, URL_, s.f), "created");
  assert(st.m.get("webhook_secret") !== secret);

  const lost = fakeStripe({ endpoints: [{ id: "we_old", url: URL_, metadata: { placetta: "1" } }] }), st2 = memStore();
  assertEquals(await ensureWebhook(envOf({ STRIPE_SECRET_KEY: "sk" }), st2, URL_, lost.f), "created");
  assertEquals(lost.endpoints.map((e) => e.id).includes("we_old"), false);
  assertEquals(lost.endpoints.length, 1);

  const hand = fakeStripe({ endpoints: [{ id: "we_hand", url: URL_ }] });
  assertEquals(await ensureWebhook(envOf({ STRIPE_SECRET_KEY: "sk" }), memStore(), URL_, hand.f), "manual");
  assertEquals(hand.endpoints.length, 1);
});

Deno.test("billing health: today's live state, then after ensure", async () => {
  // no key: one problem, nothing asked
  const none = await billingHealth(envOf({}), memStore(), URL_, { f: fakeStripe().f });
  assert(!none.ok && none.problems[0].includes("STRIPE_SECRET_KEY"));

  // the live account today: payments on, prices there, no webhook, nothing stored
  const s = fakeStripe({ prices: LIVE }), st = memStore(), env = envOf({ STRIPE_SECRET_KEY: "sk_live_x" });
  const before = await billingHealth(env, st, URL_, { f: s.f });
  assert(!before.ok);
  assertEquals(before.key, { set: true, mode: "live" });
  assert(!before.webhook.exists && !before.secret.stored);
  assert(before.prices.every((p) => p.ok), JSON.stringify(before.prices));
  assertEquals(before.legacy_active.sort(), [...LEGACY_LOOKUPS].sort());
  assert(before.tax.includes("automatic_tax"));
  assert(!s.calls.some((c) => c.method === "POST"), "a check alone writes nothing");

  // with ensure: the webhook is made with every event and its secret stored; legacy prices are reported, not a problem
  const after = await billingHealth(env, st, URL_, { f: s.f, ensure: true });
  assertEquals(after.webhook.how, "created");
  assert(after.ok, after.problems.join("; "));
  assertEquals(after.webhook.missing_events, []);
  assert(after.secret.stored);
  assertEquals(after.legacy_active.length, 6);
  assert(!s.calls.some((c) => c.method === "POST" && c.path === "prices"));

  // a price missing and one at the wrong amount are named
  const bad = fakeStripe({ prices: LIVE.filter((p) => p.lookup_key !== "placetta_renewal").map((p) => p.lookup_key === "placetta_license_on_approval" ? { ...p, unit_amount: 14800 } : p) });
  const h = await billingHealth(env, memStore(), URL_, { f: bad.f, ensure: true });
  assert(h.problems.some((p) => p.includes("placetta_renewal")) && h.problems.some((p) => p.includes("placetta_license_on_approval differs")), h.problems.join("; "));
});

Deno.test("payment methods: each one off is turned on, one at a time; one refused doesn't stop the rest; nothing on is touched", async () => {
  const { ensurePaymentMethods, ensurePaymentMethodsDaily, PAYMENT_METHODS } = await import("./stripe_catalog.ts");
  const posts: string[] = [];
  const cfg: Record<string, unknown> = { id: "pmc_1", is_default: true, application: null, card: { display_preference: { preference: "on", value: "on" } }, wechat_pay: { display_preference: { preference: "off", value: "off" } } };
  const f = (async (url: string | URL, init?: RequestInit) => {
    const u = String(url);
    if (!init?.method || init.method === "GET") return new Response(JSON.stringify({ data: [{ id: "pmc_app", is_default: true, application: "ca_x" }, cfg] }), { status: 200 });
    const body = String(init.body);
    posts.push(decodeURIComponent(body));
    if (body.includes("wechat_pay")) return new Response(JSON.stringify({ error: { message: "WeChat Pay isn't available for this account yet." } }), { status: 400 });
    return new Response(JSON.stringify({ id: "pmc_1" }), { status: 200 });
  }) as typeof fetch;
  const env = (k: string) => (k === "STRIPE_SECRET_KEY" ? "sk_test_x" : undefined);
  const r = await ensurePaymentMethods(env, f);
  assertEquals(r.config, "pmc_1");
  assertEquals(r.on, ["card"]);
  assertEquals(r.refused.map((x) => x.method), ["wechat_pay"]);
  assertEquals(r.turned_on.length, PAYMENT_METHODS.length - 2);
  assert(posts.every((p) => /^\w+\[display_preference\]\[preference\]=on$/.test(p)), "only ever turns one method on");
  assert(!posts.some((p) => p.startsWith("card[")), "an on method isn't written");
  const st = memStore(), day = new Date("2026-12-22T10:00:00Z");
  assert(await ensurePaymentMethodsDaily(env, st, f, day));
  assertEquals(await ensurePaymentMethodsDaily(env, st, f, day), null, "once a day");
  assertEquals((await ensurePaymentMethods(() => undefined, f)).config, null, "no key, no calls");
});

Deno.test("the $149 license price: made once, at the approved amount only when there is none; one that exists is never touched", async () => {
  const env = envOf({ STRIPE_SECRET_KEY: "sk_live_x" }), none = fakeStripe({ prices: LIVE.filter((p) => p.lookup_key !== "placetta_license_on_approval") });
  assertEquals(await verifiedSimplePrice("license", env, none.f), null, "today: no license can be charged");
  assertEquals(await ensureLicensePrice(env, none.f), "created");
  const made = none.calls.find((c) => c.method === "POST" && c.path === "prices")!.body!;
  assertEquals([made.unit_amount, made.currency, made.lookup_key, made["product_data[statement_descriptor]"], made["recurring[interval]"]], ["14900", "usd", "placetta_license_on_approval", CARD_NAME, undefined]);
  assertEquals(await verifiedSimplePrice("license", env, none.f), "price_made");
  assertEquals(await ensureLicensePrice(env, none.f), "found", "and only once");
  const had = fakeStripe({ prices: LIVE });
  assertEquals(await ensureLicensePrice(env, had.f), "found");
  assertEquals(await ensureLicensePrice(envOf({ STRIPE_SECRET_KEY: "sk", [SIMPLE_PRICE_ENV.license.env]: "price_hand" }), had.f), "env");
  assertEquals(await ensureLicensePrice(envOf({}), had.f), "no_key");
  assert(!had.calls.some((c) => c.method === "POST"));
});

Deno.test("a buyer's card statement says PLACETTA: a product with no words of its own gets them, one with words keeps them", async () => {
  const products: Record<string, { statement_descriptor: string | null }> = { prod_plan: { statement_descriptor: null }, prod_other: { statement_descriptor: "MY OWN WORDS" } }, posts: string[] = [];
  const f = (async (url: string | URL, init?: RequestInit) => {
    const u = new URL(String(url)), path = u.pathname.replace("/v1/", "");
    if (path === "prices") { const lk = u.searchParams.get("lookup_keys[]")!; return new Response(JSON.stringify({ data: [{ id: "price_" + lk, lookup_key: lk, product: lk.startsWith("placetta_store_plan") ? "prod_plan" : "prod_other" }] })); }
    const id = path.slice("products/".length);
    if (init?.method === "POST") { posts.push(`${id} ${decodeURIComponent(String(init.body))}`); products[id].statement_descriptor = CARD_NAME; }
    return new Response(JSON.stringify(products[id]));
  }) as typeof fetch;
  const env = envOf({ STRIPE_SECRET_KEY: "sk_live_x" });
  assertEquals((await ensureCardNames(env, f)).length, 1);
  assertEquals(posts, ["prod_plan statement_descriptor=PLACETTA"]);
  assertEquals(await ensureCardNames(env, f), [], "a second look changes nothing");
});

/** Stripe's checkout, refusing what `no` says of the parameters. */
const till = (no: (p: Record<string, string>, version: string) => string | number | null) => {
  const tries: { p: Record<string, string>; version: string; idem: string | null }[] = [];
  const f = (async (_u: string, init?: RequestInit) => {
    const h = init!.headers as Record<string, string>, p = Object.fromEntries(new URLSearchParams(String(init!.body)));
    tries.push({ p, version: h["Stripe-Version"], idem: h["Idempotency-Key"] ?? null });
    const r = no(p, h["Stripe-Version"]);
    if (typeof r === "number") return new Response(JSON.stringify({ error: { message: "down" } }), { status: r });
    return r ? new Response(JSON.stringify({ error: { message: r } }), { status: 400 }) : new Response(JSON.stringify({ id: "cs_1", url: "https://checkout.stripe.com/c/pay/cs_1" }));
  }) as typeof fetch;
  return { s: client(envOf({ STRIPE_SECRET_KEY: "sk" }), f), tries };
};

Deno.test("Stripe's page says Placetta, never another business's name; whatever Stripe refuses about the look, the sale goes on", async () => {
  const pay = { mode: "payment", "line_items[0][price]": "price_p" }, sub = { mode: "subscription", "line_items[0][price]": "price_m" };
  const good = till(() => null);
  assertEquals((await openCheckout(good.s, pay, "k")).url, "https://checkout.stripe.com/c/pay/cs_1");
  assertEquals(good.tries.length, 1);
  assertEquals([good.tries[0].version, good.tries[0].p["branding_settings[display_name]"], good.tries[0].p["payment_intent_data[statement_descriptor_suffix]"]], [HOSTED_VERSION, "Placetta", "PLACETTA"]);
  assert(BRANDING["branding_settings[icon][url]"].startsWith("https://www.placetta.com/"));
  // a subscription can't carry the card's words, and keeps the billing every one before it has
  const h = hostedParams(sub);
  assert(!("payment_intent_data[statement_descriptor_suffix]" in h));
  assertEquals(h["subscription_data[billing_mode][type]"], "classic");
  // refused with the extra, then with the branding: the plain checkout still opens, each try under its own key
  const picky = till((p) => p["payment_method_options[wechat_pay][client]"] ? "no WeChat" : p["branding_settings[display_name]"] ? "no branding" : null);
  assertEquals((await openCheckout(picky.s, pay, "k", { "payment_method_options[wechat_pay][client]": "web" })).id, "cs_1");
  assertEquals(picky.tries.map((t) => t.idem), ["k-x", "k-b", "k"]);
  assertEquals(picky.tries[2].version, VERSION);
  assertEquals(picky.tries[2].p, pay);
  // an outage isn't a refusal: said at once, never tried three times
  const down = till(() => 500);
  await openCheckout(down.s, pay, "k").then(() => assert(false, "it opened"), (e) => assertEquals((e as { status?: number }).status, 500));
  assertEquals(down.tries.length, 1);
  // refused every way: the last reason is the caller's
  const never = till(() => "No such price");
  await openCheckout(never.s, pay, "k").then(() => assert(false, "it opened"), (e) => assertEquals((e as Error).message, "No such price"));
  assertEquals(never.tries.length, 2);
});

Deno.test("no function opens Stripe's page any other way: a checkout added next month says Placetta too", () => {
  // two sessions wrote checkouts on the same evening; the second was "Faramir" again (docs/LESSONS.md, 2026-12-24)
  const root = new URL("../", import.meta.url), own: string[] = [];
  const walk = (u: URL) => { for (const e of Deno.readDirSync(u)) { if (e.isDirectory) walk(new URL(`${e.name}/`, u)); else if (/\.ts$/.test(e.name) && !/[._]test\.ts$/.test(e.name)) {
    const src = Deno.readTextFileSync(new URL(e.name, u)); for (const m of src.matchAll(/(?:post|stripe)\(\s*["'`]checkout\/sessions["'`]\s*,\s*([^\n]{0,40})/g)) own.push(`${e.name}: ${m[1]}`); } } };
  walk(root);
  // openCheckout itself, and the two wallet sheets drawn on our own pages (/visas, /start), which have no Stripe page to name
  assertEquals(own.map((x) => x.split(":")[0]).sort(), ["index.ts", "index.ts", "stripe_catalog.ts"]);
  assert(own.filter((x) => x.startsWith("index.ts")).every((x) => /ExpressParams\(/.test(x)), JSON.stringify(own));
});
