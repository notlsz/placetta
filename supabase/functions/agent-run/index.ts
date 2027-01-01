// agent-run: the agent working on the server, so a task carries on after the person closes the app.
// It runs the same tools and instructions as the app (agent.js, built from src/ by `npm run build:agent`), with the
// company's Claude key and research on official sites. Work is saved after every round: the workspace (merged with
// anything the person changed meanwhile), the audit trail, and the run's conversation. A run that nears the time limit
// is saved and picked up again by a fresh instance; a watchdog resumes runs whose instance died.
//
// One instance works a run at a time. heartbeat_at is the run's lease: whoever works the run sets it to a value only
// it knows and every write it makes is conditional on that value still being there, so a duplicated "continue" or the
// watchdog can't work the same run alongside it, and a worker that lost its lease stops without a word. A hand-over
// passes the new value along as a ticket; the watchdog takes only runs whose holder went quiet for STALE_MS.
//
// POST {action: "start", workspace_id, prompt, history?, lang?, deep?}         a member (Supabase session)
// POST {action: "continue", run_id, token?, ticket?} | {action: "watchdog"} | {action: "watch", workspace_id}   the server itself (monitor key)
// POST {action: "places", workspace_id}   the monitor key: no model; the week's locations from the apps an owner connected
//                                         (integrations places_week) onto the stores (src/placesOnConnect.ts placesWeek)
// POST {action: "team", workspace_id}     the monitor key: no model; the week's team from Square or Toast (integrations
//                                         team_read) onto the staff-credential lists the business keeps (teamOnto)
// POST {action: "settle", workspace_id}   the monitor key: no model; the filings' record onto the workspace, each job
//                                          against its proof, renewals and done reports (src/finish.ts)
// POST {action: "selftest"}   the monitor key: short real-model runs on in-memory scratch workspaces (selftest.ts);
//                             returns {ok, model, checks: [{name, pass, detail, ms}], total_ms} in under 140 s
// POST {action: "start_as", user_id, workspace_id, prompt, channel: "sms"|"voice"|"email", reply_to, plain_sms?, history?, lang?}
//      odelia-sms, odelia-voice and odelia-mail (monitor key), for a person who texted or called from their verified
//      number, or emailed from their sign-in address. The same member and plan checks as "start"; the answer goes back
//      the same way when the run finishes. A run from plain SMS only reads and drafts (src/serverRun.ts).
// POST {action: "start_chat", user_id, workspace_id, prompt, channel: "slack"|"lark"|"wechat"|"teams"|"telegram", chat_to, lang?}
//      chat-events (monitor key), for the Placetta teammate who asked in the business's Slack, Lark or Teams, or who
//      linked their WeChat or Telegram to the business's own account or bot. At most CHAT_JOBS_PER_HOUR a person a chat.
// A run from outside the app starts with the same person's recent requests and answers from the other channels
// (_shared/continuity.ts), so Odelia remembers wherever they write.
// Every run from outside the app carries its channel, and can't remove deadlines, set up routines, save memory or
// skills, or change stores; a business fact or the business's name goes up as a change card (with who asked) for an
// owner to confirm; anything it prepares still needs an approval in the app.
// Store bots (family.ts): a run in the app may split a request across stores (split_job). Each store's part is a run
// of its own (parent_run, job_id, store_id), started side by side up to ODELIA_PARALLEL at once, the rest 'queued';
// the run that split them goes 'waiting' with its answer so far, and is woken (back to 'running', by ticket) when the
// last of them finishes, to write one summary. A finishing run starts the next queued one; so does the watchdog.
// Every run keeps its moments on steps (src/replay.ts): the job's replay in the app.
// The app polls a run with the poll_agent_run RPC and stops one with stop_agent_run. When nobody is watching as it
// finishes, the result becomes an Update and the owners get an email (with an email provider and MAIL_FROM set).
import { allowed as allowedForm, fetchForm } from "../forms/fetch.ts";
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { appealTurn, callModel, canConverse, type Role } from "../_shared/llm.ts";
import { accessRpc, WORKS } from "../_shared/access.ts";
import { CHAT_JOBS_PER_HOUR, chatRateLimited, chatToOk, MAX_TOOLS, NOT_CHARGED_EN, overTaskLimit, refundable, repeatKey, repeatStatuses, REPEAT_MS, sharedThread, taskLimit, tokenLimit, tooLarge } from "./limits.ts";
import { gate, record, saverLine, saverNoticeDue } from "../_shared/ai_gate.ts";
import { VIDEO_MODEL, watchVideo } from "../_shared/video.ts";
import { appLink, appOrigin, normalizePhone, SAY, splitSms } from "../_shared/odelia.ts";
import { linkOf, logMessage, mayUseAgent, textUser } from "../_shared/odelia_db.ts";
import { mailBody, replySubject, sendMail as sendOdeliaMail } from "../_shared/mail.ts";
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { suppressedIn } from "../_shared/suppression.ts";
// @ts-types="./agent.d.ts"
import { asEarlierRead, goneIds, proposalsToday, fixLessons, lessonVerdicts, agencyKey, chipsOf, CLASSIFIER_SYSTEM, classifierPrompt, parseClassifier, type ToolLog, DISTILL_SYSTEM, distillPrompt, filingEvidence, type FilingRow, finishWork, keepRecall, type Lesson, lessonKeys, lessonsBrief, type MemoryBook, normalizeState, parseDistill, rank, type Recall, recallFrom, runEvidence, runRounds, startState, stampFilings, stripState, worthLearning, type Reply, type PageShard, type RunState, type Services, type Step } from "./agent.js";
import { mayEmail, reachOf, wantsTexts } from "../_shared/reach.ts";
import { updateChannel } from "../_shared/deliver.ts";
import { APPROVE_SAY, approvalAsk } from "../_shared/text_approval.ts";
import { approvalCode } from "../_shared/odelia_db.ts";
import { NOT_BY_TEXT, textApprovable, textApprove, type TextApproveIO } from "./agent.js";
import { selftest, SELFTEST_NAMES } from "./selftest.ts";
import { type Bot, CHAT_KINDS, type ChatTo, chatReply, isChatKind, type SlackBot } from "../_shared/bots.ts";
import { answerBlocks, type ItemRef, slackEphemeral, slackPostBlocks } from "../_shared/slack.ts";
import { wechatAccount, wechatSender } from "../_shared/wechat_db.ts";
import { telegramBot, telegramSender } from "../_shared/telegram_db.ts";
import { teamsServiceOk } from "../_shared/teams.ts";
import { recentTurns } from "../_shared/continuity.ts";
import { claim, landedOrBusy, type Lease, type RunsTable, saveOnto, stamp } from "./lease.ts";
import { deliverNotice } from "../_shared/business_rules.ts";
import { filledLines, formAttachments, linkForms, type FilledForm } from "../_shared/form_links.ts";
import type { Attachment } from "../_shared/mail.ts";
import { type FamilyDb, fill, spawn, stillOpen, wake } from "./family.ts";
import { pusher } from "./push.ts";
import { actorOf } from "./actor.ts";
import { secretValues, withoutEnv } from "../_shared/secrets.ts";
// Agent memory (src/odeliaMemory/): read before a run, saved after it
// @ts-types="./agent.d.ts"
import { loadMemory, saveRun, type RunMemory } from "./agent.js";
import { autofileAll, type AutofileIO } from "./agent.js";
import { gradeRun, GRADER_SAMPLE_RATE, sampled } from "./agent.js";
import { fromWatch } from "./agent.js";
import { heavyRoom, holdBreath, instantLane, preloadGazetteer, templateLane } from "./agent.js";
import { announced, announcedByText, earlierRuns, jobCarries, renewalClaim, renewalNews, renewalStuck, renewalTries, resumedJob, stillWaiting, TEXT_CARDS, type Claim } from "./agent.js";
import { placesWeek, teamLists, teamOnto } from "./agent.js";
import { STORED_COLS, type StoredRow, withStored } from "./agent.js";
import { memoryDb, pastRuns } from "./memory.ts";
import { appOriginsSetting } from "../_shared/public_url.ts";
import { storageName } from "../../../src/storageKey.ts";
import { workspaceToday } from "../../../src/localDay.ts";

type Workspace = ReturnType<typeof normalizeState>;
type Patch = (w: Workspace) => Workspace;
type Block = Record<string, unknown>;
type Run = { id: string; workspace_id: string; created_by: string | null; kind: "task" | "watch"; title?: { en: string; zh: string } | null; prompt: string; lang: "en" | "zh"; deep: boolean; status: string; steps: Step[]; state: RunState | null; attempts: number; seen_at: string | null; heartbeat_at: string; channel?: "app" | "sms" | "voice" | "slack" | "lark" | "wechat" | "teams" | "telegram" | "email"; reply_to?: string | null; chat_to?: ChatTo | null;
  /** A store's bot: the run that split the work, the store's job and the store. */
  parent_run?: string | null; job_id?: string | null; store_id?: string | null;
  /** "Don't remember this chat": no memory read beyond the records and briefs, none saved. */
  no_memory?: boolean };
/** The channels a chat bot answers in: Slack, Lark, WeChat, Teams and Telegram. */
/** Postgres errors worth trying again: a statement timeout, a serialization failure, a deadlock, a dropped connection. */
const TRANSIENT_PG = /^(57014|40001|40P01|08\w{3}|53300)$/;
const CHATS = new Set(Object.keys(CHAT_KINDS));

const SUPABASE_URL = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
const admin = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const env = (k: string, d = "") => Deno.env.get(k) ?? d;
/** One task's ceiling: a task that costs more than this stops and says so, so a loop can't eat a month's budget.
 *  (limits.ts: a broken AI_TASK_LIMIT_USD used to make it NaN, which switched the cap off.) */
const TASK_LIMIT_USD = taskLimit((k) => Deno.env.get(k));
// and its tokens, across every chunk (src/serverRun.ts TOKEN_CAP; AI_TASK_TOKEN_LIMIT changes it)
const TASK_TOKENS = tokenLimit((k) => Deno.env.get(k));
const MODEL = env("AGENT_MODEL", "claude-sonnet-5-5"), MODEL_DEEP = env("AGENT_MODEL_DEEP", "claude-opus-5-5");
/** In saver mode (past 60% of the allowance, or throttled for the day) answers are capped at this many tokens. */
const SAVER_MAX_TOKENS = 2000;
/** Work per instance before saving and handing over (the free plan stops an instance at 150 s). */
const CHUNK_MS = Number(env("AGENT_CHUNK_SECONDS", "70")) * 1000;
/** How long a run may go without a word from the instance working it (three renewals missed) before another takes it. */
const STALE_MS = 90_000;
/** Instances in a row that may take a run without finishing one round of it: past that it's told, not tried again.
 *  (agent_runs.attempts counts them; every saved round starts the count again.) */
const MAX_ATTEMPTS = 5;
/** How often a streaming answer's draft is saved for the app to show. */
const DRAFT_MS = 300;
/** How often a working instance renews its lease even when it has nothing else to save (a long model call). */
const RENEW_MS = 30_000;
/** Tries to save the agent's changes onto a workspace that others keep changing, before the save fails. */
const SAVE_TRIES = 8;
const FETCH_BETA = "web-fetch-2025-09-10";
/** Some vendor with a key may take a customer's conversation (../_shared/llm.ts). The old list of key names left out
 *  Cerebras, and counted a Gemini key without GEMINI_PAID, which may never see a conversation, so runs started and
 *  every call failed. */
const configured = (o: { synthetic?: boolean } = {}) => canConverse((k) => Deno.env.get(k), o);
/** Whether a workspace is synthetic (a probe or test), read once per workspace from the database. A free Gemini key may
 *  rehearse on it with GEMINI_FREE_SYNTHETIC=1 (../_shared/llm.ts); a real customer's call never goes there. */
