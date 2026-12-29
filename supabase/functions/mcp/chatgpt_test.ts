// Run: deno test -A supabase/functions/mcp/chatgpt_test.ts
// The ChatGPT app's address (.../mcp/chatgpt): the same server with the tools OpenAI's app rules bar left out
// (pricing, quote, request_order), start_plan without its price line, and sign-in by OAuth only. The main address keeps
// every tool. Also: every tool on both addresses says readOnlyHint, destructiveHint and openWorldHint outright, as
// OpenAI asks and Claude's directory checks (title plus the applicable hint).
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { type Deps, handle, sha256, type Token } from "./logic.ts";
import { oauthRoute, type OAuthDeps } from "./oauth.ts";
// @ts-types="./tools.d.ts"
import { CHATGPT_HIDDEN, CHATGPT_OMIT, checkArgs, getPrompt, listResources, ORDER_TOOLS, page, PROMPTS, PUBLIC_TOOLS, readResource, RESOURCE_TEMPLATES, resourceScope, runMcpTool, ToolError, TOOLS } from "./tools.js";

const BASE = "https://www.placetta.com/mcp";
const KEY = "plc_mcp_aaaaaaaa_" + "a".repeat(48);
const A = "11111111-1111-1111-1111-111111111111";
const state = { business: { en: "Sample Tea Co (sample data)", zh: "示例茶饮（示例数据）" }, stores: [], apps: [], deadlines: [] };

function server() {
  const tokens = new Map<string, Token>();
  const ready = (async () => { tokens.set(await sha256(KEY), { token_id: "t-a", prefix: "aaaaaaaa", workspace_id: A, scopes: ["status", "deadlines", "readiness", "plan", "filings"], actor_id: "u-a", role: "owner" }); })();
  const oauth: OAuthDeps = { base: BASE, consent: "https://www.placetta.com/app/", variants: ["chatgpt"], limit: () => Promise.resolve(true),
    register: () => Promise.resolve(null), client: () => Promise.resolve({ name: "ChatGPT", redirect_ok: true }), exchange: () => Promise.resolve({ error: "invalid_grant" }), refresh: () => Promise.resolve({ error: "invalid_grant" }) };
  const deps: Deps = {
    auth: async (h) => { await ready; return tokens.get(h) ?? null; },
    limit: () => Promise.resolve(true),
    workspace: (id) => Promise.resolve(id === A ? { name: "Sample", state } : null),
    filings: () => Promise.resolve([]),
    audit: () => Promise.resolve(),
    tools: TOOLS, run: runMcpTool, isToolError: (e) => e instanceof ToolError, check: checkArgs,
    today: () => "2026-12-29", origins: [],
    x: { page, RESOURCE_TEMPLATES, listResources, resourceScope, readResource, PROMPTS, getPrompt },
    public: PUBLIC_TOOLS, orderTools: ORDER_TOOLS, usage: () => undefined,
    order: () => Promise.resolve(true),
    oauth,
    chatgpt: { hide: CHATGPT_HIDDEN, omit: CHATGPT_OMIT },
  };
  const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
    handle(new Request(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers }, body: JSON.stringify(body) }), deps);
  return { deps, oauth, post };
}
const MAIN = "https://ref.fake.test/functions/v1/mcp", CHAT = `${MAIN}/chatgpt`;
const list = { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} };
const call = (name: string, args: Record<string, unknown>) => ({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name, arguments: args } });
type Tool = { name: string; title?: string; annotations: Record<string, unknown> };
const names = async (r: Response) => ((await r.json()).result.tools as Tool[]).map((t) => t.name);

Deno.test("every tool states readOnlyHint, destructiveHint and openWorldHint outright, and a title", () => {
  for (const t of TOOLS as Tool[]) {
    for (const k of ["readOnlyHint", "destructiveHint", "openWorldHint"]) assert(typeof t.annotations[k] === "boolean", `${t.name} ${k}`);
    assert(typeof t.annotations.title === "string" && t.annotations.title.length > 0, `${t.name} title`);
    assert(t.name.length <= 64, `${t.name} name length`);
  }
  // the one tool that writes says so; it deletes and overwrites nothing (it adds an order row and emails the team)
  const order = (TOOLS as Tool[]).find((t) => t.name === "request_order")!;
  assertEquals([order.annotations.readOnlyHint, order.annotations.destructiveHint, order.annotations.openWorldHint], [false, false, true]);
  for (const t of (TOOLS as Tool[]).filter((x) => x.name !== "request_order")) assertEquals([t.annotations.readOnlyHint, t.annotations.destructiveHint], [true, false], t.name);
});

Deno.test("the ChatGPT address lists every tool but pricing, quote and request_order; the main address keeps them", async () => {
  const s = server();
  const main = await names(await s.post(MAIN, list)), chat = await names(await s.post(CHAT, list));
  for (const n of ["pricing", "quote", "request_order"]) { assert(main.includes(n), n); assert(!chat.includes(n), n); }
  assertEquals(chat.length, main.length - 3);
  assertEquals(main.length, (TOOLS as Tool[]).length);
});

