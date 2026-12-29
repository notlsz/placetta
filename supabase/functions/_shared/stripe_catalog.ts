// Placetta's price list in Stripe, found by lookup key so the only secret Stripe needs is STRIPE_SECRET_KEY.
// A STRIPE_PRICE_* secret, when set, still wins (tests and any hand-made price). Otherwise the price is the active one
// with its lookup key. The code makes one price, the $149 license (ensureLicensePrice, the founder's yes of 2026-12-23);
// the founder creates the rest in Stripe, and billing charges one only when Stripe's amount, currency and interval are
// exactly the approved ones (src/pricing.ts).
// The webhook endpoint is made by the code (ensureWebhook), and its signing secret kept in public.stripe_config
// (service role only). billingHealth says whether all of it is in place, for staff and the monitor's daily run.
import { LEGACY_LOOKUPS, SIMPLE_PRICE_ENV, type SimpleItem, stripePriceMatches } from "../../../src/pricing.ts";

/** The legacy items (before the simple model) keep their names so older subscriptions are still recognized, but
 *  priceId refuses them: they are never offered or charged. pack is current ($49). */
export type Item = "entry" | "essentials" | "pro" | "retail" | "food" | "guarantee" | "pack";
type Def = { env: string; lookup: string; cents: number; legacy?: true };

export const CATALOG: Record<Item, Def> = {
  entry: { env: "STRIPE_PRICE_ENTRY", lookup: "placetta_entry", cents: 29900, legacy: true },
  essentials: { env: "STRIPE_PRICE_LOCATION", lookup: "placetta_essentials_year", cents: 178800, legacy: true },
  pro: { env: "STRIPE_PRICE_LOCATION_PRO", lookup: "placetta_pro_year", cents: 358800, legacy: true },
  retail: { env: "STRIPE_PRICE_OPENING", lookup: "placetta_opening_retail", cents: 350000, legacy: true },
  food: { env: "STRIPE_PRICE_OPENING_FOOD", lookup: "placetta_opening_food", cents: 650000, legacy: true },
  guarantee: { env: "STRIPE_PRICE_GUARANTEE", lookup: "placetta_guarantee", cents: 250000, legacy: true },
  pack: { env: "STRIPE_PRICE_PACK", lookup: "placetta_odelia_pack", cents: 4900 },
};

/** Every event the app relies on (supabase/functions/stripe-webhook/handler.ts). async_payment_succeeded: a checkout
 *  paid by a delayed method (a bank debit) completes unpaid and is fulfilled only when this arrives; _failed lets its
 *  charge go. ensureWebhook brings an endpoint Placetta made up to this list; one made by hand needs them added. */
export const WEBHOOK_EVENTS = [
  "checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.async_payment_failed",
  "customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted",
  "invoice.paid", "invoice.payment_failed", "charge.refunded",
  // a bank took a visa order's payment back: the order is held and a person told (stripe-webhook/handler.ts)
  "charge.dispute.created",
  // someone who opened Stripe's page and didn't pay: counted (stripe-webhook/index.ts left), so the last step before a
  // payment is measured too. It is also the one event that needs no payment, so it proves the endpoint and its secret
  "checkout.session.expired",
];
export const VERSION = "2025-03-31.basil";

/* What a buyer sees on Stripe's own page (docs/LESSONS.md, 2026-12-24). The Stripe account belongs to another business
   name, so until 2026-12-24 everyone who pressed Pay on placetta.com landed on a page that said "Faramir" beside a blank
   shop icon, and the charge would have read "JIMMY L" on their card. Each hosted checkout now carries Placetta's own name,
   icon, colour and corners (branding_settings, from API version 2025-09-30.clover), and each card charge its name
   (statement_descriptor_suffix; a subscription takes its product's, ensureCardNames below). A session drawn by our own
   page (ui_mode elements) has no Stripe page to name: Stripe refuses the branding there, so it only gets the card name. */
