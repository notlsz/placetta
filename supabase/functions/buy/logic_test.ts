import { assert, assertEquals, assertStringIncludes } from "jsr:@std/assert@1";
import { finishedStart, lineOf, openAt, REFUSALS, SESSION, startCheckoutParams, startEmail, startExpressParams, startFromSession, startOrder, type StartOrder } from "./logic.ts";
import { recordStart } from "./record.ts";
import { applySubscription, type Db } from "../_shared/stripe_apply.ts";
import { planChargeUsd, planCheckoutText, planTerms, SIMPLE } from "../../../src/pricing.ts";

const NOW = new Date("2026-12-23T18:00:00Z");
const ok = (b: Record<string, unknown>) => { const o = startOrder({ stores: 1, renewal_consent: true, ...b }, NOW); if ("error" in o) throw new Error(o.error); return o as StartOrder; };
const why = (b: Record<string, unknown>) => { const o = startOrder({ stores: 1, renewal_consent: true, ...b }, NOW); return "error" in o ? o.error : ""; };

Deno.test("an order: stores, billing and the ticked box; the page never names a price", () => {
  assertEquals(ok({ stores: 3, interval: "month", line: "  Milk tea   shop in Los Angeles ", lang: "zh", usd: 1, price: "price_mine" }),
    { stores: 3, interval: "month", line: "Milk tea shop in Los Angeles", lang: "zh", consentAt: NOW.toISOString(), track: {} });
  assertEquals(ok({}).interval, "year");
  for (const stores of [0, -1, 1.5, 51, "x", null, undefined, Infinity]) assertStringIncludes(why({ stores }), "1 to 50 stores");
  assertEquals(why({ interval: "week" }), "Choose yearly or monthly.");
  for (const renewal_consent of [undefined, false, "true", 1]) assertEquals(why({ renewal_consent }), "Agree to the renewal terms first.");
  // an email that is sent can't be corrected on Stripe's page, so none ever goes, whatever the page sends
  assertEquals(startCheckoutParams(ok({ email: "mei@gmail.con" }), "price_1", "https://placetta.com").customer_email, undefined);
  assertEquals(ok({ sid: "abcdef12-3456", vid: "<script>", src: "google.com/referral\n<b>" }).track, { pl_sid: "abcdef12-3456", pl_src: "google.com/referralb" });
  assertEquals(lineOf("Tea <b>shop</b>\r\nBcc: x@y.z in LA"), "Tea b shop /b Bcc: x@y.z in LA");
  assertEquals(lineOf("x".repeat(400)).length, 160);
});

Deno.test("the checkout: the approved price, one unit a store, the terms they agreed to, and no other charge", () => {
  for (const interval of ["year", "month"] as const) for (const stores of [1, 2, 12]) for (const lang of ["en", "zh"] as const) {
    const o = ok({ stores, interval, lang, line: "Bakery in Houston" }), p = startCheckoutParams(o, "price_ok", "https://www.placetta.com");
    assertEquals([p.mode, p["line_items[0][price]"], p["line_items[0][quantity]"]], ["subscription", "price_ok", String(stores)]);
    assert(!Object.keys(p).some((k) => /line_items\[1\]|discount|promotion|price_data|unit_amount|trial/.test(k)));
    assertEquals(p["metadata[renewal_terms]"], planTerms(interval, stores).en);
    assertEquals(p["custom_text[submit][message]"], planCheckoutText(interval, stores)[lang]);
    assertEquals(p["metadata[renewal_consent]"], NOW.toISOString());
    assertEquals(p["metadata[kind]"], "store_start"); assertEquals(p["subscription_data[metadata][kind]"], "store_start");
    assertEquals(p["metadata[term_years]"], interval === "year" ? "1" : undefined);
    assertEquals(p.success_url, "https://www.placetta.com/app/?paid={CHECKOUT_SESSION_ID}");
    assert(!("metadata[workspace_id]" in p) && !("subscription_data[metadata][workspace_id]" in p));   // no workspace yet: nobody can name one
    const w = startExpressParams(o, "price_ok", "https://www.placetta.com");
    assertEquals([w.ui_mode, w.return_url, w["line_items[0][price]"], w["metadata[renewal_terms]"]], ["elements", p.success_url, "price_ok", p["metadata[renewal_terms]"]]);
    for (const k of ["success_url", "cancel_url", "custom_text[submit][message]", "locale"]) assert(!(k in w));
  }
});

