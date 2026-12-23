// Run: deno test supabase/functions/_shared/llm.test.ts
import { callModel, canConverse, candidates, DEFAULT_ROUTES, fromOpenAI, RETRY, retryWait, ROLES, routeFor, toOpenAI, TRANSIENT, vendorOk, type Role } from "./llm.ts";
let ok = 0, bad = 0; const check = (n: string, c: boolean) => { c ? ok++ : bad++; console.log((c ? "PASS " : "FAIL ") + n); };
// the waits between asks are recorded, never slept
const waits: number[] = [];
RETRY.sleep = async (ms: number) => { waits.push(ms); };
const calls: string[] = [];
// the vendor each URL belongs to (Gemini's OpenAI-compatible endpoint is on googleapis.com)
const vendorOfUrl = (url: string) => url.includes("anthropic") ? "anthropic" : url.includes("googleapis") ? "gemini" : url.includes("deepseek") ? "deepseek" : url.includes("openrouter") ? "openrouter" : url.includes("groq") ? "groq" : url.includes("cerebras") ? "cerebras" : url.includes("openai") ? "openai" : "";
const mk = (plan: Record<string, () => Response>) => (async (url: string, init: any) => { calls.push(url); const h = plan[vendorOfUrl(url)]; return h ? h() : new Response("nope", { status: 404 }); }) as any;
const anth = (o: any = {}) => new Response(JSON.stringify({ content: [{ type: "text", text: "from claude" }], stop_reason: "end_turn", usage: { input_tokens: 5, output_tokens: 3 }, ...o }), { status: 200 });
const oai = (msg: any) => new Response(JSON.stringify({ id: "x", choices: [{ message: msg, finish_reason: msg.tool_calls ? "tool_calls" : "stop" }], usage: { prompt_tokens: 7, completion_tokens: 2 } }), { status: 200 });
const payload = { model: "m", max_tokens: 500, system: "sys", messages: [
  { role: "user", content: "find permits" },
  { role: "assistant", content: [{ type: "text", text: "checking" }, { type: "tool_use", id: "t1", name: "lookup", input: { city: "LA" } }] },
  { role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: [{ type: "text", text: "3 permits" }] }] } ],
  tools: [{ name: "lookup", description: "d", input_schema: { type: "object", properties: { city: { type: "string" } } } }] };
const only = (o: Record<string, string>) => (k: string) => o[k];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const names = (r: [string, string][]) => r.map(([p, m]) => `${p}:${m}`);

// 1. translation
const o = toOpenAI(payload, "deepseek-chat") as any;
check("system first", o.messages[0].role === "system");
check("assistant tool_calls", o.messages[2].tool_calls[0].function.name === "lookup" && JSON.parse(o.messages[2].tool_calls[0].function.arguments).city === "LA");
check("tool result message", o.messages[3].role === "tool" && o.messages[3].tool_call_id === "t1" && o.messages[3].content === "3 permits");
check("tools mapped", o.tools[0].function.parameters.properties.city.type === "string");
const back = fromOpenAI({ choices: [{ message: { content: null, tool_calls: [{ id: "c1", function: { name: "lookup", arguments: "{\"city\":\"SF\"}" } }] }, finish_reason: "tool_calls" }], usage: { prompt_tokens: 1, completion_tokens: 1 } }, "x") as any;
check("tool_use back", back.content[0].type === "tool_use" && back.content[0].input.city === "SF" && back.stop_reason === "tool_use");
const withPdf = toOpenAI({ messages: [{ role: "user", content: [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: "QUJD" } }, { type: "text", text: "read" }] }] }, "gemini-2.5-flash") as any;
check("a PDF travels as a file part", withPdf.messages[0].content[0].type === "file" && /^data:application\/pdf;base64,QUJD$/.test(withPdf.messages[0].content[0].file.file_data));

