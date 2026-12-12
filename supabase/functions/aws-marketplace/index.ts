// aws-marketplace: wiring for logic.ts (the doors are described there and in docs/AWS-MARKETPLACE.md). Deployed with
// verify_jwt = false (supabase/config.toml): AWS's buyers and EventBridge carry no Supabase token, so each door checks
// its own (the registration token with AWS, the events key, the monitor key, the owner's sign-in).
// Secrets: AWS_MP_ACCESS_KEY_ID and AWS_MP_SECRET_ACCESS_KEY (an IAM user allowed only aws-marketplace:ResolveCustomer,
// BatchMeterUsage and GetEntitlements), AWS_MP_PRODUCT_CODE (the listing's product code), AWS_MP_EVENTS_KEY (32 or
// more random characters, sent by the EventBridge API destination in the x-placetta-aws-key header).
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { client } from "../_shared/aws_marketplace.ts";
import { sha256Hex } from "../_shared/aws_sigv4.ts";
import { appOriginsSetting } from "../_shared/public_url.ts";
import { fulfill, link, onEvent, sameKey, sweep, type Deps, type Out } from "./logic.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient((env("SUPABASE_URL") ?? "").replace(/\/+$/, ""), env("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
const origin = appOriginsSetting(env).split(",").filter(Boolean)[0] ?? "https://placetta.com";
const CORS = { "access-control-allow-origin": origin, "access-control-allow-headers": "authorization, content-type, apikey, x-client-info", "access-control-allow-methods": "POST, OPTIONS", "vary": "origin" };

const deps: Deps = {
  aws: client(() => {
    const id = env("AWS_MP_ACCESS_KEY_ID"), secret = env("AWS_MP_SECRET_ACCESS_KEY");
    return id && secret ? { accessKeyId: id, secretAccessKey: secret } : null;
  }),
  async rpc(fn, args) {
    const { data, error } = await admin.rpc(fn, args);
    if (error) throw new Error(`${fn}: ${error.code ?? ""} ${String(error.message ?? "").slice(0, 80)}`);
    return data;
  },
  product: env("AWS_MP_PRODUCT_CODE") || null,
  origin,
  code: () => {
    const b = crypto.getRandomValues(new Uint8Array(32));
    return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  sha256: sha256Hex,
  now: () => Date.now(),
};

const send = (o: Out, cors = false) => o.location
  ? new Response(null, { status: o.status, headers: { location: o.location, "cache-control": "no-store", "referrer-policy": "no-referrer" } })
  : new Response(JSON.stringify(o.body ?? {}), { status: o.status, headers: { "content-type": "application/json", "cache-control": "no-store", ...(cors ? CORS : {}) } });

Deno.serve(async (req) => {
  const door = new URL(req.url).pathname.replace(/\/+$/, "").split("/").pop();
  if (req.method === "OPTIONS" && door === "link") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return send({ status: 405, body: { ok: false } });
  try {
    if (door === "link") {
      const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
      const { data } = await admin.auth.getUser(jwt);
      if (!data?.user) return send({ status: 401, body: { ok: false, code: "unauthorized" } }, true);
      const ok = await deps.rpc("rate_hit", { p_key: `aws_link:${data.user.id}`, p_limit: 10, p_window_seconds: 600 });
      if (ok !== true) return send({ status: 429, body: { ok: false, code: "rate_limited" } }, true);
      let body = {};
      try { body = await req.json(); } catch { /* empty */ }
      return send(await link(deps, data.user.id, body), true);
    }
    if (door === "events") {
      const key = env("AWS_MP_EVENTS_KEY") ?? "";
      if (!sameKey(req.headers.get("x-placetta-aws-key") ?? "", key)) return send({ status: 401, body: { ok: false } });
      let ev = {};
      try { ev = await req.json(); } catch { return send({ status: 400, body: { ok: false } }); }
      return send(await onEvent(deps, ev));
    }
    if (door === "sweep") {
      const good = await deps.rpc("monitor_key_ok", { p_key: req.headers.get("x-monitor-key") ?? "" });
      if (good !== true) return send({ status: 401, body: { ok: false } });
      return send(await sweep(deps));
    }
    // the fulfillment URL: AWS posts the buyer's browser here as a form
    const form = await req.text().then((t) => new URLSearchParams(t.slice(0, 8192))).catch(() => new URLSearchParams());
    return send(await fulfill(deps, form.get("x-amzn-marketplace-token")));
  } catch (e) {
    console.error("aws-marketplace:", door, (e as Error).message.slice(0, 160));
    return door === "aws-marketplace" ? send({ status: 303, location: `${origin}/app/#aws=error` }) : send({ status: 500, body: { ok: false } });
  }
});
