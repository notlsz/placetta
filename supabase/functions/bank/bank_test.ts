// deno test supabase/functions/bank/bank_test.ts: what goes to Stripe, on whose account, and that nothing is sent off.
import { assert, assertEquals } from "jsr:@std/assert@1";
Deno.env.set("STRIPE_SECRET_KEY", "sk_test_x");
Deno.env.set("SUPABASE_URL", "http://localhost:54321");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service");
const { partners, stripe } = await import("./index.ts");

Deno.test("Stripe is called form-encoded, on the connected account when asked, with the idempotency key", async () => {
  const seen: { url: string; init: RequestInit }[] = [];
  const f = (async (url: string | URL | Request, init?: RequestInit) => { seen.push({ url: String(url), init: init ?? {} }); return new Response(JSON.stringify({ id: "fa_1", status: "open" })); }) as typeof fetch;
  const r = await stripe("treasury/financial_accounts", { "supported_currencies[]": "usd" }, { on: "acct_1", idem: "bank-fa-x", f });
  assertEquals(r.id, "fa_1");
  const h = new Headers(seen[0].init.headers);
  assertEquals(h.get("Stripe-Account"), "acct_1");
  assertEquals(h.get("Idempotency-Key"), "bank-fa-x");
  assertEquals(String(seen[0].init.body), "supported_currencies%5B%5D=usd");
  assertEquals(seen[0].init.method, "POST");
});

Deno.test("a refusal from Stripe is an error with its code only; the partners are off unless listed", async () => {
  const f = (async () => new Response(JSON.stringify({ error: { code: "account_invalid", message: "secret detail" } }), { status: 400 })) as typeof fetch;
  let threw = false;
  try { await stripe("accounts", {}, { f }); } catch (e) { threw = true; assert(!String((e as Error).message).includes("secret detail")); }
  assert(threw);
  Deno.env.delete("BANK_PARTNERS");
  assertEquals(partners(), []);
  Deno.env.set("BANK_PARTNERS", " Stripe ,");
  assertEquals(partners(), ["stripe"]);
});