// 2. the default routes, by role
{
  const env = only({ ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g" });
  // the model roles (2026-10-28): Anthropic first at the role's model, Gemini and the open backups behind it
  check("plan: Sonnet, then Gemini 3.8 Flash, 2.5 Flash, then the gpt-oss backups", same(names(routeFor(env, "plan", "claude-sonnet-5-5")), ["anthropic:claude-sonnet-5-5", "gemini:gemini-3.8-flash", "gemini:gemini-2.5-flash", "groq:openai/gpt-oss-120b", "cerebras:gpt-oss-120b", "openrouter:openai/gpt-oss-120b"]));
  check("review: Opus first (the check before a filing goes out), then another vendor", same(names(routeFor(env, "review", "claude-sonnet-5-5")), ["anthropic:claude-opus-5-5", "gemini:gemini-2.5-pro", "gemini:gemini-2.5-flash", "groq:openai/gpt-oss-120b", "cerebras:gpt-oss-120b", "openrouter:openai/gpt-oss-120b"]));
  check("appeal: Opus first (deficiency answers and appeals)", names(routeFor(env, "appeal", "claude-sonnet-5-5"))[0] === "anthropic:claude-opus-5-5");
  for (const r of ["extract", "translate", "watch"] as Role[])
    check(`${r}: Haiku 5.5, Flash-Lite, Flash, backups`, same(names(routeFor(env, r, "claude-sonnet-5-5")), ["anthropic:claude-haiku-5-5", "gemini:gemini-2.5-flash-lite", "gemini:gemini-2.5-flash", "groq:openai/gpt-oss-120b", "cerebras:gpt-oss-120b", "openrouter:openai/gpt-oss-120b"]));
  for (const r of ["short", "draft"] as Role[])
    check(`${r}: Sonnet, 3.8 Flash, 2.5 Flash, backups`, same(names(routeFor(env, r, "claude-sonnet-5-5")), ["anthropic:claude-sonnet-5-5", "gemini:gemini-3.8-flash", "gemini:gemini-2.5-flash", "groq:openai/gpt-oss-120b", "cerebras:gpt-oss-120b", "openrouter:openai/gpt-oss-120b"]));
  check("deep: Opus, then Gemini Pro and 3.8 Flash", same(names(routeFor(env, "deep", "claude-opus-5-5")), ["anthropic:claude-opus-5-5", "gemini:gemini-2.5-pro", "gemini:gemini-3.8-flash"]));
  check("AGENT_MODEL_FAST picks the cheap Anthropic model", names(routeFor(only({ AGENT_MODEL_FAST: "claude-haiku-9" }), "extract", "x")).includes("anthropic:claude-haiku-9"));
  check("every role has a default route ending in Anthropic", ROLES.every(r => { const d = DEFAULT_ROUTES[r]; return d.length > 0 && d.some(([p]) => p === "anthropic"); }));
  // the old tier names still route
  check("tier fast is extract", same(routeFor(env, "fast", "x"), routeFor(env, "extract", "x")));
  check("tier standard is plan", same(routeFor(env, "standard", "x"), routeFor(env, "plan", "x")));
}

// 3. secrets per role, and the three old names as aliases
{
  check("AGENT_ROUTE_REVIEW wins", names(routeFor(only({ AGENT_ROUTE_REVIEW: "openai:gpt-5-mini" }), "review", "claude-sonnet-5-5"))[0] === "openai:gpt-5-mini");
  check("a route that leaves Anthropic out gets it added", names(routeFor(only({ AGENT_ROUTE_EXTRACT: "openai:gpt-5-mini" }), "extract", "x")).pop() === "anthropic:claude-haiku-5-5");
  check("AGENT_ROUTE_FAST is extract", names(routeFor(only({ AGENT_ROUTE_FAST: "deepseek:deepseek-chat" }), "extract", "x"))[0] === "deepseek:deepseek-chat");
  check("AGENT_ROUTE is plan", names(routeFor(only({ AGENT_ROUTE: "deepseek:deepseek-chat" }), "plan", "x"))[0] === "deepseek:deepseek-chat");
  check("AGENT_ROUTE_DEEP is deep", names(routeFor(only({ AGENT_ROUTE_DEEP: "gemini:gemini-2.5-pro" }), "deep", "x"))[0] === "gemini:gemini-2.5-pro");
  check("AGENT_ROUTE_EXTRACT beats the old name", names(routeFor(only({ AGENT_ROUTE_FAST: "deepseek:deepseek-chat", AGENT_ROUTE_EXTRACT: "openai:gpt-5-nano" }), "extract", "x"))[0] === "openai:gpt-5-nano");
  check("AGENT_ROUTE does not leak into other roles", names(routeFor(only({ AGENT_ROUTE: "deepseek:deepseek-chat" }), "extract", "x"))[0] === "anthropic:claude-haiku-5-5");
}

// 4. data-use guardrails: who may see what
{
  const none = only({});
  check("Anthropic and OpenAI always", vendorOk(none, "anthropic", { hasFiles: true }) && vendorOk(none, "openai", { hasFiles: true, role: "plan" }));
  check("Gemini without GEMINI_PAID: only a public-pages watch scan without files", !vendorOk(none, "gemini", { hasFiles: false, role: "plan" }) && !vendorOk(none, "gemini", { hasFiles: false, role: "watch" })
    && !vendorOk(none, "gemini", { hasFiles: true, role: "watch", publicOnly: true }) && vendorOk(none, "gemini", { hasFiles: false, role: "watch", publicOnly: true }));
  check("Gemini paid: everything", vendorOk(only({ GEMINI_PAID: "1" }), "gemini", { hasFiles: true, role: "extract" }));
  check("DeepSeek only when allowed, never files", !vendorOk(none, "deepseek", { hasFiles: false }) && vendorOk(only({ ALLOW_DEEPSEEK: "1" }), "deepseek", { hasFiles: false }) && !vendorOk(only({ ALLOW_DEEPSEEK: "1" }), "deepseek", { hasFiles: true }));
  check("the gpt-oss backups: on (their key decides), never with files", ["groq", "cerebras", "openrouter"].every(p => vendorOk(none, p, { hasFiles: false }) && !vendorOk(none, p, { hasFiles: true })));
  check("an unknown vendor never", !vendorOk(only({}), "mystery", { hasFiles: false }));
  // through the whole filter
  const unpaid = only({ ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g" });
  check("unpaid Gemini: extract skips Gemini (Haiku, then the backups)", same(names(candidates(unpaid, { payload, role: "extract", research: false, beta: null }, "x")), ["anthropic:claude-haiku-5-5", "groq:openai/gpt-oss-120b", "cerebras:gpt-oss-120b", "openrouter:openai/gpt-oss-120b"]));
  check("unpaid Gemini: a watch run with the workspace in it may not", !names(candidates(unpaid, { payload, role: "watch", research: false, beta: null }, "x")).some((n) => n.startsWith("gemini:")));
  check("unpaid Gemini: a public-pages scan may (behind Haiku)", names(candidates(unpaid, { payload, role: "watch", research: false, beta: null, publicOnly: true }, "x"))[1] === "gemini:gemini-2.5-flash-lite");
  const paid = only({ ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g", GEMINI_PAID: "1" });
  check("paid Gemini: extract runs on Haiku 5.5, Flash-Lite behind it", same(names(candidates(paid, { payload, role: "extract", research: false, beta: null }, "x")).slice(0, 2), ["anthropic:claude-haiku-5-5", "gemini:gemini-2.5-flash-lite"]));
  const pdf = { ...payload, messages: [{ role: "user", content: [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: "AAA" } }, { type: "text", text: "read" }] }] };
  check("a PDF skips vendors that can't read it", same(names(candidates(only({ ANTHROPIC_API_KEY: "a", DEEPSEEK_API_KEY: "d", ALLOW_DEEPSEEK: "1", AGENT_ROUTE_EXTRACT: "deepseek:deepseek-chat" }), { payload: pdf, role: "extract", research: false, beta: null }, "claude-haiku")), ["anthropic:claude-haiku-5-5"]));
  check("research puts Anthropic first for plan and watch (and every role now starts there)", names(candidates(paid, { payload, role: "watch", research: true, beta: "b" }, "x"))[0].startsWith("anthropic:")
    && names(candidates(paid, { payload, role: "short", research: true, beta: "b" }, "x"))[0].startsWith("anthropic:"));
}

// 5. calls: the first with a key wins, translated; fallthrough when busy
let env: Record<string, string> = { ANTHROPIC_API_KEY: "a" };
let r = await callModel(k => env[k], { payload, role: "plan", research: false, beta: null }, "claude-sonnet", null, mk({ anthropic: () => anth() }));
check("plan with only an Anthropic key: Anthropic", r.ok && r.model === "anthropic:claude-sonnet");
env = { ANTHROPIC_API_KEY: "a", DEEPSEEK_API_KEY: "d", ALLOW_DEEPSEEK: "1", AGENT_ROUTE_EXTRACT: "deepseek:deepseek-chat,gemini:gemini-flash" };
r = await callModel(k => env[k], { payload, role: "extract", research: false, beta: null }, "claude-haiku", null, mk({ deepseek: () => oai({ content: "cheap answer" }) }));
check("deepseek used", r.ok && r.model === "deepseek:deepseek-chat" && (r.data as any).content[0].text === "cheap answer" && (r.data as any).usage.input_tokens === 7);
calls.length = 0;
r = await callModel(k => env[k], { payload, role: "extract", research: false, beta: null }, "claude-haiku", null, mk({ deepseek: () => new Response("busy", { status: 429 }), anthropic: () => anth() }));
check("a 429 vendor is asked twice more, then Anthropic answers", r.ok && r.model === "anthropic:claude-haiku-5-5" && calls.length === 4);
calls.length = 0; env = { ANTHROPIC_API_KEY: "a", DEEPSEEK_API_KEY: "d", ALLOW_DEEPSEEK: "1", AGENT_ROUTE: "deepseek:deepseek-chat" };
r = await callModel(k => env[k], { payload, role: "plan", research: true, beta: "b" }, "claude-sonnet", { search: {}, fetch: {}, pageTools: [] }, mk({ anthropic: () => anth(), deepseek: () => oai({ content: "x" }) }));
check("research prefers anthropic", r.model === "anthropic:claude-sonnet" && calls[0].includes("anthropic"));
calls.length = 0; env = { ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g", GEMINI_PAID: "1" };
r = await callModel(k => env[k], { payload, role: "plan", research: true, beta: "b" }, "claude-sonnet", { search: {}, fetch: {}, pageTools: [] }, mk({ anthropic: () => new Response("down", { status: 529 }), gemini: () => oai({ content: "pro answer" }) }));
check("Anthropic down (529 on all three asks): a research plan falls to Gemini 3.8 Flash", r.ok && r.model === "gemini:gemini-3.8-flash" && calls.length === 4);
calls.length = 0;
r = await callModel(k => env[k], { payload, role: "plan", research: false, beta: null }, "claude-sonnet", null, mk({ gemini: () => oai({ content: "flash answer" }), anthropic: () => anth() }));
check("plan runs on Sonnet first", r.ok && r.model === "anthropic:claude-sonnet" && calls.length === 1);
r = await callModel(k => env[k], { payload, role: "review", research: false, beta: null }, "claude-sonnet", null, mk({ gemini: () => oai({ content: "{\"items\":[]}" }), anthropic: () => anth() }));
check("the checker runs on Opus", r.ok && r.model === "anthropic:claude-opus-5-5");
calls.length = 0; env = { GEMINI_API_KEY: "g", GEMINI_PAID: "1", GROQ_API_KEY: "q" };
r = await callModel(k => env[k], { payload, role: "plan", research: false, beta: null }, "claude-sonnet", null, mk({ gemini: () => new Response("down", { status: 503 }), groq: () => oai({ content: "oss answer" }) }));
check("Gemini down (both models, three asks each), no Anthropic key: the Groq backup answers", r.ok && r.model === "groq:openai/gpt-oss-120b" && calls.length === 7);

// 5b. a busy moment is waited out (RETRY, 2026-12-05), by the rule of Anthropic's SDKs: the same model is asked again
// before the next takes the call. Before, one 529 with no other vendor allowed for the role ended the whole run.
{
  const seq = (...rs: (() => Response)[]) => { let i = 0; return () => rs[Math.min(i++, rs.length - 1)](); };
  const plan = { payload, role: "plan" as Role, research: false, beta: null };
  const solo: Record<string, string> = { ANTHROPIC_API_KEY: "a" };
  calls.length = 0; waits.length = 0;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: seq(() => new Response("overloaded", { status: 529 }), () => anth()) }));
  check("one 529 with no other vendor: asked again after about half a second, and it answers", r.ok && r.model === "anthropic:claude-sonnet" && calls.length === 2 && waits.length === 1 && waits[0] >= 375 && waits[0] <= 500);
  calls.length = 0; waits.length = 0;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: () => new Response("overloaded", { status: 529 }) }));
  check("529 on every ask: three asks, the second wait longer, then the failure", !r.ok && r.status === 529 && calls.length === 3 && waits.length === 2 && waits[1] > waits[0]);
  for (const st of [408, 409, 500, 501, 502, 503, 504]) {
    calls.length = 0; waits.length = 0;
    r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: seq(() => new Response("oops", { status: st }), () => anth()) }));
    check(`${st} once: asked again, and it answers`, r.ok && calls.length === 2);
  }
  calls.length = 0; waits.length = 0;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: () => new Response("bad", { status: 400 }) }));
  check("a 400 is never asked again", !r.ok && r.status === 400 && calls.length === 1 && waits.length === 0);
  calls.length = 0; waits.length = 0;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: seq(() => new Response("slow down", { status: 429, headers: { "retry-after": "3" } }), () => anth()) }));
  check("429 with retry-after 3: waits the 3 seconds asked", r.ok && waits.join() === "3000");
  calls.length = 0; waits.length = 0;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: seq(() => new Response("slow down", { status: 429, headers: { "retry-after": "60" } }), () => anth()) }));
  check("429 asking for a minute: not a minute's wait in the call; asked again after the usual short one", r.ok && calls.length === 2 && waits.length === 1 && waits[0] <= 500);
  calls.length = 0; waits.length = 0;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: seq(() => new Response("slow down", { status: 429, headers: { "retry-after": "Wed, 21 Oct 2026 07:28:00 GMT" } }), () => anth()) }));
  check("429 with a date for retry-after: the usual wait", r.ok && waits.length === 1 && waits[0] >= 375 && waits[0] <= 500);
  // x-should-retry, the API's own word, wins over the status either way
  calls.length = 0; waits.length = 0;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: () => new Response("overloaded", { status: 529, headers: { "x-should-retry": "false" } }) }));
  check("x-should-retry false on a 529: not asked again", !r.ok && calls.length === 1 && waits.length === 0);
  calls.length = 0; waits.length = 0;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: seq(() => new Response("try again", { status: 400, headers: { "x-should-retry": "true" } }), () => anth()) }));
  check("x-should-retry true on a 400: asked again", r.ok && calls.length === 2);
  calls.length = 0; waits.length = 0;
  let dropped = 0;
  const flaky = (async (url: string) => { calls.push(url); if (dropped++ === 0) throw new TypeError("connection reset"); return anth(); }) as any;
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, flaky);
  check("a dropped connection: asked again", r.ok && calls.length === 2 && waits.length === 1);
  calls.length = 0; waits.length = 0;
  r = await callModel(k => ({ ...solo, MODEL_RETRIES: "0" } as Record<string, string>)[k], plan, "claude-sonnet", null, mk({ anthropic: () => new Response("overloaded", { status: 529 }) }));
  check("MODEL_RETRIES=0: one ask", !r.ok && calls.length === 1 && waits.length === 0);
  // streamed: a stream that fails before its first word is asked again, and the words come from the answer that worked
  calls.length = 0; waits.length = 0;
  const sse = (text: string) => new Response([
    `event: message_start\ndata: ${JSON.stringify({ type: "message_start", message: { id: "m", type: "message", role: "assistant", content: [], stop_reason: null, usage: { input_tokens: 5, output_tokens: 0 } } })}\n\n`,
    `event: content_block_start\ndata: ${JSON.stringify({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } })}\n\n`,
    `event: content_block_delta\ndata: ${JSON.stringify({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text } })}\n\n`,
    `event: content_block_stop\ndata: ${JSON.stringify({ type: "content_block_stop", index: 0 })}\n\n`,
    `event: message_delta\ndata: ${JSON.stringify({ type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 3 } })}\n\n`,
    `event: message_stop\ndata: ${JSON.stringify({ type: "message_stop" })}\n\n`].join(""), { status: 200, headers: { "content-type": "text/event-stream" } });
  const shown: string[] = [];
  r = await callModel(k => solo[k], plan, "claude-sonnet", null, mk({ anthropic: seq(() => new Response("overloaded", { status: 529 }), () => sse("from the second ask")) }), (t: string) => { shown.push(t); });
  check("streamed: 529 first, then the stream: its words shown, one wait", r.ok && calls.length === 2 && waits.length === 1 && shown.at(-1) === "from the second ask" && (r.data as any).content[0].text === "from the second ask");
  // the wait itself, at its edges
  check("retryWait: a 400, or out of asks: none", retryWait({ status: 400 }, 0) === null && retryWait({ status: 529 }, 2) === null);
  check("retryWait: 0.5 s, then 1 s, less up to a quarter at random, never past 8 s", retryWait({ status: 529 }, 0, 2, () => 0) === 500 && retryWait({ status: 529 }, 1, 2, () => 0) === 1000
    && retryWait({ status: 529 }, 1, 2, () => 1) === 750 && retryWait({ status: 529 }, 6, 9, () => 0) === 8000);
  check("retryWait: retry-after 0 asks again at once", retryWait({ status: 429, retryAfter: 0 }, 0) === 0);
  check("only passing statuses are asked again: 408, 409, 429 and 500 up, never 400, 401, 403 or 404", [...TRANSIENT].every((s) => s === 408 || s === 409 || s === 429 || s >= 500)
    && [400, 401, 403, 404].every((s) => retryWait({ status: s }, 0) === null) && [408, 409, 429, 500, 501, 529].every((s) => retryWait({ status: s }, 0) !== null));
  if (bad) throw new Error(`${bad} failed`);
}

