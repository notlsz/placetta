import { assert, assertEquals } from "jsr:@std/assert@1";
import { client, storesOf, type Client } from "../_shared/aws_marketplace.ts";
import { fulfill, link, onEvent, sameKey, sweep, type Deps } from "./logic.ts";

const ARN = "arn:aws:license-manager::123456789012:license:l-0123456789abcdef0123456789abcdef";
const ACCT = "123456789012";
const PROD = "abc123def456ghi789";

// deno-lint-ignore no-explicit-any
function fake(over: Partial<Client> = {}, rpcs: Record<string, (a: any) => unknown> = {}) {
  // deno-lint-ignore no-explicit-any
  const calls: { fn: string; args: any }[] = [];
  const aws: Client = {
    resolveCustomer: async () => ({ customerAwsAccountId: ACCT, licenseArn: ARN, productCode: PROD, customerIdentifier: null }),
    entitlements: async () => [{ dimension: "store_plan", value: 3, expires: "2027-12-12T00:00:00.000Z", licenseArn: ARN, accountId: ACCT }],
    meter: async (recs) => ({ results: recs.map((r) => ({ status: "Success", recordId: "rec-1", licenseArn: r.licenseArn, dimension: r.dimension, at: Math.floor(r.at.getTime() / 1000) })), unprocessed: 0 }),
    ...over,
  };
  const d: Deps = {
    aws, product: PROD, origin: "https://placetta.com", code: () => "C".repeat(43), sha256: async (s) => `h(${s.length})`, now: () => Date.parse("2026-12-12T12:00:00Z"),
    rpc: async (fn, args) => { calls.push({ fn, args }); return rpcs[fn] ? rpcs[fn](args) : { workspace_id: null, applied: "none" }; },
  };
  return { d, calls };
}

Deno.test("fulfillment: resolves the buyer, saves the stores AWS sold, sends them to the app with a one-time code", async () => {
  const { d, calls } = fake();
  const o = await fulfill(d, "tok_0123456789ABCDEFGHIJ");
  assertEquals(o.status, 303);
  assertEquals(o.location, `https://placetta.com/app/#aws_link=${"C".repeat(43)}`);
  const up = calls.find((c) => c.fn === "aws_mp_upsert")!;
  assertEquals(up.args, { p_arn: ARN, p_account: ACCT, p_product: PROD, p_stores: 3, p_expires: "2027-12-12T00:00:00.000Z" });
  // only the code's hash reaches the database
  assertEquals(calls.find((c) => c.fn === "aws_mp_code")!.args, { p_arn: ARN, p_hash: "h(43)" });
});

Deno.test("fulfillment: a license already linked goes straight to the app; no token, another product or an AWS error never shows a bare error", async () => {
  assertEquals((await fulfill(fake({}, { aws_mp_upsert: () => ({ workspace_id: "w", applied: "active" }) }).d, "tok_0123456789ABCDEFGHIJ")).location, "https://placetta.com/app/#aws=linked");
  assertEquals((await fulfill(fake().d, null)).location, "https://placetta.com/app/#aws=missing_token");
  assertEquals((await fulfill(fake().d, "<script>alert(1)</script>")).location, "https://placetta.com/app/#aws=missing_token");
  const other = fake({ resolveCustomer: async () => ({ customerAwsAccountId: ACCT, licenseArn: ARN, productCode: "zzzzzzzzzzzz", customerIdentifier: null }) });
  assertEquals((await fulfill(other.d, "tok_0123456789ABCDEFGHIJ")).location, "https://placetta.com/app/#aws=wrong_product");
  assertEquals(other.calls.length, 0);
  const down = fake({ resolveCustomer: async () => { throw new Error("ResolveCustomer: InvalidTokenException"); } });
  assertEquals((await fulfill(down.d, "tok_0123456789ABCDEFGHIJ")).location, "https://placetta.com/app/#aws=error");
});