export const HOSTED_VERSION = "2025-09-30.clover";
export const CARD_NAME = "PLACETTA";
export const BRANDING: Record<string, string> = {
  "branding_settings[display_name]": "Placetta",
  "branding_settings[icon][type]": "url", "branding_settings[icon][url]": "https://www.placetta.com/icon-512.png",
  "branding_settings[button_color]": "#1f2a37", "branding_settings[background_color]": "#ffffff",
  "branding_settings[border_style]": "rounded", "branding_settings[font_family]": "inter",
};
/** A checkout's parameters with what the buyer's card statement says. Only a one-time payment takes it here. */
export const cardNamed = (p: Record<string, string>): Record<string, string> =>
  p.mode === "payment" ? { ...p, "payment_intent_data[statement_descriptor_suffix]": CARD_NAME } : p;
/** The same checkout on Stripe's page as Placetta's own. From HOSTED_VERSION a subscription bills in Stripe's newer
 *  "flexible" way unless it says otherwise; ours stay as every one before them (classic), so nothing about money moves. */
export const hostedParams = (p: Record<string, string>): Record<string, string> => ({
  ...cardNamed(p), ...BRANDING, ...(p.mode === "subscription" ? { "subscription_data[billing_mode][type]": "classic" } : {}),
});
type Poster = { post(path: string, params: Record<string, string>, idem?: string, version?: string): Promise<Record<string, unknown>> };
/** Opens a hosted checkout. Tried as Placetta's page with `extra` (WeChat Pay's web client), then without it, then as it
 *  was before any of this: whatever Stripe refuses about how the page looks, the sale is never lost to it. Only a refusal
 *  (a 400) is tried again; an outage is the caller's to report. Each try has its own idempotency key, since Stripe
 *  refuses one key with two sets of parameters. */
export async function openCheckout(s: Poster, p: Record<string, string>, idem?: string, extra?: Record<string, string>): Promise<{ id: string; url: string; client_secret?: string }> {
  const tries: [Record<string, string>, string | undefined, string | undefined][] = [
    ...(extra ? [[{ ...hostedParams(p), ...extra }, idem && `${idem}-x`, HOSTED_VERSION] as [Record<string, string>, string | undefined, string]] : []),
    [hostedParams(p), idem && `${idem}-b`, HOSTED_VERSION], [p, idem, undefined]];
  let last: unknown;
  for (const [params, key, version] of tries) {
    try { return await s.post("checkout/sessions", params, key, version) as { id: string; url: string }; }
    catch (e) {
      if ((e as { status?: number }).status !== 400) throw e;
      last = e; console.error("stripe: checkout refused, trying it plainer:", (e as Error).message.slice(0, 200));
    }
  }
  throw last;
}
/** Single-use cards (_shared/issuing.ts) are on only with STRIPE_ISSUING_ON=1 (or the older STRIPE_ISSUING=on); then the
 *  webhook also needs these (the authorization request goes to the real-time endpoint set in Stripe's Issuing settings,
 *  this same function): an approved authorization freezes its card, a settled transaction is reconciled. */
export const ISSUING_EVENTS = ["issuing_authorization.created", "issuing_transaction.created"];
export const issuingOn = (env: (k: string) => string | undefined) =>
  ["1", "on", "true"].includes((env("STRIPE_ISSUING_ON") ?? "").trim().toLowerCase()) || env("STRIPE_ISSUING") === "on";

type Env = (k: string) => string | undefined;
type Fetch = typeof fetch;

export function client(env: Env, f: Fetch = fetch) {
  const key = () => env("STRIPE_SECRET_KEY") ?? "";
  const headers = (extra: Record<string, string> = {}) => ({ Authorization: `Bearer ${key()}`, "Stripe-Version": VERSION, ...extra });
  async function get(path: string) {
    const r = await f(`https://api.stripe.com/v1/${path}`, { headers: headers() });
    const d = await r.json();
    if (!r.ok) throw Object.assign(new Error(d?.error?.message ?? "Stripe error"), { status: r.status });
    return d;
  }
  async function post(path: string, params: Record<string, string>, idem?: string, version?: string) {
    const r = await f(`https://api.stripe.com/v1/${path}`, { method: "POST", headers: headers({ "Content-Type": "application/x-www-form-urlencoded", ...(idem ? { "Idempotency-Key": idem } : {}), ...(version ? { "Stripe-Version": version } : {}) }), body: new URLSearchParams(params) });
    const d = await r.json();
    if (!r.ok) throw Object.assign(new Error(d?.error?.message ?? "Stripe error"), { status: r.status });
    return d;
  }
  async function del(path: string) {
    const r = await f(`https://api.stripe.com/v1/${path}`, { method: "DELETE", headers: headers() });
    if (!r.ok) throw new Error((await r.json())?.error?.message ?? "Stripe error");
  }
  return { get, post, del };
}

