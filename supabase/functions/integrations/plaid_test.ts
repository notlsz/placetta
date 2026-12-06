// Run: deno test -A supabase/functions/integrations/plaid_test.ts
// Plaid against recorded answers: the keys go in the body to the right environment, Link asks for transactions only,
// the public token becomes an access token with the bank's name and accounts showing only the last four digits, a bank
// that needs its sign-in again says so, transactions come newest first, and Chinese falls back to English in Link.
import { deepStrictEqual as assertEquals, ok as assert, rejects } from "node:assert";
import { account, accounts, exchange, type Fetch, type Keys, linkToken, PlaidError, plaidEnv, removeItem, transactions } from "./plaid.ts";

const K: Keys = { client_id: "cid", secret: "sec", env: "sandbox" };
type Seen = { url: string; body: Record<string, unknown> };
function stub(reply: (s: Seen) => unknown) {
  const seen: Seen[] = [];
  const f: Fetch = async (u, init) => {
    const s = { url: String(u), body: JSON.parse(String(init?.body ?? "{}")) };
    seen.push(s);
    const out = reply(s);
    return out instanceof Response ? out : new Response(JSON.stringify(out), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  return { f, seen };
}
const err = (code: string, status = 400) => new Response(JSON.stringify({ error_type: "ITEM_ERROR", error_code: code, error_message: "x", display_message: null }), { status });

Deno.test("sandbox unless PLAID_ENV says production", () => {
  assertEquals([plaidEnv(undefined), plaidEnv("sandbox"), plaidEnv("development"), plaidEnv("production")], ["sandbox", "sandbox", "sandbox", "production"]);
});

Deno.test("Link: transactions only, the keys in the body, Chinese shown in English; update mode sends the access token and no products", async () => {
  const { f, seen } = stub(() => ({ link_token: "link-sandbox-0a1b2c3d-1111-2222-3333-444455556666" }));
  assertEquals(await linkToken(K, "u1", "zh", f), "link-sandbox-0a1b2c3d-1111-2222-3333-444455556666");
  assertEquals(seen[0].url, "https://sandbox.plaid.com/link/token/create");
  assertEquals([seen[0].body.client_id, seen[0].body.secret, seen[0].body.products, seen[0].body.language, (seen[0].body.user as { client_user_id: string }).client_user_id], ["cid", "sec", ["transactions"], "en", "u1"]);
  await linkToken(K, "u1", "en", f, "access-sandbox-xyz");
  assertEquals([seen[1].body.access_token, seen[1].body.products], ["access-sandbox-xyz", undefined]);
  const odd = stub(() => ({ link_token: "something-else" }));
  await rejects(linkToken(K, "u1", "en", odd.f), PlaidError);
});

Deno.test("exchange: only a Plaid public token, then the access token, the bank's name and the accounts", async () => {
  const { f, seen } = stub((s) => {
    if (s.url.endsWith("/item/public_token/exchange")) return { access_token: "access-sandbox-abc", item_id: "item_1234567890" };
    if (s.url.endsWith("/accounts/get")) return { item: { institution_id: "ins_109508" }, accounts: [
      { account_id: "acc1", name: "Plaid Checking", official_name: "Business Checking", mask: "0000", type: "depository", subtype: "checking", balances: { current: 110.5, available: 100, iso_currency_code: "USD" } },
      { account_id: "acc2", name: "Card", mask: "full-number-1234", type: "credit", subtype: "credit card", balances: { current: 410, available: null, iso_currency_code: "USD" } },
    ] };
    if (s.url.endsWith("/institutions/get_by_id")) return { institution: { name: "First Platypus Bank" } };
    return {};
  });
  await rejects(exchange(K, "access-sandbox-abc", f), PlaidError, "anything but a public token is refused before Plaid is called");
  assertEquals(seen.length, 0);
  const x = await exchange(K, "public-sandbox-0a1b2c3d-1111-2222-3333-444455556666", f);
  assertEquals([x.access_token, x.item_id, x.institution], ["access-sandbox-abc", "item_1234567890", "First Platypus Bank"]);
  assertEquals(x.accounts[0], { id: "acc1", name: "Business Checking", mask: "0000", type: "depository", subtype: "checking", current: 110.5, available: 100, currency: "USD" });
  assertEquals(x.accounts[1].mask, null, "a mask that isn't two to four digits is never shown");
});

Deno.test("an account keeps the last four and the balances, nothing else", () => {
  const a = account({ account_id: "a", name: "Ops", mask: "4821", type: "depository", balances: { current: 5, available: "lots", unofficial_currency_code: "USDT" }, routing: "021000021", account: "1234567890" });
  assertEquals(a, { id: "a", name: "Ops", mask: "4821", type: "depository", subtype: null, current: 5, available: null, currency: "USDT" });
  assert(!JSON.stringify(a).includes("021000021") && !JSON.stringify(a).includes("1234567890"));
});

Deno.test("a bank that needs its sign-in again says so; one still sending transactions says to wait; bad keys say which", async () => {
  await rejects(accounts(K, "access-x", stub(() => err("ITEM_LOGIN_REQUIRED")).f), (e: unknown) => e instanceof PlaidError && e.relink && /sign in again/.test(e.message));
  await rejects(transactions(K, "access-x", 30, new Date(), stub(() => err("PRODUCT_NOT_READY")).f), (e: unknown) => e instanceof PlaidError && e.notReady && !e.relink);
  await rejects(removeItem(K, "access-x", stub(() => err("INVALID_API_KEYS", 401)).f), (e: unknown) => e instanceof PlaidError && /PLAID_SECRET/.test(e.message));
});

Deno.test("transactions: the dates asked for, newest first, money out positive as Plaid sends it", async () => {
  const { f, seen } = stub(() => ({ transactions: [
    { transaction_id: "t1", account_id: "acc1", date: "2026-12-01", name: "SYSCO", merchant_name: "Sysco", amount: 812.4, iso_currency_code: "USD", pending: false, personal_finance_category: { primary: "GENERAL_MERCHANDISE" } },
    { transaction_id: "t2", account_id: "acc1", date: "2026-12-04", name: "SQUARE DEPOSIT", amount: -2310, iso_currency_code: "USD", pending: true },
  ] }));
  const t = await transactions(K, "access-x", 30, new Date("2026-12-05T12:00:00Z"), f);
  assertEquals([seen[0].body.start_date, seen[0].body.end_date], ["2026-11-05", "2026-12-05"]);
  assertEquals(t.map((x) => [x.id, x.name, x.amount, x.pending, x.category]), [["t2", "SQUARE DEPOSIT", -2310, true, null], ["t1", "Sysco", 812.4, false, "GENERAL_MERCHANDISE"]]);
});
