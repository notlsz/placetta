// partner-api: the read-only Partner API (an approved partner's consenting referrals, by API key) and the embedded
// plan box partners put on their own sites (site/embed.js). The rules are in logic.ts; this file wires in the
// database (service role: every call is checked there first), the rate limit and the registry. Documented in
// docs/PARTNER_API.md. Deployed with verify_jwt = false (supabase/config.toml): it checks its own keys.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { handle, type Deps, type PlanRow, type ReferralRow } from "./logic.ts";
// @ts-types="./plan.d.ts"
import { agentOrder, agentQuote, agentSetup, agentSetupQuestions, orderRef, preloadGazetteer, previewPlan, stateOf } from "./plan.js";
import { saveSetup, type SetupRow } from "../_shared/agent_setup.ts";
import { appOriginsSetting } from "../_shared/public_url.ts";
import { sendEmail, systemMailReady } from "../_shared/email.ts";

const URL_ = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
const origin = appOriginsSetting((k) => Deno.env.get(k)).split(",").filter(Boolean)[0] ?? "https://placetta.com";

const deps: Deps = {
  async auth(hash) {
    const { data, error } = await admin.rpc("partner_api_auth", { p_hash: hash });
    if (error) { console.error("partner_api_auth", error.code ?? ""); return null; }
    return (data as string | null) ?? null;
  },
  async referrals(partnerId) {
    const { data, error } = await admin.rpc("partner_api_referrals", { p_partner: partnerId });
    if (error) throw new Error(`referrals failed: ${error.code ?? ""}`);
    return (data ?? []) as ReferralRow[];
  },
  async limit(key, max, windowSeconds) {
    const { data, error } = await admin.rpc("rate_hit", { p_key: key, p_limit: max, p_window_seconds: windowSeconds });
    if (error) { console.error("rate_hit", error.code ?? ""); return false; }
    return data === true;
  },
  plan(what, where) {
    if (!stateOf(where)) return null;
    return previewPlan(what, where) as unknown as { apps: PlanRow[] };
  },
  async partner(code) {
    const { data, error } = await admin.rpc("partner_lookup", { p_code: code });
    if (error) return null;
    return ((data as { org_name?: string } | null)?.org_name) ?? null;
  },
  appOrigin: origin,
  quote: (input, today) => agentQuote(input, today),
  order: (input, o) => agentOrder(input, o),
  today: () => new Date().toISOString().slice(0, 10),
  newRef: () => orderRef(crypto.getRandomValues(new Uint8Array(8))),
  // Agents ordering for a business (docs/AGENT-COMMERCE.md). On unless AGENT_ORDERS=off.
  setupQuestions: (input) => agentSetupQuestions(input),
  setup: (input, today) => agentSetup(input, today),
  // An account an agent sets up waits for the owner's approval by email (_shared/agent_setup.ts).
  ...(Deno.env.get("AGENT_ORDERS") !== "off" ? { saveOrder, saveSetup: async (row: Record<string, unknown>, answer: Record<string, unknown>) => {
    const r = await saveSetup(admin, (k) => Deno.env.get(k), origin, row as unknown as SetupRow, answer, "api");
    return r.ok ? r.answer : r.why;
  } } : {}),
};

async function saveOrder(row: Record<string, unknown>, answer: Record<string, unknown>): Promise<boolean> {
  const { error } = await admin.from("plan_requests").insert(row);
  if (error) { console.error("agent order", error.code ?? ""); return false; }
  const env = (k: string) => Deno.env.get(k);
  if (systemMailReady(env)) {
    const a = row.answers as Record<string, unknown>, t = a.totals as Record<string, number>;
    const text = [`${answer.order_ref}: ${row.company} wants ${row.industry} in ${row.market}, ${row.locations} store(s), billed ${a.billing}ly.`,
      `Contact: ${a.contact_name ?? ""} <${row.email}>. Ordered by: ${a.agent ?? "an agent (no name given)"}.`, a.note ? `Note: ${a.note}` : "",
      `Quote ${a.quote_id}: Placetta first year $${t.placetta_first_year_usd}, agency fees known $${t.agency_fees_known_usd}.`,
      "Confirm with the contact before anything is filed. Row: plan_requests, source agent:api."].filter(Boolean).join("\n");
    await sendEmail(env, { from: env("MAIL_FROM")!, to: [env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: `Agent order ${answer.order_ref}: ${row.company}`, text }).catch(() => undefined);
  }
  console.log(`partner-api order ${answer.order_ref}`);
  return true;
}

Deno.serve(async (req) => {
  try {
    // the open places database, from the site, once per isolate (src/geo/gazetteer.ts)
    await preloadGazetteer(`${origin}/app/data/places-v1.json`, 3000);
    return await handle(req, deps);
  } catch (e) {
    console.error("partner-api:", (e as Error).message?.slice(0, 200));
    return new Response(JSON.stringify({ error: { code: "internal", message: "Something went wrong. Try again." } }), {
      status: 500, headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json; charset=utf-8" },
    });
  }
});