export type StripePrice = { id: string; lookup_key?: string | null; unit_amount?: number | null; currency?: string | null; active?: boolean; recurring?: { interval?: string | null; interval_count?: number | null } | null };

/** The active price with this lookup key, or undefined. */
export async function findByLookup(lookup: string, env: Env, f: Fetch = fetch): Promise<StripePrice | undefined> {
  if (!env("STRIPE_SECRET_KEY")) return undefined;
  const found = await client(env, f).get(`prices?active=true&limit=1&lookup_keys[]=${encodeURIComponent(lookup)}`);
  return (found?.data?.[0] as StripePrice | undefined) ?? undefined;
}

const memo = new Map<string, string>();
/** The Stripe price id for a current item: its secret, else the active price with its lookup key. Never made; never a
 *  legacy item. Undefined when it isn't there (or there is no Stripe key). */
export async function priceId(item: Item, env: Env, f: Fetch = fetch): Promise<string | undefined> {
  const d = CATALOG[item];
  if (d.legacy) return undefined;
  const set = env(d.env);
  if (set) return set;
  if (!env("STRIPE_SECRET_KEY")) return undefined;
  const hit = memo.get(d.lookup);
  if (hit) return hit;
  const id = (await findByLookup(d.lookup, env, f))?.id;
  if (id) memo.set(d.lookup, id);
  return id;
}

/** A simple-model price, from its env var or its lookup key, only when Stripe has exactly the approved amount, currency
 *  and interval; else null (the team quotes it and nothing is charged). */
export async function verifiedSimplePrice(item: SimpleItem, env: Env, f: Fetch = fetch): Promise<string | null> {
  const d = SIMPLE_PRICE_ENV[item];
  if (!env("STRIPE_SECRET_KEY")) return null;
  const s = client(env, f);
  const id = env(d.env);
  const p = (id ? await s.get(`prices/${encodeURIComponent(id)}`) : await findByLookup(d.lookup, env, f)) as StripePrice | undefined;
  if (!p) return null;
  if (stripePriceMatches(p, { cents: d.cents, interval: d.interval })) return p.id;
  console.error("billing: price differs from the approved list", d.env, d.lookup);
  return null;
}

/** The price of a new license ($149, charged on the agency's decision), made in Stripe by the code, once: the founder said
 *  yes to it on 2026-12-23. It is the one price the code makes, because without it nothing Placetta mainly sells could be
 *  bought (every license fell back to "the team sends you a quote"). Exactly the approved amount and lookup key; one that
 *  exists, active or archived, is never touched (an archived one still holds the key, and Stripe refuses the new one). */
export async function ensureLicensePrice(env: Env, f: Fetch = fetch): Promise<"env" | "found" | "created" | "no_key"> {
  const d = SIMPLE_PRICE_ENV.license;
  if (!env("STRIPE_SECRET_KEY")) return "no_key";
  if (env(d.env)) return "env";
  if (await findByLookup(d.lookup, env, f)) return "found";
  await client(env, f).post("prices", { currency: "usd", unit_amount: String(d.cents), lookup_key: d.lookup, nickname: "A new license, on the agency's decision",
    "product_data[name]": "Placetta license, charged on the agency's decision", "product_data[statement_descriptor]": CARD_NAME, "metadata[placetta]": "1" }, `placetta-price-${d.lookup}-${d.cents}`);
  return "created";
}

/** What a card statement says for the store plan and the rest of the list: a subscription's charge can't carry its own
 *  words, so Stripe takes its product's. Only a product with none gets one; words someone wrote there stay. */
export async function ensureCardNames(env: Env, f: Fetch = fetch): Promise<string[]> {
  const out: string[] = [], s = client(env, f), seen = new Set<string>();
  if (!env("STRIPE_SECRET_KEY")) return out;
  for (const item of Object.keys(SIMPLE_PRICE_ENV) as SimpleItem[]) {
    const d = SIMPLE_PRICE_ENV[item], id = env(d.env);
    const p = (id ? await s.get(`prices/${encodeURIComponent(id)}`) : await findByLookup(d.lookup, env, f)) as { product?: string | { id: string } } | undefined;
    const product = typeof p?.product === "string" ? p.product : p?.product?.id;
    if (!product || seen.has(product)) continue;
    seen.add(product);
    const now = await s.get(`products/${encodeURIComponent(product)}`) as { statement_descriptor?: string | null };
    if (now.statement_descriptor) continue;
    await s.post(`products/${encodeURIComponent(product)}`, { statement_descriptor: CARD_NAME });
    out.push(item);
  }
  return out;
}

