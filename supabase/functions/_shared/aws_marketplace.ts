// The three AWS Marketplace calls Placetta makes, over AWS's JSON 1.1 protocol, signed with aws_sigv4.ts:
//   ResolveCustomer   (Metering Service)     the registration token a buyer brings to our fulfillment URL, exchanged
//                                            for their AWS account, license and product
//   GetEntitlements   (Entitlement Service)  how many stores a license pays for, and until when
//   BatchMeterUsage   (Metering Service)     a license charged on the agency's decision, reported as usage
// AWS's rules for products listed after 2026-06-01 (Concurrent Agreements): identify a buyer by CustomerAWSAccountId
// and LicenseArn (CustomerIdentifier is no longer filled), and send LicenseArn on every usage record with no
// ProductCode on the request. Both Marketplace services live in us-east-1 and sign as "aws-marketplace".
import { sign, type AwsCreds } from "./aws_sigv4.ts";

export const REGION = "us-east-1";
const SERVICE = "aws-marketplace";
const METERING = `metering.marketplace.${REGION}.amazonaws.com`;
const ENTITLEMENT = `entitlement.marketplace.${REGION}.amazonaws.com`;

// deno-lint-ignore no-explicit-any
type Obj = Record<string, any>;
export type AwsError = Error & { status?: number; type?: string };

/** The Store plan's contract dimension and the usage dimensions, as listed (docs/AWS-MARKETPLACE.md). API names can't
 *  change once the listing exists. */
export const DIMENSIONS = {
  store: "store_plan",
  license: "license_approved",
  complex: "license_complex",
  renewal: "renewal_assisted",
} as const;
export type UsageTier = "license" | "complex" | "renewal";
export const usageDimension = (tier: string): string | null =>
  tier === "license" || tier === "complex" || tier === "renewal" ? DIMENSIONS[tier] : null;

export type Resolved = { customerAwsAccountId: string; licenseArn: string; productCode: string; customerIdentifier: string | null };
export type Entitlement = { dimension: string; value: number | null; expires: string | null; licenseArn: string | null; accountId: string | null };
export type MeterRecord = { licenseArn: string; customerAwsAccountId: string; dimension: string; quantity: number; at: Date };
export type MeterResult = { status: string; recordId: string | null; licenseArn: string; dimension: string; at: number };

export type Client = {
  resolveCustomer(token: string): Promise<Resolved>;
  entitlements(productCode: string, licenseArn: string): Promise<Entitlement[]>;
  meter(records: MeterRecord[]): Promise<{ results: MeterResult[]; unprocessed: number }>;
};

const ACCOUNT = /^\d{12}$/;
const LICENSE = /^arn:aws[a-z-]*:license-manager:[a-z0-9-]*:\d{0,12}:[A-Za-z0-9/_+=.@:-]{1,300}$/;
/** The license ARN shapes AWS sends: "arn:aws:license-manager::<account>:license:l-..." (and the shorter one in its
 *  event examples). Anything else is refused before it reaches the database. */
export const licenseOk = (s: unknown): s is string => typeof s === "string" && s.length <= 400 && (LICENSE.test(s) || /^aws:license-manager:[a-z0-9-]*:\d{12}:l-[a-z0-9]{8,64}$/.test(s));
export const accountOk = (s: unknown): s is string => typeof s === "string" && ACCOUNT.test(s);
export const productOk = (s: unknown): s is string => typeof s === "string" && /^[a-z0-9]{8,64}$/i.test(s);