const paid = { id: "cs_test_abcdefgh12", mode: "subscription", status: "complete", payment_status: "paid", subscription: "sub_1", customer: { id: "cus_1" }, amount_total: 357600,
  customer_details: { email: "Mei@Example.com" }, metadata: { kind: "store_start", stores: "2", interval: "year", line: "Milk tea shop in Los Angeles", lang: "en" } };
Deno.test("a session counts only when it's ours and paid", () => {
  assertEquals(startFromSession(paid), { session: "cs_test_abcdefgh12", subscription: "sub_1", customer: "cus_1", email: "mei@example.com", stores: 2, interval: "year", line: "Milk tea shop in Los Angeles", lang: "en", cents: 357600 });
  assertEquals(startFromSession({ ...paid, subscription: { id: "sub_2" } })?.subscription, "sub_2");
  // a bank debit still on its way: known, for the screen after paying, and not a payment yet
  const coming = { ...paid, payment_status: "unpaid" };
  assertEquals([startFromSession(coming), finishedStart(coming)?.email, finishedStart(coming)?.line], [null, "mei@example.com", "Milk tea shop in Los Angeles"]);
  assertEquals(finishedStart({ ...coming, subscription: null }), null);
  for (const bad of [{ payment_status: "unpaid" }, { mode: "payment" }, { subscription: null }, { metadata: { ...paid.metadata, kind: "visa" } }, { metadata: { ...paid.metadata, stores: "0" } }, { metadata: null }]) assertEquals(startFromSession({ ...paid, ...bad }), null);
  assert(SESSION.test(paid.id) && !SESSION.test("cs_test_x'; drop") && !SESSION.test("sub_1"));
});

Deno.test("the payer hears once: the way in, what was paid, the renewal terms and how to cancel", async () => {
  const p = startFromSession(paid)!, sent: { to: string[]; subject: string; text: string }[] = [], calls: string[] = [];
  const env = (k: string) => ({ RESEND_API_KEY: "re_x", MAIL_FROM: "Placetta <hi@placetta.com>", SITE_ORIGIN: "https://www.placetta.com" } as Record<string, string>)[k];
  const f = ((_: unknown, i: RequestInit) => { sent.push(JSON.parse(String(i.body))); return Promise.resolve(new Response('{"id":"1"}', { status: 200 })); }) as unknown as typeof fetch;
  let created = true;
  const db = { rpc: (fn: string) => { calls.push(fn); const data = { created }; created = false; return Promise.resolve({ data, error: null }); } };
  assertEquals(await recordStart(db, env, p, f), true); assertEquals(await recordStart(db, env, p, f), false);
  assertEquals(calls, ["store_start_record", "store_start_record"]); assertEquals(sent.length, 2);   // the payer and the team, once each
  assertEquals(sent[0].to, ["mei@example.com"]);
  for (const x of [openAt(p.session, "https://www.placetta.com"), "2 stores, $3,576 a year", planTerms("year", 2).en, "Milk tea shop in Los Angeles", `$${SIMPLE.licenseOnApprovalUsd}`]) assertStringIncludes(sent[0].text, x);
  const zh = startEmail({ ...p, lang: "zh" }, "https://www.placetta.com");
  assertStringIncludes(zh.text, planTerms("year", 2).zh); assert(!/[—–•·]/.test(sent[0].text + zh.text + sent[0].subject));
  assertStringIncludes(zh.text, planChargeUsd("year", 2).toLocaleString("en-US"));
});

Deno.test("a plan nobody has opened yet: its Stripe events change no workspace, and a cancellation closes it", async () => {
  const rpcs: string[] = [], db = { rpc: (fn: string) => { rpcs.push(fn); return Promise.resolve({ data: null, error: null }); }, insert: () => { throw new Error("nothing to write"); }, billing: () => { throw new Error("no workspace to read"); }, wsOfSubscription: () => Promise.resolve(null) } as unknown as Db;
  const sub = { id: "sub_1", status: "active", metadata: { kind: "store_start" }, items: { data: [] } }, none = () => undefined;
  assertEquals(await applySubscription(db, sub, "customer.subscription.created", NOW.toISOString(), none), false); assertEquals(rpcs, []);
  assertEquals(await applySubscription(db, sub, "customer.subscription.deleted", NOW.toISOString(), none), false); assertEquals(rpcs, ["store_start_ended"]);
});

Deno.test("every refusal says what happened, in both languages", () => {
  for (const [k, r] of Object.entries(REFUSALS)) { assert(r.en.length > 10 && /[一-鿿]/.test(r.zh) && r.status >= 400, k); assert(!/[—–•·]/.test(r.en + r.zh)); }
});