const configuredFor = async (ws: string) => configured() || (Deno.env.get("GEMINI_FREE_SYNTHETIC") === "1" && configured({ synthetic: await isSynthetic(ws) }));
const syntheticSeen = new Map<string, Promise<boolean>>();
const isSynthetic = (ws: string) => {
  if (!syntheticSeen.has(ws)) syntheticSeen.set(ws, synthetic(ws).catch(() => false));
  return syntheticSeen.get(ws)!;
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const fail = (status: number, code: string, message: string) => json(status, { error: { code, message } });
const err = (code: string, message: string) => Object.assign(new Error(message), { code });
const bg = (p: Promise<unknown>) => { const rt = (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime; if (rt) rt.waitUntil(p); else void p; };

/* ------------------------------ who's asking ------------------------------ */

async function monitorKeyOk(req: Request) {
  const { data } = await admin.rpc("monitor_key_ok", { p_key: req.headers.get("x-monitor-key") ?? "" });
  return data === true;
}
let selfKey: string | null = null;
async function monitorKey() {
  if (!selfKey) { const { data } = await admin.rpc("monitor_key"); selfKey = typeof data === "string" ? data : ""; }
  return selfKey;
}
/** Hand the run to a fresh instance, with the ticket (the lease value) the outgoing instance left on it. */
async function handOver(runId: string, token: string | null, ticket: string | null) {
  await fetch(`${SUPABASE_URL}/functions/v1/agent-run`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-monitor-key": await monitorKey() },
    body: JSON.stringify({ action: "continue", run_id: runId, ...(token ? { token } : {}), ...(ticket ? { ticket } : {}) }),
  }).catch((e) => console.error("hand over", String(e).slice(0, 120)));
}

/* The runs this instance is working, and how each is passed on. Supabase gives an instance 2 seconds of processor time in
   its whole life, warns it at nine tenths of that ("beforeunload"), and then stops it in the middle of whatever it is
   doing. Until 2026-12-24 nobody listened: the run sat there until the watchdog noticed, three to nine minutes later, and
   the next instance could die at the same step ("25 minutes of working, then it stopped"). Now the last thing an instance
   does is hand its runs to a fresh one, with 2 seconds of its own. What one job costs is measured by npm run test:cpu. */
type Pass = (why: string, stopped: Promise<void>) => Promise<boolean>;
const inHand = new Map<string, Pass>();
let warned = false;
/** Every run in hand leaves for a fresh instance. Heavy work stops at its next breath meanwhile (src/breath.ts): what is
 *  left of this instance's time is for handing them over. */
const leave = (why: string) => {
  const held = holdBreath();
  bg((async () => {
    const gone = await Promise.all([...inHand.values()].map((pass) => pass(why, held.stopped).catch((e) => { console.error("pass on", String(e).slice(0, 160)); return true; })));
    if (gone.every(Boolean)) held.end(); else held.goOn();   // one that has ended is still telling the person, here
  })());
};
addEventListener("beforeunload", (e) => { warned = true; leave(String((e as CustomEvent<{ reason?: string } | null>).detail?.reason ?? "")); });
/** An agency's form is most of what a job costs: 0.2 to 0.7 seconds of an instance's 2 to fill and check one in production.
 *  Beside starting and the rest of a job there is room for this much of that; a form that wouldn't fit goes to a fresh
 *  instance before it is started, not when it is half done. */
heavyRoom(Number(env("ODELIA_HEAVY_MS")) || 900, () => leave("no room for another form"));

/** agent_runs for the lease (lease.ts): reads, and updates that only apply while their conditions hold. */
const runsTable: RunsTable<Run> = {
  async read(id) { const { data } = await admin.from("agent_runs").select("*").eq("id", id).maybeSingle(); return data as Run | null; },
  async update(id, fields, where) {
    let q = admin.from("agent_runs").update(fields).eq("id", id);
    if (where.heartbeat_at) q = q.eq("heartbeat_at", where.heartbeat_at);
    if (where.heartbeat_before) q = q.lt("heartbeat_at", where.heartbeat_before);
    if (where.status) q = q.eq("status", where.status);
    const { data, error } = await q.select("id");
    if (error) { console.error("run update", id, error.code); return null; }
    return data?.length ?? 0;
  },
};

/* ------------------------------ the model ------------------------------ */


/** One task's tally across its model calls: who asked, what it has cost, and whether saver mode was on (and why). */
type Who = { uid: string | null; spent: number; reduced?: "allowance" | "throttle"; renews?: string | null; events?: number[]; advisor?: number };

/**
 * One model call: the company keys, the role's route (../_shared/llm.ts), research on official sites, the gate and the
 * price. In saver mode (the workspace is past 60% of its allowance, or throttled for the day) the main loop runs on the
 * draft route instead of plan, research is off and answers are shorter; at 100% the gate stops the call.
 */
async function model(ws: string, body: Record<string, unknown>, deep: boolean, location: { city?: string; region?: string } | undefined, signal: AbortSignal, role: Role = "plan", who: Who = { uid: null, spent: 0 }, onText?: (text: string) => void) {
  if (signal.aborted) throw err("cancelled", "Stopped");
  const rehearsal = Deno.env.get("GEMINI_FREE_SYNTHETIC") === "1" && await isSynthetic(ws);
  if (!configured({ synthetic: rehearsal })) {
    console.error("not configured: add a model key in the Edge Function secrets");
    throw err("not_configured", "The agent isn't set up on the server yet. Placetta's team has been told.");
  }
  if (overTaskLimit(who.spent, TASK_LIMIT_USD)) throw err("task_limit", "This task grew too large for one go, so I stopped here. Ask for the next part on its own.");
  // budget, rate limits and the company's ceiling
  // a call after this task's first one is mid-task: never stopped part way for the allowance (saver mode instead)
  const g = await gate(admin, (k) => Deno.env.get(k), ws, who.uid, "call", { midTask: (who.events?.length ?? 0) > 0 });
  if (!g.ok) throw err(g.code, g.message);
  // kept with the run, so a run that fails on our side or the vendor's gives these calls back (refundFailed)
  if (who.events && who.events.length < 500) who.events.push(g.event);
  // Odelia has about 31 tools in a signed-in workspace; a cap of 24 silently dropped email, calendar, drive and QuickBooks.
  const pageTools = (Array.isArray(body.tools) ? (body.tools as Block[]) : []).filter((t) => t && typeof t.name === "string" && !("type" in t)).slice(0, MAX_TOOLS);
  // up to 12,000 for a round cut off at its usual 3,500 and asked again with room (src/serverRun.ts ROOMY_TOKENS)
  let maxTokens = Math.min(Math.max(Number(body.max_tokens) || 2000, 256), 12000);
  if (deep && role === "plan") role = "deep";
  // answering a deficiency notice or writing an appeal: Opus (the appeal role), never on a cheaper model
  if (role === "plan" && appealTurn(body.messages)) role = "appeal";
  let research = pageTools.length > 0 || role === "deep";
  if (g.tier === "reduced") {
    who.reduced = g.reason ?? "allowance"; who.renews = g.period_end;
    if (role === "deep" || role === "plan") role = "draft";
    research = false;
    maxTokens = Math.min(maxTokens, SAVER_MAX_TOKENS);
  }
  const userLocation = location?.city ? { type: "approximate", city: String(location.city).slice(0, 80), region: String(location.region ?? "").slice(0, 80) || undefined, country: "US" } : undefined;
  const search = { type: "web_search_20250305", name: "web_search", max_uses: 5, ...(userLocation ? { user_location: userLocation } : {}) };
  const fetchTool = { type: "web_fetch_20250910", name: "web_fetch", max_uses: 4, citations: { enabled: true }, max_content_tokens: 24000 };
  const anthropicModel = role === "deep" || role === "appeal" ? MODEL_DEEP : MODEL;
  const payload: Record<string, unknown> = { model: anthropicModel, max_tokens: maxTokens, messages: body.messages };
  if (typeof body.system === "string" && body.system) payload.system = body.system.slice(0, 80000);
  // prompt caching (src/odeliaMemory/cache.ts): where the stable segments end, and their fingerprint (../_shared/llm.ts)
  if (Array.isArray(body.cache_breaks)) payload.cache_breaks = (body.cache_breaks as unknown[]).filter((b) => typeof b === "number").slice(0, 2);
  if (typeof body.cache_key === "string") payload.cache_key = body.cache_key.slice(0, 64);
  // The instructions were written with research on; in saver mode the model is told it's off, so it doesn't reach for web_search.
  if (g.tier === "reduced" && pageTools.length && typeof payload.system === "string") payload.system += "\n\nWeb research (web_search, web_fetch) is off for now. Work from the workspace and your other tools, keep the answer short, and say plainly when something would need checking on the agency's own site.";
  const tools = [...pageTools, ...(research ? [search, fetchTool] : [])];
  if (tools.length) payload.tools = tools;
  // none of the server's own secrets ever goes to a model vendor, whatever put it in the conversation (_shared/secrets.ts)
  const cutSecrets = withoutEnv(payload, serverSecrets());
  if (cutSecrets.cut) { console.error("model call: cut", cutSecrets.cut, "server secret value(s) from the request"); Object.assign(payload, cutSecrets.body); }
  // onText: the answer streams (the main loop's rounds), so the run's draft shows the words as they're written
  // the cascade (_shared/llm.ts): the plan role's Sonnet consults Opus as its advisor, at most ODELIA_ADVISOR_MAX (default
  // 4) times a run; fast mode only while a person waits on a streamed answer; the monitor's background checks come more
  // than five minutes apart, so their stable prefix is cached for an hour
  const advisorMax = Math.max(0, Number(Deno.env.get("ODELIA_ADVISOR_MAX") ?? "4") || 0);
  const out = await callModel((k) => Deno.env.get(k), { payload, role, research, beta: research ? FETCH_BETA : null, synthetic: rehearsal,
    interactive: !!onText, advisorLeft: Math.max(0, advisorMax - (who.advisor ?? 0)), cacheTtl: role === "watch" ? "1h" : "5m" }, anthropicModel,
    research ? { search, fetch: fetchTool, pageTools } : null, fetch, onText);
  if (!out.ok) {
    console.error("models", out.model, out.status, out.text.slice(0, 300));
    throw out.status === 429 || out.status === 529 ? err("rate_limited", "The agent is busy. Try again in a moment.") : err(out.status === 401 || out.status === 503 ? "not_configured" : "upstream_error", "Couldn't reach the agent's model. Try again.");
  }
  const data = out.data as { content: Block[]; stop_reason: string; usage?: Record<string, never> };
  // the appeal role is recorded as review (ai_record keeps the roles it knows)
  const usd = await record(admin, g.event, out.model, data.usage, role === "appeal" ? "review" : role);
  who.spent += usd;
  // the advisor calls this answer made (usage.iterations, advisor_message), against the run's cap
  who.advisor = (who.advisor ?? 0) + (((data.usage as { iterations?: { type?: string }[] } | undefined)?.iterations ?? []).filter((i) => i.type === "advisor_message").length);
  // the model and price ride along for the run's trace (src/trace.ts)
  return { ...data, model: out.model, usd } as unknown as { content: never[]; stop_reason: string };
}

/** Gives a failed run's model calls back to the allowance (and any pack credit to the pack). Never throws. */
async function refundFailed(ws: string, events: number[]): Promise<boolean> {
  const { data, error } = await admin.rpc("ai_refund_events", { p_ws: ws, p_events: events });
  if (error) { console.error("ai_refund_events", error.message); return false; }
  return Number((data as { events?: number } | null)?.events ?? 0) > 0;
}

/** The function's own secret values (any env var named like a key, secret, token or password), read once. */
let SECRETS: string[] | null = null;
const serverSecrets = () => (SECRETS ??= (() => { try { return secretValues(Deno.env.toObject()); } catch { return []; } })());

/** The main loop's role for a run: watch for the monitor's background checks, short for a text, a call or a chat bot, plan otherwise. */
/** The address a lookup question is about when it names no place: the store being opened, else the first store. */
const homeOf = (w: Workspace): string | undefined => {
  const stores = ((w as { stores?: { stage?: string; address?: string }[] }).stores ?? []);
  return (stores.find((x) => x.stage === "opening") ?? stores[0])?.address;
};
const roleOfRun = (run: Run): Role => run.kind === "watch" ? "watch" : run.channel === "sms" || run.channel === "voice" || CHATS.has(run.channel ?? "") ? "short" : "plan";

/**
 * The run to hand back instead of starting another: the same key in this workspace within REPEAT_MS, still running
 * (any channel) or done (the app, which shows its reply). A text or a call is answered by the run that finishes, so a
 * repeat there only joins a run still going.
 */
async function repeated(ws: string, key: string, channel: string): Promise<string | null> {
  const { data } = await admin.from("agent_runs").select("id, status").eq("workspace_id", ws).eq("dedupe", key).gt("created_at", new Date(Date.now() - REPEAT_MS).toISOString())
    .in("status", repeatStatuses(channel)).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data?.id ?? null;
}

/* ------------------------------ the account's hands ------------------------------ */

// a storage key takes ASCII only ("Invalid key" otherwise): one rule for every upload, src/storageKey.ts
const safeName = storageName;

/** Who asked from outside the app, as a change card shows it: the number they texted or called from, the address they
 *  emailed from, or for Slack, Lark and WeChat the member's sign-in email (chat-events matched the sender to them: by
 *  email in Slack and Lark, by the WeChat they linked with a code). Nothing for
 *  the app and background checks. */
async function senderOf(run: Run): Promise<string | undefined> {
  if (!run.channel || run.channel === "app") return undefined;
  if (run.reply_to) return run.reply_to;
  if (!run.created_by) return undefined;
  try { return (await admin.auth.admin.getUserById(run.created_by)).data?.user?.email ?? undefined; } catch { return undefined; }
}

/** What a run and "settle" read of the filings: status, proof (confirmation, receipt, the decision) and how it went. */
/** The files this workspace has stored, newest first; none when they can't be read (the run goes on with the state's). */
async function storedOf(ws: string): Promise<StoredRow[]> {
  const { data, error } = await admin.from("documents").select(STORED_COLS).eq("workspace_id", ws).order("created_at", { ascending: false }).limit(500);
  if (error) { console.error("stored docs", ws, error.code); return []; }
  return (data ?? []) as unknown as StoredRow[];
}
const FILING_COLS = "app_id, status, confirmation_number, receipt_path, submitted_at, decided_at, updated_at, note, payment_url, customer_paid_at, agent_state, channel, agent_log";

/** settle: the filings' record onto the workspace, every job against its proof, renewals for what the agencies approved,
 *  and a report on each job just finished (src/finish.ts). No model call. Saved onto the newest state like a run's work
 *  (never over anyone's save); nothing is written when nothing changed. The monitor calls it each morning. */
async function settle(ws: string): Promise<{ changed: boolean; finished: number; renewals: number }> {
  const { data: filings, error } = await admin.from("filings").select(FILING_COLS).eq("workspace_id", ws).order("approved_at", { ascending: false });
  if (error) throw err("upstream_error", "Couldn't read the filings.");
  const rows = (filings ?? []) as FilingRow[];
  const read = async () => {
    const { data: fresh, error: e } = await admin.from("workspaces").select("name, state, updated_at").eq("id", ws).maybeSingle();
    if (e) throw err("save_failed", "Couldn't read the workspace: " + e.code);
    return fresh?.updated_at ? { w: normalizeState(String(fresh.name ?? ""), fresh.state ?? {}), version: String(fresh.updated_at) } : null;
  };
  const first = await read();
  if (!first) return { changed: false, finished: 0, renewals: 0 };
  const change = (w: Workspace) => finishWork(stampFilings(w, rows));
  if (change(first.w) === first.w) return { changed: false, finished: 0, renewals: 0 };
  type J = { id: string; status: string };
  const doneBefore = new Set(((first.w.jobs ?? []) as J[]).filter((j) => j.status === "done").map((j) => j.id));
  const deadlinesBefore = ((first.w.deadlines ?? []) as unknown[]).length;
  const w = await saveOnto<Workspace>({
    tries: SAVE_TRIES, read,
    async write(next, version) {
      const { data: saved, error: e } = await admin.from("workspaces").update({ state: stripState(next), updated_at: new Date().toISOString() }).eq("id", ws).eq("updated_at", version).select("id");
      if (e) throw err("save_failed", "save failed: " + e.code);
      return !!saved?.length;
    },
  }, change);
  // the agent's own audit lines (a renewal put on Deadlines), as a run's are
  const audit = w.audit.filter((a) => a.actor === "agent").map((a) => ({ workspace_id: ws, client_id: a.id, actor: a.actor, actor_id: null, action: a.action, object: a.object, detail: a.detail ?? null }));
  if (audit.length) await admin.from("audit_log").upsert(audit, { onConflict: "workspace_id,client_id", ignoreDuplicates: true });
  return { changed: true, finished: ((w.jobs ?? []) as J[]).filter((j) => j.status === "done" && !doneBefore.has(j.id)).length, renewals: Math.max(0, ((w.deadlines ?? []) as unknown[]).length - deadlinesBefore) };
}

/** team: the week's read of who works (integrations "team_read", with the monitor key: only an account an owner connected)
 *  onto the staff-credential lists the business keeps (src/staffRoster.ts teamOnto), saved the way settle saves, with
 *  one quiet Update ("team:", the timeline only). Nothing is read when no list may change by itself. */
async function teamWeek(ws: string): Promise<{ changed: boolean; added: number; dated: number; skipped?: string }> {
  const read = async () => {
    const { data: fresh, error: e } = await admin.from("workspaces").select("name, state, updated_at").eq("id", ws).maybeSingle();
    if (e) throw err("save_failed", "Couldn't read the workspace: " + e.code);
    return fresh?.updated_at ? { w: normalizeState(String(fresh.name ?? ""), fresh.state ?? {}), version: String(fresh.updated_at) } : null;
  };
  const first = await read();
  if (!first || !teamLists(first.w).length) return { changed: false, added: 0, dated: 0, skipped: "no list Odelia may fill by herself" };
  const res = await fetch(`${SUPABASE_URL}/functions/v1/integrations`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`, apikey: env("SUPABASE_ANON_KEY"), "x-monitor-key": await monitorKey() },
    body: JSON.stringify({ action: "team_read", workspace_id: ws }),
  });
  const team = await res.json().catch(() => ({})) as { source?: string | null; people?: unknown; books?: unknown; error?: { message?: string } };
  if (!res.ok) throw new Error(team?.error?.message ?? `team_read ${res.status}`);
  if (!team.source || !Array.isArray(team.people)) return { changed: false, added: 0, dated: 0, skipped: "no point of sale an owner connected" };
  const got = { source: team.source, people: team.people as { id: string; name: string }[], ...(Array.isArray(team.books) ? { books: team.books as { name: string }[] } : {}) };
  if (!teamOnto(first.w, got).changes.length) return { changed: false, added: 0, dated: 0 };
  let said: ReturnType<typeof teamOnto> | null = null;
  await saveOnto<Workspace>({
    tries: SAVE_TRIES, read,
    async write(next, version) {
      const { data: saved, error: e } = await admin.from("workspaces").update({ state: stripState(next), updated_at: new Date().toISOString() }).eq("id", ws).eq("updated_at", version).select("id");
      if (e) throw err("save_failed", "save failed: " + e.code);
      return !!saved?.length;
    },
  }, (w) => { said = teamOnto(w, got); return said.changes.length ? said.ws : w; });
  const r = said as ReturnType<typeof teamOnto> | null;
  if (!r?.update) return { changed: false, added: 0, dated: 0 };
  const day = new Date().toISOString().slice(0, 10);
  await admin.from("updates").upsert({ workspace_id: ws, kind: "agent", title: r.update.title, body: r.update.body, dedupe: `team:${day}` }, { onConflict: "workspace_id,dedupe", ignoreDuplicates: true });
  await admin.from("audit_log").upsert({ workspace_id: ws, client_id: `team-${day}`, actor: "agent", actor_id: null, action: r.update.title, object: { en: "Staff certificates", zh: "员工证书" }, detail: r.update.body }, { onConflict: "workspace_id,client_id", ignoreDuplicates: true });
  return { changed: true, added: r.changes.reduce((n, c) => n + c.added.length, 0), dated: r.changes.reduce((n, c) => n + c.dated.length, 0) };
}

/** places: the week's location read with nobody in the app (docs/AUTONOMY.md items 113 and 117): the location apps an
 *  owner connected (integrations "places_week", the monitor key) onto the stores as the app's own load puts them
 *  (src/placesOnConnect.ts placesWeek): an empty phone or hours filled, a new location waiting on Stores, a store the app
 *  marks closed said on its page. Saved the way team saves, with its timeline lines and one quiet Update ("places:"). */
async function placesWeekRun(ws: string, sources: unknown): Promise<{ changed: boolean; read: string[]; lines: number; skipped?: string }> {
  const read = async () => {
    const { data: fresh, error: e } = await admin.from("workspaces").select("name, state, updated_at").eq("id", ws).maybeSingle();
    if (e) throw err("save_failed", "Couldn't read the workspace: " + e.code);
    return fresh?.updated_at ? { w: normalizeState(String(fresh.name ?? ""), fresh.state ?? {}), version: String(fresh.updated_at) } : null;
  };
  const first = await read();
  if (!first) return { changed: false, read: [], lines: 0, skipped: "no workspace" };
  const res = await fetch(`${SUPABASE_URL}/functions/v1/integrations`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`, apikey: env("SUPABASE_ANON_KEY"), "x-monitor-key": await monitorKey() },
    body: JSON.stringify({ action: "places_week", workspace_id: ws, ...(Array.isArray(sources) ? { sources: sources.slice(0, 5).map(String) } : {}) }),
  });
  const got = await res.json().catch(() => ({})) as { places?: unknown; closed?: unknown; kinds?: unknown; error?: { message?: string } };
  if (!res.ok) throw new Error(got?.error?.message ?? `places_week ${res.status}`);
  const kinds = Array.isArray(got.kinds) ? (got.kinds as unknown[]).map(String) : [];
  if (!kinds.length) return { changed: false, read: [], lines: 0, skipped: "no location app an owner connected" };
  const places = Array.isArray(got.places) ? got.places : [], closed = Array.isArray(got.closed) ? got.closed : [];
  const at = new Date().toISOString();
  let said: ReturnType<typeof placesWeek> | null = null;
  await saveOnto<Workspace>({
    tries: SAVE_TRIES, read,
    async write(next, version) {
      const { data: saved, error: e } = await admin.from("workspaces").update({ state: stripState(next), updated_at: new Date().toISOString() }).eq("id", ws).eq("updated_at", version).select("id");
      if (e) throw err("save_failed", "save failed: " + e.code);
      return !!saved?.length;
    },
  }, (w) => { said = placesWeek(w, places, kinds, at, closed); return said.ws; });
  const r = said as ReturnType<typeof placesWeek> | null;
  if (r?.audit.length) await admin.from("audit_log").upsert(r.audit.map((a) => ({ workspace_id: ws, client_id: a.id, actor: "agent", actor_id: null, action: a.action, object: a.object, detail: a.detail ?? null })), { onConflict: "workspace_id,client_id", ignoreDuplicates: true });
  if (r?.update) await admin.from("updates").upsert({ workspace_id: ws, kind: "agent", title: r.update.title, body: r.update.body, dedupe: `places:${at.slice(0, 10)}` }, { onConflict: "workspace_id,dedupe", ignoreDuplicates: true });
  return { changed: true, read: kinds, lines: r?.audit.length ?? 0 };
}