export function client(creds: () => AwsCreds | null, f: typeof fetch = fetch): Client {
  async function call(host: string, target: string, payload: Obj): Promise<Obj> {
    const c = creds();
    if (!c) throw Object.assign(new Error("AWS credentials aren't set"), { status: 503, type: "NoCredentials" }) as AwsError;
    const body = JSON.stringify(payload);
    const headers = await sign({ method: "POST", host, body, region: REGION, service: SERVICE,
      headers: { "content-type": "application/x-amz-json-1.1", "x-amz-target": target } }, c);
    const r = await f(`https://${host}/`, { method: "POST", headers, body });
    const text = await r.text();
    let d: Obj = {};
    try { d = text ? JSON.parse(text) : {}; } catch { d = {}; }
    if (!r.ok) {
      const type = String(d.__type ?? d.code ?? "").split("#").pop() || `HTTP ${r.status}`;
      throw Object.assign(new Error(`${target.split(".").pop()}: ${type}`), { status: r.status, type }) as AwsError;
    }
    return d;
  }
  return {
    async resolveCustomer(token) {
      const d = await call(METERING, "AWSMPMeteringService.ResolveCustomer", { RegistrationToken: token });
      if (!accountOk(d.CustomerAWSAccountId) || !licenseOk(d.LicenseArn) || !productOk(d.ProductCode)) {
        throw Object.assign(new Error("ResolveCustomer: unexpected answer"), { status: 502, type: "BadAnswer" }) as AwsError;
      }
      return { customerAwsAccountId: d.CustomerAWSAccountId, licenseArn: d.LicenseArn, productCode: d.ProductCode,
        customerIdentifier: typeof d.CustomerIdentifier === "string" && d.CustomerIdentifier ? d.CustomerIdentifier : null };
    },
    async entitlements(productCode, licenseArn) {
      const out: Entitlement[] = [];
      let next: string | undefined;
      for (let page = 0; page < 20; page++) {
        const d = await call(ENTITLEMENT, "AWSMPEntitlementService.GetEntitlements",
          { ProductCode: productCode, Filter: { LICENSE_ARN: [licenseArn] }, MaxResults: 25, ...(next ? { NextToken: next } : {}) });
        for (const e of (Array.isArray(d.Entitlements) ? d.Entitlements : []) as Obj[]) {
          const v = e.Value ?? {};
          const value = typeof v.IntegerValue === "number" ? v.IntegerValue : typeof v.DoubleValue === "number" ? v.DoubleValue
            : v.BooleanValue === true ? 1 : v.BooleanValue === false ? 0 : null;
          out.push({ dimension: String(e.Dimension ?? ""), value, licenseArn: typeof e.LicenseArn === "string" ? e.LicenseArn : null,
            accountId: typeof e.CustomerAWSAccountId === "string" ? e.CustomerAWSAccountId : null,
            // AWS's JSON protocol sends timestamps as epoch seconds
            expires: typeof e.ExpirationDate === "number" ? new Date(e.ExpirationDate * 1000).toISOString() : null });
        }
        next = typeof d.NextToken === "string" && d.NextToken ? d.NextToken : undefined;
        if (!next) break;
      }
      return out;
    },
    async meter(records) {
      if (records.length < 1 || records.length > 25) throw new Error("meter: 1 to 25 records a call");
      const d = await call(METERING, "AWSMPMeteringService.BatchMeterUsage", {
        UsageRecords: records.map((r) => ({ LicenseArn: r.licenseArn, CustomerAWSAccountId: r.customerAwsAccountId, Dimension: r.dimension,
          Quantity: r.quantity, Timestamp: Math.floor(r.at.getTime() / 1000) })),
      });
      const results = ((Array.isArray(d.Results) ? d.Results : []) as Obj[]).map((x) => ({ status: String(x.Status ?? ""),
        recordId: typeof x.MeteringRecordId === "string" ? x.MeteringRecordId : null,
        licenseArn: String(x.UsageRecord?.LicenseArn ?? ""), dimension: String(x.UsageRecord?.Dimension ?? ""), at: Number(x.UsageRecord?.Timestamp ?? 0) }));
      return { results, unprocessed: Array.isArray(d.UnprocessedRecords) ? d.UnprocessedRecords.length : 0 };
    },
  };
}

/** How many stores a license pays for now, from its entitlements: the store_plan dimension's quantity, 0 once it has
 *  expired. A license with no store_plan entitlement pays for none. */
export function storesOf(ents: Entitlement[], now = Date.now()): { stores: number; expires: string | null } {
  let stores = 0; let expires: string | null = null;
  for (const e of ents) {
    if (e.dimension !== DIMENSIONS.store) continue;
    if (e.expires && Date.parse(e.expires) <= now) continue;
    const n = Math.max(0, Math.min(10000, Math.floor(Number(e.value) || 0)));
    if (n > stores) { stores = n; expires = e.expires; }
  }
  return { stores, expires };
}
