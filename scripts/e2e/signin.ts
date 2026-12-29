// The stack for `npm run test:signin` (scripts/signin-walk.mjs): Supabase's own auth server (the one it runs, from
// ghcr.io/supabase/gotrue) on a real Postgres with every migration, PostgREST and the edge functions behind the local
// gateway, and Google, Microsoft and Twilio Verify answered on this machine (scripts/e2e/providers.mjs).
// Usage: deno run -A scripts/e2e/signin.ts <auth binary's folder> <work folder> [pay|rfp]. Prints READY <json>; ends on stdin's
// end. With "pay" (scripts/pay-walk.mjs): a Stripe on this machine too (stripe.ts), its webhook, and the mail it sends kept.
// With "rfp" (scripts/rfp-walk.mjs): the proposal room, its own calls to itself delivered, its models answered by rfp-models.ts.
import { JWT_SECRET, PROD_URL, signJwt, startStack } from "./infra.ts";
import { makeStripe } from "./stripe.ts";
const [authDir, dir, mode] = Deno.args, PAY = mode === "pay", RFP = mode === "rfp";
const PROVIDERS = 24390, AUTH = 24391, CONTROL = 24392, APP = 24393;
const prov = new Deno.Command("node", { args: [new URL("./providers.mjs", import.meta.url).pathname, dir, String(PROVIDERS)], stdout: "null", stderr: "inherit" }).spawn();
for (let i = 0; ; i++) { if (await fetch(`http://127.0.0.1:${PROVIDERS}/`).then((r) => r.json()).catch(() => null)) break; if (i > 100) throw new Error("providers didn't start"); await new Promise((r) => setTimeout(r, 100)); }

const app = `http://127.0.0.1:${APP}`;
let authEnv: Record<string, string> = {};
const stack = await startStack((s) => console.error("  " + s), {
  auth: async (dbUrl) => {
    authEnv = {
      PATH: "/usr/bin:/bin", GOTRUE_DB_DRIVER: "postgres", DATABASE_URL: dbUrl.replace("postgres@", "supabase_auth_admin@") + "?sslmode=disable", GOTRUE_DB_NAMESPACE: "auth",
      GOTRUE_DB_MIGRATIONS_PATH: `${authDir}/etc/auth/migrations`,
      GOTRUE_API_HOST: "127.0.0.1", PORT: String(AUTH), API_EXTERNAL_URL: "http://127.0.0.1:24321/auth/v1", GOTRUE_SITE_URL: `${app}/app/`, GOTRUE_URI_ALLOW_LIST: `${app}/**`,
      GOTRUE_JWT_SECRET: JWT_SECRET, GOTRUE_JWT_EXP: "3600", GOTRUE_JWT_AUD: "authenticated", GOTRUE_JWT_DEFAULT_GROUP_NAME: "authenticated", GOTRUE_JWT_ADMIN_ROLES: "service_role",
      GOTRUE_EXTERNAL_EMAIL_ENABLED: "true", GOTRUE_MAILER_AUTOCONFIRM: "true",   // as the live project is set (/auth/v1/settings, 2026-12-23)
      GOTRUE_EXTERNAL_GOOGLE_ENABLED: "true", GOTRUE_EXTERNAL_GOOGLE_CLIENT_ID: "google-client", GOTRUE_EXTERNAL_GOOGLE_SECRET: "x", GOTRUE_EXTERNAL_GOOGLE_REDIRECT_URI: "http://127.0.0.1:24321/auth/v1/callback",
      GOTRUE_EXTERNAL_AZURE_ENABLED: "true", GOTRUE_EXTERNAL_AZURE_CLIENT_ID: "microsoft-client", GOTRUE_EXTERNAL_AZURE_SECRET: "x", GOTRUE_EXTERNAL_AZURE_REDIRECT_URI: "http://127.0.0.1:24321/auth/v1/callback", GOTRUE_EXTERNAL_AZURE_URL: "https://login.microsoftonline.com/common",
      GOTRUE_EXTERNAL_PHONE_ENABLED: "true", GOTRUE_SMS_AUTOCONFIRM: "false", GOTRUE_SMS_PROVIDER: "twilio_verify", GOTRUE_SMS_MAX_FREQUENCY: "1s", GOTRUE_SMS_OTP_EXP: "600",
      GOTRUE_SMS_TWILIO_VERIFY_ACCOUNT_SID: "AC1", GOTRUE_SMS_TWILIO_VERIFY_AUTH_TOKEN: "x", GOTRUE_SMS_TWILIO_VERIFY_MESSAGE_SERVICE_SID: "VA1",
      GOTRUE_MFA_TOTP_ENROLL_ENABLED: "true", GOTRUE_MFA_TOTP_VERIFY_ENABLED: "true", GOTRUE_LOG_LEVEL: "warn", GOTRUE_RATE_LIMIT_OTP: "1000",
      HTTPS_PROXY: `http://127.0.0.1:${PROVIDERS}`, SSL_CERT_FILE: `${dir}/ca.pem`,
    };
    const m = await new Deno.Command(`${authDir}/bin/auth`, { args: ["migrate"], env: authEnv, clearEnv: true, stdout: "piped", stderr: "piped" }).output();
    if (!m.success) throw new Error("auth migrate: " + new TextDecoder().decode(m.stderr).slice(-1500));
  },
});
const { sql } = stack;
const srv = new Deno.Command(`${authDir}/bin/auth`, { args: ["serve"], env: authEnv, clearEnv: true, stdout: "null", stderr: "inherit" }).spawn();
for (let i = 0; ; i++) { if (await fetch(`http://127.0.0.1:${AUTH}/health`).then((r) => r.ok).catch(() => false)) break; if (i > 100) throw new Error("the auth server didn't start"); await new Promise((r) => setTimeout(r, 100)); }

