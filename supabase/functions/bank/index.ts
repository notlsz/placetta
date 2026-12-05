// bank: the company's business account, opened through a partner by API (src/banking.ts says which way and why).
// POST {workspace_id, action, ...} with the person's session:
//   get                       members: where the application stands, what is missing, the bank's file. Refreshes a
//                             pending Stripe application from Stripe's own answer, and opens the financial account the
//                             moment Stripe activates the company.
//   apply {approved: true}    owners: open it. Stripe: the company's connected account with the treasury capability,
//                             filled from the business facts and the documents on file, then the owner's link to Stripe's
//                             own page for each owner's identity and the account's terms. The bank's file otherwise.
//   link                      owners: a fresh link to Stripe's page (each one works once and expires).
// Airwallex (Hong Kong and its other markets): the connected account created by API with the company filled in, then
// its hosted flow, authorized for this owner, for identity (api/v1/accounts/create, hosted_flows/create, /authorize).
// Off until the founder switches a partner on: BANK_PARTNERS lists "stripe" (and Stripe has approved Placetta's
// platform for Financial Accounts) or "airwallex" (with AIRWALLEX_CLIENT_ID, AIRWALLEX_API_KEY, AIRWALLEX_TEMPLATE,
// the hosted flow template Airwallex enables, and AIRWALLEX_ENV=sandbox for its sandbox). Placetta never types an owner's ID number, never sees an account or card number
// (the last four only), and never moves money from the account.
import { airwallexAccountBody, airwallexStatus, bankRoute, companyFrom, missingFor, MISSING_LABEL, packetFor, STATUS_LABEL, STRIPE_FA_PARAMS, stripeAccountParams, stripeStatus, type BankStatus, type Company } from "../../../src/banking.ts";
import { STRIPE_VERSION } from "../_shared/issuing.ts";
import { countryNamed } from "../../../src/geo/allCountries.ts";
import { admin, audit, HttpError, ok, readBody, requireAccess, requireUser, serve, uuidParam } from "./shared.ts";