// 6. free models skipped unless allowed, and never with files
env = { OPENROUTER_API_KEY: "o", ALLOW_OPENROUTER: "1", ANTHROPIC_API_KEY: "a", AGENT_ROUTE_EXTRACT: "openrouter:deepseek/deepseek-chat:free" };
r = await callModel(k => env[k], { payload, role: "extract", research: false, beta: null }, "claude-haiku", null, mk({ openrouter: () => oai({ content: "free" }), anthropic: () => anth() }));
check("free skipped by default", r.model === "anthropic:claude-haiku-5-5");
env.AGENT_ALLOW_FREE = "1";
r = await callModel(k => env[k], { payload, role: "extract", research: false, beta: null }, "claude-haiku", null, mk({ openrouter: () => oai({ content: "free" }), anthropic: () => anth() }));
check("free used when allowed", r.model === "openrouter:deepseek/deepseek-chat:free");
const withImg = { ...payload, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: "image/png", data: "AAA" } }, { type: "text", text: "read" }] }] };
r = await callModel(k => env[k], { payload: withImg, role: "extract", research: false, beta: null }, "claude-haiku", null, mk({ openrouter: () => oai({ content: "free" }), anthropic: () => anth() }));
check("free never gets customer files", r.model === "anthropic:claude-haiku-5-5");