const service = await signJwt({ role: "service_role" }), anon = await signJwt({ role: "anon" });
for (const [k, v] of Object.entries({ SUPABASE_URL: "http://127.0.0.1:24321", SUPABASE_SERVICE_ROLE_KEY: service, SUPABASE_ANON_KEY: anon, APP_URL: app, ANTHROPIC_API_KEY: "never-called", OPENAI_API_KEY: "never-called",
  AZURE_SPEECH_KEY: "never-called", AZURE_SPEECH_REGION: "eastus" })) Deno.env.set(k, v);
await sql`update public.app_settings set payments_on = true`;   // as live
if (PAY) for (const [k, v] of Object.entries({ STRIPE_SECRET_KEY: "sk_test_local", STRIPE_PUBLISHABLE_KEY: "pk_test_local", SITE_ORIGIN: app, APP_ORIGINS: app, RESEND_API_KEY: "re_local", MAIL_FROM: "Placetta <hello@placetta.example>" })) Deno.env.set(k, v);
if (RFP) for (const [k, v] of Object.entries({ RESEND_API_KEY: "re_local", MAIL_FROM: "Placetta <hello@placetta.example>" })) Deno.env.set(k, v);
const mail: { to: string[]; subject: string; text: string }[] = [];
const stripe = makeStripe({ gateway: `http://127.0.0.1:${CONTROL}`, deliver: (raw, sig) => realFetch("http://127.0.0.1:24321/functions/v1/stripe-webhook", { method: "POST", headers: { "stripe-signature": sig, "content-type": "application/json" }, body: raw }) });
// any call to a paid service is counted, never made
const paidCalls: string[] = [], realFetch = globalThis.fetch;
globalThis.fetch = ((i: RequestInfo | URL, init?: RequestInit) => {
  const u = new URL(i instanceof Request ? i.url : String(i)), h = u.hostname;
  if (h === "127.0.0.1" || h === "localhost") return realFetch(i, init);
  if (PAY && h === "api.stripe.com") return Promise.resolve(stripe.api(u, init?.method ?? "GET", String(init?.body ?? ""), new Headers(init?.headers)));
  if (RFP && h === "api.anthropic.com") return models(JSON.parse(String(init?.body)));
  if ((PAY || RFP) && h === "api.resend.com") { mail.push(JSON.parse(String(init?.body))); return Promise.resolve(Response.json({ id: "mail" })); }
  paidCalls.push(h); return Promise.resolve(new Response("{}", { status: 503 }));
}) as typeof fetch;
const { models } = await import("./rfp-models.ts");
const gw = await import("./gateway.ts");
await gw.loadFunctions(RFP ? ["rfp"] : ["agent-run", "agent", "browser-step", "tts", "voice", "billing", ...(PAY ? ["buy", "stripe-webhook"] : [])]);
gw.startGateway(sql, stack.restPort, `http://127.0.0.1:${AUTH}`);
// what the database asks the room to do next goes to this gateway, never to the live project
if (RFP) (async () => { for (;; await new Promise((r) => setTimeout(r, 300))) for (const r of await sql`update net.http_request_queue set delivered_at = now() where delivered_at is null returning url, headers, body`.catch(() => [])) if (/\/functions\/v1\/rfp$/.test(String(r.url))) void realFetch(String(r.url).replace(PROD_URL, "http://127.0.0.1:24321"), { method: "POST", headers: r.headers as Record<string, string>, body: JSON.stringify(r.body) }).then((x) => x.body?.cancel(), () => undefined); })();
// the test's own door: a query (tagged by the test, never by the app), and the paid calls counted
Deno.serve({ hostname: "127.0.0.1", port: CONTROL, onListen: () => {} }, async (req) => {
  const at = new URL(req.url).pathname, checkout = /^\/stripe\/(cs_test_\w+)$/.exec(at);
  if (at === "/paid") return Response.json({ calls: paidCalls, errors: gw.fnErrors });
  // the checkout page a browser is sent to: Pay takes the money and sends the person on, as Stripe's does
  if (checkout) return req.method === "POST" ? new Response(null, { status: 303, headers: { location: await stripe.pay(checkout[1], String((await req.formData()).get("email") ?? "")) } }) : stripe.page(checkout[1]);
  if (at === "/mail") return Response.json(mail);
  if (at === "/stripe") {   // what the test turns or does as Stripe; answers with everything it holds
    const b = await req.json().catch(() => ({}));
    Object.assign(stripe.set, b.set ?? {});
    for (const [k, v] of Object.entries(b.price ?? {})) Object.assign(stripe.prices.get(k)!, v);
    const to = b.pay ? await stripe.pay(b.pay, b.email) : null;
    if (b.clears) await stripe.clears(b.clears);
    if (b.cancel) await stripe.cancel(b.cancel);
    return Response.json({ to, set: stripe.set, sessions: [...stripe.sessions.values()], subs: [...stripe.subs.values()], asked: stripe.asked });
  }
  try { return Response.json(await sql.unsafe(await req.text())); } catch (e) { return Response.json({ error: String((e as Error).message) }, { status: 400 }); }
});
console.log("READY " + JSON.stringify({ anon, app: APP, control: CONTROL, providers: PROVIDERS }));
for await (const _ of Deno.stdin.readable) { /* until the walk ends */ }
for (const p of [srv, prov]) { try { p.kill("SIGTERM"); } catch { /* gone */ } }
await stack.stop();
Deno.exit(0);