const env = (k: string) => Deno.env.get(k);
export const partners = () => (env("BANK_PARTNERS") ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

type Fetch = typeof fetch;
/** Stripe's API, form-encoded, on a connected account when `on` is given. Codes only in the log. */
export async function stripe(path: string, params: Record<string, string> | null, o: { on?: string; idem?: string; f?: Fetch } = {}) {
  const key = env("STRIPE_SECRET_KEY");
  if (!key) throw new HttpError("not_configured", "Business accounts need STRIPE_SECRET_KEY.");
  const res = await (o.f ?? fetch)(`https://api.stripe.com/v1/${path}`, {
    method: params ? "POST" : "GET", signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Bearer ${key}`, "Stripe-Version": STRIPE_VERSION, ...(params ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      ...(o.on ? { "Stripe-Account": o.on } : {}), ...(o.idem ? { "Idempotency-Key": o.idem } : {}) },
    ...(params ? { body: new URLSearchParams(params) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { console.error("stripe bank", path.split("/")[0], res.status, data?.error?.code ?? ""); throw new HttpError("upstream_error", "Stripe refused it."); }
  return data;
}

/* ------------------------------ Airwallex ------------------------------ */
const awBase = () => env("AIRWALLEX_ENV") === "sandbox" ? "https://api.sandbox.airwallex.com" : "https://api.airwallex.com";
let awToken: { token: string; until: number } | null = null;
/** Airwallex's API with a short-lived token from the client id and API key (its docs: valid 30 minutes, reused). */
export async function airwallex(path: string, body: unknown | null, o: { f?: Fetch; now?: number } = {}) {
  const id = env("AIRWALLEX_CLIENT_ID"), key = env("AIRWALLEX_API_KEY");
  if (!id || !key) throw new HttpError("not_configured", "Airwallex accounts need AIRWALLEX_CLIENT_ID and AIRWALLEX_API_KEY.");
  const f = o.f ?? fetch, now = o.now ?? Date.now();
  if (!awToken || awToken.until < now + 60_000) {
    const r = await f(`${awBase()}/api/v1/authentication/login`, { method: "POST", headers: { "x-client-id": id, "x-api-key": key, "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.token) { console.error("airwallex login", r.status); throw new HttpError("upstream_error", "Airwallex refused the sign-in."); }
    awToken = { token: j.token, until: Date.parse(j.expires_at ?? "") || now + 25 * 60_000 };
  }
  const res = await f(`${awBase()}${path}`, { method: body === null ? "GET" : "POST", signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Bearer ${awToken.token}`, "Content-Type": "application/json" }, ...(body === null ? {} : { body: JSON.stringify(body) }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { console.error("airwallex", path.split("/").slice(0, 4).join("/"), res.status, data?.code ?? ""); throw new HttpError("upstream_error", "Airwallex refused it."); }
  return data;
}
export const resetAirwallexToken = () => { awToken = null; };

/** The owner's link into Airwallex's hosted flow: one instance per application, authorized now (the URL is short-lived). */
async function airwallexLink(r: { id: string; account_id: string | null; hosted_flow_id?: string | null }, user: string, f?: Fetch): Promise<string> {
  let flow = r.hosted_flow_id;
  if (!flow) {
    const tpl = env("AIRWALLEX_TEMPLATE");
    if (!tpl) throw new HttpError("not_configured", "Airwallex's hosted flow needs AIRWALLEX_TEMPLATE.");
    const made = await airwallex("/api/v1/hosted_flows/create", { account_id: r.account_id, template: tpl, return_url: `${appUrl()}/?bank=done`, error_url: `${appUrl()}/?bank=error`, metadata: {} }, { f });
    flow = made.id as string;
    await admin.from("bank_applications").update({ hosted_flow_id: flow }).eq("id", r.id);
  }
  const auth = await airwallex(`/api/v1/hosted_flows/${encodeURIComponent(flow!)}/authorize`, { identity: user }, { f });
  return auth.url as string;
}

type AppRow = { id: string; workspace_id: string; provider: string; account_id: string | null; hosted_flow_id?: string | null; financial_account_id: string | null; status: BankStatus; last4: string | null; missing: string[] | null; updated_at: string };

/** The company as Placetta holds it for this workspace: its facts, its place and the kinds of documents on file. */
async function companyOf(ws: string): Promise<Company> {
  const { data: w } = await admin.from("workspaces").select("name, state").eq("id", ws).maybeSingle();
  const st = (w?.state ?? {}) as { facts?: { label?: { en?: string }; value?: { en?: string } }[]; meta?: { city?: string; region?: string; what?: string }; segment?: string };
  const { data: docs } = await admin.from("documents").select("kind").eq("workspace_id", ws).not("kind", "is", null).limit(500);
  const kinds = [...new Set(((docs ?? []) as { kind: string }[]).map((d) => d.kind))];
  // the country the workspace is in, read the way sign-up read its place (src/forms/world.ts); no country named is the US
  const region = (st.meta?.region ?? "").trim();
  const usState = /^(A[LKZR]|C[AOT]|D[EC]|FL|GA|HI|I[DLNA]|K[SY]|LA|M[EDAINSOT]|N[EVHJMYCD]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[TA]|W[AVIY])$/.test(region);
  const country = usState ? "US" : (countryNamed(region) ?? countryNamed(st.meta?.city ?? ""))?.code ?? "US";
  return companyFrom({ facts: st.facts ?? [], name: w?.name as string | null, country, region: st.meta?.region ?? null, segment: st.segment ?? null, what: st.meta?.what ?? null, docs: kinds });
}

const appUrl = () => (env("APP_ORIGIN") ?? "https://placetta.com").replace(/\/+$/, "");
/** Stripe's own onboarding page for the company's owners: their identity and the account's terms. */
async function linkFor(account: string, f?: Fetch): Promise<string> {
  const l = await stripe("account_links", { account, type: "account_onboarding", "collection_options[fields]": "eventually_due",
    refresh_url: `${appUrl()}/?bank=refresh`, return_url: `${appUrl()}/?bank=done` }, { f });
  return l.url as string;
}

/** Where a Stripe application stands, from Stripe; the financial account opened once the company is active. */
export async function refresh(r: AppRow, f?: Fetch): Promise<AppRow> {
  if (!r.account_id || r.status === "open" || r.status === "refused") return r;
  if (r.provider === "airwallex") {
    const a = await airwallex(`/api/v1/accounts/${encodeURIComponent(r.account_id)}`, null, { f }).catch(() => null);
    if (!a) return r;
    const status = airwallexStatus(a.status);
    const { data } = await admin.from("bank_applications").update({ status, updated_at: new Date().toISOString() }).eq("id", r.id).select("*").single();
    if (status === "open") await admin.from("updates").upsert({ workspace_id: r.workspace_id, kind: "done", dedupe: `bank-open:${r.id}`,
      title: { en: "Your business account is open", zh: "您的企业账户已开通" }, body: { en: "Its account details are in Airwallex.", zh: "账户信息在 Airwallex 中。" } }, { onConflict: "workspace_id,dedupe", ignoreDuplicates: true });
    return (data ?? { ...r, status }) as AppRow;
  }
  if (r.provider !== "stripe") return r;
  const cap = await stripe(`accounts/${encodeURIComponent(r.account_id)}/capabilities/treasury`, null, { f }).catch(() => null);
  let fa = r.financial_account_id ? await stripe(`treasury/financial_accounts/${encodeURIComponent(r.financial_account_id)}`, null, { on: r.account_id, f }).catch(() => null) : null;
  if (cap?.status === "active" && !fa) {
    fa = await stripe("treasury/financial_accounts", STRIPE_FA_PARAMS, { on: r.account_id, idem: `bank-fa-${r.id}`, f });
  }
  const status = stripeStatus(cap, fa);
  // the last four of the account number only, from the financial address Stripe shows; never the whole number
  const aba = (fa?.financial_addresses ?? []).find((a: { type?: string }) => a.type === "aba")?.aba as { account_number_last4?: string } | undefined;
  const next = { status, financial_account_id: fa?.id ?? r.financial_account_id, last4: aba?.account_number_last4 ?? r.last4, missing: cap?.requirements?.currently_due ?? [], updated_at: new Date().toISOString() };
  const { data } = await admin.from("bank_applications").update(next).eq("id", r.id).select("*").single();
  if (status === "open") {   // r was still pending above, so this is the moment it opened
    await admin.from("updates").upsert({ workspace_id: r.workspace_id, kind: "done", dedupe: `bank-open:${r.id}`,
      title: { en: `Your business account is open${next.last4 ? `, ending ${next.last4}` : ""}`, zh: `您的企业账户已开通${next.last4 ? `，尾号 ${next.last4}` : ""}` },
      body: { en: "Routing and account numbers are in the account's page.", zh: "路由号和账号在账户页面中。" } }, { onConflict: "workspace_id,dedupe", ignoreDuplicates: true });
  }
  return (data ?? { ...r, ...next }) as AppRow;
}

export async function handle(req: Request, f?: Fetch): Promise<Response> {
  const { user, jwt } = await requireUser(req);
  const body = await readBody(req);
  const ws = uuidParam(body.workspace_id, "workspace_id");
  const action = String(body.action ?? "");
  const owner = action === "apply" || action === "link";
  await requireAccess(ws, user, jwt, owner ? "owner" : "member");
  const company = await companyOf(ws);
  const provider = bankRoute(company, partners());
  const { data: row0 } = await admin.from("bank_applications").select("*").eq("workspace_id", ws).maybeSingle();
  let row = row0 as AppRow | null;

  if (action === "get") {
    if (row) row = await refresh(row, f).catch(() => row);
    const missing = missingFor(company, provider);
    return ok({ provider, status: row?.status ?? (provider === "packet" ? "packet" : "draft"), label: STATUS_LABEL[row?.status ?? (provider === "packet" ? "packet" : "draft")],
      last4: row?.last4 ?? null, missing: missing.map((m) => MISSING_LABEL[m]), packet: packetFor(company), partnerDue: row?.missing ?? [] });
  }
  if (action === "link") {
    if (!row?.account_id || row.provider === "packet") throw new HttpError("bad_request", "There's no application with a partner yet.");
    return ok({ url: row.provider === "airwallex" ? await airwallexLink(row, user.id, f) : await linkFor(row.account_id, f) });
  }
  if (action !== "apply") throw new HttpError("bad_request", "Use get, apply or link.");
  if (body.approved !== true) throw new HttpError("bad_request", "An owner approves opening the account first.");
  const missing = missingFor(company, provider);
  if (missing.length) throw new HttpError("bad_request", `First: ${missing.map((m) => MISSING_LABEL[m].en).join(", ")}.`, `请先补充：${missing.map((m) => MISSING_LABEL[m].zh).join("、")}。`);
  if (provider === "packet") {
    await admin.from("bank_applications").upsert({ workspace_id: ws, provider, status: "packet", created_by: user.id, updated_at: new Date().toISOString() }, { onConflict: "workspace_id" });
    return ok({ provider, status: "packet", packet: packetFor(company) });
  }
  if (provider === "airwallex") {
    // the owner agreed to Airwallex's terms and data use in the app when they approved (terms_agreed), logged with the time
    if (body.terms_agreed !== true) throw new HttpError("bad_request", "The owner agrees to Airwallex's terms first.");
    if (!row?.account_id) {
      const acct = await airwallex("/api/v1/accounts/create", airwallexAccountBody(company, { email: user.email ?? "", workspace: ws }), { f });
      const { data } = await admin.from("bank_applications").upsert({ workspace_id: ws, provider, account_id: acct.id, status: "identity", created_by: user.id, terms_agreed_at: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: "workspace_id" }).select("*").single();
      row = data as AppRow;
      await audit({ workspace_id: ws, actor: "agent", actor_id: null, action: { en: "Applied for the business account", zh: "已申请企业账户" }, object: { en: company.name, zh: company.name },
        detail: { en: "With Airwallex, from the formation papers on file; the owner agreed to Airwallex's terms", zh: "通过 Airwallex，依据存档的设立文件；所有人已同意 Airwallex 条款" } });
    }
    return ok({ provider, status: row!.status, url: await airwallexLink(row!, user.id, f) });
  }
  // Stripe: one connected account per workspace (the idempotency key and the row's unique workspace keep it to one)
  if (!row?.account_id) {
    const acct = await stripe("accounts", stripeAccountParams(company, { workspace: ws }), { idem: `bank-acct-${ws}`, f });
    const { data } = await admin.from("bank_applications").upsert({ workspace_id: ws, provider, account_id: acct.id, status: "identity", created_by: user.id, updated_at: new Date().toISOString() }, { onConflict: "workspace_id" }).select("*").single();
    row = data as AppRow;
    await audit({ workspace_id: ws, actor: "agent", actor_id: null, action: { en: "Applied for the business account", zh: "已申请企业账户" }, object: { en: company.name, zh: company.name },
      detail: { en: "With Stripe, from the formation papers and the EIN letter on file", zh: "通过 Stripe，依据存档的设立文件和 EIN 确认函" } });
  }
  return ok({ provider, status: row.status, url: await linkFor(row.account_id!, f) });
}

if (import.meta.main) serve(handle);