/** Which item a Stripe price is: by the configured id, else by its lookup key. */
export function itemOf(price: { id?: string; lookup_key?: string | null } | undefined, env: Env): Item | undefined {
  if (!price) return undefined;
  return (Object.keys(CATALOG) as Item[]).find((k) => (price.id && env(CATALOG[k].env) === price.id) || (price.lookup_key && price.lookup_key === CATALOG[k].lookup));
}

/** Rows of public.stripe_config, read and written with the service role. */
export type Store = { get(key: string): Promise<string | undefined>; set(key: string, value: string): Promise<void> };

/** The webhook signing secret: the env secret, else the stored one. */
export async function webhookSecret(env: Env, store: Store): Promise<string | undefined> {
  return env("STRIPE_WEBHOOK_SECRET") ?? (await store.get("webhook_secret"));
}

type Endpoint = { id: string; url?: string; status?: string; enabled_events?: string[]; metadata?: Record<string, string> };
/** The events the endpoint needs: WEBHOOK_EVENTS, and the single-use cards' once they're on (_shared/issuing.ts). */
export const webhookEvents = (env: Env) => [...WEBHOOK_EVENTS, ...(issuingOn(env) ? ISSUING_EVENTS : [])];
const missingEvents = (e: Endpoint, env: Env) => (e.enabled_events ?? []).includes("*") ? [] : webhookEvents(env).filter((ev) => !(e.enabled_events ?? []).includes(ev));
const eventParams = (env: Env) => Object.fromEntries(webhookEvents(env).map((ev, i) => [`enabled_events[${i}]`, ev]));

/**
 * Make sure Stripe sends every event the app relies on to our webhook. No signing secret yet: make the endpoint and keep
 * its secret. One Placetta made earlier: kept, its events brought up to date, made again if it was deleted in Stripe.
 * An endpoint at our URL that Placetta made but whose secret we lost is replaced; one someone made by hand is left alone
 * (then STRIPE_WEBHOOK_SECRET has to be set, and billing health says whether its events are right).
 */
export async function ensureWebhook(env: Env, store: Store, url: string, f: Fetch = fetch): Promise<"env" | "stored" | "updated" | "created" | "manual"> {
  if (env("STRIPE_WEBHOOK_SECRET")) return "env";
  const s = client(env, f);
  let gone = "";
  if (await store.get("webhook_secret")) {
    const id = await store.get("webhook_endpoint");
    gone = id ?? "";
    if (!id) return "stored";
    let e: Endpoint | null = null;
    try { e = await s.get(`webhook_endpoints/${encodeURIComponent(id)}`); } catch (x) { if ((x as { status?: number }).status !== 404) throw x; }
    if (e && e.url === url) {
      if (!missingEvents(e, env).length && e.status !== "disabled") return "stored";
      await s.post(`webhook_endpoints/${encodeURIComponent(id)}`, { ...eventParams(env), disabled: "false" });
      return "updated";
    }
    // gone (or moved) in Stripe: the stored secret is useless now, so make it again below
  }
  const list = await s.get("webhook_endpoints?limit=100");
  const ours = (list?.data ?? []).filter((e: Endpoint) => e.url === url) as Endpoint[];
  if (ours.some((e) => e.metadata?.placetta !== "1")) return "manual";
  for (const e of ours) await s.del(`webhook_endpoints/${e.id}`);
  const p: Record<string, string> = { url, "metadata[placetta]": "1", api_version: VERSION, description: "Placetta billing", ...eventParams(env) };
  // the key names what it replaces, so making it again after a deletion isn't answered with the deleted one (Stripe
  // replays an idempotency key's first answer for 24 hours)
  const made = await s.post("webhook_endpoints", p, `placetta-webhook-${url}-${[gone, ...ours.map((e) => e.id)].filter(Boolean).join(",")}-${webhookEvents(env).length}`);
  if (!made?.secret) throw new Error("Stripe made the webhook without a signing secret.");
  await store.set("webhook_secret", made.secret);
  await store.set("webhook_endpoint", made.id);
  return "created";
}