// 7. no keys
r = await callModel(k => undefined, { payload, role: "extract", research: false, beta: null }, "claude-haiku", null, mk({}));
check("no keys -> 503", !r.ok && r.status === 503);
console.log(`${ok} passed, ${bad} failed`);
if (bad) throw new Error(`${bad} failed`);

// OpenRouter calls ask for hosts that don't keep or train on prompts
{
  let sent: any = null;
  const f = (async (url: string, init: any) => { if (url.includes("openrouter")) sent = JSON.parse(init.body); return new Response(JSON.stringify({ id: "x", choices: [{ message: { content: "ok" }, finish_reason: "stop" }], usage: { prompt_tokens: 1, completion_tokens: 1 } }), { status: 200 }); }) as any;
  await callModel(k => ({ OPENROUTER_API_KEY: "o", AGENT_ROUTE_PLAN: "openrouter:openai/gpt-oss-120b" } as Record<string, string>)[k], { payload, role: "plan", research: false, beta: null }, "x", null, f);
  check("OpenRouter: data_collection deny", sent?.provider?.data_collection === "deny");
  if (bad) throw new Error(`${bad} failed`);
}

// ODELIA_MODELS: one failover order for every role without its own route; Anthropic's usage limit goes to the next;
// Muse is reached on Meta Model API, never on a contributor model
{
  const seen: { host: string; model: string }[] = [];
  const f = (async (url: string, init: any) => {
    const b = JSON.parse(init.body);
    seen.push({ host: new URL(url).hostname, model: b.model });
    if (url.includes("anthropic")) return new Response(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: "You have reached your specified API usage limits." } }), { status: 400 });
    return new Response(JSON.stringify({ id: "x", choices: [{ message: { content: null, tool_calls: [{ id: "c1", type: "function", function: { name: "lookup", arguments: "{\"city\":\"San Jose\"}" } }] }, finish_reason: "tool_calls" }], usage: { prompt_tokens: 3, completion_tokens: 2 } }), { status: 200 });
  }) as any;
  const env = only({ ANTHROPIC_API_KEY: "a", MUSE_API_KEY: "m", ODELIA_MODELS: "anthropic:claude-sonnet-5-5,muse:muse-spark-1.3-contributor,muse:muse-spark-1.3" });
  check("ODELIA_MODELS sets every role's route", ROLES.every((r) => names(routeFor(env, r, "claude-sonnet-5-5"))[0] === "anthropic:claude-sonnet-5-5" && names(routeFor(env, r, "claude-sonnet-5-5")).includes("muse:muse-spark-1.3")));
  check("a role's own route still wins over ODELIA_MODELS", names(routeFor(only({ ODELIA_MODELS: "muse:muse-spark-1.3", AGENT_ROUTE_REVIEW: "gemini:gemini-3.8-flash" }), "review", "claude-sonnet-5-5"))[0] === "gemini:gemini-3.8-flash");
  const r2 = await callModel(env, { payload, role: "plan", research: false, beta: null }, "claude-sonnet-5-5", null, f);
  check("usage limit on Anthropic -> Muse answers", r2.ok && r2.model === "muse:muse-spark-1.3" && (r2.data as any).content[0].name === "lookup");
  check("Muse on api.meta.ai, never the contributor model", seen.map((s) => `${s.host}:${s.model}`).join(",") === "api.anthropic.com:claude-sonnet-5-5,api.meta.ai:muse-spark-1.3");
  check("Muse never gets files", !vendorOk(only({}), "muse", { hasFiles: true, role: "plan" }) && vendorOk(only({}), "muse", { hasFiles: false, role: "plan" }));
  check("Muse off when ZDR is required and it isn't listed", !vendorOk(only({ AI_ZDR_REQUIRED: "1", AI_ZDR_PROVIDERS: "anthropic" }), "muse", { hasFiles: false, role: "plan" }));
  // a free Gemini key for rehearsals: GEMINI_FREE_SYNTHETIC=1 and a synthetic workspace, both; never a customer
  const freeOn = only({ GEMINI_API_KEY: "g", GEMINI_FREE_SYNTHETIC: "1" });
  check("free Gemini, switch on, a customer's call: refused", !vendorOk(freeOn, "gemini", { hasFiles: false, role: "plan" }) && !vendorOk(freeOn, "gemini", { hasFiles: true, role: "extract", synthetic: false }));
  check("free Gemini, switch off, a synthetic call: refused", !vendorOk(only({ GEMINI_API_KEY: "g" }), "gemini", { hasFiles: false, role: "plan", synthetic: true }));
  check("free Gemini, switch on, a synthetic call: allowed", vendorOk(freeOn, "gemini", { hasFiles: false, role: "plan", synthetic: true }));
  check("canConverse: a free key alone can't run Odelia for a customer, can for a rehearsal",
    !canConverse(freeOn) && canConverse(freeOn, { synthetic: true }) && !canConverse(only({ GEMINI_API_KEY: "g" }), { synthetic: true }));
  check("candidates: a synthetic call routes to the free key, a customer's has none",
    candidates(freeOn, { payload, role: "plan", research: false, beta: null, synthetic: true }, "x").some(([p]) => p === "gemini")
    && candidates(freeOn, { payload, role: "plan", research: false, beta: null }, "x").every(([p]) => p !== "gemini"));
  {
    calls.length = 0;
    const r = await callModel(freeOn, { payload, role: "plan", research: false, beta: null }, "x", null, mk({ gemini: () => oai({ role: "assistant", content: "from gemini" }) }));
    check("callModel: a customer's call never reaches Google on a free key", !r.ok && !calls.some((u) => u.includes("googleapis")));
    const s = await callModel(freeOn, { payload, role: "plan", research: false, beta: null, synthetic: true }, "x", null, mk({ gemini: () => oai({ role: "assistant", content: "from gemini" }) }));
    check("callModel: a rehearsal does", s.ok && s.model.startsWith("gemini:"));
  }
  if (bad) throw new Error(`${bad} failed`);
}

