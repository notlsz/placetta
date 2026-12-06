// Plaid: the business's bank accounts, read only (Finances, src/Finances.tsx). The owner links a bank in Plaid's own
// window (Link); Placetta exchanges the one-time public token for an access token, keeps it in the vault, and reads
// account names, the last four digits, balances and recent transactions. Never a whole account or routing number, and
// nothing that moves money: the only products asked for are transactions (which brings balances).
//
// Off until the founder sets PLAID_CLIENT_ID and PLAID_SECRET (Plaid dashboard, Developers, Keys). PLAID_ENV is
// "sandbox" unless it says "production": Sandbox keys and its test bank (user_good / pass_good) work at once; Production
// needs Plaid's approval of the application.
export type Fetch = typeof fetch;
export type PlaidEnv = "sandbox" | "production";

export const plaidEnv = (raw = Deno.env.get("PLAID_ENV")): PlaidEnv => (raw === "production" ? "production" : "sandbox");
export const plaidBase = (env: PlaidEnv) => `https://${env}.plaid.com`;
export const plaidReady = () => !!Deno.env.get("PLAID_CLIENT_ID") && !!Deno.env.get("PLAID_SECRET");

/** A refusal from Plaid, in words a business owner can act on. `relink` when the bank needs its sign-in again. */
export class PlaidError extends Error {
  constructor(public code: string, message: string, public zh: string, public relink = false, public notReady = false) { super(message); }
}

/** Plaid's error codes the app answers differently; everything else is "Plaid refused it". */
function refusal(code: string, display: string | null): PlaidError {
  if (code === "ITEM_LOGIN_REQUIRED" || code === "PENDING_EXPIRATION" || code === "ITEM_LOCKED")
    return new PlaidError(code, "The bank needs you to sign in again. Reconnect it in Finances.", "银行需要您重新登录。请在财务中重新连接。", true);
  if (code === "PRODUCT_NOT_READY")
    return new PlaidError(code, "The bank is still sending its transactions. Try again in a few minutes.", "银行仍在发送交易记录，请几分钟后再试。", false, true);
  if (code === "INVALID_API_KEYS" || code === "INVALID_SECRET" || code === "INVALID_CLIENT_ID")
    return new PlaidError(code, "Placetta's Plaid keys were refused. Check PLAID_CLIENT_ID, PLAID_SECRET and PLAID_ENV.", "Plaid 拒绝了 Placetta 的密钥。");
  return new PlaidError(code || "PLAID_ERROR", display || "Plaid refused it. Try again.", "Plaid 拒绝了请求，请重试。");
}

export type Keys = { client_id: string; secret: string; env: PlaidEnv };
export const keysFromEnv = (): Keys | null => {
  const client_id = Deno.env.get("PLAID_CLIENT_ID"), secret = Deno.env.get("PLAID_SECRET");
  return client_id && secret ? { client_id, secret, env: plaidEnv() } : null;
};

/** One Plaid call: JSON in and out, the keys in the body as Plaid asks. Only codes reach the log. */
export async function plaid<T>(k: Keys, path: string, body: Record<string, unknown>, f: Fetch = fetch): Promise<T> {
  const res = await f(`${plaidBase(k.env)}${path}`, {
    method: "POST", signal: AbortSignal.timeout(20000),
    headers: { "Content-Type": "application/json", "Plaid-Version": "2020-09-14" },
    body: JSON.stringify({ client_id: k.client_id, secret: k.secret, ...body }),
  });
  const data = await res.json().catch(() => ({})) as Record<string, unknown>;
  if (!res.ok) {
    const code = typeof data.error_code === "string" ? data.error_code : "";
    console.error("plaid", path, res.status, code);
    throw refusal(code, typeof data.display_message === "string" ? data.display_message : null);
  }
  return data as T;
}

