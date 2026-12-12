// aws-marketplace: Placetta bought through AWS Marketplace (docs/AWS-MARKETPLACE.md). The rules are here; index.ts wires
// in the database, the AWS client and the secrets. Four doors, all POST:
//   /aws-marketplace          the fulfillment URL: AWS sends the buyer's browser here with x-amzn-marketplace-token.
//                             ResolveCustomer names their AWS account and license; the license's stores are saved, and
//                             the browser goes to the app with a one-time code (in the URL fragment, never logged).
//   /aws-marketplace/link     the app, for a signed-in workspace owner: links the license behind the code to the
//                             workspace, whose paid stores become what AWS says the license pays for
//   /aws-marketplace/events   EventBridge (an API destination with our key in a header): a license changed or ended.
//                             Nothing in the event is trusted but the license it names; AWS is asked again.
//   /aws-marketplace/sweep    the monitor key (pg_cron): licenses not checked in six hours, and usage to send AWS
import { storesOf, licenseOk, accountOk, type Client, type MeterRecord } from "../_shared/aws_marketplace.ts";

// deno-lint-ignore no-explicit-any
type Obj = Record<string, any>;
export type Deps = {
  aws: Client;
  /** a database function (service role); throws on error */
  rpc: (fn: string, args: Obj) => Promise<unknown>;
  /** the listing's product code, from AWS_MP_PRODUCT_CODE; null until the listing exists */
  product: string | null;
  /** the app's origin, e.g. https://placetta.com */
  origin: string;
  /** 32 random bytes, base64url */
  code: () => string;
  sha256: (s: string) => Promise<string>;
  now: () => number;
};
export type Out = { status: number; body?: Obj; location?: string };

const go = (d: Deps, frag: string): Out => ({ status: 303, location: `${d.origin}/app/#${frag}` });
const TOKEN = /^[A-Za-z0-9+/=_.~-]{16,4096}$/;
const CODE = /^[A-Za-z0-9_-]{43}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ask AWS what the license pays for now, and save it. */
export async function resync(d: Deps, arn: string, account: string, product: string): Promise<Obj> {
  const ents = await d.aws.entitlements(product, arn);
  const { stores, expires } = storesOf(ents, d.now());
  return await d.rpc("aws_mp_upsert", { p_arn: arn, p_account: account, p_product: product, p_stores: stores, p_expires: expires }) as Obj;
}

/** The fulfillment URL. Always a redirect to the app, so the buyer never sees a bare error. */
export async function fulfill(d: Deps, token: string | null): Promise<Out> {
  if (!token || !TOKEN.test(token)) return go(d, "aws=missing_token");
  let who;
  try { who = await d.aws.resolveCustomer(token); } catch (e) {
    console.error("aws fulfill: resolve", (e as Error).message.slice(0, 120));
    return go(d, "aws=error");
  }
  if (d.product && who.productCode !== d.product) return go(d, "aws=wrong_product");
  try {
    const saved = await resync(d, who.licenseArn, who.customerAwsAccountId, who.productCode);
    if (saved?.workspace_id) return go(d, "aws=linked");
    const code = d.code();
    await d.rpc("aws_mp_code", { p_arn: who.licenseArn, p_hash: await d.sha256(code) });
    return go(d, `aws_link=${code}`);
  } catch (e) {
    console.error("aws fulfill: save", (e as Error).message.slice(0, 120));
    return go(d, "aws=error");
  }
}

/** A workspace owner links the license behind a code. */
export async function link(d: Deps, user: string, body: Obj): Promise<Out> {
  const code = String(body.code ?? ""), ws = String(body.workspace_id ?? "");
  if (!CODE.test(code) || !UUID.test(ws)) return { status: 400, body: { ok: false, code: "bad_request" } };
  const r = await d.rpc("aws_mp_link", { p_hash: await d.sha256(code), p_user: user, p_ws: ws }) as Obj;
  if (!r?.ok) return { status: r?.code === "not_owner" ? 403 : 409, body: { ok: false, code: String(r?.code ?? "failed") } };
  return { status: 200, body: { ok: true, stores: Number(r.stores ?? 0), applied: String(r.applied ?? "") } };
}

const LICENSE_EVENTS = new Set(["License Updated - Manufacturer", "License Deprovisioned - Manufacturer"]);

/** An EventBridge event from AWS Marketplace. Agreement events are acknowledged and left to their license events
 *  (AWS sends one for every agreement that changes what a license pays for) and the six-hourly check. */
export async function onEvent(d: Deps, ev: Obj): Promise<Out> {
  if (ev?.source !== "aws.agreement-marketplace") return { status: 400, body: { ok: false, code: "bad_source" } };
  const type = String(ev["detail-type"] ?? "");
  if (!LICENSE_EVENTS.has(type)) return { status: 200, body: { ok: true, ignored: type.slice(0, 80) } };
  const det = ev.detail ?? {};
  const arn = det.license?.arn, account = det.acceptor?.accountId, product = det.product?.code;
  if (!licenseOk(arn) || !accountOk(account)) return { status: 400, body: { ok: false, code: "bad_event" } };
  if (!d.product) return { status: 200, body: { ok: true, ignored: "no_product" } };
  if (product && product !== d.product) return { status: 200, body: { ok: true, ignored: "other_product" } };
  try {
    const r = await resync(d, arn, account, d.product);
    return { status: 200, body: { ok: true, applied: String(r?.applied ?? "") } };
  } catch (e) {
    console.error("aws event: resync", (e as Error).message.slice(0, 120));
    // EventBridge retries a failed delivery
    return { status: 502, body: { ok: false, code: "upstream_error" } };
  }
}

type Group = { group: string; license_arn: string; account_id: string; dimension: string; quantity: number; at: string };
const keyOf = (arn: string, dim: string, at: number) => `${arn}|${dim}|${at}`;

/** Licenses not checked in six hours, then the usage that's due, as one BatchMeterUsage call. */
export async function sweep(d: Deps): Promise<Out> {
  let synced = 0, failed = 0;
  if (d.product) {
    for (const l of (await d.rpc("aws_mp_stale", { p_limit: 20 }) ?? []) as Obj[]) {
      if (l.product_code !== d.product) continue;
      try { await resync(d, l.license_arn, l.account_id, d.product); synced++; } catch { failed++; }
    }
  }
  const groups = (await d.rpc("aws_mp_meter_claim", { p_limit: 25 }) ?? []) as Group[];
  const sent: Record<string, number> = {};
  if (groups.length) {
    const recs: MeterRecord[] = groups.map((g) => ({ licenseArn: g.license_arn, customerAwsAccountId: g.account_id, dimension: g.dimension,
      quantity: g.quantity, at: new Date(g.at) }));
    let byKey = new Map<string, { status: string; recordId: string | null }>();
    try {
      const r = await d.aws.meter(recs);
      byKey = new Map(r.results.map((x) => [keyOf(x.licenseArn, x.dimension, x.at), x]));
    } catch (e) {
      console.error("aws meter:", (e as Error).message.slice(0, 120));
    }
    for (const g of groups) {
      const x = byKey.get(keyOf(g.license_arn, g.dimension, Math.floor(Date.parse(g.at) / 1000)));
      const st = String(await d.rpc("aws_mp_meter_result", { p_group: g.group, p_status: x?.status ?? "retry", p_record: x?.recordId ?? null }));
      sent[st] = (sent[st] ?? 0) + 1;
    }
  }
  return { status: 200, body: { ok: true, synced, failed, meter: sent } };
}

/** Constant-time comparison for the EventBridge key. */
export function sameKey(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0 && x.length >= 32;
}