Deno.test("on the ChatGPT address a hidden tool is unknown, and start_plan carries no price line", async () => {
  const s = server();
  const r = await (await s.post(CHAT, call("request_order", { business: "tea shop", place: "Irvine, CA", company: "Sample", contact_email: "sample@example.com" }))).json();
  assertEquals(r.error.data.code, "unknown_tool");
  const p = await (await s.post(CHAT, call("pricing", {}))).json();
  assertEquals(p.error.data.code, "unknown_tool");
  const chat = (await (await s.post(CHAT, call("start_plan", { business: "bubble tea shop", place: "Irvine, CA" }))).json()).result.structuredContent;
  assert(!("prices" in chat), "no prices on the ChatGPT address");
  assert(typeof chat.start_url === "string");
  const main = (await (await s.post(MAIN, call("start_plan", { business: "bubble tea shop", place: "Irvine, CA" }))).json()).result.structuredContent;
  assert("prices" in main, "the main address still gives prices");
});

Deno.test("the ChatGPT address signs in by OAuth only: a token in the address isn't read, a bearer header is", async () => {
  const s = server();
  // a store tool with the token as the last part of the address: refused on the ChatGPT address, as no sign-in
  const viaPath = await s.post(`${CHAT}/${KEY}`, call("compliance_status", {}));
  assertEquals(viaPath.status, 401);
  assert((viaPath.headers.get("www-authenticate") ?? "").includes(`resource_metadata="${BASE}/chatgpt/.well-known/oauth-protected-resource"`));
  // the same token in the main address still works there
  assertEquals((await s.post(`${MAIN}/${KEY}`, call("compliance_status", {}))).status, 200);
  // a bearer header (what ChatGPT sends after OAuth) works on the ChatGPT address
  assertEquals((await s.post(CHAT, call("compliance_status", {}), { Authorization: `Bearer ${KEY}` })).status, 200);
});

Deno.test("OAuth: the ChatGPT address is its own resource, with the same issuer", async () => {
  const s = server();
  const get = (path: string) => oauthRoute(new Request(`https://ref.fake.test/functions/v1${path}`), s.oauth);
  const main = await (await get("/mcp/.well-known/oauth-protected-resource"))!.json();
  const chat = await (await get("/mcp/chatgpt/.well-known/oauth-protected-resource"))!.json();
  assertEquals([main.resource, chat.resource], [BASE, `${BASE}/chatgpt`]);
  assertEquals(chat.authorization_servers, [BASE]);
  const auth = (resource: string) => oauthRoute(new Request(`https://ref.fake.test/functions/v1/mcp/oauth/authorize?response_type=code&client_id=c&redirect_uri=${encodeURIComponent("https://chatgpt.com/connector_platform_oauth_redirect")}&code_challenge=${"a".repeat(43)}&code_challenge_method=S256&resource=${encodeURIComponent(resource)}`), s.oauth);
  for (const ok of [BASE, `${BASE}/chatgpt`]) assert(!(await auth(ok))!.headers.get("location")!.includes("invalid_target"), ok);
  assert((await auth(`${BASE}/other`))!.headers.get("location")!.includes("invalid_target"));
});

Deno.test("the ChatGPT address's instructions name no prices, quotes or orders", async () => {
  const s = server();
  const r = await (await s.post(CHAT, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } })).json();
  const text = r.result.instructions as string;
  for (const w of ["pricing", "quote", "request_order", "price"]) assert(!text.includes(w), w);
});

Deno.test("the published server card lists the same tools with the same hints as the server", async () => {
  const card = JSON.parse(await Deno.readTextFile(new URL("../../../site/.well-known/mcp/server-card.json", import.meta.url)));
  assertEquals(card.tools.map((t: Tool) => t.name), (TOOLS as Tool[]).map((t) => t.name));
  for (const t of TOOLS as Tool[]) {
    const c = card.tools.find((x: Tool) => x.name === t.name);
    for (const k of ["readOnlyHint", "destructiveHint", "openWorldHint"]) assertEquals(c.annotations[k], t.annotations[k], `${t.name} ${k}`);
  }
});

Deno.test("the reviewers' sample workspace (docs/mcp/reviewer-sample-workspace.json): every tool answers on it, and it says sample", async () => {
  const sample = JSON.parse(await Deno.readTextFile(new URL("../../../docs/mcp/reviewer-sample-workspace.json", import.meta.url)));
  assert(/sample/i.test(sample.workspace.name) && /sample/i.test(sample.state.business.en));
  const FID = "44444444-4444-4444-8444-444444444444";
  const filings = sample.filings.map((f: Record<string, unknown>) => ({ id: FID, ...f }));
  const events = sample.filing_events.map(({ app_id: _a, ...e }: Record<string, unknown>) => ({ filing_id: FID, ...e }));
  const ctx = { workspace: { name: sample.workspace.name, state: sample.state }, filings, events, today: "2027-01-05" };
  const args: Record<string, Record<string, unknown>> = {
    plan_preview: { business: "bubble tea shop", place: "San Jose, CA" }, visa_routes: { country: "Germany", purpose: "work" },
    regulated_license: { question: "liquor license in Austin, Texas" }, quote: { business: "bubble tea shop", place: "San Jose, CA" },
    start_plan: { business: "bubble tea shop", place: "San Jose, CA" },
  };
  for (const t of (TOOLS as Tool[]).filter((x) => x.name !== "request_order")) {
    const out = runMcpTool(t.name, args[t.name] ?? {}, ctx) as Record<string, unknown>;
    assert(out && typeof out === "object" && !("error" in out), t.name);
  }
  const dl = runMcpTool("upcoming_deadlines", { days: 60 }, ctx) as { deadlines: unknown[] };
  assert(dl.deadlines.length >= 2, "the reviewer sees deadlines in the next 60 days");
  const tl = runMcpTool("status_timeline", {}, ctx) as { filings: { events: unknown[] }[] };
  assert(tl.filings[0].events.length === 2, "the timeline has its two sample events");
});