/** A link token for Plaid's window: a new bank, or (with `access_token`) the same bank signed in again. */
export async function linkToken(k: Keys, userId: string, lang: string, f?: Fetch, access_token?: string): Promise<string> {
  const r = await plaid<{ link_token: string }>(k, "/link/token/create", {
    client_name: "Placetta", user: { client_user_id: userId }, country_codes: ["US"],
    // Plaid's Link speaks English, French, Spanish, Dutch, German, Japanese... but not Chinese: English for zh
    language: ["en", "fr", "es", "nl", "de", "ja"].includes(lang) ? lang : "en",
    ...(access_token ? { access_token } : { products: ["transactions"] }),
  }, f);
  if (!/^link-(sandbox|production|development)-[0-9a-f-]+$/.test(r.link_token ?? "")) throw new PlaidError("BAD_LINK_TOKEN", "Plaid sent back an unexpected link token.", "Plaid 返回了意外的链接令牌。");
  return r.link_token;
}

export type Account = { id: string; name: string; mask: string | null; type: string; subtype: string | null; current: number | null; available: number | null; currency: string | null };

/** An account as Placetta keeps and shows it: its name, the last four, the balances. */
export function account(a: Record<string, unknown>): Account {
  const b = (a.balances ?? {}) as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  const mask = typeof a.mask === "string" && /^\d{2,4}$/.test(a.mask) ? a.mask : null;
  return {
    id: String(a.account_id ?? ""), name: String(a.official_name ?? a.name ?? "Account").slice(0, 120), mask,
    type: String(a.type ?? "other"), subtype: typeof a.subtype === "string" ? a.subtype : null,
    current: num(b.current), available: num(b.available),
    currency: typeof b.iso_currency_code === "string" ? b.iso_currency_code : typeof b.unofficial_currency_code === "string" ? b.unofficial_currency_code : null,
  };
}

/** The public token from Plaid's window becomes the access token, the item and the bank's name. */
export async function exchange(k: Keys, public_token: string, f?: Fetch) {
  if (!/^public-(sandbox|production|development)-[0-9a-f-]+$/.test(public_token)) throw new PlaidError("BAD_PUBLIC_TOKEN", "That isn't a Plaid public token.", "这不是 Plaid 的公开令牌。");
  const x = await plaid<{ access_token: string; item_id: string }>(k, "/item/public_token/exchange", { public_token }, f);
  const got = await accounts(k, x.access_token, f);
  return { access_token: x.access_token, item_id: x.item_id, ...got };
}

/** The item's accounts with the balances Plaid last saw, and the bank's name. */
export async function accounts(k: Keys, access_token: string, f?: Fetch) {
  const r = await plaid<{ accounts: Record<string, unknown>[]; item: { institution_id?: string | null } }>(k, "/accounts/get", { access_token }, f);
  let institution: string | null = null;
  if (r.item?.institution_id) {
    const i = await plaid<{ institution: { name?: string } }>(k, "/institutions/get_by_id", { institution_id: r.item.institution_id, country_codes: ["US"] }, f).catch(() => null);
    institution = i?.institution?.name?.slice(0, 120) ?? null;
  }
  return { institution, accounts: (r.accounts ?? []).map(account) };
}

export type Txn = { id: string; account: string; date: string; name: string; amount: number; currency: string | null; pending: boolean; category: string | null };

/** The last `days` of transactions, newest first. Plaid's sign: a positive amount is money out. */
export async function transactions(k: Keys, access_token: string, days: number, now: Date, f?: Fetch): Promise<Txn[]> {
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const start = new Date(now.getTime() - days * 86_400_000);
  const r = await plaid<{ transactions: Record<string, unknown>[] }>(k, "/transactions/get", { access_token, start_date: iso(start), end_date: iso(now), options: { count: 300, offset: 0 } }, f);
  return (r.transactions ?? []).map((t) => ({
    id: String(t.transaction_id ?? ""), account: String(t.account_id ?? ""), date: String(t.date ?? ""),
    name: String(t.merchant_name ?? t.name ?? "").slice(0, 120), amount: typeof t.amount === "number" ? t.amount : 0,
    currency: typeof t.iso_currency_code === "string" ? t.iso_currency_code : null, pending: t.pending === true,
    category: typeof (t.personal_finance_category as Record<string, unknown> | undefined)?.primary === "string" ? String((t.personal_finance_category as Record<string, unknown>).primary) : null,
  })).sort((a, b) => b.date.localeCompare(a.date));
}

/** Unlink: Plaid forgets the item and the access token stops working. */
export async function removeItem(k: Keys, access_token: string, f?: Fetch): Promise<void> {
  await plaid(k, "/item/remove", { access_token }, f);
}