async function servicesFor(ws: string, run: Run, token: string | null): Promise<Services> {
  // A request that came by text, call, email or chat has no session, but may read from the apps connected through their
  // own MCP servers, as the member who asked: the integrations function checks it with the monitor key, offers only the
  // tools that read, and refuses plain SMS (integrations/mcp.ts mcpRemote).
  const remote = !token && !!run.created_by && !!run.channel && run.channel !== "app";
  const [{ data: filings }, { data: ints }, { data: servers }] = await Promise.all([
    admin.from("filings").select(FILING_COLS).eq("workspace_id", ws).order("approved_at", { ascending: false }),
    // Connected apps act as the person, so they need the person's session: runs the monitor starts don't touch them. (The
    // one background read, "team" above, goes through integrations team_read: who works, from an account an owner connected.)
    token ? admin.from("integrations").select("kind, status").eq("workspace_id", ws) : { data: [] as { kind: string; status: string }[] },
    // Whether any app is connected through its own MCP server. With none there is no list of tools to ask the integrations
    // function for: a second function, usually started cold for it, that every run waited on before its first model call,
    // for a business with nothing connected too (docs/LESSONS.md, 2026-12-24).
    token || (remote && run.state?.plainSms !== true) ? admin.from("mcp_servers").select("id").eq("workspace_id", ws).eq("status", "connected").limit(1) : { data: [] as { id: string }[] },
  ]);
  const viaMonitor = async <T>(body: Record<string, unknown>): Promise<T> => {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/integrations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`, apikey: env("SUPABASE_ANON_KEY"), "x-monitor-key": await monitorKey() },
      body: JSON.stringify({ ...body, workspace_id: ws, user_id: run.created_by, channel: run.channel, plain_sms: run.state?.plainSms === true }),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out?.error?.message ?? `That didn't work (${res.status}).`);
    return out as T;
  };
  // the tools of the apps that are connected, asked for now, beside the run's other first reads, and met before its first
  // model call (a table that couldn't be read is asked about, as if one were)
  type Listed = { tools?: Record<string, unknown>[] };
  const listed: Promise<Record<string, unknown>[]> = servers && !servers.length ? Promise.resolve([]) : (async () => {
    if (!token) return (await viaMonitor<Listed>({ action: "mcp_tools" })).tools ?? [];
    const res = await fetch(`${SUPABASE_URL}/functions/v1/integrations`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, apikey: env("SUPABASE_ANON_KEY") }, body: JSON.stringify({ workspace_id: ws, action: "mcp_tools" }) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out?.error?.message ?? `That didn't work (${res.status}).`);
    return (out as Listed).tools ?? [];
  })();
  listed.catch(() => undefined);   // met where it's used; never unhandled if the run ends first
  return {
    filings: () => (filings ?? []) as ReturnType<Services["filings"]>,
    connected: () => (ints ?? []).filter((i) => i.status === "connected").map((i) => i.kind),
    mcpTools: () => listed,
    async integration<T>(action: string, body: Record<string, unknown>) {
      if (!token && remote && action === "mcp_call") return await viaMonitor<T>({ ...body, action });
      if (!token) throw new Error("Connected apps aren't available to background checks.");
      const res = await fetch(`${SUPABASE_URL}/functions/v1/integrations`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, apikey: env("SUPABASE_ANON_KEY") }, body: JSON.stringify({ workspace_id: ws, action, ...body }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out?.error?.message ?? `That didn't work (${res.status}).`);
      return out as T;
    },
    async saveFile(file: File, appId?: string) {
      const path = `${ws}/${crypto.randomUUID()}/${safeName(file.name)}`;
      const up = await admin.storage.from("documents").upload(path, file, { contentType: file.type || undefined, upsert: false });
      if (up.error) throw new Error("Couldn't store the file.");
      const { error } = await admin.from("documents").insert({ workspace_id: ws, app_id: appId ?? null, name: file.name.slice(0, 200), path, size: file.size, mime: file.type || null, source: "agent", uploaded_by: run.created_by });
      if (error) { await admin.storage.from("documents").remove([path]); throw new Error("Couldn't record the file."); }
      return { path };
    },
    network: (keys: string[]) => lessonsFor(keys),
    // registry proposals one business read and the library hasn't proved yet: license_rules hands them on as leads
    leads: (keys: string[]) => lessonsFor(keys, ["live", "candidate"]),
    // ask_specialist (src/escalate.ts): a review in the team's queue, marked as Odelia's, with the job that waits on it.
    // The database keeps it to one open per application and 3 a day per workspace (migration 20261102090000).
    async specialist(o) {
      const { data, error } = await admin.rpc("agent_request_specialist_review", { ws, p_app_id: o.app.slice(0, 120), p_title: o.title, p_note: o.note.slice(0, 500), p_reason: o.reason, p_job: o.job ?? null });
      if (error) throw new Error(/rate_limited/.test(error.message ?? "") ? "Odelia already asked a specialist 3 times today for this business. Tell the owner plainly what's unsure instead." : "Couldn't reach Placetta's specialists. Tell the owner what's unsure.");
      const r = (data ?? {}) as { due_at?: string; open?: boolean };
      return { due_at: String(r.due_at ?? new Date(Date.now() + 864e5).toISOString()), ...(r.open ? { open: true } : {}) };
    },
    // study_tutorial (src/live.ts, _shared/video.ts): a tutorial video, through the gate and priced like every model call,
    // with Gemini's paid key only. An uploaded video is read from this workspace's own files.
    async watchVideo(o) {
      const g = await gate(admin, (k) => Deno.env.get(k), ws, run.created_by, "call", { midTask: true });
      if (!g.ok) return { available: false, why: g.message };
      let bytes: Uint8Array | undefined;
      if (o.path) {
        if (!o.path.startsWith(ws + "/")) throw new Error("That file belongs to another workspace.");
        const { data, error } = await admin.storage.from("documents").download(o.path);
        if (error || !data) throw new Error("Couldn't open the video.");
        bytes = new Uint8Array(await data.arrayBuffer());
      }
      const r = await watchVideo({ ...(o.url ? { url: o.url } : {}), ...(bytes ? { bytes, mime: o.mime } : {}), focus: o.focus }, (k) => Deno.env.get(k));
      if (r.usage) await record(admin, g.event, VIDEO_MODEL, r.usage, "plan");
      return { available: r.available, ...(r.text ? { text: r.text } : {}), ...(r.why ? { why: r.why } : {}) };
    },
    // The agencies' PDFs for filling a form here (src/forms/fill.ts): the two kept with the code are inside agent.js; the
    // rest are the site's own copies under /app/forms/, or the "forms" storage bucket when the site can't be reached.
    formPdf: (file: string) => sitePdf(file),
    // read_web and use_browser (src/webTools.ts): any public page, read or worked, by the browse function
    async browse(body) {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/browse`, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`, apikey: env("SUPABASE_ANON_KEY"), "x-monitor-key": await monitorKey() },
        body: JSON.stringify({ ...body, workspace_id: ws }), signal: AbortSignal.timeout(body.action === "use" ? 115_000 : 45_000),
      }).catch(() => null);
      const out = await res?.json().catch(() => null) as Record<string, unknown> | null;
      if (!res?.ok || !out) throw new Error((out?.error as { message?: string } | undefined)?.message ?? "The web couldn't be reached just now. Try once more, or say what you couldn't read.");
      return out;
    },
    // what a country's own government says (world_facts, src/world/facts.ts): the sentences that stand, read by the
    // researcher (supabase/functions/research) in the last 60 days
    async world(cc) {
      // asked about, so what nobody has read there yet is read next (it doesn't hold this answer up)
      void admin.rpc("world_asked", { p_cc: cc }).then(() => undefined, () => undefined);
      const { data } = await admin.rpc("world_says", { p_cc: cc });
      return data ?? [];
    },
    // forms never mapped by hand: what earlier copies taught, the work-out and the lesson of a new copy (forms/room.ts)
    async formRoom(action, o) {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/forms`, {
        // the gateway in front of forms lets nothing in without a key, so the anon key goes with the monitor's
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`, apikey: env("SUPABASE_ANON_KEY"), "x-monitor-key": await monitorKey() },
        body: JSON.stringify({ ...o, action, workspace: ws }), signal: AbortSignal.timeout(20000),
      }).catch(() => null);
      return res?.ok ? await res.json().catch(() => null) : null;
    },
    // every other license as its government lists it (src/licenses/pages.ts): the website's own file for that state or
    // country, a plain static file, kept for as long as this instance lives
    async licensePages(file: string) {
      if (!/^[A-Z]{2}(-[A-Z]{2,3})?$/.test(file)) return null;
      const had = PAGES.get(file); if (had) return had;
      const res = await fetch(`${siteOrigin()}/data/licenses/${file}.json`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
      const got = res?.ok ? await res.json().catch(() => null) as PageShard | null : null;
      if (!got || got.shard !== file || !Array.isArray(got.rows)) return null;
      if (PAGES.size > 12) PAGES.clear();
      PAGES.set(file, got); return got;
    },
    // the agency's own PDF of a form Placetta has no box map for (get_official_form): government hosts only, every hop,
    // at most 15 MB, the same rules as the forms function
    async officialPdf(url: string) {
      const u = allowedForm(url);
      if (!u) return null;
      const got = await fetchForm(u);
      return got.ok ? got.bytes : null;
    },
    async readFile(path: string) {
      if (!path.startsWith(ws + "/")) throw new Error("That file belongs to another workspace.");
      const { data, error } = await admin.storage.from("documents").download(path);
      if (error || !data) throw new Error("Couldn't open the file.");
      return data;
    },
    // Team review (migration 20261018120000_team_review): this workspace's comments, which read_comments hands Odelia
    // as data through the planted-instruction check. Headquarters' comments say "Headquarters", never its staff.
    async comments(item?: { kind: "app" | "doc" | "job"; id: string }) {
      let q = admin.from("comments").select("id, item_kind, item_id, author_email, from_hq, body, created_at, resolved_at").eq("workspace_id", ws).order("created_at", { ascending: true }).limit(300);
      if (item) q = q.eq("item_kind", item.kind).eq("item_id", item.id);
      const { data, error } = await q;
      if (error) { if (error.code === "42P01" || error.code === "PGRST205") return []; throw new Error("Couldn't read the comments."); }
      return (data ?? []).map((c) => ({ id: String(c.id), item: { kind: c.item_kind as "app" | "doc" | "job", id: String(c.item_id) }, by: c.from_hq ? "Headquarters" : String(c.author_email || "A teammate"),
        hq: !!c.from_hq, text: String(c.body ?? ""), at: String(c.created_at), resolved: !!c.resolved_at }));
    },
    // the stores' own days of sales (migration 20270101090000_run_days), newest first, and the weather over one of them
    // (the street function, which takes a person's session): what tomorrow_at_store (src/live.ts) works a day out from
    async days() {
      const out: Awaited<ReturnType<NonNullable<Services["days"]>>> = [];
      for (let from = 0; from < 12_000; from += 1000) {
        const { data, error } = await admin.from("run_days").select("store_id, day, kind, n, unit, hours, items, source, cur").eq("workspace_id", ws).order("day", { ascending: false }).order("store_id").order("kind").range(from, from + 999);
        if (error) { if (error.code === "42P01" || error.code === "PGRST205") return []; throw new Error("Couldn't read the stores' days."); }
        out.push(...(data ?? []).map((r) => ({ ...r, n: Number(r.n) })));
        if ((data ?? []).length < 1000) break;
      }
      return out;
    },
    async sky(address: string) {
      if (!token) return null;
      const res = await fetch(`${SUPABASE_URL}/functions/v1/street`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, apikey: env("SUPABASE_ANON_KEY") }, body: JSON.stringify({ address, want: "sky" }), signal: AbortSignal.timeout(12_000) }).catch(() => null);
      return res?.ok ? ((await res.json().catch(() => null)) as { sky?: Awaited<ReturnType<NonNullable<Services["sky"]>>> } | null)?.sky ?? null : null;
    },
    // Odelia Network (migration 20261222100000_odelia_network): the businesses connected with this one, each one's
    // plan as the database cut it, and the asks between them; connected_odelias hands it over through the
    // planted-instruction check
    async peers() {
      const { data, error } = await admin.rpc("agent_odelia_peers", { ws });
      if (error) { if (error.code === "42883" || error.code === "PGRST202") return []; throw new Error("Couldn't read the connected businesses."); }
      return Array.isArray(data) ? data : [];
    },
  };
}

/** What Autopilot's filing needs from the server (src/autopilotFile.ts): the agencies' PDFs, the adopted signature from
 *  the vault, Documents, the database's own check (autopilot_file), and the dispatcher started with the monitor key. */
function autopilotIO(ws: string, svc: Services): AutofileIO {
  return {
    loadPdf: (file: string) => sitePdf(file),
    async signature(grant: string) {
      const { data } = await admin.rpc("autopilot_signature", { p_grant: grant });
      return typeof data === "string" ? data : null;
    },
    async upload(appId: string, name: string, bytes: Uint8Array) {
      return (await svc.saveFile(new File([bytes as BlobPart], name, { type: "application/pdf" }), appId)).path;
    },
    async file(r) {
      const { data, error } = await admin.rpc("autopilot_file", { p_ws: ws, p_grant: r.grant, p_app_id: r.app_id, p_title: r.title, p_agency: r.agency, p_portal_url: r.portal_url,
        p_fee: r.fee, p_payload: r.payload, p_store: r.store, p_form: r.form });
      if (error || typeof data !== "string") throw new Error(error?.message ?? "autopilot_scope: refused");
      return data;
    },
    async start(id: string) {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/file`, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`, apikey: env("SUPABASE_ANON_KEY"), "x-monitor-key": await monitorKey() },
        body: JSON.stringify({ action: "autopilot_start", workspace_id: ws, filing_id: id }),
      });
      if (!res.ok) console.error("autopilot start", ws, res.status);
    },
  };
}