Deno.test("link: only a well-formed code and workspace, and the database's answer decides", async () => {
  const { d } = fake({}, { aws_mp_link: () => ({ ok: true, stores: 3, applied: "active" }) });
  const ws = "11111111-2222-3333-4444-555555555555";
  assertEquals(await link(d, "u", { code: "C".repeat(43), workspace_id: ws }), { status: 200, body: { ok: true, stores: 3, applied: "active" } });
  assertEquals((await link(d, "u", { code: "short", workspace_id: ws })).status, 400);
  assertEquals((await link(d, "u", { code: "C".repeat(43), workspace_id: "x" })).status, 400);
  const notOwner = fake({}, { aws_mp_link: () => ({ ok: false, code: "not_owner" }) });
  assertEquals((await link(notOwner.d, "u", { code: "C".repeat(43), workspace_id: ws })).status, 403);
  const gone = fake({}, { aws_mp_link: () => ({ ok: false, code: "expired" }) });
  assertEquals(await link(gone.d, "u", { code: "C".repeat(43), workspace_id: ws }), { status: 409, body: { ok: false, code: "expired" } });
});

Deno.test("events: a license event is checked with AWS again; nothing else in it is trusted", async () => {
  const ev = { source: "aws.agreement-marketplace", "detail-type": "License Updated - Manufacturer",
    detail: { product: { code: PROD }, license: { arn: ARN }, acceptor: { accountId: ACCT } } };
  let asked = "";
  const { d, calls } = fake({ entitlements: async (p, a) => { asked = `${p} ${a}`; return []; } });
  assertEquals((await onEvent(d, ev)).status, 200);
  assertEquals(asked, `${PROD} ${ARN}`);
  // what the event says is ignored: the stores come from GetEntitlements (none here)
  assertEquals(calls[0].args.p_stores, 0);
  assertEquals((await onEvent(d, { ...ev, source: "aws.marketplace.evil" })).status, 400);
  assertEquals((await onEvent(d, { ...ev, detail: { ...ev.detail, license: { arn: "arn:aws:s3:::bucket" } } })).status, 400);
  assertEquals((await onEvent(d, { ...ev, detail: { ...ev.detail, product: { code: "otherproduct1" } } })).body?.ignored, "other_product");
  assertEquals((await onEvent(d, { ...ev, "detail-type": "Purchase Agreement Created - Manufacturer" })).status, 200);
  const down = fake({ entitlements: async () => { throw new Error("GetEntitlements: ThrottlingException"); } });
  assertEquals((await onEvent(down.d, ev)).status, 502, "EventBridge retries");
});

Deno.test("sweep: rechecks stale licenses, sends due usage as one call and records what AWS answered per record", async () => {
  const at = "2026-12-12T11:59:00Z";
  const groups = [
    { group: "g1", license_arn: ARN, account_id: ACCT, dimension: "license_approved", quantity: 2, at },
    { group: "g2", license_arn: ARN, account_id: ACCT, dimension: "license_complex", quantity: 1, at },
  ];
  // deno-lint-ignore no-explicit-any
  let sent: any[] = [];
  const { d, calls } = fake({
    meter: async (recs) => { sent = recs; return { results: [{ status: "Success", recordId: "r1", licenseArn: ARN, dimension: "license_approved", at: Date.parse(at) / 1000 }], unprocessed: 1 }; },
  }, {
    aws_mp_stale: () => [{ license_arn: ARN, account_id: ACCT, product_code: PROD }],
    aws_mp_meter_claim: () => groups,
    aws_mp_meter_result: (a) => a.p_status === "Success" ? "sent" : "retry",
  });
  const o = await sweep(d);
  assertEquals(o.body, { ok: true, synced: 1, failed: 0, meter: { sent: 1, retry: 1 } });
  assertEquals(sent.map((r) => [r.dimension, r.quantity]), [["license_approved", 2], ["license_complex", 1]]);
  const res = calls.filter((c) => c.fn === "aws_mp_meter_result").map((c) => [c.args.p_group, c.args.p_status, c.args.p_record]);
  assertEquals(res, [["g1", "Success", "r1"], ["g2", "retry", null]]);
});

Deno.test("sweep: a failed call to AWS puts every record back to be resent as it was", async () => {
  const { d, calls } = fake({ meter: async () => { throw new Error("BatchMeterUsage: HTTP 500"); } }, {
    aws_mp_stale: () => [],
    aws_mp_meter_claim: () => [{ group: "g1", license_arn: ARN, account_id: ACCT, dimension: "renewal_assisted", quantity: 1, at: "2026-12-12T11:00:00Z" }],
  });
  await sweep(d);
  assertEquals(calls.find((c) => c.fn === "aws_mp_meter_result")!.args.p_status, "retry");
});

