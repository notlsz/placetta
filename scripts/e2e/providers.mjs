/* Google, Microsoft and Twilio Verify as Supabase's auth server sees them, for scripts/e2e/signin.ts: a proxy it is
   pointed at (HTTPS_PROXY, with this process's own certificate trusted) that answers for their hosts and no other.
   Nothing leaves the machine. Who signs in is set by the test: POST /as {google|microsoft: {sub, email, verified, name}}. */
import { createServer as https } from "node:https";
import { createServer as http } from "node:http";
import { connect } from "node:net";
import { execFileSync } from "node:child_process";
import { createSign, generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";

const [dir, port] = [process.argv[2], Number(process.argv[3])];
const HOSTS = ["accounts.google.com", "oauth2.googleapis.com", "www.googleapis.com", "openidconnect.googleapis.com", "login.microsoftonline.com", "graph.microsoft.com", "verify.twilio.com"];
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", `${dir}/k.pem`, "-out", `${dir}/ca.pem`, "-subj", "/CN=placetta-e2e",
  "-addext", `subjectAltName=${HOSTS.map(h => "DNS:" + h).join(",")}`], { stdio: "ignore" });
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "e2e", use: "sig", alg: "RS256" };
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const sign = (c) => { const t = `${b64({ alg: "RS256", kid: "e2e", typ: "JWT" })}.${b64(c)}`; return `${t}.${createSign("RSA-SHA256").update(t).sign(privateKey, "base64url")}`; };
const TENANT = "9188040d-6c67-4c5b-b112-36a304b66dad";
const who = {}, texts = [], unknown = [];
const now = () => Math.floor(Date.now() / 1000);

function answer(host, path, form) {
  const disc = (iss, a, t, k, u) => ({ issuer: iss, authorization_endpoint: a, token_endpoint: t, jwks_uri: k, userinfo_endpoint: u, id_token_signing_alg_values_supported: ["RS256"], response_types_supported: ["code"], subject_types_supported: ["public"] });
  if (host === "accounts.google.com" && path === "/.well-known/openid-configuration")
    return disc("https://accounts.google.com", "https://accounts.google.com/o/oauth2/v2/auth", "https://oauth2.googleapis.com/token", "https://www.googleapis.com/oauth2/v3/certs", "https://openidconnect.googleapis.com/v1/userinfo");
  if (host === "www.googleapis.com" && path === "/oauth2/v3/certs") return { keys: [jwk] };
  if ((host === "oauth2.googleapis.com" || host === "accounts.google.com") && /token$/.test(path)) {
    const g = who.google;
    return { access_token: "ga", token_type: "Bearer", expires_in: 3600, id_token: sign({ iss: "https://accounts.google.com", aud: "google-client", azp: "google-client", sub: g.sub, email: g.email, email_verified: g.verified !== false, name: g.name, iat: now(), exp: now() + 3600 }) };
  }
  if (host === "login.microsoftonline.com") {
    const iss = `https://login.microsoftonline.com/${TENANT}/v2.0`;
    if (/openid-configuration$/.test(path)) return disc(iss, `https://login.microsoftonline.com/common/oauth2/v2.0/authorize`, `https://login.microsoftonline.com/common/oauth2/v2.0/token`, `https://login.microsoftonline.com/common/discovery/v2.0/keys`, "https://graph.microsoft.com/oidc/userinfo");
    if (/\/keys$/.test(path)) return { keys: [{ ...jwk, issuer: iss }] };
    if (/\/token$/.test(path)) {
      const m = who.microsoft;
      return { access_token: "ma", token_type: "Bearer", expires_in: 3600, id_token: sign({ iss, aud: "microsoft-client", sub: m.sub, oid: m.sub, tid: TENANT, email: m.email, preferred_username: m.email, name: m.name, ver: "2.0", ...(m.verified ? { xms_edov: true } : "edov" in m ? { xms_edov: m.edov } : {}), iat: now(), nbf: now() - 5, exp: now() + 3600 }) };
    }
  }
  if (host === "verify.twilio.com") {
    const to = form.get("To");
    if (/\/Verifications$/.test(path)) {
      if (/^\+999/.test(to)) return { __status: 400, code: 60200, message: "Invalid parameter `To`", status: 400 };
      texts.push({ to, channel: form.get("Channel") }); return { __status: 201, sid: "VE1", status: "pending", to, valid: false };
    }
    if (/\/VerificationCheck$/.test(path)) { const ok = form.get("Code") === "246810" && texts.some(t => t.to.replace(/\D/g, "") === String(to).replace(/\D/g, "")); return { sid: "VE1", to, status: ok ? "approved" : "pending", valid: ok }; }
  }
  unknown.push(`${host}${path}`);
  return { __status: 404 };
}
const tls = https({ key: readFileSync(`${dir}/k.pem`), cert: readFileSync(`${dir}/ca.pem`) }, (q, r) => {
  let b = ""; q.on("data", c => (b += c)); q.on("end", () => {
    const a = answer(q.headers.host.split(":")[0], q.url.split("?")[0], new URLSearchParams(b)), st = a.__status ?? 200; delete a.__status;
    r.writeHead(st, { "content-type": "application/json" }); r.end(JSON.stringify(a));
  });
}).listen(0, "127.0.0.1", () => {
  http((q, r) => {   // the test's own door
    let b = ""; q.on("data", c => (b += c)); q.on("end", () => { if (q.url === "/as") Object.assign(who, JSON.parse(b)); r.writeHead(200, { "content-type": "application/json" }); r.end(JSON.stringify({ texts, unknown })); });
  }).on("connect", (q, sock) => {
    if (!HOSTS.includes(q.url.split(":")[0])) { unknown.push(q.url); sock.end("HTTP/1.1 403 Forbidden\r\n\r\n"); return; }
    const up = connect(tls.address().port, "127.0.0.1", () => { sock.write("HTTP/1.1 200 OK\r\n\r\n"); up.pipe(sock); sock.pipe(up); });
    up.on("error", () => sock.destroy()); sock.on("error", () => up.destroy());
  }).listen(port, "127.0.0.1", () => console.log("providers ready"));
});