/** The agencies' PDFs this instance already fetched, by file name (they're the same for everyone). */
const PDFS = new Map<string, Uint8Array>();
const PAGES = new Map<string, PageShard>();
/** The website itself, where its own data files are. */
const siteOrigin = () => { const o = env("SITE_ORIGIN") ?? ""; return /^https:\/\/[\w.-]+$/.test(o) ? o : "https://www.placetta.com"; };
async function sitePdf(file: string): Promise<Uint8Array | null> {
  // the two the app keeps with its code (src/forms/pdf: the SS-4 and CBP 5106) are on the site as /app/forms/<name>.pdf
  // too; the server fetches them like the rest rather than carrying them in its bundle (the 5 MB deploy limit)
  if (file.startsWith("pdf/")) file = file.slice(4);
  if (!/^[\w.-]+\.pdf$/.test(file)) return null;
  const had = PDFS.get(file);
  if (had) return had;
  let bytes: Uint8Array | null = null;
  const origin = appOrigin(env);
  if (origin) {
    const res = await fetch(`${origin}/app/forms/${file}`, { signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (res?.ok) bytes = new Uint8Array(await res.arrayBuffer());
  }
  if (!bytes || !isPdf(bytes)) {
    const { data } = await admin.storage.from("forms").download(file).catch(() => ({ data: null }));
    if (data) bytes = new Uint8Array(await data.arrayBuffer());
  }
  if (bytes && isPdf(bytes)) { PDFS.set(file, bytes); return bytes; }
  return null;
}
const isPdf = (b: Uint8Array) => b.length > 8 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46;

/* ------------------------------ the network ------------------------------ */
// Every business makes Odelia better for every other one (src/learning.ts). After a run: its jobs' first independent
// checks go on the learning curve, the lessons it started from earn a win or a loss, and a distiller turns what it
// found into anonymized lessons (or confirms and contradicts existing ones). Agency decisions on filings are learned
// from too, every 15 minutes. A workspace that turns sharing off still reads lessons but never adds to them.

type LessonRow = { id: string; kind: Lesson["kind"]; key: string; text_en: string; text_zh: string; source_url: string | null; businesses: number; confirms: number; contradicts: number; wins: number; losses: number };
const LESSON_COLS = "id, kind, key, text_en, text_zh, source_url, businesses, confirms, contradicts, wins, losses";
const toLesson = (r: LessonRow): Lesson => ({ id: r.id, kind: r.kind, key: r.key, text: { en: r.text_en, zh: r.text_zh }, source_url: r.source_url, businesses: r.businesses, confirms: r.confirms, contradicts: r.contradicts, wins: r.wins, losses: r.losses });
async function lessonsFor(keys: string[], status: string[] = ["live"]): Promise<Lesson[]> {
  if (!keys.length) return [];
  const { data } = await admin.from("odelia_lessons").select(LESSON_COLS).in("key", keys.slice(0, 80)).in("status", status).order("updated_at", { ascending: false }).limit(80);
  return ((data ?? []) as LessonRow[]).map(toLesson);
}
/** The registry proposals already in the network for these places, live or still a candidate, most-read first. */
async function proposalsAt(keys: string[]): Promise<Lesson[]> {
  const { data, error } = await admin.from("odelia_lessons").select(LESSON_COLS).in("key", keys.slice(0, 20)).in("status", ["live", "candidate"])
    .like("text_en", "Registry proposal: %").order("businesses", { ascending: false }).limit(200);
  if (error) console.error("proposals at", error.code);
  return ((data ?? []) as LessonRow[]).map(toLesson);
}
const sharesLearning = (w: Workspace) => (w as { shareLearning?: boolean }).shareLearning !== false;

/** Ask the distiller about one piece of evidence and record its answer as votes and new lessons. */
async function distill(ws: string, w: Workspace, evidence: unknown, keys: string[], who: { uid: string | null; spent: number }) {
  if (!keys.length) return { confirm: 0, contradict: 0, added: 0 };
  const existing = (await lessonsFor(keys, ["live", "candidate"])).slice(0, 40);
  // the draft route: short bilingual lessons from evidence, no tools, no research
  const data = await model(ws, { system: DISTILL_SYSTEM, messages: [{ role: "user", content: distillPrompt(evidence, existing, keys) }], max_tokens: 1400 }, false, undefined, new AbortController().signal, "draft", who) as unknown as { content: Block[] };
  const text = data.content.filter((c) => c.type === "text").map((c) => String(c.text ?? "")).join("");
  const d = parseDistill(text, { keys, existing: existing.map((l) => l.id), w });
  for (const id of d.confirm) await admin.rpc("lesson_vote", { p_lesson: id, p_ws: ws, p_vote: 1 });
  for (const id of d.contradict) await admin.rpc("lesson_vote", { p_lesson: id, p_ws: ws, p_vote: -1 });
  for (const n of d.fresh) await admin.rpc("lesson_add", { p_ws: ws, p_kind: n.kind, p_key: n.key, p_en: n.text.en, p_zh: n.text.zh, p_url: n.source_url ?? null, p_official: n.official });
  return { confirm: d.confirm.length, contradict: d.contradict.length, added: d.fresh.length };
}

/** The online grader (src/qa/grade.ts): a sampled share of finished runs is graded with plain checks, no model, and
 *  what it finds goes to the staff triage queue (qa_report). Never changes the run or what the person sees. */
export async function gradeOnline(run: Run, w: Workspace, st: RunState, reply: Reply) {
  try {
    if (!sampled(run.id, GRADER_SAMPLE_RATE)) return;
    const msgs = (st.messages ?? []) as { role: string; content: unknown }[];
    const names = new Map<string, string>(), calls: { name: string; ok: boolean }[] = [], apps = new Set<string>();
    for (const m of msgs) for (const b of (Array.isArray(m.content) ? m.content : []) as Record<string, unknown>[]) {
      if (b.type === "tool_use") names.set(String(b.id), String(b.name));
      if (b.type === "tool_result") {
        calls.push({ name: names.get(String(b.tool_use_id)) ?? "?", ok: !b.is_error });
        for (const id of String(b.content ?? "").match(/"application_id":"([^"]{1,80})"/g) ?? []) apps.add(id.slice(18, -1));
      }
    }
    const found = gradeRun({ runId: run.id, reply: reply.text.map((t) => t.en).join("\n"), calls, ws: w, apps: [...apps], today: new Date().toISOString().slice(0, 10) });
    if (found.length) { const { error } = await admin.rpc("qa_report", { p_findings: found }); if (error) console.error("qa_report", error.code); }
  } catch (e) { console.error("grade run", run.id, String((e as Error)?.message ?? e).slice(0, 160)); }
}

/** A production probe workspace: checked like a customer's, but nothing it does is learned from. */
async function synthetic(ws: string): Promise<boolean> {
  const { data, error } = await admin.from("workspaces").select("synthetic").eq("id", ws).maybeSingle();
  return !error && !!(data as { synthetic?: boolean } | null)?.synthetic;
}

/** The fixes this run found (src/selfLearn.ts), as live lessons for their forms and tools. */
async function learnFixes(run: Run, st: RunState) {
  try {
    // reinforcement first: the fixes this run started from, judged by whether their slip came back
    const inPlay = ((st as Record<string, unknown>).fixInPlay ?? []) as { id: string; key: string; text: string }[];
    const v = lessonVerdicts(st.self, inPlay);
    if (v.wins.length) await admin.rpc("lesson_outcome", { p_ids: v.wins, p_ok: true });
    if (v.losses.length) await admin.rpc("lesson_outcome", { p_ids: v.losses, p_ok: false });
    if (v.wins.length || v.losses.length) console.log("fix outcomes", run.id, JSON.stringify({ wins: v.wins.length, losses: v.losses.length }));
    const fixes = fixLessons(((st.self as { fixes?: unknown[] } | undefined)?.fixes ?? []) as Parameters<typeof fixLessons>[0]);
    for (const n of fixes) await admin.rpc("lesson_add", { p_ws: run.workspace_id, p_kind: "fix", p_key: n.key, p_en: n.text.en, p_zh: n.text.zh, p_url: null, p_official: true });
    if (fixes.length) console.log("learned fixes", run.id, fixes.length);
  } catch (e) { console.error("learn fixes", run.id, String((e as Error)?.message ?? e).slice(0, 160)); }
}

export async function learnFromRun(run: Run, w: Workspace, st: RunState, reply: Reply) {
  try {
    const checks = (st.firstChecks ?? []) as { job: string; passed: number; of: number }[];
    const used = (st.lessons ?? []) as string[];
    if (checks.length) {
      await admin.from("odelia_job_checks").upsert(checks.map((c) => ({ workspace_id: run.workspace_id, run_id: run.id, job_id: c.job, passed: c.passed, of: c.of, lessons: used.length })), { onConflict: "workspace_id,job_id", ignoreDuplicates: true });
      if (used.length) await admin.rpc("lesson_outcome", { p_ids: used, p_ok: checks.every((c) => c.passed === c.of) });
    }
    if (!sharesLearning(w)) return;
    // a licence researched today (skill_save, kind license): each sentence from the agency's own page goes to the
    // network as a registry proposal, for the watch run to re-read, prove and add (src/licenses/propose.ts)
    // network: a sentence another business already proposed from the same page goes as that proposal, so it counts as a
    // second business on it, whatever each called the licence (asEarlierRead)
    const props = proposalsToday(w), earlier = props.length ? await proposalsAt([...new Set(props.map((n) => n.key))]) : [];
    for (const n of props.map((p) => asEarlierRead(p, earlier))) await admin.rpc("lesson_add", { p_ws: run.workspace_id, p_kind: n.kind, p_key: n.key, p_en: n.text.en, p_zh: n.text.zh, p_url: n.source_url ?? null, p_official: n.official });
    // a lead this run handed on and then read on its page, the sentence gone (src/licenses/leadCheck.ts): one vote
    // against that proposal, so the next business there isn't sent to it (leadsFrom drops it at as many against as for)
    const reads = ((st as { leadReads?: { keys: string[]; page: string; page_said: string; gone: boolean }[] }).leadReads ?? []).filter((r) => r.gone);
    if (reads.length) {
      const gone = goneIds(reads, await proposalsAt([...new Set(reads.flatMap((r) => r.keys))]));
      for (const id of gone) await admin.rpc("lesson_vote", { p_lesson: id, p_ws: run.workspace_id, p_vote: -1 });
      if (gone.length) console.log("leads gone", run.id, gone.length);
    }
    const ev = runEvidence(w, { started: String(st.started ?? run.heartbeat_at), reply: reply.text.map((t) => t.en).join("\n"), sources: (st.sources ?? []) as { url: string; title?: string }[], asked: String(st.request ?? run.prompt) });
    if (!worthLearning(ev)) return;
    await distill(run.workspace_id, w, ev, lessonKeys(w), { uid: run.created_by, spent: 0 });
  } catch (e) { console.error("learn from run", run.id, String((e as Error)?.message ?? e).slice(0, 160)); }
}

/** Agency decisions waiting in the queue: a returned filing teaches what trips people up; an approval credits the
 *  live lessons for that form and agency, which were right. */
export async function learnFromAgencies() {
  const { data: rows } = await admin.from("learning_queue").select("id, workspace_id, filing_id, status").is("done_at", null).order("at").limit(10);
  let learned = 0;
  for (const q of rows ?? []) {
    const { data: claimed } = await admin.from("learning_queue").update({ done_at: new Date().toISOString() }).eq("id", q.id).is("done_at", null).select("id");
    if (!claimed?.length) continue;   // another instance has it
    try {
      const { data: f } = await admin.from("filings").select("title, agency, status, note, submitted_at, decided_at, payload").eq("id", q.filing_id).maybeSingle();
      const { data: row } = await admin.from("workspaces").select("name, state").eq("id", q.workspace_id).maybeSingle();
      if (!f || !row) continue;
      const w = normalizeState(row.name, row.state ?? {});
      const form = (f.payload as { official?: string } | null)?.official;
      const agency = (f.agency as { en?: string } | null)?.en;
      const keys = [form ? "form:" + form : "", agency ? agencyKey(agency) : "", ...lessonKeys(w).filter((k) => k.startsWith("place:"))].filter(Boolean);
      if (q.status === "accepted") {
        const right = (await lessonsFor(keys.filter((k) => !k.startsWith("place:")))).map((l) => l.id);
        if (right.length) await admin.rpc("lesson_outcome", { p_ids: right, p_ok: true });
        continue;
      }
      if (!sharesLearning(w)) continue;
      const days = f.submitted_at && f.decided_at ? Math.round((Date.parse(f.decided_at) - Date.parse(f.submitted_at)) / 86_400_000) : null;
      await distill(q.workspace_id, w, filingEvidence({ title: f.title, agency: f.agency, status: f.status, note: f.note, days, form }), keys, { uid: null, spent: 0 });
      learned++;
    } catch (e) { console.error("learn from agency", q.id, String((e as Error)?.message ?? e).slice(0, 160)); }
  }
  return { ok: true, seen: (rows ?? []).length, learned };
}

/* ------------------------------ memory that acts ------------------------------ */
// What the person wrote is read for durable details (how to reach them, their people, limits on the plan, dates,
// vendors: src/recall.ts) on the cheap extract model, alongside the work, and kept in their memory when the run ends.
// From outside the app (a text, a call, an email, a chat) a detail is only a suggestion until they confirm it in the app.

async function recallFor(run: Run, w: Workspace, who: Who): Promise<Recall[]> {
  // a store's run reads Odelia's instructions for its store, not the person's words: nothing there to remember
  if (run.kind !== "task" || !run.created_by || run.parent_run) return [];
  try {
    const book = ((w as { memories?: Record<string, MemoryBook> }).memories ?? {})[run.created_by];
    // what Odelia said just before, for context ("who's your contractor?" "Kevin, kevin@..."); never a source
    const prior = [...(run.state?.messages ?? [])].reverse().find((m) => m.role === "assistant" && typeof m.content === "string")?.content as string | undefined;
    return await recallFrom(run.prompt, {
      book, prior, ...(run.channel && run.channel !== "app" ? { via: run.channel } : {}),
      ask: async (prompt) => {
        const d = await model(run.workspace_id, { messages: [{ role: "user", content: prompt }], max_tokens: 900 }, false, undefined, new AbortController().signal, "extract", who) as unknown as { content: Block[] };
        return d.content.filter((c) => c.type === "text").map((c) => String(c.text ?? "")).join("");
      },
    });
  } catch (e) { console.error("recall", run.id, String((e as Error)?.message ?? e).slice(0, 120)); return []; }
}

/* ------------------------------ agent memory ------------------------------ */
// The workspace's memory and briefs go into the run (src/odeliaMemory/context.ts); what the run learned is saved when it
// ends, with the observation step on the cheap extract model. Off until an owner or admin turns it on; a store's bot
// reads its store's part; a "don't remember this chat" run reads only the records and briefs and saves nothing.

// Who the answer reaches decides what memory may go into it: an admins-only memory only for an owner or admin, and
// neither that nor the asker's own memory into a thread other people read (sharedThread in limits.ts).
async function memoryFor(run: Run): Promise<RunMemory | undefined> {
  try {
    const me = run.created_by ?? undefined;
    const { data: mem } = me ? await admin.from("workspace_members").select("role").eq("workspace_id", run.workspace_id).eq("user_id", me).maybeSingle() : { data: null };
    const audience = { role: me ? String(mem?.role ?? "viewer") : "system", shared: !!run.chat_to && sharedThread(run.chat_to) };
    const memory = await loadMemory(memoryDb(admin, run.workspace_id), me, audience);
    // past chats: the asker's own, and never quoted into a shared thread
    return { memory, me, temporary: run.no_memory === true, past: () => (audience.shared ? [] : pastRuns(admin, run.workspace_id, run.id, me)) };
  } catch (e) { console.error("memory load", run.id, String((e as Error)?.message ?? e).slice(0, 120)); return undefined; }
}
async function saveMemory(run: Run, rm: RunMemory | undefined, state: RunState, w: Workspace, reply: Reply, who: Who, role?: string) {
  if (!rm || run.kind !== "task" || run.no_memory) return;
  try {
    const r = await saveRun(memoryDb(admin, run.workspace_id), {
      ws: run.workspace_id, memory: rm.memory, out: (state.mem ?? { suggested: [], remembered: [], forget: [], proposals: [], flushed: [] }) as never, w, now: new Date().toISOString(),
      run: { id: run.id, prompt: run.prompt, channel: run.channel ?? "app", created_by: run.created_by, no_memory: run.no_memory, store: run.store_id ?? null },
      reply: replyText(reply), messages: state.messages, role,
      ask: async (prompt) => {
        const d = await model(run.workspace_id, { messages: [{ role: "user", content: prompt }], max_tokens: 1200 }, false, undefined, new AbortController().signal, "extract", who) as unknown as { content: Block[] };
        return d.content.filter((c) => c.type === "text").map((c) => String(c.text ?? "")).join("");
      },
    });
    if (Object.values(r).some((n) => n)) console.log("memory", run.id, JSON.stringify(r));
  } catch (e) { console.error("memory save", run.id, String((e as Error)?.message ?? e).slice(0, 120)); }
}
/** The run's prompt cache use and cost, for the agent run log (agent_runs.cache_*). Best effort before the migration. */
async function cacheLog(runId: string, st: RunState) {
  // the trace for the team's Replay: names and numbers only (src/trace.ts)
  if (st.trace?.length) {
    const { error: e2 } = await admin.rpc("agent_run_trace", { p_id: runId, p_trace: st.trace });
    if (e2) console.error("agent_run_trace", e2.code ?? "");
  }
  const c = st.cache as { calls: number; input: number; read: number; write: number; output: number; prefix?: string } | undefined;
  if (!c) return;
  const { error } = await admin.rpc("agent_run_cache", { p_id: runId, p_calls: c.calls, p_in: c.input, p_read: c.read, p_write: c.write, p_out: c.output, p_cost: Number(st.spent) || 0, p_prefix: c.prefix ?? null });
  if (error) console.error("agent_run_cache", error.code ?? "");
}

/* ------------------------------ a run ------------------------------ */

const short = (s: string, n = 90) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const WATCH = {
  en: (what: string, where: string) => `Weekly check, in the background. Applications' statuses are checked daily by Placetta's status tracker, so don't look them up. Search official government sources for new or changed requirements, fees, inspections or deadlines in the last month that affect a ${what || "business like this one"} in ${where || "its city"}. Add a deadline for any new due date. Report only what changed, each with its source. If nothing changed, reply exactly: No changes.`,
  zh: (what: string, where: string) => `每周后台检查。申请状态由快哉的状态追踪每天检查，无需查询。在政府官方来源中查找近一个月内影响${where || "所在城市"}${what || "此类企业"}的新增或变更的要求、费用、检查或截止日期。如有新的截止日期，请添加。只报告变化，并注明来源。如果没有变化，请只回复：No changes。`,
};

/** A job Odelia does in the background on a schedule: a routine the business set up, a renewal coming due, or a filing
    past the agency's usual time. Nobody is watching, so she works the whole plan and reports only what matters. */
const ROUTINE = {
  en: (job: string) => `Scheduled job, in the background; nobody is watching. ${job} Work it start to end with your tools (set_plan if it takes three or more steps). Never file, pay or send anything: put it up for approval. Finish with what you did, what changed and anything that needs the owner, each with its source. If there was nothing to do and nothing changed, reply exactly: No changes.`,
  zh: (job: string) => `后台定时任务，无人在线。${job} 请用工具从头到尾完成（三步以上先 set_plan）。不要提交、付款或发送任何内容，一律提交审批。最后说明做了什么、有何变化、哪些需要负责人处理，并注明来源。如果无事可做也无变化，请只回复：No changes。`,
};

async function sendMail(to: string[], subject: string, text: string) {
  if (!systemMailReady(env) || !to.length) return false;
  const res = await sendEmail(env, { from: env("MAIL_FROM"), to, subject, text }, { suppressed: suppressedIn(admin) });
  if (!res.ok) console.error("mail", res.provider ?? "", res.status, res.detail ?? "");
  return res.ok;
}

/** How many jobs Odelia works on at once in one workspace. */
const PARALLEL = Math.max(1, Math.min(8, Number(env("ODELIA_PARALLEL") || "3") || 3));
const BUSY_MSG = `Odelia is already on ${PARALLEL} jobs here. This one starts when one of them finishes.`;
async function atCapacity(ws: string) {
  const { count } = await admin.from("agent_runs").select("id", { count: "exact", head: true }).eq("workspace_id", ws).eq("kind", "task").eq("status", "running").gt("heartbeat_at", new Date(Date.now() - STALE_MS).toISOString());
  return (count ?? 0) >= PARALLEL;
}

/** agent_runs for the store bots (family.ts). `run` is the run that splits work: its store runs are its person's, in
 *  its language. */
function familyTable(run: Run | null): FamilyDb {
  return {
    async running(ws, fresh) {
      const { count } = await admin.from("agent_runs").select("id", { count: "exact", head: true }).eq("workspace_id", ws).eq("kind", "task").eq("status", "running").gt("heartbeat_at", fresh);
      return count ?? 0;
    },
    async queued(ws, limit) {
      const { data } = await admin.from("agent_runs").select("id").eq("workspace_id", ws).eq("status", "queued").order("created_at", { ascending: true }).limit(limit);
      return (data ?? []).map((r) => r.id as string);
    },
    async insert(parent, kids) {
      if (!run) throw new Error("No run to split.");
      const at = new Date().toISOString();
      const { data, error } = await admin.from("agent_runs").insert(kids.map((k) => ({
        workspace_id: run.workspace_id, created_by: run.created_by, kind: "task", prompt: k.prompt.slice(0, 4000), lang: run.lang, deep: false, channel: "app",
        status: "queued", state: startState([], k.prompt.slice(0, 4000)), heartbeat_at: at, parent_run: parent, job_id: k.job.slice(0, 80), store_id: k.store.slice(0, 80), ...(k.title ? { title: k.title } : {}),
      }))).select("id, job_id");
      if (error || !data) throw new Error("Couldn't start the stores' runs.");
      return kids.map((k) => String(data.find((r) => r.job_id === k.job)?.id ?? ""));
    },
    async update(id, fields, where) {
      let q = admin.from("agent_runs").update(fields).eq("id", id);
      if (where.status) q = q.eq("status", where.status);
      if (where.heartbeat_at) q = q.eq("heartbeat_at", where.heartbeat_at);
      const { data, error } = await q.select("id");
      if (error) { console.error("family update", id, error.code); return 0; }
      return data?.length ?? 0;
    },
    async children(parent) {
      const { data } = await admin.from("agent_runs").select("id, status").eq("parent_run", parent);
      return (data ?? []) as { id: string; status: string }[];
    },
  };
}
/** Starts the store runs waiting their turn in a workspace, as far as its cap allows. They start without the person's
 *  session, so connected apps (mail, drives) stay with runs the person started themselves. */
async function startQueued(ws: string) {
  for (const s of await fill(familyTable(null), ws, PARALLEL, STALE_MS).catch(() => [])) bg(handOver(s.id, null, s.ticket));
}
/** After a run ends: its slot is free for the next store run waiting its turn, and when it was the last store of a
 *  split, the run that split them wakes to write the summary. */
async function afterRun(run: Run) {
  try {
    await startQueued(run.workspace_id);
    if (run.parent_run) { const ticket = await wake(familyTable(null), run.parent_run); if (ticket) await handOver(run.parent_run, null, ticket); }
  } catch (e) { console.error("after run", run.id, String((e as Error)?.message ?? e).slice(0, 120)); }
}
/** The first words of a reply, for the run that split the work. */
const replyText = (r: unknown) => ((r as { text?: { en?: string }[] } | null)?.text ?? []).map((t) => t.en ?? "").join(" ").trim();

/** The open places database, from the site, once per isolate (src/geo/gazetteer.ts): places are read as in the app. */
const places = async () => { if (appOrigin(env)) await preloadGazetteer(`${appOrigin(env)}/app/data/places-v2.json`, 3000); };

/** Work on a run until it's done, stopped, or time to hand over. Only with the run's lease (lease.ts): a run someone
 *  else holds, or one already finished, is left alone. */
export async function work(runId: string, token: string | null, ticket: string | null = null) {
  const claimed = await claim(runsTable, runId, ticket, STALE_MS);
  if (!claimed) return;
  const { run, lease } = claimed;
  const ws = run.workspace_id;
  const until = Date.now() + CHUNK_MS;
  // Instances in a row that got through no round of it: something in this step is more than an instance can do.
  if (run.attempts > MAX_ATTEMPTS) { await gaveUp(run, lease); return; }
  const lostLease = () => err("lease_lost", "Another instance took the run over.");

  // Speed (Perplexity's and Claude's pattern: say what's happening before the first lookup): the reads a run needs before
  // its first model call go out together, not one after another, and a fresh run shows its first step at once instead
  // of after them and the connected apps' tool lists. Each read's failure is still met where it was before.
  const placesP = places();
  const rowP = admin.from("workspaces").select("name, state").eq("id", ws).maybeSingle();
  const who0P = actorOf(admin as never, run);
  const svcP = servicesFor(ws, run, token);
  const memP = memoryFor(run);
  const docsP = storedOf(ws);
  for (const p of [who0P, svcP, memP] as Promise<unknown>[]) p.catch(() => undefined);   // met below; never unhandled if the run ends first
  const fresh = !run.state?.rounds && !(Array.isArray(run.steps) && run.steps.length);
  let firstP: Promise<unknown> = Promise.resolve();
  if (fresh && run.kind === "task") {
    // whose step it is, as every step says (a store's bot, or Odelia herself: src/jobs.ts MAIN_BOT)
    const bot = run.parent_run && run.store_id ? run.store_id : "odelia";
    const first = [{ state: "searching", at: new Date().toISOString(), bot, label: { en: "Reading your request", zh: "正在读取您的请求" } }];
    firstP = Promise.resolve(lease.write({ steps: first, updated_at: first[0].at })).then((ok) => { if (ok) pusher(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", run.id, 0).progress(first as never, null, first[0].at); }).catch(() => undefined);
    run.steps = first as never;
  }
  const { data: row } = await rowP;
  await firstP;   // it lands before any later write of the steps, which always carries it
  await placesP;
  if (!row) { await lease.write({ status: "failed", error: "The workspace is gone." }, { running: true }); await afterRun(run); return; }
  // Documents as the person sees it: every stored file, not only those the saved state lists (src/storedDocs.ts). Laid
  // over what this run reads; only its own changes are saved, so nothing is copied into the state.
  let stored = await docsP;
  let cur: Workspace = withStored(normalizeState(row.name, row.state ?? {}), stored);
  const pending: Patch[] = [];
  const steps: Step[] = Array.isArray(run.steps) ? [...run.steps] : [];
  let draft: string | null = null, flushT: ReturnType<typeof setTimeout> | undefined, flushing: PromiseLike<unknown> = Promise.resolve();
  // and pushed to the app on the run's private Realtime channel as it's saved (push.ts); polling stays as the fallback
  const push = pusher(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", run.id, steps.length);
  // At most one write every DRAFT_MS while the model writes: the app polls the draft and shows the words arriving. (It
  // used to wait for 600 ms of quiet, which a streaming answer never gives, so nothing showed until the end.)
  const flush = (now = false) => {
    const go = () => { flushT = undefined; const at = new Date().toISOString(); flushing = lease.write({ steps, draft, updated_at: at }).then(ok => { if (ok) push.progress(steps, draft, at); return ok; }); };
    if (now) { clearTimeout(flushT); go(); } else if (flushT === undefined) flushT = setTimeout(go, DRAFT_MS);
  };
  // Save the agent's changes onto the newest saved state (the person may have changed things meanwhile), and log them.
  // One save at a time; each takes the patches made so far.
  let chain: Promise<void> = Promise.resolve();
  let saveError: Error | null = null;
  const commit = () => (chain = chain.then(async () => {
    if (saveError) return;
    // Changes from an instance that lost the run would repeat the other one's work.
    if (lease.lost) throw lostLease();
    const batch = pending.splice(0); atRest = null;   // saved with the round, or as far as it had come
    if (!batch.length) return;
    // Several jobs can run at once: each saves its own changes onto the newest state, and only if nobody saved in
    // between (updated_at unchanged); otherwise it reads again and re-applies them. It never writes over someone
    // else's save: after SAVE_TRIES the save fails, and so does the run.
    const w = await saveOnto<Workspace>({
      tries: SAVE_TRIES,
      async read() {
        let { data: fresh, error } = await admin.from("workspaces").select("name, state, updated_at").eq("id", ws).maybeSingle();
        // the same under load: a read that times out is read again, up to three times
        for (let k = 0; error && TRANSIENT_PG.test(String(error.code ?? "")) && k < 3; k++) {
          await new Promise((r) => setTimeout(r, 500 + Math.random() * 1000));
          ({ data: fresh, error } = await admin.from("workspaces").select("name, state, updated_at").eq("id", ws).maybeSingle());
        }
        if (error) throw err("save_failed", "Couldn't read the workspace: " + error.code);
        return fresh?.updated_at ? { w: normalizeState(fresh.name ?? row.name, fresh.state ?? {}), version: String(fresh.updated_at) } : null;
      },
      async write(w, version) {
        const { data: saved, error } = await admin.from("workspaces").update({ state: stripState(w), updated_at: new Date().toISOString() }).eq("id", ws).eq("updated_at", version).select("id");
        // a statement timeout or a deadlock under load (the probe's 45 runs at once, 57014) is tried again on the newest
        // state, like a save someone else beat; only a real error fails the run
        if (error && TRANSIENT_PG.test(String(error.code ?? ""))) { await new Promise((r) => setTimeout(r, 400 + Math.random() * 800)); return false; }
        if (error) throw err("save_failed", "save failed: " + error.code);
        return !!saved?.length;
      },
    }, (w) => batch.reduce((acc, p) => p(acc), w));
    // The audit trail only for changes that were saved.
    const audit = w.audit.filter((a) => a.actor === "agent" || a.actor === "you").map((a) => ({ workspace_id: ws, client_id: a.id, actor: a.actor, actor_id: run.created_by, action: a.action, object: a.object, detail: a.detail ?? null }));
    if (audit.length) await admin.from("audit_log").upsert(audit, { onConflict: "workspace_id,client_id", ignoreDuplicates: true });
    cur = withStored({ ...w, audit: cur.audit }, stored);   // and this job now sees what the others did
  }).catch((e) => { saveError = e as Error; console.error("commit", runId, String(e).slice(0, 160)); }));
  /** Saves what's pending, and stops the run if it couldn't be saved. */
  const save = async () => { await commit(); if (saveError) throw saveError; };
  /** Saves what's pending, then takes the workspace as it's saved now: the stores' bots saved their work meanwhile. */
  const sync = async () => {
    await save();
    const { data: fresh } = await admin.from("workspaces").select("name, state").eq("id", ws).maybeSingle();
    stored = await storedOf(ws);
    if (fresh) cur = withStored({ ...normalizeState(fresh.name ?? row.name, fresh.state ?? {}), audit: cur.audit }, stored);
  };

  // Stop when the person says so, or when another instance has the run; renew the lease through long model calls.
  const ctl = new AbortController();
  // This instance is about to be stopped, or has no room for the next form: the run goes to a fresh one. In the middle of
  // a model call at once, from the last round. In the middle of the tools, the round is given a moment to land first
  // (lease.ts landedOrBusy; the round loop then pauses by itself: tired, below), unless it is heavy work, which stops at
  // its next breath: then what its tools have done so far goes along (atRest), and the next instance does only the rest.
  let thinking = false, saving = 0, landed: () => void = () => undefined, landing = new Promise<void>((r) => { landed = r; });
  let atRest: { state: RunState; patches: number; steps: number } | null = null, leaving = false;
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  /** Saves the work and where the conversation is (with what it has cost), so a fresh instance can carry on from there.
   *  (Something got done here: the instances in a row that got nothing done are counted from nought again.) */
  const keep = async (st: RunState) => {
    await save();
    await flushLog();
    if (!(await lease.write({ state: st, steps, draft, attempts: 0, updated_at: new Date().toISOString() })) && lease.lost) throw lostLease();
  };
  inHand.set(runId, async (why, stopped) => {
    if (saving) await Promise.race([landing, wait(700)]);   // the last round is on its way to the database: that waits, it doesn't work
    else if (!thinking) await Promise.race([landedOrBusy(landing, { most: 700, busy: 25 }), stopped]);
    const cut = atRest; atRest = null;
    if (cut) {
      leaving = true;   // from here this round is the next instance's: it can't land here as well (round, below)
      // the changes of a tool that is in the middle of its work aren't part of it: it runs again, whole, over there
      pending.length = cut.patches; steps.length = cut.steps;
      await keep(cut.state).catch((e) => console.error("pass on", runId, String(e).slice(0, 160)));
    }
    let next = await lease.pass();
    for (let k = 0; k < 3 && !next && cut && !lease.lost; k++) { await wait(100); next = await lease.pass(); }
    if (!next && !cut) return false;   // it ended, was handed on meanwhile, or is someone else's
    inHand.delete(runId); clearInterval(watchStop); ctl.abort();
    console.log("run passed on", runId, why, cut ? `(${cut.state.half?.ending ? "filling its forms" : `${Object.keys(cut.state.half?.done ?? {}).length} of ${cut.state.half?.turn.filter((b) => b.type === "tool_use").length} tools done`})` : "");
    if (next) await handOver(runId, token, next);   // (no answer from the database: the watchdog takes it, from what was saved)
    return true;
  });
  let renewed = Date.now();
  const watchStop = setInterval(async () => {
    const { data } = await admin.from("agent_runs").select("status").eq("id", runId).maybeSingle();
    if (data?.status !== "running" || lease.lost) { ctl.abort(); return; }
    if (Date.now() - renewed > RENEW_MS) { renewed = Date.now(); await lease.write({}); if (lease.lost) ctl.abort(); }
  }, 3000);

  // A store's bot works one store's part; any other run in the app may split work across the stores' bots.
  const child = run.parent_run && run.job_id ? { job: run.job_id, store: run.store_id ?? "" } : undefined;
  const fam = familyTable(run);
  let ended = false;   // done, failed or stopped: its slot frees up, and a store's run may wake the run that split it
  let counting: RunState | null = null;   // the run's tool counts, reported for Agent health however it ends

  // every tool call this chunk made: who, their role, a hash of the input and the decision (agent_tool_calls)
  const toolLog: ToolLog[] = [];
  const flushLog = async () => {
    const rows = toolLog.splice(0).map((e) => ({ workspace_id: ws, run_id: run.id, actor_id: e.actor, actor_role: e.role, tool: e.tool.slice(0, 120), scope: e.scope, input_hash: e.input_hash,
      decision: e.decision, code: e.code ?? null, reason: e.reason ? e.reason.slice(0, 400) : null, at: e.at }));
    if (!rows.length) return;
    const { error } = await admin.from("agent_tool_calls").insert(rows);
    if (error) console.error("tool log", run.id, error.code);
  };

  try {
    // Who the run acts for, as of now: the person's role in this workspace (or the system for a background check).
    // Someone who left, or only views it, stops the run; every tool call is checked against this role.
    const who0 = await who0P;
    if ("refused" in who0) throw err("not_allowed", who0.refused);
    const svc = await svcP;
    if (!child && (run.channel ?? "app") === "app") {
      svc.split = async ({ children }) => {
        await save();   // the store jobs are in the workspace before their runs start
        const out = await spawn(fam, { ws, parent: run.id, cap: PARALLEL, staleMs: STALE_MS }, children.map((c) => ({ job: c.job, store: c.store, prompt: c.prompt, title: c.title })));
        // started by this run for the same person: they carry its session, so connected apps work for them too
        // (each on an instance of its own: worked here they'd share this one's 2 seconds of processor time)
        for (const s of out.runs) bg(handOver(s.id, token, s.ticket));
        return { started: out.started, queued: out.queued };
      };
    }
    const state = counting = run.state ?? startState([], run.prompt);
    // The task's spend so far, from every earlier chunk: the ceiling is for the whole task.
    const who: Who = { uid: run.created_by, spent: Number(state.spent) || 0, events: Array.isArray(state.events) ? state.events.filter((x) => Number.isInteger(x)).slice(-500) : [] };
    const mainRole = roleOfRun(run);
    // The network: the run starts from what other businesses' jobs taught Odelia about these places, agencies and forms.
    if (state.network === undefined) {
      const all = rank(await lessonsFor(lessonKeys(cur)).catch(() => [] as Lesson[]));
      // the network's best 14, and up to 10 of her own fixes, which rank low on votes but are what keeps a slip from repeating
      const ls = [...all.filter((l) => l.kind !== "fix").slice(0, 14), ...all.filter((l) => l.kind === "fix").slice(0, 10)];
      state.lessons = ls.map((l) => l.id);
      // the fixes in play, kept so the end of the run can tell whether each one worked (reinforcement)
      (state as Record<string, unknown>).fixInPlay = ls.filter((l) => l.kind === "fix").map((l) => ({ id: l.id, key: l.key, text: l.text.en }));
      state.network = lessonsBrief(ls, run.lang);
      if (ls.length) { steps.push({ state: "searching", label: { en: `Starting from ${ls.length} lesson${ls.length === 1 ? "" : "s"} other businesses taught me`, zh: `参考其他商家积累的 ${ls.length} 条经验` } }); flush(); }
    }
    const location = cur.meta?.city ? { city: cur.meta.city, region: cur.meta.region } : undefined;
    // memory: read alongside the work on a fresh run (a resumed one reads it when it ends), so it adds no wait
    // (not for a lookup the instant lane answers, src/instantLane.ts: that run makes no model call at all)
    // (nor for a seller's template, src/sellerTemplates.ts: filled and written in code, the same way)
    const lookup = !state.rounds && !run.parent_run && run.kind === "task" && (!!instantLane(run.prompt ?? "", { home: homeOf(cur), ws: cur }) || !!templateLane(run.prompt ?? "", (cur as { facts?: unknown[] }).facts ?? []));
    if (lookup) state.recalled = true;
    const recalling = !state.rounds && !state.recalled ? recallFor(run, cur, who) : null;
    const memory = await memP;
    const out = await runRounds({
      state, ws: () => cur, lang: run.lang, deep: run.deep, account: true, svc, signal: ctl.signal, until, tired: () => warned, maxTokens: TASK_TOKENS,
      // tools by intent is the default (a cold run costs what its prefix weighs, and most runs start cold); set
      // ODELIA_TOOLS=stable to offer every group every time once runs come minutes apart around the clock (above about
      // 80% of runs finding a warm cache, one stable tool list is cheaper again: docs/UNIT-ECONOMICS.md)
      ...(Deno.env.get("ODELIA_TOOLS") === "stable" ? { toolLoading: "stable" as const } : {}),
      apply: (p) => { cur = p(cur); pending.push(p); },
      step: (s) => { steps.push(s); flush(); },
      round: async (st) => {
        if (leaving) throw lostLease();
        saving++;
        try { await keep(st); } finally { saving--; landed(); landing = new Promise<void>((r) => { landed = r; }); }
      },
      savable: (st) => { atRest = { state: st, patches: pending.length, steps: steps.length }; },
      draft: (t) => { draft = t; flush(); },
      send: async (body, deep, role, onText) => {
        thinking = true;
        try { return await model(ws, body, deep, location, ctl.signal, role ?? mainRole, who, onText) as never; }
        finally { thinking = false; state.spent = who.spent; state.events = who.events; }
      },
      // Every channel, so a request from outside the app gets the remote rules (src/serverRun.ts).
      channel: run.channel ?? "app",
      // and who asked from there, for the change card a business fact or a new name goes up on
      sender: await senderOf(run),
      role: mainRole,
      // whose memory it reads: the person who asked
      me: run.created_by ?? undefined,
      // business rules (src/businessRules.ts): what a rule asks to tell someone goes out through the business's own channels
      notify: (n) => bg(deliverNotice(admin, env, ws, n).then((r) => { if (!r.ok) console.error("business rule", ws, n.via, r.why); })),
      // the replay: jobs link this run; a store's bot works its part; a run that split work waits for its stores
      runId: run.id,
      // who the run acts for, the workspace it may touch, the tool-call log, and the optional model check on untrusted text
      actor: who0.actor, workspaceId: ws, log: (e) => { toolLog.push(e); },
      ...(env("INJECTION_MODEL_CHECK") === "1" ? { classify: async (text: string) => {
        const d = await model(ws, { system: CLASSIFIER_SYSTEM, messages: [{ role: "user", content: classifierPrompt(text) }], max_tokens: 8 }, false, undefined, ctl.signal, "extract", who) as unknown as { content: Block[] };
        return parseClassifier(d.content.filter((c) => c.type === "text").map((c) => String(c.text ?? "")).join(""));
      } } : {}),
      ...(memory ? { memory } : {}),
      ...(child ? { child } : {}),
      ...(!child ? { family: {
        pending: async () => stillOpen(await fam.children(run.id)),
        results: async () => {
          await sync();
          const { data } = await admin.from("agent_runs").select("job_id, store_id, status, reply, error").eq("parent_run", run.id);
          return (data ?? []).map((r) => ({ job: String(r.job_id ?? ""), store: String(r.store_id ?? ""), status: String(r.status), reply: replyText(r.reply) || String(r.error ?? "") }));
        },
      } } : {}),
    });
    clearTimeout(flushT);   // the last write below carries the steps; a late flush would bring the draft back
    // (a run waiting on its stores' bots reads it when it wakes and ends, like a paused one)
    // (an instant answer, src/instantLane.ts, is a lookup: nothing of the person's to keep, and no wait for the reader)
    if ((state as { instant?: boolean }).instant) state.recalled = true;
    if (!("paused" in out) && !("waiting" in out) && !state.recalled) {
      const kept = await (recalling ?? recallFor(run, cur, who));
      state.recalled = true;
      if (kept.length && run.created_by) {
        const p = keepRecall(run.created_by, kept);
        cur = p(cur); pending.push(p);
        out.reply.remembered = chipsOf(kept);
      }
    }
    await save();
    // Autopilot (src/autopilotFile.ts): the filings this run marked go in now, under the owner's standing authorization;
    // every check runs again first and the database checks the grant once more. One that can't go is put back on its
    // card for the owner, with why.
    if (((cur.approvals ?? []) as { autopilot?: { filing?: string } }[]).some((a) => a.autopilot && !a.autopilot.filing)) {
      const done = await autofileAll(cur, autopilotIO(ws, await svcP), new Date().toISOString()).catch((e) => { console.error("autopilot", ws, String((e as Error)?.message ?? e).slice(0, 160)); return null; });
      if (done?.patches.length) { for (const p of done.patches) { cur = p(cur); pending.push(p); } await save(); }
    }
    if ("paused" in out) {
      const next = await lease.release({ state: { ...out.paused, spent: who.spent }, steps, draft, updated_at: new Date().toISOString() });
      if (next) await handOver(runId, token, next);
      return;
    }
    if ("waiting" in out) {
      // Its stores' bots are at work: it waits with its answer so far, which the app shows. Its slot is free for the
      // next store waiting its turn, and if they all finished meanwhile it wakes straight away.
      const parked = await lease.write({ status: "waiting", state: { ...out.waiting, spent: who.spent }, steps, draft: null, ...(out.reply ? { reply: out.reply } : {}), updated_at: new Date().toISOString() }, { running: true });
      if (parked) {
        await startQueued(ws);
        const ticket = await wake(fam, run.id);
        if (ticket) await handOver(runId, token, ticket);
      }
      return;
    }
    // Saver mode is said once per period, at the end of the reply, in the person's language.
    if (who.reduced && run.kind === "task" && await saverNoticeDue(admin, ws).catch(() => false)) {
      out.reply.text = [...out.reply.text, { en: saverLine("en", who.renews ?? null, who.reduced), zh: saverLine("zh", who.renews ?? null, who.reduced) }];
    }
    await finish(run, out.reply, steps, lease, cur);
    ended = true;
    bg(toolCounts(runId, state));
    bg(cacheLog(runId, state));
    bg(saveMemory(run, memory, state, cur, out.reply, who, who0.actor.role));
    // a production probe workspace (migration 20261030090000) teaches the network nothing and files no QA findings
    bg(synthetic(run.workspace_id).then((probe) => probe ? undefined : Promise.all([learnFromRun(run, cur, state, out.reply), gradeOnline(run, cur, state, out.reply)])));
    // her own slips, fixed: lessons for every business, from every run, the probe's too (they carry no one's data)
    bg(learnFixes(run, state));
  } catch (e) {
    clearTimeout(flushT);
    // An instance that lost the run, or handed it on, says and saves nothing: the one holding it does.
    if (lease.lost || leaving) return;
    await commit().catch(() => undefined);
    const code = (e as { code?: string }).code;
    ended = true;
    if (code === "cancelled" || ctl.signal.aborted) await lease.write({ steps, draft: null, state: null, updated_at: new Date().toISOString() });
    else {
      console.error("run failed", runId, code, String((e as Error)?.message ?? e).slice(0, 200));
      // a failure on our side or the vendor's: the run's model calls are given back, and the person is told
      const free = refundable(code) && (counting?.events?.length ?? 0) > 0 ? await refundFailed(ws, counting!.events!) : false;
      const said = ["rate_limited", "not_configured", "over_budget", "plan_required", "entry_ended", "paused", "task_limit", "not_allowed"].includes(code ?? "") ? (e as Error).message : "The agent hit a problem and stopped. Try again.";
      const failed = await lease.write({ status: "failed", error: free ? `${said} ${NOT_CHARGED_EN}` : said, steps, state: null, updated_at: new Date().toISOString() }, { running: true });
      // Someone who asked by text or on a call hears about it the same way.
      if (failed) await textBack(run, SAY.failed[run.lang], []).catch((x) => console.error("text back", String(x).slice(0, 120)));
      if (failed && run.channel === "email") await mailBack(run, SAY.failed[run.lang], []).catch((x) => console.error("mail back", String(x).slice(0, 120)));
      if (failed && CHATS.has(run.channel ?? "")) await chatBack(run, SAY.failed[run.lang], []).catch(() => undefined);
      if (failed && counting) bg(toolCounts(runId, counting));
      if (failed) await renewalFailed(run, cur).catch((x) => console.error("renewal failed", String(x).slice(0, 120)));
    }
  } finally {
    inHand.delete(runId);
    clearInterval(watchStop); clearTimeout(flushT); await flushing;
    // done, waiting, handed to a fresh instance, failed or stopped: the app reads the row now instead of at its next poll
    if (!lease.lost) push.end("saved");
    await flushLog().catch(() => undefined);
    if (ended && !lease.lost) await afterRun(run);
  }
}

/** A run no instance gets through: it stops here and says so, its model calls are given back (it stopped on our side), and
 *  the person who asked from outside the app hears it there, as with any failure. */
const STOPPED = "The agent stopped responding. Try again.";
async function gaveUp(run: Run, lease: Lease) {
  console.error("run given up", run.id, run.attempts, `round ${run.state?.rounds ?? 0}`);
  const events = run.state?.events ?? [], free = events.length > 0 && await refundFailed(run.workspace_id, events);
  if (!(await lease.write({ status: "failed", error: free ? `${STOPPED} ${NOT_CHARGED_EN}` : STOPPED, state: null, draft: null, updated_at: new Date().toISOString() }, { running: true }))) return;
  await textBack(run, SAY.failed[run.lang], []).catch(() => undefined);
  if (run.channel === "email") await mailBack(run, SAY.failed[run.lang], []).catch(() => undefined);
  if (CHATS.has(run.channel ?? "")) await chatBack(run, SAY.failed[run.lang], []).catch(() => undefined);
  if (run.title) {   // a renewal she started on her own: tried again, or its owner told
    const { data: row } = await admin.from("workspaces").select("name, state").eq("id", run.workspace_id).maybeSingle();
    if (row) await renewalFailed(run, normalizeState(row.name, row.state ?? {})).catch((x) => console.error("renewal failed", String(x).slice(0, 120)));
  }
  await afterRun(run);
}

/** The tools a finished run called and how many returned an error, for the team's Agent health page. Best effort:
 *  a database without the columns yet (20261017210300_agent_health) just doesn't record them. */
async function toolCounts(runId: string, st: RunState) {
  const { error } = await admin.rpc("agent_run_tools", { p_id: runId, p_calls: st.toolCalls ?? 0, p_errors: st.toolErrors ?? 0 });
  if (error) console.error("agent_run_tools", error.code ?? "");
}

/** The answer to someone who emailed Odelia: by email, in their thread, only to the address they sign in with, with
 *  the link to the approval waiting in the app. Nothing is approved by email. */
async function mailBack(run: Run, text: string, approvals: string[], attachments: Attachment[] = []) {
  if (run.channel !== "email" || !run.reply_to || !run.created_by) return;
  const { data: u } = await admin.auth.admin.getUserById(run.created_by);
  const to = String(u?.user?.email ?? "").toLowerCase();
  if (!to || to !== run.reply_to.toLowerCase()) return;
  const { data: asked } = await admin.from("odelia_messages").select("provider_id, subject").eq("run_id", run.id).eq("channel", "email").eq("direction", "in").maybeSingle();
  const origin = appOrigin(env);
  const approve = approvals.length ? appLink(origin, run.workspace_id, approvals.length === 1 ? approvals[0] : "ready") : "";
  const footer = approve ? `${SAY.approve[run.lang]} ${approve}` : `${SAY.open[run.lang]} ${appLink(origin, run.workspace_id)}`;
  const body = mailBody(text || SAY.ack[run.lang], origin ? footer : undefined);
  const r = await sendOdeliaMail(env, { to, subject: replySubject(String(asked?.subject ?? "")), text: body.text, html: body.html, inReplyTo: String(asked?.provider_id ?? "").replace(/^mail:/, "") || undefined, ...(attachments.length ? { attachments } : {}) }, fetch, suppressedIn(admin));
  if (r.ok) await logMessage(admin, { user_id: run.created_by, workspace_id: run.workspace_id, direction: "out", channel: "email", kind: "reply", body: body.text, provider_id: r.id ? `mail:${r.id}` : null, run_id: run.id });
  else console.error("odelia mail", r.status, r.detail);
}

/** The answer to a job asked in Slack, Lark, WeChat, Teams or Telegram, in the same thread (in WeChat, the same chat).
 *  Approvals stay in the app: the reply links to them, as a button that opens the app where the chat has link buttons
 *  (Teams, Telegram), never one that approves in the chat. */
async function chatBack(run: Run, text: string, approvals: string[], extra = "") {
  if (!run.chat_to) return;
  const origin = appOrigin(env);
  const link = approvals.length ? appLink(origin, run.workspace_id, approvals.length === 1 ? approvals[0] : "ready") : "";
  const said = text || (run.lang === "zh" ? "完成了。" : "Done.");
  if (run.chat_to.kind === "teams" || run.chat_to.kind === "telegram") {
    const button = link ? { label: run.lang === "zh" ? "在快哉中查看并批准" : "Review and approve in Placetta", url: link } : undefined;
    const tail = extra ? `\n\n${extra}` : "";
    if (run.chat_to.kind === "telegram") {
      const bot = await telegramBot(admin, run.workspace_id);
      if (!bot) return;
      // only to the Telegram still linked to the member who asked, while they're still a member
      const who = await telegramSender(admin, run.workspace_id, bot.bot_id, run.chat_to.user);
      if (!who?.member || who.user_id !== run.created_by) return;
      await chatReply(bot, run.chat_to, said, { tail, button });
      return;
    }
    if (!teamsServiceOk(run.chat_to.service_url)) return;
    const bot = await vaultBot(run.workspace_id, "teams_bot");
    if (bot) await chatReply(bot, run.chat_to, said, { tail, button });
    return;
  }
  const more = (extra ? `\n\n${extra}` : "") + (link ? (run.lang === "zh" ? `\n\n等您批准：${link}` : `\n\nWaiting for your approval: ${link}`) : "");
  if (run.chat_to.kind === "wechat") {
    const acct = await wechatAccount(admin, run.workspace_id);
    if (!acct) return;
    // only to the WeChat still linked to the member who asked, while they're still a member
    const who = await wechatSender(admin, run.workspace_id, acct.bot.app_id, run.chat_to.openid);
    if (!who?.member || who.user_id !== run.created_by) return;
    await chatReply(acct.bot, run.chat_to, said, { tail: more, save: acct.save });
    return;
  }
  if (run.chat_to.kind === "slack") {
    const bot = await vaultBot(run.workspace_id, "slack_bot") as SlackBot | null;
    if (!bot) return;
    const to = run.chat_to;
    // the application the answer is about (one approval waiting): buttons to open it, take it on, or be reminded
    let item: ItemRef | undefined;
    if (approvals.length === 1) {
      const { data: w } = await admin.from("workspaces").select("state").eq("id", run.workspace_id).maybeSingle();
      const app = ((w?.state as { approvals?: { id?: string; app?: string }[] } | null)?.approvals ?? []).find((a) => a.id === approvals[0])?.app;
      if (app && /^[\w.:-]{1,190}$/.test(app)) item = { kind: "app", id: app };
    }
    // Grok Bot keeps approvals out of groups: in a channel, the link goes only to the person who asked
    const privately = !!link && sharedThread(to) && !!to.user;
    const words = said + (extra ? `\n\n${extra}` : "") + (link && !privately ? (run.lang === "zh" ? `\n\n等您批准：${link}` : `\n\nWaiting for your approval: ${link}`) : "");
    const open = link || (origin ? appLink(origin, run.workspace_id) : "");
    const r = await slackPostBlocks(bot.bot_token, { channel: to.channel, thread_ts: to.thread_ts, text: words, blocks: answerBlocks(words, { lang: run.lang, open: privately ? undefined : open || undefined, item }) });
    if (!r.ok) await chatReply(bot, to, words);   // blocks refused (an old app without them): the words alone
    if (privately) await slackEphemeral(bot.bot_token, { channel: to.channel, user: to.user!, thread_ts: to.thread_ts,
      text: run.lang === "zh" ? `等您批准（只有您能看到）：${link}` : `Waiting for your approval (only you can see this): ${link}`,
      blocks: answerBlocks(run.lang === "zh" ? "等您批准。只有您能看到这条消息，批准只在快哉中进行。" : "Waiting for your approval. Only you can see this; approving happens in Placetta.", { lang: run.lang, open: link, item }) });
    return;
  }
  const bot = await vaultBot(run.workspace_id, "lark_bot");
  if (bot) await chatReply(bot, run.chat_to, said, { tail: more });
}

/** A workspace's connected Slack, Lark or Teams bot, from the vault. */
async function vaultBot(ws: string, kind: "slack_bot" | "lark_bot" | "teams_bot"): Promise<Bot | null> {
  const { data: row } = await admin.from("integrations").select("secret_id, status").eq("workspace_id", ws).eq("kind", kind).maybeSingle();
  if (!row?.secret_id || row.status !== "connected") return null;
  const { data: raw } = await admin.rpc("vault_get", { p_id: row.secret_id });
  try { return { ...JSON.parse(String(raw ?? "")), kind } as Bot; } catch { return null; }
}

/**
 * The answer to someone who texted or called: plain text, at most three messages, ending with the link to the exact
 * approval waiting in the app (or the app, when there are several or the answer runs long). A filing's card also carries
 * the code that approves it by text ("YES 4821", approveByText); nothing else is approved by text.
 */
async function textBack(run: Run, text: string, approvals: string[], extra = "", w?: Workspace) {
  if ((run.channel !== "sms" && run.channel !== "voice") || !run.reply_to || !run.created_by) return;
  const link = await linkOf(admin, run.created_by);
  // Only ever to the number this person verified, and only while it's still theirs.
  if (!link?.verified_at || link.number !== normalizePhone(run.reply_to)) return;
  const origin = appOrigin(env);
  const approve = approvals.length ? appLink(origin, run.workspace_id, approvals.length === 1 ? approvals[0] : "ready") : "";
  // the first card a text can approve gets its code (an owner only: approvalCode says no to anyone else)
  let ask = "";
  const card = approvals.length ? ((w?.approvals ?? []) as { id?: string; title?: { en: string; zh: string } }[]).find((a) => a?.id === approvals[0]) : undefined;
  if (card && textApprovable(card)) {
    const code = await approvalCode(admin, run.created_by, run.workspace_id, approvals[0]).catch(() => null);
    if (code) ask = approvalAsk(code, run.lang, approvals.length > 1 ? (card.title?.[run.lang] || card.title?.en) : undefined);
  }
  // the filled form's line and link, then the approval's: always kept, whatever else is cut to fit
  const tail = [extra, ask, approve ? `${ask ? (run.lang === "zh" ? "或在应用中批准：" : "Or in the app:") : SAY.approve[run.lang]} ${approve}` : ""].filter(Boolean).join(" ");
  const segments = splitSms(text, { max: 3, lang: run.lang, more: appLink(origin, run.workspace_id), tail: tail || undefined });
  await textUser(admin, env, { link, workspace_id: run.workspace_id, segments, kind: "reply", run_id: run.id });
}

/** The owners who hear about a run's approvals by text rather than email (_shared/deliver.ts updateChannel, "important"):
 *  a verified phone with texts on, not opted out, and not one who told Odelia to use email or not to text. */
async function approvalTexters(ws: string, w: Workspace | undefined, ids: string[]): Promise<{ user_id: string; lang: string }[]> {
  if (!ids.length) return [];
  const { data: links } = await admin.from("phone_links").select("user_id, lang, calls_on").in("user_id", ids).not("verified_at", "is", null).eq("texts_on", true).is("opted_out_at", null);
  return ((links ?? []) as { user_id: string; lang: string; calls_on: boolean }[])
    .filter((l) => updateChannel("important", { reach: reachOf(w, l.user_id), phone: { texts: true, calls: !!l.calls_on }, email: true }) === "text");
}

/** Owners who take texts hear when an approval is waiting that nobody saw in the app, one text a card (the outbox holds
 *  them for their quiet hours and sends what's waiting together); each carries its card, so the text can carry the
 *  code that approves it by text. They get this instead of the email about the run, never both. */
async function queueApprovalTexts(run: Run, approvals: string[], texters: { user_id: string; lang: string }[], w?: Workspace) {
  if (!approvals.length || !texters.length) return;
  const origin = appOrigin(env);
  const cards = ((w?.approvals ?? []) as { id?: string; title?: { en: string; zh: string } }[]);
  const rows = texters.flatMap((l) => approvals.slice(0, TEXT_CARDS).map((ap) => {
    const t = cards.find((c) => c?.id === ap)?.title ?? run.title ?? { en: "An approval", zh: "一项批准" };
    return {
      user_id: l.user_id, workspace_id: run.workspace_id, kind: "text", urgent: false, dedupe: `approval:${run.workspace_id}:${ap}`.slice(0, 300), approval_id: ap,
      body: l.lang === "zh" ? `快哉：${t.zh || t.en}，等待您批准。` : `Placetta: ${t.en} is waiting for your approval.`,
      link: appLink(origin, run.workspace_id, ap) || null,
    };
  }));
  if (rows.length) await admin.from("odelia_outbox").upsert(rows, { onConflict: "user_id,dedupe", ignoreDuplicates: true });
}

/** What a filing approved by text needs from the server (src/textApprove.ts): the agencies' PDFs, Documents, the
 *  database's own gates (text_approve_file) and the dispatcher, started with the monitor key (file "text_start"). */
function textApproveIO(ws: string, uid: string): TextApproveIO {
  return {
    loadPdf: (file: string) => sitePdf(file),
    async upload(appId: string, name: string, bytes: Uint8Array) {
      const path = `${ws}/${crypto.randomUUID()}/${safeName(name)}`;
      const up = await admin.storage.from("documents").upload(path, new Blob([bytes as BlobPart], { type: "application/pdf" }), { contentType: "application/pdf", upsert: false });
      if (up.error) throw new Error("Couldn't store the filled form.");
      const { error } = await admin.from("documents").insert({ workspace_id: ws, app_id: appId, name: name.slice(0, 200), path, size: bytes.length, mime: "application/pdf", source: "agent", uploaded_by: uid });
      if (error) { await admin.storage.from("documents").remove([path]); throw new Error("Couldn't record the filled form."); }
      return path;
    },
    async file(r) {
      const cap = Number(env("ODELIA_TEXT_APPROVE_MAX") ?? "250");
      const { data, error } = await admin.rpc("text_approve_file", { p_ws: ws, p_user: uid, p_approval: r.approval, p_app_id: r.app_id, p_title: r.title, p_agency: r.agency,
        p_portal_url: r.portal_url, p_fee: r.fee, p_payload: r.payload, p_cap: Number.isFinite(cap) && cap >= 0 ? cap : 250 });
      if (error) throw new Error(error.message);
      const d = (data ?? {}) as { result?: string; id?: string; why?: string };
      return d.result === "filed" && d.id ? { result: "filed", id: d.id } : d.result === "waiting" ? { result: "waiting" } : { result: "refused", why: String(d.why ?? "refused") };
    },
    async start(id: string) {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/file`, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`, apikey: env("SUPABASE_ANON_KEY"), "x-monitor-key": await monitorKey() },
        body: JSON.stringify({ action: "text_start", workspace_id: ws, filing_id: id }),
      });
      if (!res.ok) console.error("text start", ws, res.status);
    },
  };
}

/** "YES 4821" from an owner's verified number: the card that code was minted for, approved with the app's gates
 *  (src/textApprove.ts) and saved onto the newest copy of the workspace. What to text back, in both languages. */
async function approveByText(uid: string, number: string, code: string): Promise<{ say: { en: string; zh: string }; workspace_id?: string; filed?: string }> {
  // the number must still be this person's verified, opted-in number (the link-code check came first)
  const link = await linkOf(admin, uid);
  if (!link?.verified_at || link.opted_out_at || link.number !== number) return { say: APPROVE_SAY.none };
  const { data: took, error } = await admin.rpc("text_approval_take", { p_user: uid, p_code: code });
  if (error) throw new Error(error.message);
  const t = (took ?? {}) as { result?: string; workspace_id?: string; approval_id?: string };
  if (t.result !== "ok" || !t.workspace_id || !t.approval_id) return { say: t.result === "locked" ? APPROVE_SAY.locked : t.result === "wrong" ? APPROVE_SAY.wrong : APPROVE_SAY.none };
  const ws = t.workspace_id, apId = t.approval_id;
  if ((await mayUseAgent(admin, ws, uid)) !== "ok") return { say: SAY.noWorkspace, workspace_id: ws };
  const read = async () => {
    const { data: fresh, error: e } = await admin.from("workspaces").select("name, state, updated_at").eq("id", ws).maybeSingle();
    if (e) throw err("save_failed", "Couldn't read the workspace: " + e.code);
    return fresh?.updated_at ? { w: normalizeState(String(fresh.name ?? ""), fresh.state ?? {}), version: String(fresh.updated_at) } : null;
  };
  const first = await read();
  if (!first) return { say: SAY.noWorkspace, workspace_id: ws };
  const card = ((first.w.approvals ?? []) as { id?: string }[]).find((a) => a?.id === apId);
  if (!card || !textApprovable(card)) return { say: card ? NOT_BY_TEXT : APPROVE_SAY.none, workspace_id: ws };
  const { data: u } = await admin.auth.admin.getUserById(uid);
  const out = await textApprove(first.w, apId, textApproveIO(ws, uid), { by: String(u?.user?.email ?? "you"), now: new Date().toISOString() });
  await saveOnto<Workspace>({
    tries: SAVE_TRIES, read,
    async write(next, version) {
      const { data: saved, error: e } = await admin.from("workspaces").update({ state: stripState(next), updated_at: new Date().toISOString() }).eq("id", ws).eq("updated_at", version).select("id");
      if (e) throw err("save_failed", "save failed: " + e.code);
      return !!saved?.length;
    },
  }, out.patch).catch((e) => console.error("text approve save", ws, String(e).slice(0, 120)));
  return { say: out.say, workspace_id: ws, ...(out.filed ? { filed: out.filed } : {}) };
}

/** Owners who asked for texts and said not to email them hear about finished work by text instead (the outbox holds
 *  it for their quiet hours), on their verified number with texts on. */
async function textInstead(run: Run, ids: string[], title: { en: string; zh: string }, said: { en: string; zh: string }) {
  if (!ids.length) return;
  const { data: links } = await admin.from("phone_links").select("user_id, lang").in("user_id", ids).not("verified_at", "is", null).eq("texts_on", true).is("opted_out_at", null);
  const origin = appOrigin(env);
  const rows = (links ?? []).map((l) => ({
    user_id: l.user_id, workspace_id: run.workspace_id, kind: "text", urgent: false, dedupe: `done:${run.id}`,
    body: l.lang === "zh" ? short(`${title.zh}。${said.zh}`, 300) : short(`${title.en}. ${said.en}`, 300), link: appLink(origin, run.workspace_id) || null,
  }));
  if (rows.length) await admin.from("odelia_outbox").upsert(rows, { onConflict: "user_id,dedupe", ignoreDuplicates: true });
}

/** The renewal this run was started for by the monitor (its claim in routine_runs carries the run), or the renewal whose
 *  job this run picked back up (the monitor's "resume:<job>" claim carries it, and the job's earlier runs lead to the
 *  renewal's claim, src/renewalNews.ts renewalClaim), or null. */
async function renewalOf(run: Run, w?: Workspace): Promise<{ key: string; expires: string } | null> {
  if (run.kind !== "watch" || !run.title) return null;
  const { data: mine } = await admin.from("routine_runs").select("routine_id, day, run_id").eq("workspace_id", run.workspace_id).eq("run_id", run.id).limit(5);
  const claims = (mine ?? []) as Claim[];
  const before = earlierRuns((w as { jobs?: unknown } | undefined)?.jobs, resumedJob(claims, run.id), run.id);
  if (before.length && !claims.some((c) => String(c.routine_id).startsWith("renewal:"))) {
    const { data } = await admin.from("routine_runs").select("routine_id, day, run_id").eq("workspace_id", run.workspace_id).in("run_id", before).like("routine_id", "renewal:%").limit(10);
    claims.push(...((data ?? []) as Claim[]));
  }
  return renewalClaim(run.id, claims, (w as { jobs?: unknown } | undefined)?.jobs);
}
/** How each owner who isn't skipped hears about finished work: by email, or by text when they asked for that. */
async function ownersBy(run: Run, w: Workspace | undefined, owners: { user_id: string }[], skip = new Set<string>()): Promise<{ emails: string[]; texts: string[] }> {
  const emails: string[] = [], texts: string[] = [];
  for (const o of owners) {
    if (skip.has(o.user_id)) continue;
    // how each owner asked to be reached (src/recall.ts): never by email when they said so; by text when they asked
    if (!mayEmail(w, o.user_id)) { if (wantsTexts(w, o.user_id)) texts.push(o.user_id); continue; }
    const { data } = await admin.auth.admin.getUserById(o.user_id); if (data?.user?.email && data.user.email_confirmed_at) emails.push(data.user.email);
  }
  return { emails, texts };
}
/** A renewal's run that failed: its claim is given back, so the monitor starts it again tomorrow, unless its job is
 *  already hers to pick up. After three failures the owner hears it (src/renewalNews.ts renewalStuck). */
async function renewalFailed(run: Run, w: Workspace) {
  const rn = await renewalOf(run, w);
  if (!rn || jobCarries((w as { jobs?: unknown }).jobs, run.id)) return;
  // this renewal's tries only: its three wordings, since this expiry's window opened (src/renewalNews.ts renewalTries)
  const tries = renewalTries(run.title!, rn.expires);
  const { count } = await admin.from("agent_runs").select("id", { count: "exact", head: true }).eq("workspace_id", run.workspace_id).eq("kind", "watch").eq("status", "failed").in("title->>en", tries.titles).gte("created_at", tries.since);
  const stuck = renewalStuck(run.title!, rn.expires, count ?? 1);
  if (!stuck) { await admin.from("routine_runs").delete().eq("workspace_id", run.workspace_id).eq("run_id", run.id).eq("routine_id", rn.key); return; }
  const { data: fresh } = await admin.from("updates").upsert({ workspace_id: run.workspace_id, kind: "renewal", title: stuck.title, body: stuck.body, dedupe: `renewal-stuck:${rn.key}:${rn.expires}` }, { onConflict: "workspace_id,dedupe", ignoreDuplicates: true }).select("dedupe");
  if (!fresh?.length) return;
  const { data: owners } = await admin.from("workspace_members").select("user_id").eq("workspace_id", run.workspace_id).eq("role", "owner");
  const by = await ownersBy(run, w, (owners ?? []) as { user_id: string }[]), app = appOriginsSetting((k) => Deno.env.get(k)).split(",")[0] ?? "";
  await sendMail(by.emails, stuck.title.en, `${stuck.body.en}${app ? `\n\nOpen Placetta: ${app}/app/` : ""}\n`);
  await textInstead(run, by.texts, stuck.title, stuck.body);
}

async function finish(run: Run, reply: Reply, steps: Step[], lease: Lease, w?: Workspace) {
  const now = new Date().toISOString();
  // The answer goes out only from the instance that marked the run done: not when it was stopped meanwhile, and not
  // from a second instance that lost the run, so nobody gets it twice.
  if (!(await lease.write({ status: "done", reply, steps, draft: null, state: null, updated_at: now }, { running: true }))) return;
  // A store's bot answers the run that split the work, not the person: its one summary is the update they get.
  if (run.parent_run) return;
  const said = reply.text.map((t) => t.en).join(" ").trim();
  // the cards that still need a person: one Autopilot just filed, or one taken back, is never announced as waiting
  const up = stillWaiting(w, reply.approvals);
  // The agency's forms this run filled again (src/forms/versions.ts): attached to an email; by text or in a chat, a
  // short link that opens the filled PDF in the app for a member of the workspace, for seven days.
  const forms = (reply.forms ?? []) as FilledForm[];
  const linked = forms.length && run.channel && run.channel !== "app" && run.channel !== "email"
    ? await linkForms(admin, { ws: run.workspace_id, by: run.created_by, origin: appOrigin(env), forms }).catch(() => forms) : forms;
  const formLine = linked.length ? filledLines(linked, run.lang) : "";
  // Asked by text or on a call: the answer goes back by text, which is where they're watching.
  if (run.channel === "sms" || run.channel === "voice") {
    await textBack(run, reply.text.map((t) => t[run.lang] || t.en).join("\n\n").trim() || SAY.ack[run.lang], up, formLine, w).catch((e) => console.error("text back", String(e).slice(0, 120)));
    // Email for documents: filled forms also go to the address they sign in with, attached, unless they said not to email
    if (forms.length && run.created_by && mayEmail(w, run.created_by)) await mailForms(run, forms).catch((e) => console.error("mail forms", String(e).slice(0, 120)));
    return;
  }
  // Asked by email: the answer goes back by email, in their thread, with the filled forms attached.
  if (run.channel === "email") {
    const files = forms.length ? await formAttachments(admin, run.workspace_id, forms).catch(() => []) : [];
    await mailBack(run, [reply.text.map((t) => t[run.lang] || t.en).join("\n\n").trim(), formLine].filter(Boolean).join("\n\n"), up, files).catch((e) => console.error("mail back", String(e).slice(0, 120)));
    return;
  }
  // Asked in Slack, Lark or WeChat: the answer goes back to the same thread or chat, with the link to anything waiting
  // for approval.
  if (CHATS.has(run.channel ?? "")) {
    await chatBack(run, reply.text.map((t) => t[run.lang] || t.en).join("\n\n").trim(), up, formLine).catch((e) => console.error("chat back", String(e).slice(0, 120)));
    return;
  }
  if (run.kind === "watch" && /^no changes\.?$/i.test(said)) return;
  // The weekly check (no title: not a routine, a renewal or a chase) found a possible rule change. It goes to the
  // Placetta team's queue, not to the owner: the team reads the official source and writes what the owner hears
  // (src/lawWatch.ts), so a wrong read never becomes an alarm. Deadlines the run added stay on the calendar.
  if (run.kind === "watch" && !run.title) {
    const { data: wsRow } = await admin.from("workspaces").select("state").eq("id", run.workspace_id).maybeSingle();
    const meta = ((wsRow?.state ?? {}) as { meta?: { city?: string; region?: string } }).meta ?? {};
    const c = fromWatch(run.workspace_id, run.id, said, [meta.city, meta.region].filter(Boolean).join(", "));
    if (c) {
      const { error } = await admin.rpc("rule_alert_report", { p_alerts: [c] });
      if (!error) return;
      // the queue isn't there yet (migration not applied): fall through to the owner's Update, as before
      console.error("rule_alert_report", error.code);
    }
  }
  // Someone watching in the app already sees it; otherwise it becomes an Update and an email.
  const { data: seen } = await admin.from("agent_runs").select("seen_at").eq("id", run.id).maybeSingle();
  if (run.kind === "task" && seen?.seen_at && Date.now() - Date.parse(seen.seen_at) < 20_000) return;
  // A renewal she started on her own ends with what it came to: waiting for the owner, by when and why, filed, or not
  // ready (src/renewalNews.ts). Nothing was said when it started.
  const zh = reply.text.map((t) => t.zh).join(" ").trim();
  const rn = await renewalOf(run, w);
  const news = rn && w && run.title ? renewalNews(w, rn.key, rn.expires, workspaceToday(w.stores, new Date()), { title: run.title, said: { en: said, zh }, cards: up }) : null;
  const title = news ? news.title : run.title ? run.title
    : run.kind === "watch" ? { en: "Weekly check: something changed", zh: "每周检查：有变化" }
    : { en: `Placetta finished: ${short(run.prompt)}`, zh: `快哉已完成：${short(run.prompt)}` };
  const words = news ? news.body : { en: said, zh };
  const body = { en: short(words.en, 600), zh: short(words.zh, 600) };
  await admin.from("updates").upsert({ workspace_id: run.workspace_id, kind: "agent", title, body, dedupe: `run:${run.id}` }, { onConflict: "workspace_id,dedupe", ignoreDuplicates: true });
  const { data: owners } = await admin.from("workspace_members").select("user_id").eq("workspace_id", run.workspace_id).eq("role", "owner");
  const waiting = up.length;
  // One channel per owner (_shared/deliver.ts): an approval waiting goes by text to an owner who takes texts, and they
  // don't also get the email; everyone else gets the email, unless they said not to (then a text if they asked for one).
  const texters = waiting ? await approvalTexters(run.workspace_id, w, (owners ?? []).map((o) => o.user_id as string)).catch(() => []) : [];
  const byText = new Set(texters.map((t) => t.user_id));
  const { emails, texts } = await ownersBy(run, w, (owners ?? []) as { user_id: string }[], byText);
  const app = appOriginsSetting((k) => Deno.env.get(k)).split(",")[0] ?? "";
  const mailed = await sendMail(emails, title.en, `${words.en}${waiting ? `\n\n${waiting} item${waiting === 1 ? "" : "s"} waiting for your approval.` : ""}${app ? `\n\nOpen Placetta: ${app}/app/` : ""}\n`);
  await textInstead(run, texts, title, words).catch((e) => console.error("text instead", String(e).slice(0, 120)));
  await queueApprovalTexts(run, up, texters, w).catch((e) => console.error("approval texts", String(e).slice(0, 120)));
  // the cards every owner was just emailed about, kept on the Update once the email went: the next morning tells only
  // what they haven't heard (src/notice.ts toldOf)
  const keys = announced(up, { emails: emails.length, mailed, texted: texters.length + texts.length });
  // the cards texted instead: told once each text goes (the outbox keeps when), read by the morning (src/notice.ts textedRows)
  const texted = announcedByText(up, { emails: emails.length, mailed, texters: texters.length, texts: texts.length });
  if (keys.length || texted) await admin.from("updates").update({ body: { ...body, ...(keys.length ? { keys } : {}), ...(texted ? { byText: texted } : {}) } }).eq("workspace_id", run.workspace_id).eq("dedupe", `run:${run.id}`);
}

/** The forms a text or call filled, emailed to the person who asked, from Odelia's address: documents go by email, the
 *  text carries the short answer. */
async function mailForms(run: Run, forms: FilledForm[]) {
  if (!run.created_by) return;
  const { data: u } = await admin.auth.admin.getUserById(run.created_by);
  const to = String(u?.user?.email ?? "").toLowerCase();
  if (!to || !u?.user?.email_confirmed_at) return;
  const files = await formAttachments(admin, run.workspace_id, forms).catch(() => []);
  if (!files.length) return;
  const zh = run.lang === "zh";
  const body = mailBody(zh ? `这是您刚才通过${run.channel === "voice" ? "电话" : "短信"}让 Odelia 填写的表格，已附在邮件中。提交前需要您在快哉中批准。` : `Here are the forms you asked Odelia to fill by ${run.channel === "voice" ? "phone" : "text"}, attached. Nothing is filed until you approve it in Placetta.`,
    appOrigin(env) ? `${SAY.open[run.lang]} ${appLink(appOrigin(env), run.workspace_id)}` : undefined);
  const r = await sendOdeliaMail(env, { to, subject: zh ? "Odelia 填好的表格" : "Forms Odelia filled", text: body.text, html: body.html, attachments: files }, fetch, suppressedIn(admin));
  if (r.ok) await logMessage(admin, { user_id: run.created_by, workspace_id: run.workspace_id, direction: "out", channel: "email", kind: "reply", body: body.text, provider_id: r.id ? `mail:${r.id}` : null, run_id: run.id });
}

/* ------------------------------ requests ------------------------------ */

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return fail(405, "bad_request", "Use POST.");
  void places();   // read while the request is checked; what reads a place waits for it (below, and in work)
  // Messages are text and short; files go through Documents. Anything bigger is not a conversation.
  if (tooLarge(req.headers.get("content-length"))) return fail(413, "bad_request", "That request is too large. Upload files to Documents instead of pasting them.");
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (tooLarge(null, raw)) return fail(413, "bad_request", "That request is too large. Upload files to Documents instead of pasting them.");
    body = JSON.parse(raw);
  } catch { return fail(400, "bad_request", "Send JSON."); }
  const action = String(body.action ?? "start");
  // (a run waits for the places beside its own first reads: work, above)
  if (["text_approve", "team", "places", "settle", "learn", "selftest"].includes(action)) await places();

  // text_approve: an owner replied "YES 4821" from their verified number (odelia-sms), with the monitor key
  if (action === "text_approve") {
    if (!(await monitorKeyOk(req))) return fail(401, "unauthorized", "unauthorized");
    const uid = String(body.user_id ?? ""), code = String(body.code ?? ""), number = normalizePhone(body.reply_to);
    if (!UUID.test(uid) || !/^\d{4}$/.test(code) || !number) return fail(400, "bad_request", "user_id, reply_to and a 4-digit code are required.");
    try { return json(200, await approveByText(uid, number, code)); }
    catch (e) { console.error("text approve", String((e as Error)?.message ?? e).slice(0, 160)); return fail(500, "upstream_error", "Couldn't approve it."); }
  }

  if (action === "continue" || action === "watchdog" || action === "watch" || action === "selftest" || action === "learn" || action === "settle" || action === "team" || action === "places") {
    if (!(await monitorKeyOk(req))) return fail(401, "unauthorized", "unauthorized");
    if (action === "places") {
      const ws = String(body.workspace_id ?? "");
      if (!UUID.test(ws)) return fail(400, "bad_request", "workspace_id is required.");
      try { return json(200, { ok: true, ...(await placesWeekRun(ws, body.sources)) }); } catch (e) { console.error("places", ws, String(e).slice(0, 160)); return fail(500, "upstream_error", "Couldn't read the locations."); }
    }
    if (action === "team") {
      const ws = String(body.workspace_id ?? "");
      if (!UUID.test(ws)) return fail(400, "bad_request", "workspace_id is required.");
      try { return json(200, { ok: true, ...(await teamWeek(ws)) }); } catch (e) { console.error("team", ws, String(e).slice(0, 160)); return fail(500, "upstream_error", "Couldn't read the team."); }
    }
    if (action === "learn") return json(200, await learnFromAgencies());
    if (action === "settle") {
      const ws = String(body.workspace_id ?? "");
      if (!UUID.test(ws)) return fail(400, "bad_request", "workspace_id is required.");
      try { return json(200, { ok: true, ...(await settle(ws)) }); } catch (e) { console.error("settle", ws, String(e).slice(0, 160)); return fail(500, "upstream_error", "Couldn't settle the workspace."); }
    }
    if (action === "selftest") {
      // short real-model runs on scratch workspaces held in memory: no workspace is read or written
      // {probe: true}: which server secrets are set (names and yes/no only, never a value), and the checks there are
      if (body.probe) {
        const names = ["ANTHROPIC_API_KEY", "OPENAI_API_KEY", "GEMINI_API_KEY", "DEEPSEEK_API_KEY", "OPENROUTER_API_KEY", "GROQ_API_KEY", "CEREBRAS_API_KEY", "AGENT_MODEL", "AGENT_ROUTE",
          "GEMINI_PAID", "ALLOW_DEEPSEEK", "ALLOW_OPENROUTER", "ALLOW_GROQ", "AGENT_ROUTE_PLAN", "AGENT_ROUTE_REVIEW", "AGENT_ROUTE_EXTRACT", "AGENT_ROUTE_TRANSLATE", "AGENT_ROUTE_DRAFT", "AGENT_ROUTE_SHORT", "AGENT_ROUTE_WATCH", "AGENT_ROUTE_DEEP",
          "AI_DAILY_LIMIT_USD", "AI_WS_DAILY_LIMIT_USD", "AI_TASK_LIMIT_USD",
          "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "STRIPE_PRICE_ENTRY", "STRIPE_PRICE_LOCATION", "STRIPE_PRICE_LOCATION_PRO", "STRIPE_PRICE_OPENING", "STRIPE_PRICE_OPENING_FOOD", "STRIPE_PRICE_PACK", "STRIPE_PRICE_GUARANTEE",
          "EMAIL_PROVIDER", "AWS_SES_ACCESS_KEY_ID", "AWS_SES_SECRET_ACCESS_KEY", "AWS_SES_REGION", "AWS_SES_CONFIGURATION_SET", "AWS_SES_SNS_TOPIC_ARNS", "ODELIA_EMAIL", "ODELIA_REPLY_TO",
          "RESEND_API_KEY", "POSTMARK_SERVER_TOKEN", "MAIL_FROM", "APP_ORIGINS", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "MS_CLIENT_ID", "MS_CLIENT_SECRET", "SLACK_CLIENT_ID", "SLACK_CLIENT_SECRET", "QB_CLIENT_ID", "OAUTH_STATE_SECRET",
          "SQUARE_CLIENT_ID", "SQUARE_CLIENT_SECRET", "TOAST_CLIENT_ID", "TOAST_CLIENT_SECRET", "WECHAT_API_BASE",
          "TELNYX_API_KEY", "TELNYX_FAX_CONNECTION_ID", "TELNYX_MESSAGING_PROFILE_ID", "TELNYX_VOICE_CONNECTION_ID", "ODELIA_NUMBER", "LOB_API_KEY", "FILER_SECRET", "AZURE_SPEECH_KEY"];
        return json(200, { secrets: Object.fromEntries(names.map((n) => [n, !!env(n)])), checks: SELFTEST_NAMES() });
      }
      if (!configured()) return json(200, { ok: false, model: null, checks: [{ name: "a model key is set", pass: false, detail: "Add ANTHROPIC_API_KEY (or another model key) in the Edge Function secrets.", ms: 0 }], total_ms: 0 });
      return json(200, await selftest((k) => Deno.env.get(k), { budgetMs: Number(body.budget_ms) || undefined, only: Array.isArray(body.only) ? body.only.map(String) : undefined, model: typeof body.model === "string" ? body.model : undefined }));
    }
    if (action === "continue") {
      const id = String(body.run_id ?? "");
      if (!UUID.test(id)) return fail(400, "bad_request", "run_id is required.");
      // The ticket from a hand-over; a duplicated continue with the same ticket finds the run already taken.
      bg(work(id, typeof body.token === "string" ? body.token : null, typeof body.ticket === "string" ? body.ticket.slice(0, 64) : null));
      return json(202, { ok: true });
    }
    if (action === "watchdog") {
      const cutoff = new Date(Date.now() - STALE_MS).toISOString();
      const { data: stale } = await admin.from("agent_runs").select("id").eq("status", "running").lt("heartbeat_at", cutoff).limit(20);
      for (const r of stale ?? []) {
        // Only if it's still the same quiet run: an instance may have taken it up since the list was read.
        await handOver(r.id, null, null);   // no ticket: it's taken only while its holder is still quiet; past MAX_ATTEMPTS whoever takes it ends it (gaveUp)
      }
      // Store bots: runs waiting their turn start where there's room, and a run whose stores all finished (its wake-up
      // lost with an instance) is woken.
      const { data: queued } = await admin.from("agent_runs").select("workspace_id").eq("status", "queued").limit(50);
      for (const ws of new Set((queued ?? []).map((r) => String(r.workspace_id)))) await startQueued(ws);
      const { data: parked } = await admin.from("agent_runs").select("id").eq("status", "waiting").lt("updated_at", new Date(Date.now() - 60_000).toISOString()).limit(20);
      let woken = 0;
      for (const r of parked ?? []) { const ticket = await wake(familyTable(null), r.id); if (ticket) { woken++; await handOver(r.id, null, ticket); } }
      return json(200, { ok: true, resumed: (stale ?? []).length, woken });
    }
    // watch: the weekly background check the monitor starts
    const ws = String(body.workspace_id ?? "");
    if (!UUID.test(ws)) return fail(400, "bad_request", "workspace_id is required.");
    const { data: w } = await admin.from("workspaces").select("state").eq("id", ws).maybeSingle();
    const meta = ((w?.state ?? {}) as { meta?: { city?: string; region?: string; what?: string } }).meta ?? {};
    const lang = body.lang === "zh" ? "zh" : "en";
    const where = [meta.city, meta.region].filter(Boolean).join(", ");
    // a routine, a renewal or a chase brings its own job and title; the weekly check is the default
    const job = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 2000) : "";
    const t = body.title as { en?: unknown; zh?: unknown } | undefined;
    const title = job && t && typeof t.en === "string" ? { en: t.en.slice(0, 120), zh: (typeof t.zh === "string" ? t.zh : t.en).slice(0, 120) } : null;
    const prompt = job ? ROUTINE[lang](job) : WATCH[lang](meta.what ?? "", where);
    // A new run carries a ticket (its first lease value), so only the instance started here takes it.
    const ticket = stamp();
    const { data: run, error } = await admin.from("agent_runs").insert({ workspace_id: ws, kind: "watch", prompt, lang, state: startState([], prompt), heartbeat_at: ticket, ...(title ? { title } : {}) }).select("id").single();
    if (error) return fail(500, "upstream_error", "Couldn't start the check.");
    bg(work(run.id, null, ticket));
    return json(202, { id: run.id });
  }

  // start_chat: a Placetta teammate asked Odelia in the business's own Slack, Lark or WeChat (chat-events, with the
  // monitor key, which has matched the sender to this member). The job runs as them; the answer goes back to the same
  // thread or chat.
  if (action === "start_chat") {
    if (!(await monitorKeyOk(req))) return fail(401, "unauthorized", "unauthorized");
    const uid = String(body.user_id ?? ""), ws = String(body.workspace_id ?? "");
    const channel = isChatKind(body.channel) ? body.channel : null;
    const to = body.chat_to as ChatTo | undefined;
    const zh = body.lang === "zh";
    if (!UUID.test(uid) || !UUID.test(ws) || !channel || !to || to.kind !== channel) return fail(400, "bad_request", "user_id, workspace_id, channel and chat_to are required.");
    if (!chatToOk(to)) return fail(400, "bad_request", "chat_to isn't a place this chat can answer.");
    const may = await mayUseAgent(admin, ws, uid);
    if (may === "not_member") return fail(403, "forbidden", zh ? "您不是这个快哉工作区的成员。负责人可以在快哉中邀请您。" : "You're not a member of this Placetta workspace. The owner can invite you in Placetta.");
    if (may === "no_plan") return fail(402, "payment_required", zh ? "Odelia 需要先开通入门套餐。请在快哉中选择套餐。" : "Odelia starts with the entry plan. Choose a plan in Placetta.");
    if (!(await configuredFor(ws))) return fail(503, "not_configured", zh ? "此账户的 Odelia 尚未开通，快哉团队已收到通知。" : "Odelia isn't switched on for this account yet. Placetta's team has been told.");
    const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 4000) : "";
    if (!prompt) return fail(400, "bad_request", "prompt is required.");
    // a repeat joins the run still going, before the gate and the capacity check (see "start")
    const key = await repeatKey(prompt, []);
    const again = await repeated(ws, key, channel);
    if (again) return json(202, { id: again, repeated: true });
    // a person's jobs from one chat, at most CHAT_JOBS_PER_HOUR (a stuck script or a loop between two bots stops here)
    const { data: allowed } = await admin.rpc("rate_hit", { p_key: `chat_job:${channel}:${ws}:${uid}`, p_limit: CHAT_JOBS_PER_HOUR, p_window_seconds: 3600 });
    if (allowed === false) return fail(429, "rate_limited", chatRateLimited(zh ? "zh" : "en"));
    const tg = await gate(admin, (k) => Deno.env.get(k), ws, uid, "task");
    if (!tg.ok) return fail(tg.status, tg.code, tg.message);
    if (await atCapacity(ws)) return fail(409, "busy", BUSY_MSG);
    const ticket = stamp();
    // the same person's recent requests from the other channels come along (_shared/continuity.ts)
    const history = await recentTurns(admin, ws, uid, channel, zh ? "zh" : "en").catch(() => []);
    const { data: run, error } = await admin.from("agent_runs").insert({
      workspace_id: ws, created_by: uid, kind: "task", prompt, lang: zh ? "zh" : "en", deep: false,
      state: startState(history, prompt), channel, chat_to: to, heartbeat_at: ticket, dedupe: key,
    }).select("id").single();
    if (error) return fail(500, "upstream_error", "Couldn't start the agent.");
    bg(work(run.id, null, ticket));
    return json(202, { id: run.id });
  }

  // start_as: someone texted or called Odelia from their verified number (odelia-sms and odelia-voice), or emailed her
  // from the address they sign in with (odelia-mail), with the monitor key
  if (action === "start_as") {
    if (!(await monitorKeyOk(req))) return fail(401, "unauthorized", "unauthorized");
    const uid = String(body.user_id ?? ""), ws = String(body.workspace_id ?? "");
    const channel = body.channel === "voice" ? "voice" : body.channel === "sms" ? "sms" : body.channel === "email" ? "email" : null;
    const replyTo = channel === "email" ? String(body.reply_to ?? "").trim().toLowerCase() : normalizePhone(body.reply_to);
    if (!UUID.test(uid) || !UUID.test(ws) || !channel || !replyTo) return fail(400, "bad_request", "user_id, workspace_id, channel and reply_to are required.");
    // The number must still be this person's verified number (or the address their account signs in with), and they
    // must still be a member with a plan.
    if (channel === "email") {
      const { data: u } = await admin.auth.admin.getUserById(uid);
      if (String(u?.user?.email ?? "").toLowerCase() !== replyTo) return fail(403, "forbidden", "That isn't this person's address.");
    } else {
      const link = await linkOf(admin, uid);
      if (!link?.verified_at || link.number !== replyTo) return fail(403, "forbidden", "That number isn't linked to this person.");
    }
    const may = await mayUseAgent(admin, ws, uid);
    if (may === "not_member") return fail(403, "forbidden", "This isn't their workspace.");
    if (may === "no_plan") return fail(402, "payment_required", "Get the entry plan to start the agent.");
    if (!(await configuredFor(ws))) return (console.error("not configured: add a model key in the Edge Function secrets"), fail(503, "not_configured", "The agent isn't set up on the server yet. Placetta's team has been told."));
    const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 4000) : "";
    if (!prompt) return fail(400, "bad_request", "prompt is required.");
    const history = (Array.isArray(body.history) ? body.history : []).filter((t: { role?: string; content?: unknown }) => (t.role === "user" || t.role === "assistant") && typeof t.content === "string").slice(-8)
      .map((t: { role: "user" | "assistant"; content: string }) => ({ role: t.role, content: t.content.slice(0, 2000) }));
    // A text by plain SMS (whose sender is easy to forge) only reads and drafts. odelia-sms says which it was; when it
    // doesn't say, a text counts as plain SMS.
    const plainSms = channel === "sms" && body.plain_sms !== false;
    // a repeat joins the run still going, before the gate and the capacity check (see "start")
    const key = await repeatKey(prompt, history);
    const again = await repeated(ws, key, channel);
    if (again) return json(202, { id: again, repeated: true });
    const tg = await gate(admin, (k) => Deno.env.get(k), ws, uid, "task");
    if (!tg.ok) return fail(tg.status, tg.code, tg.message);
    if (await atCapacity(ws)) return fail(409, "busy", BUSY_MSG);
    const ticket = stamp();
    // one conversation across channels: their recent requests and answers from anywhere they may carry from
    // (_shared/continuity.ts); a text's own thread (odelia-sms) when there are none
    const carried = await recentTurns(admin, ws, uid, channel, body.lang === "zh" ? "zh" : "en").catch(() => []);
    const { data: run, error } = await admin.from("agent_runs").insert({
      workspace_id: ws, created_by: uid, kind: "task", prompt, lang: body.lang === "zh" ? "zh" : "en", deep: false,
      state: { ...startState(carried.length ? carried : history, prompt), ...(plainSms ? { plainSms: true } : {}) }, channel, reply_to: replyTo, heartbeat_at: ticket, dedupe: key,
    }).select("id").single();
    if (error) return fail(500, "upstream_error", "Couldn't start the agent.");
    await admin.from("phone_links").update({ last_workspace_id: ws }).eq("user_id", uid);
    // No session token: connected apps (mail, drives) act as the person and stay with runs started in the app.
    bg(work(run.id, null, ticket));
    return json(202, { id: run.id });
  }

  // start: a member asks the agent for something
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: auth } = await admin.auth.getUser(jwt);
  const user = auth?.user;
  if (!user) return fail(401, "unauthorized", "Sign in again.");
  const ws = String(body.workspace_id ?? "");
  if (!UUID.test(ws)) return fail(400, "bad_request", "workspace_id is required.");
  const { data: access, error: accessError } = await accessRpc(admin, ws, user.id, jwt);
  if (accessError) return fail(500, "upstream_error", "Couldn't check access.");
  if (access === "mfa_required" || access === "staff_mfa_required") return fail(401, "mfa_required", "Finish two-step sign-in to continue.");
  if (access === "sso_required") return fail(401, "sso_required", "Your company requires single sign-on. Sign in with SSO to continue.");
  if (access === "age_required") return fail(403, "age_required", "Confirm you are 18 or older to continue. Sign in again to answer.");
  if (access === "none") return fail(403, "forbidden", "This isn't your workspace.");
  // a task changes the workspace: viewers read it but don't start one
  if (access !== "staff" && !WORKS.has(String(access))) return fail(403, "forbidden", "You can view this workspace but not change it. Ask an admin for member access.");
  if (access !== "staff") {
    const { data: plan } = await admin.rpc("plan_of", { ws });
    if (plan === "none") return fail(402, "payment_required", "Get the entry plan to start the agent.");
  }
  if (!(await configuredFor(ws))) return (console.error("not configured: add a model key in the Edge Function secrets"), fail(503, "not_configured", "The agent isn't set up on the server yet. Placetta's team has been told."));
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 4000) : "";
  if (!prompt) return fail(400, "bad_request", "prompt is required.");
  // "/apply" and "/go" carry out an owner's approval (held changes, an approved plan: src/held.ts): only an owner starts them
  if (/^\s*\/(apply|go)\b/i.test(prompt)) {
    const { data: mine } = await admin.from("workspace_members").select("role").eq("workspace_id", ws).eq("user_id", user.id).maybeSingle();
    if (mine?.role !== "owner") return fail(403, "forbidden", "Only an owner of this workspace can approve that.");
  }
  const history = (Array.isArray(body.history) ? body.history : []).filter((t: { role?: string; content?: unknown }) => (t.role === "user" || t.role === "assistant") && typeof t.content === "string").slice(-12)
    .map((t: { role: "user" | "assistant"; content: string }) => ({ role: t.role, content: t.content.slice(0, 4000) }));
  // the same request again within ten minutes: the earlier run, whose reply the app shows. Checked before the gate and
  // the capacity check, so a double tap neither counts as another task nor gets "busy" for the run it already started.
  const key = await repeatKey(prompt, history);
  const again = await repeated(ws, key, "app");
  if (again) return json(202, { id: again, repeated: true });
  const tg = await gate(admin, (k) => Deno.env.get(k), ws, user.id, "task");
  if (!tg.ok) return fail(tg.status, tg.code, tg.message);
  // several jobs at once, up to ODELIA_PARALLEL per workspace (3 by default)
  if (await atCapacity(ws)) return fail(409, "busy", BUSY_MSG);
  const ticket = stamp();
  const { data: run, error } = await admin.from("agent_runs").insert({
    workspace_id: ws, created_by: user.id, kind: "task", prompt, lang: body.lang === "zh" ? "zh" : "en", deep: body.deep === true,
    state: startState(history, prompt), seen_at: new Date().toISOString(), heartbeat_at: ticket, dedupe: key,
    // "don't remember this chat" (only sent when on, so a database without the column still starts runs)
    ...(body.no_memory === true ? { no_memory: true } : {}),
  }).select("id").single();
  if (error) return fail(500, "upstream_error", "Couldn't start the agent.");
  bg(work(run.id, jwt, ticket));
  return json(202, { id: run.id });
}

if (import.meta.main) Deno.serve(handle);
