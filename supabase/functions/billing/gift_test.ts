import { assert, assertEquals } from "jsr:@std/assert@1";
import { GIFT_CODE, giftCheckoutParams, giftCode, giftCreditParams, giftFromSession, giftOrder, normalizeCode } from "./gift.ts";
import { GIFT } from "../../../src/rewards.ts";

Deno.test("a gift card's code: readable, well spread, and typed back however it is written", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 2000; i++) { const c = giftCode(); assert(GIFT_CODE.test(c), c); seen.add(c); }
  assertEquals(seen.size, 2000);
  assert(![...seen].join("").replace(/PLCT/g, "").match(/[01OIL]/), "no 0, 1, O, I or L");
  const c = giftCode();
  assertEquals(normalizeCode(c.toLowerCase().replace(/-/g, " ")), c);
  assertEquals(normalizeCode(c.replace("PLCT-", "")), c);
  assertEquals([normalizeCode("PLCT-AAAA-AAAA-AAA"), normalizeCode("PLCT-0000-AAAA-AAAA"), normalizeCode(null)], [null, null, null]);
});

Deno.test("an order: only amounts and designs the page offers; names and the message as short plain text", () => {
  for (const usd of [...GIFT.amountsUsd, GIFT.minUsd, GIFT.maxUsd, 37]) assert(!("error" in giftOrder({ usd, design: "travel" })), String(usd));
  for (const usd of [GIFT.minUsd - 1, GIFT.maxUsd + 1, 25.5, "100", NaN, -50]) assert("error" in giftOrder({ usd, design: "travel" }), String(usd));
  assert("error" in giftOrder({ usd: 100, design: "nope" }));
  assert("error" in giftOrder({ usd: 100, design: "open", email: "not an email" }));
  const o = giftOrder({ usd: 100, design: "open", to: "  Mei <script>  ", message: "x".repeat(500) });
  assert(!("error" in o) && o.to === "Mei script" && o.message.length === 240, JSON.stringify(o));
});

Deno.test("its Checkout: one line at the amount ordered, marked a gift, back to the thank-you page with the session", () => {
  const o = giftOrder({ usd: 250, design: "thanks", to: "Mei", from: "Jimmy", message: "Congrats on the store", email: "a@b.co" });
  assert(!("error" in o));
  const p = giftCheckoutParams(o, "https://www.placetta.com");
  assertEquals([p.mode, p["line_items[0][price_data][unit_amount]"], p["line_items[0][price_data][currency]"], p["metadata[kind]"], p["metadata[usd]"], p.customer_email],
    ["payment", "25000", "usd", "gift", "250", "a@b.co"]);
  assert(p.success_url.endsWith("/giftcards-thanks.html?session_id={CHECKOUT_SESSION_ID}"));
  assert(p["line_items[0][price_data][product_data][name]"] === "Placetta Gift Card, $250");
  assert(!Object.keys(p).some((k) => k.startsWith("line_items[1]") || k.startsWith("discounts")));
});

Deno.test("issued only for a paid gift whose charge matches its order", () => {
  const ok = { id: "cs_1", payment_status: "paid", amount_total: 10000, currency: "usd", metadata: { kind: "gift", usd: "100", design: "open", to: "Mei" }, customer_details: { email: "a@b.co" } };
  assertEquals(giftFromSession(ok)?.cents, 10000);
  assertEquals(giftFromSession({ ...ok, payment_status: "unpaid" }), null);
  assertEquals(giftFromSession({ ...ok, amount_total: 9000 }), null);
  assertEquals(giftFromSession({ ...ok, currency: "eur" }), null);
  assertEquals(giftFromSession({ ...ok, metadata: { kind: "pack", usd: "100" } }), null);
});

Deno.test("redeemed as credit: a negative balance transaction, in dollars' cents, naming only the code's last four", () => {
  const p = giftCreditParams(10000, "PLCT-ABCD-EFGH-JKMN", "ws1");
  assertEquals([p.amount, p.currency, p.description], ["-10000", "usd", "Placetta Gift Card JKMN"]);
});
