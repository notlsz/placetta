import { assert, assertEquals } from "jsr:@std/assert@1";
import { openNow, renewalChecks, renewalDetails, SERVICES } from "../../../src/services/sell.ts";
import { detailEmails, paidEmails, serviceCheckoutParams, serviceFromSession, serviceOrder, serviceRef } from "./order.ts";
import { recordService } from "./record.ts";

const S = SERVICES["fda-food-renewal"], day = new Date("2026-12-23T12:00:00Z");
const facility = { name: "Lotus Foods Co.", address: "88 Harbor Road, Oakland, CA 94607", number: "12345678901", duns: "123456789" };
const given = { contact: "Mei Chen", email: "mei@lotus.example", phone: "", authorized: true, facilities: [facility] };

Deno.test("the price is the published renewal, and orders stop before the FDA's own deadline", () => {
  assertEquals(S.usd, 99);
  assert(Date.parse(S.ordersUntil) < Date.parse(S.deadline));
  // 11:59 PM on December 31 in New York
  assertEquals(new Date(S.deadline).toLocaleString("en-US", { timeZone: "America/New_York" }), "12/31/2026, 11:59:00 PM");
  assert(openNow(S, day) && !openNow(S, new Date("2026-12-31T17:00:01Z")));
  assert("error" in serviceOrder({ service: S.id }, new Date("2027-01-02T00:00:00Z")), "no order is taken once it can't be submitted in time");
});

Deno.test("an order: checked here, never the page's word for what it costs", () => {
  const o = serviceOrder({ service: S.id, qty: 3, usd: 1, price: 1, lang: "zh", sid: "abcdefgh1", src: "direct" }, day);
  assert(!("error" in o));
  const p = serviceCheckoutParams(o, "https://www.placetta.com");
  assertEquals([p["line_items[0][price_data][unit_amount]"], p["line_items[0][quantity]"], p["metadata[usd]"], p["metadata[kind]"], p["metadata[pl_sid]"]], ["9900", "3", "297", "service", "abcdefgh1"]);
  for (const bad of [{ service: "x" }, { service: "constructor" }, { service: S.id, qty: 0 }, { service: S.id, qty: 1.5 }, { service: S.id, qty: 21 }, { service: S.id, qty: "many" }]) assert("error" in serviceOrder(bad, day), JSON.stringify(bad));
});

Deno.test("the payment page says the FDA charges nothing and that Placetta isn't the FDA, in both languages", () => {
  for (const lang of ["en", "zh"] as const) {
    const o = serviceOrder({ service: S.id, lang }, day); assert(!("error" in o));
    const p = serviceCheckoutParams(o, "https://www.placetta.com"), said = p["line_items[0][price_data][product_data][description]"] + p["custom_text[submit][message]"];
    assert(lang === "en" ? /FDA charges nothing/.test(said) && /not the FDA/.test(said) && /free, on the FDA's site/.test(said) : /FDA 对续期不收任何费用/.test(said) && /不是 FDA/.test(said) && /免费自行办理/.test(said));
  }
});

Deno.test("an order is recorded only when it was paid, in dollars, at its price", () => {
  const paid = { id: "cs_live_abcdefghijkl", payment_status: "paid", amount_total: 9900, currency: "usd", metadata: { kind: "service", service: S.id, qty: "1", lang: "en" }, customer_details: { email: "a@b.test" } };
  assertEquals(serviceFromSession(paid)?.email, "a@b.test");
  for (const x of [{ payment_status: "unpaid" }, { amount_total: 100 }, { currency: "eur" }, { metadata: { ...paid.metadata, kind: "visa" } }, { metadata: { ...paid.metadata, qty: "2" } }, { metadata: { ...paid.metadata, service: "other" } }]) assertEquals(serviceFromSession({ ...paid, ...x }), null, JSON.stringify(x));
});

Deno.test("the buyer and the team are written to once, whoever records it first", async () => {
  const sent: { to: string[]; subject: string }[] = []; let made = true;
  const db = { rpc: (_fn: string, _a: Record<string, unknown>) => Promise.resolve({ data: { ref: "PS-AAAA-BBBB", created: made }, error: null }) };
  const env = (k: string) => ({ RESEND_API_KEY: "re_x", MAIL_FROM: "Placetta <orders@placetta.com>" } as Record<string, string>)[k];
  const f = ((_u: string, i: { body: string }) => { sent.push(JSON.parse(i.body)); return Promise.resolve(new Response("{\"id\":\"1\"}", { status: 200 })); }) as unknown as typeof fetch;
  const v = { session: "cs_live_abcdefghijkl", cents: 9900, service: S, qty: 1, email: "a@b.test", lang: "en" as const };
  await recordService(db, env, v, f); assertEquals(sent.length, 2);
  made = false; await recordService(db, env, v, f); assertEquals(sent.length, 2);
  assert(/^PS-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(serviceRef()));
  assert(/isn't connected with the FDA/.test(paidEmails(v, "PS-AAAA-BBBB", "https://www.placetta.com").buyer.text));
});

Deno.test("the facilities: half-right numbers and secrets are refused, a missing number is said first", () => {
  const ok = renewalDetails(given, 1); assert(!("error" in ok), JSON.stringify(ok));
  const bad = (x: Record<string, unknown>, f: Record<string, unknown> = {}) => "error" in renewalDetails({ ...given, facilities: [{ ...facility, ...f }], ...x }, 1);
  assert(bad({ authorized: false }) && bad({ email: "mei@lotus" }) && bad({ contact: " " }) && bad({ facilities: [] }) && bad({ facilities: [facility, facility] }));
  assert(bad({}, { number: "123" }) && bad({}, { duns: "12-345" }) && bad({}, { name: "" }) && bad({}, { address: "Oakland" }) && bad({}, { changed: "my password is hunter22" }) && bad({}, { agent: "PIN: 88123456" }) && bad({}, { changed: "密码：abc12345" }));
  const late = renewalDetails({ ...given, facilities: [{ ...facility, number: "", duns: "", foreign: true }] }, 1); assert(!("error" in late));
  const c = renewalChecks(late.details);
  assertEquals(c.map((x) => x.level), ["stop", "stop", "stop"]);
  assert(/DUNS/.test(c[0].en) && c.every((x) => x.zh.length > 5));
  const m = detailEmails(late.details, "PS-AAAA-BBBB", "zh");
  assert(/STOP/.test(m.team.text) && /请勿通过邮件发送密码/.test(m.buyer.text));
});