/* The ways customers can pay (the founder, 2026-12-21: Alipay, WeChat Pay and UnionPay for Chinese brands; ACH, bank
   transfers with SWIFT wires and SEPA for companies; Apple Pay and Google Pay; everything paid out in USD). Placetta's
   checkouts list no payment methods, so Stripe shows the ones switched on in the account's default payment method
   configuration that fit each checkout: Alipay and WeChat Pay on one-time payments (not subscriptions), WeChat Pay for
   consumers (visas), bank transfers where the checkout names a customer. On a US account each is charged in USD, the
   customer seeing their own currency where the method shows one, and paid out in USD. UnionPay cards are cards.
   ensurePaymentMethods turns each on, one at a time, so a method the account can't have yet (Stripe reviews Alipay and
   WeChat Pay) doesn't stop the others; it changes nothing that is already on, and never turns anything off. */
export const PAYMENT_METHODS = ["card", "apple_pay", "google_pay", "link", "alipay", "wechat_pay", "us_bank_account", "customer_balance", "sepa_debit", "ideal", "bancontact"] as const;
export type MethodsResult = { config: string | null; on: string[]; turned_on: string[]; refused: { method: string; why: string }[] };
export async function ensurePaymentMethods(env: Env, f: Fetch = fetch): Promise<MethodsResult> {
  const out: MethodsResult = { config: null, on: [], turned_on: [], refused: [] };
  if (!env("STRIPE_SECRET_KEY")) return out;
  const s = client(env, f);
  let list: { data?: Record<string, unknown>[] } | null = null;
  try { list = await s.get("payment_method_configurations?limit=100"); }
  catch (e) { if ((e as { status?: number }).status === 404) return out; throw e; }
  const cfg = ((list?.data ?? []) as Record<string, unknown>[]).find((c) => c.is_default === true && !c.application && !c.parent) ?? null;
  if (!cfg) return out;
  out.config = String(cfg.id);
  for (const m of PAYMENT_METHODS) {
    const pref = (cfg[m] as { display_preference?: { preference?: string; value?: string } } | undefined)?.display_preference;
    if (pref?.preference === "on" || pref?.value === "on") { out.on.push(m); continue; }
    try {
      await s.post(`payment_method_configurations/${encodeURIComponent(out.config)}`, { [`${m}[display_preference][preference]`]: "on" }, `placetta-pm-${out.config}-${m}-on`);
      out.turned_on.push(m);
    } catch (e) { out.refused.push({ method: m, why: (e as Error).message.slice(0, 160) }); }
  }
  return out;
}
/** At most once a day, and never in a payment's way: any failure is only logged. */
export async function ensurePaymentMethodsDaily(env: Env, store: Store, f: Fetch = fetch, now = new Date()): Promise<MethodsResult | null> {
  const day = now.toISOString().slice(0, 10);
  if ((await store.get("payment_methods_day")) === day) return null;
  try {
    const r = await ensurePaymentMethods(env, f);
    await store.set("payment_methods_day", day);
    if (r.turned_on.length || r.refused.length) console.log("stripe: payment methods", JSON.stringify(r));
    return r;
  } catch (e) { console.error("stripe: payment methods", (e as Error).message.slice(0, 200)); return null; }
}

export type Health = {
  ok: boolean;
  checked_at: string;
  key: { set: boolean; mode: "live" | "test" | null };
  webhook: { exists: boolean; id: string | null; status: string | null; missing_events: string[]; how: string | null; error?: string };
  payment_methods?: MethodsResult;
  /** the $149 license price (ensureLicensePrice) and the products just given a card name (ensureCardNames) */
  license_price?: string; card_names?: string[];
  secret: { stored: boolean; env: boolean };
  prices: { item: SimpleItem; lookup: string; found: boolean; ok: boolean; id: string | null }[];
  legacy_active: string[];
  tax: string;
  problems: string[];
};

/** Is the key set, does the webhook exist with the right events, is the signing secret stored, are the prices found by
 *  lookup key at the approved amounts, and which legacy prices are still active in Stripe (to archive). With
 *  ensure=true it makes or repairs the webhook first (ensureWebhook), and makes the $149 license price if there is none. */
