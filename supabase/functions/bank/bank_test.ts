// deno test supabase/functions/bank/bank_test.ts: what goes to Stripe, on whose account, and that nothing is sent off.
import { assert, assertEquals } from "jsr:@std/assert@1";
Deno.env.set("STRIPE_SECRET_KEY", "sk_test_x");
Deno.env.set("SUPABASE_URL", "http://localhost:54321");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service");
const { airwallex, partners, resetAirwallexToken, stripe } = await import("./index.ts");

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

Deno.test("Airwallex: one sign-in reused for 30 minutes, the token as a bearer, and nothing without the keys", async () => {
  Deno.env.set("AIRWALLEX_ENV", "sandbox");
  Deno.env.delete("AIRWALLEX_CLIENT_ID");
  resetAirwallexToken();
  let threw = false; try { await airwallex("/api/v1/accounts/x", null); } catch { threw = true; }
  assert(threw);
  Deno.env.set("AIRWALLEX_CLIENT_ID", "cid"); Deno.env.set("AIRWALLEX_API_KEY", "key");
  const seen: { url: string; h: Headers }[] = [];
  const f = (async (url: string | URL | Request, init?: RequestInit) => {
    seen.push({ url: String(url), h: new Headers(init?.headers) });
    if (String(url).endsWith("/authentication/login")) return new Response(JSON.stringify({ token: "tok", expires_at: new Date(Date.now() + 30 * 60_000).toISOString() }));
    return new Response(JSON.stringify({ id: "acct_a-1", status: "CREATED" }));
  }) as typeof fetch;
  await airwallex("/api/v1/accounts/create", { a: 1 }, { f });
  await airwallex("/api/v1/accounts/acct_a-1", null, { f });
  assertEquals(seen.filter((s) => s.url.endsWith("/authentication/login")).length, 1, "signed in once");
  assertEquals(seen[0].h.get("x-client-id"), "cid");
  assertEquals(seen[1].url, "https://api.sandbox.airwallex.com/api/v1/accounts/create");
  assertEquals(seen[1].h.get("Authorization"), "Bearer tok");
});
