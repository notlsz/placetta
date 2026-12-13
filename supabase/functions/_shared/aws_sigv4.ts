// AWS Signature Version 4, by hand with Web Crypto, so the AWS Marketplace calls (aws_marketplace.ts) need no SDK in
// the edge function. It follows AWS's published algorithm: the canonical request, the string to sign, the signing key
// derived from the secret by date, region and service, and the Authorization header. aws_sigv4_test.ts checks it
// against AWS's own published test vector (get-vanilla), so a mistake here can't reach AWS unnoticed.
// The credentials come from the function's secrets (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_SESSION_TOKEN
// for temporary ones); they are never logged, returned or stored.

export type AwsCreds = { accessKeyId: string; secretAccessKey: string; sessionToken?: string };
export type SignInput = {
  method: string;
  host: string;
  path?: string;
  /** already-encoded query string, e.g. "a=1&b=2" (sorted here) */
  query?: string;
  /** extra headers to sign and send (lower-case names are used for signing) */
  headers?: Record<string, string>;
  body?: string;
  region: string;
  service: string;
  /** "YYYYMMDDTHHMMSSZ"; defaults to now */
  amzDate?: string;
};

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export async function sha256Hex(s: string): Promise<string> { return hex(await crypto.subtle.digest("SHA-256", enc.encode(s))); }
async function hmac(key: BufferSource, s: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return await crypto.subtle.sign("HMAC", k, enc.encode(s));
}

/** "20150830T123600Z" for a Date. */
export const amzDateOf = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Signs a request. Returns the headers to send (the ones given, plus host, x-amz-date, the session token when there
 *  is one, and Authorization). */
export async function sign(input: SignInput, creds: AwsCreds): Promise<Record<string, string>> {
  const amzDate = input.amzDate ?? amzDateOf(new Date());
  if (!/^\d{8}T\d{6}Z$/.test(amzDate)) throw new Error("bad amz date");
  const day = amzDate.slice(0, 8);
  const headers: Record<string, string> = { ...(input.headers ?? {}), host: input.host, "x-amz-date": amzDate };
  if (creds.sessionToken) headers["x-amz-security-token"] = creds.sessionToken;
  const lower = Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v).trim().replace(/\s+/g, " ")] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const canonHeaders = lower.map(([k, v]) => `${k}:${v}\n`).join("");
  const signed = lower.map(([k]) => k).join(";");
  const query = (input.query ?? "").split("&").filter(Boolean).sort().join("&");
  const canonical = [input.method.toUpperCase(), input.path ?? "/", query, canonHeaders, signed, await sha256Hex(input.body ?? "")].join("\n");
  const scope = `${day}/${input.region}/${input.service}/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(canonical)].join("\n");
  let key = await hmac(enc.encode(`AWS4${creds.secretAccessKey}`), day);
  key = await hmac(key, input.region);
  key = await hmac(key, input.service);
  key = await hmac(key, "aws4_request");
  const signature = hex(await hmac(key, toSign));
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(headers)) if (k !== "host") out[k] = v;
  out.Authorization = `AWS4-HMAC-SHA256 Credential=${creds.accessKeyId}/${scope}, SignedHeaders=${signed}, Signature=${signature}`;
  return out;
}