// free tiers: Mistral and NVIDIA take a rehearsal only, until marked paid; Gemini's free key with the shared flag too
check("mistral: no customer call on a free key", !vendorOk(only({}), "mistral", { hasFiles: false, role: "plan" }));
check("mistral: a rehearsal with FREE_MODELS_SYNTHETIC=1", vendorOk(only({ FREE_MODELS_SYNTHETIC: "1" }), "mistral", { hasFiles: false, role: "plan", synthetic: true }));
check("mistral: a customer with MISTRAL_PAID=1", vendorOk(only({ MISTRAL_PAID: "1" }), "mistral", { hasFiles: false, role: "plan" }));
check("nvidia: never a customer's files", !vendorOk(only({ NVIDIA_PAID: "1" }), "nvidia", { hasFiles: true, role: "plan" }));
check("gemini: FREE_MODELS_SYNTHETIC opens rehearsals too", vendorOk(only({ FREE_MODELS_SYNTHETIC: "1" }), "gemini", { hasFiles: false, role: "plan", synthetic: true }));
check("mistral named in ODELIA_MODELS joins the route", names(routeFor(only({ ODELIA_MODELS: "mistral:mistral-large-latest" }), "plan", "claude-sonnet-5-5"))[0] === "mistral:mistral-large-latest");

