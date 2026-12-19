import { appOriginsSetting, publicFunctionsUrl } from "../_shared/public_url.ts";
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { saveSetup, type SetupRow } from "../_shared/agent_setup.ts";
// mcp: Placetta's own MCP server, read only, for Claude, ChatGPT and any other MCP client. The protocol and the rules
// are in logic.ts; the tools are src/mcpServer.ts, bundled into tools.js by `npm run build:agent`. This file wires in the
// database with the service role: every call is checked against its token first (mcp_token_auth), reads only that
// token's workspace, is rate-limited (rate_hit) and is logged in agent_tool_calls. Deployed with verify_jwt = false
// (supabase/config.toml): it checks its own tokens. Setup for each assistant: docs/MCP_SERVER.md.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { type Audit, type Deps, handle, type Token } from "./logic.ts";
// @ts-types="./tools.d.ts"
import { checkArgs, preloadGazetteer, getPrompt, listResources, ORDER_TOOLS, page, PROMPTS, PUBLIC_TOOLS, readResource, RESOURCE_TEMPLATES, resourceScope, runMcpTool, ToolError, TOOLS, type EventRow, type FilingRow } from "./tools.js";

const URL_ = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
// browser clients allowed besides the app's own origins (servers send no Origin and aren't affected)
const origins = [...appOriginsSetting((k) => Deno.env.get(k)).split(","), ...(Deno.env.get("MCP_ALLOWED_ORIGINS") ?? "").split(","), "https://claude.ai", "https://chatgpt.com"]
  .map((x) => x.trim()).filter(Boolean);

const deps: Deps = {
  async auth(hash) {
    const { data, error } = await admin.rpc("mcp_token_auth", { p_hash: hash });
    if (error) { console.error("mcp_token_auth", error.code ?? ""); return null; }
    return (data as Token | null) ?? null;
  },
  async limit(key, max, windowSeconds) {
    const { data, error } = await admin.rpc("rate_hit", { p_key: key, p_limit: max, p_window_seconds: windowSeconds });
    if (error) { console.error("rate_hit", error.code ?? ""); return false; }
    return data === true;
  },
  async workspace(id) {
    const { data, error } = await admin.from("workspaces").select("name, state").eq("id", id).maybeSingle();
    if (error) throw new Error(`workspace read failed: ${error.code ?? ""}`);
    return data as { name: string; state: unknown } | null;
  },
  async filings(id) {
    const { data, error } = await admin.from("filings").select("id, app_id, title, agency, status, confirmation_number, submitted_at, decided_at, updated_at")
      .eq("workspace_id", id).order("updated_at", { ascending: false }).limit(200);
    if (error) throw new Error(`filings read failed: ${error.code ?? ""}`);
    return (data ?? []) as FilingRow[];
  },
  // the timelines (migration 20261026120000_status_tracking); before it is applied, none
  async events(id) {
    const { data, error } = await admin.from("filing_events").select("filing_id, at, kind, status, title, source, confidence, url")
      .eq("workspace_id", id).order("at", { ascending: false }).limit(1000);
    if (error) { if (!["42P01", "PGRST205"].includes(String(error.code))) console.error("filing_events", error.code ?? ""); return []; }
    return (data ?? []) as EventRow[];
  },
  async audit(a: Audit) {
    const { error } = await admin.from("agent_tool_calls").insert({ workspace_id: a.workspace_id, actor_id: a.actor_id, actor_role: a.actor_role, tool: a.tool, scope: "read", input_hash: a.input_hash, decision: a.decision, code: a.code, reason: a.reason ?? null });
    if (error) console.error("mcp audit", error.code ?? "");
  },
  tools: TOOLS,
  // The registry tools, the prices and the start link answer with no token (logic.ts, "anon"): how an AI agent that
  // isn't a customer's finds Placetta useful. Counted in the function's log, one line a call, with nothing about who.
  public: PUBLIC_TOOLS,
  usage: (tool, decision) => console.log(`mcp anon ${decision} ${tool}`),
  // Agents ordering for a business (request_order; docs/AGENT-COMMERCE.md). On (the founder, 2026-12-18) unless AGENT_ORDERS=off: each order is
  // a plan_requests row (source agent:mcp) and an email to the team (INTENT_ALERT_TO, else jim.lau@placetta.com). An
  // account an agent sets up (setup_account) waits for the owner's approval by email (_shared/agent_setup.ts).
  orderTools: ORDER_TOOLS,
  ...(Deno.env.get("AGENT_ORDERS") !== "off" ? { order: (tool: string, row: Record<string, unknown>, answer: Record<string, unknown>) => tool === "setup_account" ? setup(row, answer) : saveOrder(row, answer) } : {}),
  run: runMcpTool,
  isToolError: (e) => e instanceof ToolError,
  check: checkArgs,
  today: () => new Date().toISOString().slice(0, 10),
  origins,
  x: { page, RESOURCE_TEMPLATES, listResources, resourceScope, readResource, PROMPTS, getPrompt },
  // OAuth sign-in for Claude's connector directory and ChatGPT apps (oauth.ts; migration 20261028090000_mcp_oauth).
  // MCP_PUBLIC_URL: the address people add (the resource and issuer), when it isn't the function's own.
  // MCP_CONSENT_URL: the app page that asks the person, when it isn't <first APP_ORIGINS>/app/.
  oauth: {
    base: (Deno.env.get("MCP_PUBLIC_URL") ?? `${publicFunctionsUrl((k) => Deno.env.get(k))}/mcp`).replace(/\/+$/, ""),
    consent: Deno.env.get("MCP_CONSENT_URL") ?? `${appOriginsSetting((k) => Deno.env.get(k)).split(",")[0]}/app/`,
    async limit(key, max, windowSeconds) {
      const { data, error } = await admin.rpc("rate_hit", { p_key: key, p_limit: max, p_window_seconds: windowSeconds });
      if (error) { console.error("rate_hit", error.code ?? ""); return false; }
      return data === true;
    },
    async register(name, redirects) {
      const { data, error } = await admin.rpc("mcp_oauth_register", { p_name: name, p_redirects: redirects });
      if (error) { if (!/invalid_redirect_uri/.test(error.message ?? "")) console.error("mcp_oauth_register", error.code ?? ""); return null; }
      return data as { client_id: string; client_name: string; redirect_uris: string[] };
    },
    async client(id, redirect) {
      const { data, error } = await admin.rpc("mcp_oauth_client", { p_client_id: id, p_redirect: redirect });
      if (error) { console.error("mcp_oauth_client", error.code ?? ""); return null; }
      return (data as { name: string; redirect_ok: boolean } | null) ?? null;
    },
    async exchange(codeHash, clientId, redirect, challenge, resource) {
      const { data, error } = await admin.rpc("mcp_oauth_exchange", { p_code_hash: codeHash, p_client_id: clientId, p_redirect: redirect, p_challenge: challenge, p_resource: resource });
      if (error) { console.error("mcp_oauth_exchange", error.code ?? ""); return { error: "invalid_grant" }; }
      return data as Record<string, never>;
    },
    async refresh(refreshHash, clientId) {
      const { data, error } = await admin.rpc("mcp_oauth_refresh", { p_refresh_hash: refreshHash, p_client_id: clientId });
      if (error) { console.error("mcp_oauth_refresh", error.code ?? ""); return { error: "invalid_grant" }; }
      return data as Record<string, never>;
    },
  },
};

