// Odelia says who she is. Every page she asks an agency's site for can carry a signature (Web Bot Auth: HTTP Message
// Signatures, RFC 9421) made with a key only this worker holds; the public half is served by the worker at
// /.well-known/http-message-signatures-directory. A site, or the company guarding it, can check it and know this is
// Placetta filing for a customer, not an unknown bot, and so has less reason to ask for a CAPTCHA. Muse has signed its
// requests this way since 2026-11-07. It is the honest half of what Muse does: the other half, software that beats
// CAPTCHAs, is never built here. A signature asks for nothing and opens nothing: a site that still wants a person gets
// one (run.ts handBack).
//
//   FILER_SIGNING_KEY   an Ed25519 private key (PEM, or its base64). Without it nothing is signed and nothing changes.
//   what is signed      the site's own name (@authority) and who signs, for a minute; never a path, a query or a value
//   where it goes       the run's agency hosts only, over https; never another site or a CAPTCHA provider
//
// Cloudflare checks a signature only once the directory is registered with it (its dashboard, Bot Submission Form).
// Format: developers.cloudflare.com/bots/reference/bot-verification/web-bot-auth (read 2026-12-18). Tests: test/signed.test.ts.
import { createHash, createPrivateKey, createPublicKey, sign, type KeyObject } from "node:crypto";

export const DIRECTORY = "/.well-known/http-message-signatures-directory";
export type Signer = { headers(url: string, now?: number): Record<string, string>; directory(now?: number): { body: string; headers: Record<string, string> } };

export function signerFrom(env: Record<string, string | undefined>, publicUrl: string | null): Signer | null {
  const raw = (env.FILER_SIGNING_KEY ?? "").trim();
  if (!raw || !publicUrl || !/^https:\/\/[a-z0-9.-]+$/i.test(publicUrl)) return null;
  let key: KeyObject;
  try { key = createPrivateKey(raw.includes("BEGIN") ? raw.replace(/\\n/g, "\n") : Buffer.from(raw, "base64").toString("utf8")); } catch { return null; }
  if (key.asymmetricKeyType !== "ed25519") return null;
  const x = createPublicKey(key).export({ format: "jwk" }).x!;
  // RFC 7638: the thumbprint is the hash of the key's required members, in this order
  const keyid = createHash("sha256").update(JSON.stringify({ crv: "Ed25519", kty: "OKP", x })).digest("base64url");
  const made = (lines: [string, string][], params: string) => {
    const base = [...lines.map(([k, v]) => `${k}: ${v}`), `"@signature-params": ${params}`].join("\n");
    return sign(null, Buffer.from(base), key).toString("base64");
  };
  const at = (now: number) => Math.floor(now / 1000);
  return {
    headers(url, now = Date.now()) {
      const u = new URL(url), agent = `"${publicUrl}"`;
      const params = `("@authority" "signature-agent");created=${at(now)};expires=${at(now) + 60};keyid="${keyid}";alg="ed25519";tag="web-bot-auth"`;
      return { "signature-agent": agent, "signature-input": `sig1=${params}`, signature: `sig1=:${made([['"@authority"', u.host.toLowerCase()], ['"signature-agent"', agent]], params)}:` };
    },
    // its own address only, whatever Host was asked for: nobody gets a signature over a name of their choosing
    directory(now = Date.now()) {
      const params = `("@authority";req);created=${at(now)};expires=${at(now) + 300};keyid="${keyid}";alg="ed25519";tag="http-message-signatures-directory"`;
      return { body: JSON.stringify({ keys: [{ kty: "OKP", crv: "Ed25519", x }] }), headers: { "Content-Type": "application/http-message-signatures-directory+json", "Cache-Control": "max-age=60",
        "Signature-Input": `sig1=${params}`, Signature: `sig1=:${made([['"@authority";req', new URL(publicUrl).host.toLowerCase()]], params)}:` } };
    },
  };
}