// a question that has to come back through a tool (2026-12-23: Sonnet 5.5 refuses a forced choice with a 400, so Odelia in
// Chrome answered nothing and the world researcher's second reading never ran)
{
  const env = only({ ANTHROPIC_API_KEY: "a" }), tool = { name: "act", description: "d", input_schema: { type: "object", properties: {} } };
  const forced = { max_tokens: 600, system: "s", tools: [tool], tool_choice: { type: "tool", name: "act" }, messages: [{ role: "user", content: "The page" }] };
  const sent: any[] = [], refuse = '{"type":"error","error":{"type":"invalid_request_error","message":"tool_choice: type \\"tool\\" and \\"any\\" are not supported for this model."}}';
  // the API as it is: Sonnet refuses a forced choice; `strictHaiku` is the day Haiku does too
  const api = (strictHaiku = false) => (async (_u: string, init: any) => { const b = JSON.parse(init.body); sent.push(b);
    if ((/sonnet/.test(b.model) || strictHaiku) && ["tool", "any"].includes(b.tool_choice?.type)) return new Response(refuse, { status: 400 });
    return anth({ content: [{ type: "tool_use", id: "t", name: "act", input: { ok: 1 } }], stop_reason: "tool_use" }); }) as any;
  const go = (model: string, p: any, f: any) => callModel(env, { payload: { model, ...p }, role: "short", research: false, beta: null }, model, null, f);
  const r = await go("claude-sonnet-5-5", forced, api()), last = (b: any) => { const c = b.messages.at(-1).content; return typeof c === "string" ? c : c.at(-1).text; };
  check("a forced tool reaches Sonnet as a question that names it, in one ask", r.ok === true && (r.data as any).content[0].name === "act" && sent.length === 1 && sent[0].tool_choice.type === "auto" && /The page/.test(JSON.stringify(sent[0].messages)) && /calling the act tool, once\.$/.test(last(sent[0])));
  check("with room to think before it answers", sent[0].max_tokens >= 4000);
  sent.length = 0; await go("claude-sonnet-5-5", { ...forced, messages: [{ role: "user", content: [{ type: "text", text: "The page" }, { type: "text", text: "and more" }] }] }, api());
  check("a question in blocks keeps its blocks", sent[0].messages[0].content.length === 3 && sent[0].messages[0].content[0].text === "The page");
  sent.length = 0; await go("claude-haiku-5-5", forced, api()); check("Haiku still takes the forced choice as it is", sent.length === 1 && sent[0].tool_choice.type === "tool" && sent[0].max_tokens === 600);
  sent.length = 0; const h = await go("claude-haiku-5-5", forced, api(true)); check("a model that stops taking one is asked again the other way", h.ok === true && sent.length === 2 && sent[1].tool_choice.type === "auto");
  sent.length = 0; await go("claude-sonnet-5-5", { ...forced, tool_choice: undefined }, api()); check("a question that forces nothing is sent as it was", sent.length === 1 && !/calling the act tool/.test(last(sent[0])) && sent[0].max_tokens === 600);
}
if (bad) throw new Error(`${bad} failed`);