export async function billingHealth(env: Env, store: Store, url: string, o: { f?: Fetch; ensure?: boolean; now?: Date } = {}): Promise<Health> {
  const f = o.f ?? fetch;
  const key = env("STRIPE_SECRET_KEY") ?? "";
  const h: Health = {
    ok: false, checked_at: (o.now ?? new Date()).toISOString(),
    key: { set: !!key, mode: key.startsWith("sk_live_") || key.startsWith("rk_live_") ? "live" : key ? "test" : null },
    webhook: { exists: false, id: null, status: null, missing_events: webhookEvents(env), how: null },
    secret: { stored: false, env: !!env("STRIPE_WEBHOOK_SECRET") }, prices: [], legacy_active: [],
    tax: "Not configured in code: Checkout sessions don't set automatic_tax, so Stripe Tax isn't applied.", problems: [],
  };
  if (!key) { h.problems.push("STRIPE_SECRET_KEY isn't set."); return h; }
  const s = client(env, f);
  if (o.ensure) {
    try { h.webhook.how = await ensureWebhook(env, store, url, f); } catch (e) { h.webhook.error = (e as Error).message.slice(0, 200); h.problems.push("Couldn't make the webhook: " + h.webhook.error); }
  }
  try { h.payment_methods = o.ensure ? await ensurePaymentMethods(env, f) : undefined; if (h.payment_methods?.refused.length) h.problems.push("Stripe refused payment methods: " + h.payment_methods.refused.map((r) => r.method).join(", ") + "."); }
  catch (e) { h.problems.push("Couldn't read the payment methods: " + (e as Error).message.slice(0, 120)); }
  if (o.ensure) {
    try { h.license_price = await ensureLicensePrice(env, f); } catch (e) { h.problems.push("Couldn't make the $149 license price: " + (e as Error).message.slice(0, 120)); }
    try { h.card_names = await ensureCardNames(env, f); } catch (e) { h.problems.push("Couldn't name the card charges: " + (e as Error).message.slice(0, 120)); }
  }
  h.secret.stored = !!(await store.get("webhook_secret"));
  try {
    const list = await s.get("webhook_endpoints?limit=100");
    const e = ((list?.data ?? []) as Endpoint[]).find((x) => x.url === url);
    if (e) h.webhook = { ...h.webhook, exists: true, id: e.id, status: e.status ?? null, missing_events: missingEvents(e, env) };
  } catch (e) { h.problems.push("Couldn't list webhooks: " + (e as Error).message.slice(0, 120)); }
  if (!h.webhook.exists) h.problems.push("No Stripe webhook points at " + url + ".");
  else {
    if (h.webhook.missing_events.length) h.problems.push("The webhook is missing " + h.webhook.missing_events.join(", ") + ".");
    if (h.webhook.status === "disabled") h.problems.push("The webhook is disabled in Stripe.");
  }
  if (!h.secret.stored && !h.secret.env) h.problems.push("No webhook signing secret: neither stored nor STRIPE_WEBHOOK_SECRET.");
  for (const item of Object.keys(SIMPLE_PRICE_ENV) as SimpleItem[]) {
    const d = SIMPLE_PRICE_ENV[item];
    try {
      const id = env(d.env);
      const p = (id ? await s.get(`prices/${encodeURIComponent(id)}`) : await findByLookup(d.lookup, env, f)) as StripePrice | undefined;
      const ok = !!p && stripePriceMatches(p, { cents: d.cents, interval: d.interval });
      h.prices.push({ item, lookup: d.lookup, found: !!p, ok, id: p?.id ?? null });
      if (!ok) h.problems.push(p ? `${d.lookup} differs from the approved ${d.cents / 100} USD${d.interval ? " a " + d.interval : " one time"}.` : `No active price with lookup key ${d.lookup}.`);
    } catch (e) { h.prices.push({ item, lookup: d.lookup, found: false, ok: false, id: null }); h.problems.push(`${d.lookup}: ${(e as Error).message.slice(0, 100)}`); }
  }
  for (const lk of LEGACY_LOOKUPS) {
    try { if (await findByLookup(lk, env, f)) h.legacy_active.push(lk); } catch { /* reported by the prices above if Stripe is down */ }
  }
  h.ok = h.problems.length === 0;
  return h;
}