Deno.test("the events key: equal and long enough only", () => {
  const k = "k".repeat(40);
  assert(sameKey(k, k));
  assert(!sameKey(k, "k".repeat(39) + "x"));
  assert(!sameKey("", ""), "an unset key never matches");
  assert(!sameKey("short", "short"));
});

Deno.test("stores: the store_plan entitlement's quantity, none once it has expired", () => {
  const now = Date.parse("2026-12-12T12:00:00Z");
  assertEquals(storesOf([{ dimension: "store_plan", value: 4, expires: "2027-01-01T00:00:00Z", licenseArn: null, accountId: null }], now).stores, 4);
  assertEquals(storesOf([{ dimension: "store_plan", value: 4, expires: "2026-12-01T00:00:00Z", licenseArn: null, accountId: null }], now).stores, 0);
  assertEquals(storesOf([{ dimension: "license_approved", value: 9, expires: null, licenseArn: null, accountId: null }], now).stores, 0);
});

Deno.test("the AWS client: signed JSON 1.1 calls to us-east-1, Concurrent Agreements fields, no ProductCode on usage", async () => {
  // deno-lint-ignore no-explicit-any
  const seen: { url: string; headers: any; body: any }[] = [];
  const f = (async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    seen.push({ url, headers: init.headers, body });
    const target = (init.headers as Record<string, string>)["x-amz-target"];
    const out = target.endsWith("ResolveCustomer") ? { CustomerAWSAccountId: ACCT, LicenseArn: ARN, ProductCode: PROD }
      : target.endsWith("GetEntitlements") ? { Entitlements: [{ Dimension: "store_plan", Value: { IntegerValue: 2 }, ExpirationDate: 1830000000 }] }
      : { Results: [{ Status: "Success", MeteringRecordId: "m1", UsageRecord: { LicenseArn: ARN, Dimension: "license_approved", Timestamp: 1765540800 } }], UnprocessedRecords: [] };
    return new Response(JSON.stringify(out), { status: 200 });
  }) as unknown as typeof fetch;
  const c = client(() => ({ accessKeyId: "AKIDEXAMPLE", secretAccessKey: "secret" }), f);
  assertEquals((await c.resolveCustomer("tok")).licenseArn, ARN);
  assertEquals((await c.entitlements(PROD, ARN))[0], { dimension: "store_plan", value: 2, licenseArn: null, accountId: null, expires: new Date(1830000000 * 1000).toISOString() });
  const m = await c.meter([{ licenseArn: ARN, customerAwsAccountId: ACCT, dimension: "license_approved", quantity: 1, at: new Date(1765540800 * 1000) }]);
  assertEquals(m.results[0].status, "Success");
  assertEquals(seen[0].url, "https://metering.marketplace.us-east-1.amazonaws.com/");
  assertEquals(seen[1].url, "https://entitlement.marketplace.us-east-1.amazonaws.com/");
  assertEquals(seen[1].body.Filter, { LICENSE_ARN: [ARN] });
  assertEquals(seen[2].body, { UsageRecords: [{ LicenseArn: ARN, CustomerAWSAccountId: ACCT, Dimension: "license_approved", Quantity: 1, Timestamp: 1765540800 }] });
  for (const s of seen) {
    assert(s.headers.Authorization.startsWith("AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/"));
    assert(s.headers.Authorization.includes("/us-east-1/aws-marketplace/aws4_request"));
    assertEquals(s.headers["content-type"], "application/x-amz-json-1.1");
  }
});

Deno.test("the AWS client: AWS's error type comes through, and no credentials means no call", async () => {
  const f = (async () => new Response(JSON.stringify({ __type: "com.amazonaws#InvalidTokenException" }), { status: 400 })) as unknown as typeof fetch;
  let err = "";
  try { await client(() => ({ accessKeyId: "a", secretAccessKey: "b" }), f).resolveCustomer("t"); } catch (e) { err = (e as Error).message; }
  assertEquals(err, "ResolveCustomer: InvalidTokenException");
  let called = false;
  try { await client(() => null, (async () => { called = true; return new Response("{}"); }) as unknown as typeof fetch).resolveCustomer("t"); } catch { /* expected */ }
  assert(!called);
});