async function setup(row: Record<string, unknown>, answer: Record<string, unknown>): Promise<Record<string, unknown> | false> {
  const r = await saveSetup(admin, (k) => Deno.env.get(k), appOriginsSetting((k) => Deno.env.get(k)).split(",")[0] ?? "", row as unknown as SetupRow, answer, "mcp");
  if (r.ok) return r.answer;
  if (r.why === "limited") throw new ToolError("Placetta has already sent this owner the most approval emails it sends in a day. Try again tomorrow, or give your person the start link.", "rate_limited");
  return false;
}

async function saveOrder(row: Record<string, unknown>, answer: Record<string, unknown>): Promise<Record<string, unknown> | false> {
  const { error } = await admin.from("plan_requests").insert(row);
  if (error) { console.error("agent order", error.code ?? ""); return false; }
  const env = (k: string) => Deno.env.get(k);
  if (systemMailReady(env)) {
    const a = row.answers as Record<string, unknown>, t = a.totals as Record<string, number>;
    const text = [`${answer.order_ref}: ${row.company} wants ${row.industry} in ${row.market}, ${row.locations} store(s), billed ${a.billing}ly.`,
      `Contact: ${a.contact_name ?? ""} <${row.email}>. Ordered by: ${a.agent ?? "an agent (no name given)"}.`, a.note ? `Note: ${a.note}` : "",
      `Quote ${a.quote_id}: Placetta first year $${t.placetta_first_year_usd}, agency fees known $${t.agency_fees_known_usd}.`,
      "Confirm with the contact before anything is filed. Row: plan_requests, source agent:mcp."].filter(Boolean).join("\n");
    await sendEmail(env, { from: env("MAIL_FROM")!, to: [env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: `Agent order ${answer.order_ref}: ${row.company}`, text }).catch(() => undefined);
  }
  console.log(`mcp order ${answer.order_ref}`);
  return answer;
}

Deno.serve(async (req) => {
  try {
    // the open places database, from the site, once per isolate (src/geo/gazetteer.ts)
    await preloadGazetteer(`${appOriginsSetting((k) => Deno.env.get(k)).split(",")[0]}/app/data/places-v1.json`, 3000);
    return await handle(req, deps);
  } catch (e) {
    console.error("mcp:", String((e as Error)?.message ?? e).slice(0, 200));
    return new Response(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32603, message: "Something went wrong. Try again." } }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});
