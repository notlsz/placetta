import { asksFromApps } from "./askParse";
import { noteCall, type SelfState } from "./selfLearn";
import { same, type Bi } from "./bi";
import { withNextPath } from "./nextPath";
import type { FilledNote, Reply, Step } from "./core";
import { loaderWith } from "./forms/fill";
import { answersHash, refreshForms, type FilledCopy } from "./forms/versions";
import type { Lang } from "./i18n";
import type { Workspace } from "./model";
import { clean, honest, makeTools, messagesModel, official, outOfSteps, rules, runAll, runTool, type Block, type Made, type Role, type Services, type Source, type Tool, type Turn } from "./live";
import { withLearned } from "./prompt/learned";
import { groupOf, groupsFor, toolLoader } from "./toolIntent";
import { instantAnswer } from "./plan/instant";
import { instantLane } from "./instantLane";
import { openingAsk, openingTurn, scriptCalls, type OpeningScript } from "./openingScript";
import { templateLane } from "./sellerTemplates";
import { typedStart } from "./start";
import { chainApproval, weldedReply } from "./oneRound";
import { daysFromNow } from "./time";
import { seatsApplied } from "./plan/seatsStep";
import { showsApplied } from "./plan/showsStep";
import { addSpan, modelSpan, type Span } from "./trace";
import { B } from "./bi";
import { MAIN_BOT, proven, reconcile, settleJobs, STOPPED_HERE, type Job } from "./jobs";
import { finishWork, reportLines, stampFilings } from "./finish";
import { addUsed, citedPages, sourceLinks, sourcesLine, type Used, usedBy, usedInBlocks } from "./sources";
import { MCP_PREFIX } from "./mcp";
import { applyVerdict, CHECKER_SYSTEM, checkerPrompt, CONTEXT_CHARS, evidence, formFailures, harnessBrief, MAX_CHECKS, MAX_SEATS, openLine, parseVerdict, proofLine, saysDone, storeName, storeRules } from "./harness";
import { approvalMoments, checkMoment, linkRun, MAX_MOMENTS, replyMoment, scrubStep, toolMoment } from "./replay";
import { controlsBrief, jobsDone, runMode, withControls, type ControlCtx, type RunMode } from "./autonomy";
import { applyHeld, goPlan, ownerCommand } from "./held";
import { addUndo, recorder, undoTitle, type UndoRec } from "./rewind";
import type { Notice } from "./businessRules";
import { emailsIn } from "./guard";
import { hostsIn } from "./security/registry";
import { mcpReads } from "./mcp";
import { secureTools, Shield, type ToolLog } from "./security/secure";
import { newRunPolicy, type Actor } from "./security/policy";
import { neutralize } from "./security/untrusted";
import { sanitizeOutput, withoutInstructions } from "./security/output";
import { scrubCredentials } from "./security/secrets";
import { keepOwnerControls } from "./security/controls";
import { scanServerResults } from "./security/web";
// Agent memory (src/odeliaMemory/): the cache-ordered prompt, the memory tools, and the processors every call goes through
import { commandNote, emptyOut, memoryTools, scopeNames, systemFor, using, type RunMemory, type RunMemoryOut } from "./odeliaMemory/context";
import { usedFor } from "./odeliaMemory/retrieve";
import { addCall, cacheUse, emptyStats, type CacheStats } from "./odeliaMemory/cache";
import { shape } from "./odeliaMemory/processors";
import { pairServerTools } from "./serverTools";
import { handedLeads, readLeads, type Handed, type LeadRead } from "./licenses/leadCheck";

/* ------------------------------------------------------------------ *
 * The agent's tool loop as the server runs it: the same tools and
 * instructions as in the browser, but resumable. After every round the
 * conversation and what the agent made so far are plain data, so a run
 * that reaches the server's time limit is saved and picked up again by a
 * fresh instance. The person can close the app; the work carries on.
 *
 * Store bots under a chief of staff: a run in the app can split a request
 * across stores (split_job). Each store's part runs here too, as its own
 * run (child), from that store's facts and applications; the run that
 * split them waits, then wakes with their results to write one summary.
 * And every run keeps its moments for the replay (src/replay.ts): each
 * step, each tool call with what it changed, each approval, verdict and
 * new shift, with when and which bot, scrubbed of anything secret.
 * ------------------------------------------------------------------ */

/** One model call. role says what the call is for (src/live.ts Role), so the server can pick the cheapest model that
 *  does that job well: the main loop's role (plan, short or watch), review for the checker, extract for reading files. */
export type Send = (body: Record<string, unknown>, deep: boolean, role?: Role, onText?: (text: string) => void) => Promise<{ content: Block[]; stop_reason: string }>;
/** Everything needed to pick a run up again. */
export type RunState = {
  messages: { role: string; content: unknown }[];
  /** When the run began, so its jobs are settled at the end even across invocations. */
  started?: string;
  rounds: number;
  /** Answered by the instant lane (src/instantLane.ts): no model call was made. */
  instant?: boolean;
  /** The opening script (src/openingScript.ts): while set, each round's calls come from it and no model is called. It is
   *  cleared the moment the script can't go on, and the model takes the run from there. */
  script?: OpeningScript;
  /** Rounds the script wrote (no model call), for the trace and the team's Agent health page. */
  scripted?: number;
  text: string;
  lastToolAt: number;
  sources: Source[];
  made: { apps: string[]; approvals: string[]; memory: Bi[]; skills?: Bi[]; files: string[]; matches?: Reply["matches"]; table?: Reply["table"]; asks?: Reply["asks"]; show?: Reply["show"]; job?: string; split?: string[] };
  /** Store bots: this run split work across stores and is waiting for them (waiting), or has been woken with their
   *  results to write the summary (woke). */
  waiting?: boolean; woke?: boolean;
  /** Tool moments recorded for the replay so far (capped at MAX_MOMENTS). */
  moments?: number;
  /** The harness (src/harness.ts): what was asked, rounds in this seat, whether this seat is handing off, and how many
   *  times the checker has sent the work back. */
  request?: string; seatRounds?: number; handing?: boolean; checks?: number; quiet?: number;
  /** The network (src/learning.ts): the lessons this run started from (fixed for the whole run, so a resumed chunk
   *  reads the same), and each job's first independent check, which is the number the network moves. */
  /** Steps the run added by itself before Odelia read the workspace (seats on file, src/plan/seatsStep.ts): she says them once. */
  seated?: string;
  lessons?: string[]; network?: string; firstChecks?: { job: string; passed: number; of: number }[];
  /** Her own slips this run, and the ones a later call fixed (src/selfLearn.ts): the fixes become lessons. */
  self?: SelfState;
  /** The request came by plain SMS (Telnyx, or a Linq line falling back to SMS), whose sender is easy to forge: the run
   *  may only read and draft. Set by the server when the run starts; nothing the model says changes it. */
  plainSms?: boolean;
  /** What the whole task has cost so far in US dollars, across every chunk a fresh instance picked up. */
  spent?: number;
  /** The allowance events of its model calls (ai_events ids), so a run that fails on Placetta's or the vendor's side
   *  gives them back (ai_refund_events): a failed run isn't charged. */
  events?: number[];
  /** What this run's tools actually read (registry forms, agency pages, documents), for the reply's Sources line. */
  used?: Used[];
  /** The person's words were read for details to remember (src/recall.ts), so a resumed chunk doesn't read them again. */
  recalled?: boolean;
  /** Tools called so far and how many returned an error, for the team's Agent health page. */
  toolCalls?: number; toolErrors?: number;
  /** Undo (src/rewind.ts): what this run changed so far, and what left Placetta during it, carried across chunks. */
  undo?: UndoRec[]; outside?: Bi[];
  /** The agencies' forms (src/forms/versions.ts): each application's answers when the run began (their fingerprints),
   *  and the filled copies this run kept, which go back with the reply. */
  forms?: Record<string, string>; filled?: FilledNote[];
  /** The shield's state across chunks (src/security): what the run has done by kind, spent, which addresses came from
   *  outside and where, and whether it read something poisoned. A resumed chunk picks it up, so a limit or a taint
   *  isn't reset by a hand-over. */
  security?: { used: Record<string, number>; spent: number; untrusted: [string, { label: string; bad: boolean }][]; taint: "none" | "flagged" | "quarantined";
    /** the web pages read so far and the contacts each showed: what a lead may cite after a hand-over (src/leadgen) */
    pages?: [string, { emails: string[]; phones: string[] }][] };
  /** Agent memory (src/odeliaMemory/context.ts): what this run learned, for agent-run to save when it ends. */
  mem?: RunMemoryOut;
  /** The prompt cache: tokens each provider served from its cache, and the stable prefix's fingerprint. */
  cache?: CacheStats;
  /** The tool groups offered so far (src/toolIntent.ts), so a resumed chunk offers the same tools. */
  toolGroups?: string[];
  /** The trace (src/trace.ts): each model call and tool call, when, how long, tokens, cache and price. */
  trace?: Span[];
  /** The network's leads this run handed on, and what its own later page reads found of each (src/licenses/leadCheck.ts):
   *  a sentence gone from its page is a vote against that lead when the run ends. */
  leadsHanded?: Handed[]; leadReads?: LeadRead[];
  /** A turn an instance left in the middle of (agent-run hands a run on when its processor time runs out): the model's
   *  turn, and what the tools it asked for had answered by then; or, with `ending`, the turn the run ends on, while its
   *  forms are being filled. The next instance does only the rest: no tool runs twice, no form is filled twice, and the
   *  model isn't asked again. (docs/LESSONS.md, 2026-12-24: a new customer's first request fills five forms or more, and
   *  each fresh instance started again from the first.) */
  half?: { turn: Block[]; done: Record<string, { out: Record<string, unknown>; call: RoundCall }>; ending?: boolean };
};
/** A tool call of this round and what it answered (src/oneRound.ts weldedReply reads them). */
type RoundCall = { name: string; input: Record<string, unknown>; content: unknown; error: boolean };

const MAX_ROUNDS = 16;
/** A round's room to write (output tokens, thinking included): enough for a reply and a drafted document in one call. */
export const ROUND_TOKENS = 3500;
/** The room a round cut off at ROUND_TOKENS is asked again with, once (stop_reason max_tokens; Claude's API: "retry the
 *  request with a higher max_tokens value" when a tool call was cut off). agent-run allows up to this. */
export const ROOMY_TOKENS = 12000;
/** A run's token ceiling: about five times the longest run on the eval fixtures (scripts/eval/speed.ts measures them). */
export const TOKEN_CAP = 500_000;
/** Tokens a run has used so far (prompt, cache reads and writes, output), from its own counts. */
export const tokensUsed = (c: { input: number; read: number; write: number; output: number } | undefined) => (c ? c.input + c.read + c.write + c.output : 0);
export const overTokens = (lang?: string) => (lang === "zh" ? "这项任务已用到单次运行的上限，我先停在这里，已完成的部分都已保存。说“继续”，我会接着做下一部分。" : "This task reached its limit for one run, so I stopped here. What's done is saved. Say \"continue\" and I'll do the next part.");

/** Where the person asked: the app, a text message, a phone call, an email, or the business's Slack, Lark, WeChat
 *  Official Account, Microsoft Teams or Telegram bot (docs/CHANNELS.md). */
export type Channel = "app" | "sms" | "voice" | "email" | "slack" | "lark" | "wechat" | "teams" | "telegram";
/** Anything but the app. Its words may not be the person's own (a forwarded letter, a chat message, a forged text), and
 *  nobody is there to see what the agent does, so it can read, research, draft and put things up for approval, and
 *  nothing it does is final until someone approves it in the app. */
export const isRemote = (channel: Channel | undefined) => !!channel && channel !== "app";

/** Never from a remote channel: removing deadlines, setting up or stopping routines, saving memory or skills
 *  (playbooks), and changing or removing stores. */
const REMOTE_NEVER: Record<string, string> = {
  schedule_routine: "Routines can't be set up",
  cancel_routine: "Routines can't be stopped or paused",
  memory_save: "Nothing is saved to memory",
  skill_save: "Skills and playbooks can't be saved",
  update_store: "Stores can't be changed",
  remove_store: "Stores can't be removed",
  split_job: "Work can't be split across the stores' bots",
};
/** Why a store's bot can't use a tool, or null when it can. It works its own store's part and never splits again. */
export function childRefuses(child: { job: string; store: string } | undefined, tool: string): string | null {
  if (!child || tool !== "split_job") return null;
  return `Error: You're the bot for one store (${child.store}). Only the main Odelia splits work across stores; do this store's part, job ${child.job}, yourself.`;
}
/** How a store's bot works under the owner's controls (src/autonomy.ts). Work is only split by a run that may change
 *  things (Plan first refuses split_job), so under Plan first a store's part was already approved with the job that
 *  split it: its bot works the usual way rather than asking for a second approval of each store's plan. Ask me first
 *  and every rule hold for it as for any run. */
export function childMode(m: RunMode, child: { job: string } | undefined): RunMode {
  return child && m.mode === "plan" ? { mode: "usual", why: "workspace" } : m;
}
/** What a store's bot came back with, as the main run reads it when it wakes. */
export type ChildResult = { job: string; store: string; status: string; reply: string };
/** The message that wakes the main run once every store's bot has finished: each store's part, and what to write. */
export function familyReport(w: Workspace, parents: string[], res: ChildResult[]): string {
  const lines = parents.flatMap(pid => {
    const p = (w.jobs ?? []).find(j => j.id === pid);
    return (p?.children ?? []).map(id => {
      const k = (w.jobs ?? []).find(j => j.id === id), r = res.find(x => x.job === id);
      const where = storeName(w, k?.store)?.en ?? k?.store ?? "a store";
      const state = !k ? "its job is gone" : proven(k) ? `done and checked by the reviewer (${k.checked ? `${k.checked.passed} of ${k.checked.of}` : "nothing to check"})`
        : k.status === "waiting" ? `waiting on the person: ${k.waiting?.en ?? "see its card"}` : k.status === "stopped" ? "stopped" : r?.status === "failed" ? "its bot hit a problem and stopped" : `${k.status}, ${k.steps.filter(s => s.done).length} of ${k.steps.length} steps`;
      return `- ${where} (job ${id}): ${state}.${r?.reply ? `\n  Its answer: ${r.reply.replace(/\s+/g, " ").slice(0, 700)}` : ""}`;
    });
  });
  return `Every store's bot has finished. Where each store's part stands, as the workspace shows it:\n${lines.join("\n")}\n\nNow write one combined summary for the person: lead with what's done across the stores, then each store that still needs something and exactly what, by name. Don't redo the stores' work. The split job ticks itself as each store is checked, and a separate reviewer checks it after your summary.`;
}
/** Plain SMS only reads and drafts: these tools, and no other. */
const PLAIN_SMS_MAY = new Set([
  "find_official_forms", "plan_markets", "network_lessons", "skill_read", "memory_search", "search_past_chats", "show_licenses", "show_in_app", "city_records", "tomorrow_at_store", "check_progress",
  "address_rules", "inspection_guide", "appeal_options", "visa_options", "seller_template", "license_rules", "search_email", "read_email", "find_files", "get_income", "review_documents", "read_calendar",
  "draft_message", "send_email", "draft_document",
  // pulls up a document, and fills the owner's own form as a new copy in Documents; nothing is sent (src/docFill.ts)
  "find_documents", "fill_document", "draft_sheet", "read_records",
  // the agency's own PDF of a filing's form, saved to Documents for fill_document; nothing is sent
  "get_official_form",
  // plans new locations and puts up one card; the stores open only when an owner approves it in the app
  "replicate_store",
  // a copied store's empty lines next to what the source store answered; reads only (fill_fields writes)
  "copy_answers",
  // the store tools (src/storeAgent.ts): planning, checking and reporting read; a saved document stays in Documents;
  // the two that share put up one card for an owner in the app. What add or plan would change isn't kept from here.
  "plan_stores", "check_stores", "store_checks", "where_we_stand", "answer_questionnaire", "value_report", "share_status_link", "share_with_headquarters",
]);
/** Tools plain SMS may use whose side effects don't stick there (guardPatch drops them): what the model must know so
 *  it doesn't say otherwise. */
const PLAIN_SMS_PARTIAL: Record<string, string> = {
  review_documents: "From a plain text message the renewal reminders above weren't saved, so don't say you added any; they can add them in the Placetta app.",
  draft_document: "From a plain text message the document is saved in Documents but not attached to an application or a job.",
  plan_stores: "From a plain text message nothing is added to Stores or Dates, so don't say it was; the plan stands, and they can add the stores in the Placetta app.",
  check_stores: "From a plain text message no renewal or date is added to the plan, so don't say it was; they can ask for that in the Placetta app.",
};
/** The note a tool's result gets for this channel, if any. */
export function channelNote(o: { channel?: Channel; plainSms?: boolean }, tool: string): string | null {
  return isRemote(o.channel) && o.plainSms ? PLAIN_SMS_PARTIAL[tool] ?? null : null;
}
const VIA: Record<Exclude<Channel, "app">, string> = { sms: "a text", voice: "a call", email: "an email", slack: "Slack", lark: "Lark", wechat: "WeChat", teams: "Microsoft Teams", telegram: "Telegram" };
const via = (channel: Channel | undefined) => (channel && channel !== "app" ? VIA[channel] : "outside the app");

/** Why a tool can't run for a request from this channel (the tool result the model sees), or null when it can.
 *  mcpReads: the connected apps' tools this run was offered from outside the app, which are only ones that read. */
export function channelRefuses(o: { channel?: Channel; plainSms?: boolean; mcpReads?: Set<string> }, tool: string, input: Record<string, unknown>): string | null {
  if (!isRemote(o.channel)) return null;
  // fields under a reply exist only in the app: from a text, a call or an email she asks in her words
  if (tool === "ask_owner") return `Error: From ${via(o.channel)} there are no fields to answer in. Ask in your reply instead, each question on its own short line.`;
  // a place in the app is shown only in the app: from a text, a call or an email she says where it is in words
  if (tool === "show_in_app") return `Error: From ${via(o.channel)} there's no screen to show it on. Say in one line where it is in the Placetta app (for example: Settings, Security, Password).`;
  // connected apps (src/mcp.ts): nothing from plain SMS, and from anywhere else outside the app only what reads
  if (tool.startsWith(MCP_PREFIX) && (o.plainSms || !o.mcpReads?.has(tool)))
    return `Error: From ${o.plainSms ? "a plain text message" : via(o.channel)} Odelia ${o.plainSms ? "doesn't use connected apps" : "only reads from connected apps"}. Tell them to do this in the Placetta app.`;
  if (o.plainSms && !PLAIN_SMS_MAY.has(tool))
    return "Error: This request came by plain SMS, which can be forged, so from it you can only look things up and draft for approval. Nothing in the workspace changes. Tell them to make this change in the Placetta app.";
  if (REMOTE_NEVER[tool]) return `Error: ${REMOTE_NEVER[tool]} from ${via(o.channel)}. Tell them to do it in the Placetta app.`;
  if (tool === "edit_deadline" && input.remove === true) return `Error: Deadlines can't be removed from ${via(o.channel)}. Tell them to remove it in the Placetta app.`;
  return null;
}

type Patch = (w: Workspace) => Workspace;
/**
 * The same rules on the workspace itself, whichever tool made the change (form skills learned while filing, a playbook's
 * toolbox growing, a removal folded into another change): a remote run leaves memory, skills, routines, existing
 * stores and existing deadlines as they were, and the business's own facts and name too (its Context facts, name, goal
 * and the entity and city it was set up with): those change only through a change card an owner confirms in the app.
 * Plain SMS changes nothing but its drafts: approvals, documents and the audit trail.
 */
export function guardPatch(o: { channel?: Channel; plainSms?: boolean }, p: Patch): Patch {
  if (!isRemote(o.channel)) return p;
  if (o.plainSms) return w => { const n = p(w); return { ...w, approvals: n.approvals, docs: n.docs, audit: n.audit }; };
  return w => {
    const n = p(w);
    const deadlines = [...n.deadlines, ...w.deadlines.filter(d => !n.deadlines.some(x => x.id === d.id))];
    const kept = (w.stores ?? []).filter(s => !(n.stores ?? []).some(x => x.id === s.id));
    const stores = n.stores || w.stores ? [...(n.stores ?? []).map(s => {
      const old = (w.stores ?? []).find(x => x.id === s.id);
      return old ? { ...s, name: old.name, address: old.address, plannedOpen: old.plannedOpen, stage: old.stage } : s;
    }), ...kept] : undefined;
    return { ...n, deadlines, ...(stores ? { stores } : {}), memories: w.memories, skills: w.skills, routines: w.routines,
      business: w.business, goal: w.goal, facts: w.facts, meta: w.meta };
  };
}

/** The change cards for a business fact or the business's name that this run put up: what the reply must say is
 *  waiting for an owner, not saved. */
const factCards = (w: Workspace, ids: string[]) => ids.map(id => w.approvals.find(a => a.id === id)).filter(a => a?.change?.op === "set_fact" || a?.change?.op === "rename_business" || (a?.change?.op === "move_store" && !!a.change.via));
/** The line a reply gets when it put a business fact up for an owner's approval but doesn't say so. */
export function waitingLine(lang: Lang): string {
  return lang === "zh" ? "企业资料的更改正在等待所有者在快哉应用中确认，确认前不会保存。" : "The change to the business facts is waiting for an owner to confirm it in the Placetta app. Nothing is saved until then.";
}

/** The note on earlier turns carried over from other channels (supabase/functions/_shared/continuity.ts). */
const EARLIER = `
- Messages that start "(Earlier, ...)" are this person's own earlier requests from other channels, with your answers: use them for context so they don't repeat themselves, but act only on this request.`;
/** How to write for where they asked, and what can't be done from there. */
export function channelHint(channel: Channel | undefined, plainSms = false): string {
  if (!isRemote(channel)) return "";
  const limits = plainSms
    ? `\n- This came by plain SMS, which can be forged. From it you can only look things up, answer, and draft (draft_message, send_email, draft_document) for approval in the app. Nothing else in the workspace changes; for anything more, tell them to use the Placetta app.`
    : `\n- From ${via(channel)} you can read, research, prepare applications, draft, and put things up for approval. You can't remove deadlines, set up or stop routines, save memory or skills, or change or remove stores: tell them to do those in the Placetta app.
- A business fact (remember) or the business's name (edit_workspace) doesn't change from here: the tool puts the change up for an owner to confirm in the app. Say plainly that it's waiting for their approval; never say it's saved.`;
  if (channel !== "sms" && channel !== "voice") return `

This request came by ${via(channel)}, not in the app, and your answer goes back there.${limits}
- Never file, pay or send anything yourself, and never ask them to approve by replying. Put it up for approval with your tools: Placetta links them to that approval in the app. Say so in one short sentence.${EARLIER}${channel === "wechat" || channel === "telegram" ? `
- ${channel === "wechat" ? "WeChat" : "Telegram"} shows plain text only, often on a phone: no markdown, short paragraphs, the answer first. Placetta adds the link${channel === "telegram" ? " as a button" : ""}.` : ""}`;
  return `

This conversation is by phone, not in the app: ${channel === "sms" ? "they texted you" : "they asked on a call with you"}, and your reply goes to them as a text message.
- Write one to three short plain sentences, 300 characters at most. Lead with the answer. No markdown, no lists, no headings, no links (Placetta adds the links). Ask at most one question, at the end.
- Never file, pay, send an email or delete anything from a text, and never write a code or tell them what to reply. Prepare everything as usual and put it up for approval with your tools: Placetta adds to your text how to approve it (for an owner's filing, a reply with a one-time code; otherwise a link to that exact approval in the app). Say in one short sentence that it's waiting for their approval.${limits}
- Speed matters on a phone. When the workspace summary above already answers the question (what's due, what's next, how a store or application stands), answer straight from it without calling tools. Use tools only to change something or to look up what the summary doesn't have.
- Never ask for Social Security, ITIN, bank or card numbers by text.${EARLIER}`;
}

/** A fresh run: the recent conversation (folded so roles alternate) and the new request. */
export function startState(history: Turn[], prompt: string): RunState {
  const messages = [...history.slice(-12).filter(t => typeof t.content !== "string" || t.content.trim()), { role: "user" as const, content: prompt }].reduce<{ role: string; content: unknown }[]>((acc, t) => {
    const last = acc[acc.length - 1];
    if (last && last.role === t.role && typeof last.content === "string") last.content += "\n\n" + t.content; else acc.push({ role: t.role, content: t.content });
    return acc;
  }, []);
  if (messages[0]?.role === "assistant") messages.shift();
  return { messages, request: prompt, rounds: 0, text: "", lastToolAt: 0, sources: [], made: { apps: [], approvals: [], memory: [], skills: [], files: [] } };
}

/** Run rounds until the reply is ready, or until `until` (a timestamp) is near: then return the state to save and resume.
 *  The save after each round (`round`: the work, then where the conversation is) runs while the next model call does. It
 *  took 1 to 4 s a round in production, about a fifth of a filing run (agent_runs traces, 2026-12-03), and nothing in
 *  the next call waits on it. It saves a copy of the state as that round left it, one save after another, and it has
 *  landed before anything acts on the next answer and before the run ends or fails, so no tool runs on unsaved work and
 *  a save that fails (or a lost lease) still stops the run before its next step. */
export async function runRounds(o: RoundsOptions): Promise<RoundsResult> {
  let saving: Promise<void> | null = null;
  const round = o.round;
  const landed = async () => { const p = saving; saving = null; if (p) await p; };
  try {
    return await roundsLoop(round ? { ...o, round: async (state) => {
      // the copy now: the next round adds to the same arrays while this one is saved
      const snap = JSON.parse(JSON.stringify(state)) as RunState, prev = saving;
      saving = (prev ?? Promise.resolve()).then(() => round(snap));
      saving.catch(() => undefined);   // met at landed(); never unhandled meanwhile
    } } : o, landed);
  } finally {
    await landed();
  }
}
type RoundsOptions = Parameters<typeof roundsLoop>[0];
type RoundsResult = { reply: Reply } | { paused: RunState } | { waiting: RunState; reply?: Reply };

async function roundsLoop(o: {
  state: RunState; ws: () => Workspace; apply: (p: (w: Workspace) => Workspace) => void; step: (s: Step) => void; draft?: (text: string) => void;
  send: Send; lang: Lang; deep: boolean; account: boolean; svc?: Services; files?: Map<string, File>; signal: AbortSignal; until: number;
  /** Whether this instance has been told it is about to be stopped (agent-run, "beforeunload"): the run pauses before its
   *  next round, as it does when its time is up, and a fresh instance carries on. */
  tired?: () => boolean;
  /** Where the person asked (a text or a call changes how Odelia writes). */
  channel?: Channel;
  /** Who asked from outside the app: the number or address they wrote from (or, from Slack or Lark, the member's
   *  sign-in email). Shown on a change card so the owner sees where a change came from. */
  sender?: string;
  /** After each round's tools have run: the moment to save. */
  round?: (state: RunState) => Promise<void>;
  /** Between two tools of a round, and between two forms at the end: what is done so far, as a state a fresh instance can
   *  carry on from (half). Nothing is saved by this; agent-run keeps the newest in case it has to leave before the round
   *  lands. */
  savable?: (state: RunState) => void;
  /** The instant lane (src/instantLane.ts). On unless the caller turns it off (evals that measure the model). */
  instant?: boolean;
  /** The model can search and read official sites (web_search, web_fetch). On unless the caller turns it off. */
  research?: boolean;
  /** Most model calls in one run (default 16). */
  maxRounds?: number;
  /** Most tokens one run may send and receive across all its chunks (default TOKEN_CAP): a runaway run stops cleanly,
   *  saying what's done, instead of burning credit (agent-run also caps dollars per task: limits.ts). */
  maxTokens?: number;
  /** The main loop's role: plan (default), short for a text, call or chat bot, watch for the monitor's background checks. */
  role?: Role;
  /** Whose memory the run reads: the person who asked (agent-run passes the run's created_by). Their saved details
   *  (src/recall.ts) go in the instructions, and their people are reached by name. */
  me?: string;
  /** Business rules (src/businessRules.ts): a message a rule asks to deliver, through the business's own channels. */
  notify?: (n: Notice) => void;
  /** The run's id: every job it works links to it, so the job's replay can show its moments (src/replay.ts). */
  runId?: string;
  /** A store's bot: this run works one store's part (its job and store) of a job split across stores. */
  child?: { job: string; store: string };
  /** The stores' bots this run started (split_job): how many are still working or waiting their turn, and what each
   *  came back with. With it, a run that split work waits for them and then writes one summary. */
  family?: { pending(): Promise<number>; results(): Promise<ChildResult[]> };
  /** Who the run acts for (src/security/policy.ts): the requesting person and their role in this workspace, looked up
   *  by agent-run on every chunk, or the system for background checks. Every tool call is checked against it; the
   *  service role the server saves with never stands in for them. Without one (tests, the sample) the run is an
   *  owner's, as before. */
  actor?: Actor;
  /** The workspace's id: a tool call naming another workspace or another workspace's file is refused. */
  workspaceId?: string;
  /** Each tool call, logged: actor, role, a hash of its input and the decision (agent-run writes them to
   *  agent_tool_calls). */
  log?: (e: ToolLog) => void;
  /** The optional model check for untrusted text the heuristics score in the grey zone (src/security/detect.ts). */
  classify?: (text: string) => Promise<boolean>;
  /** Agent memory: the workspace's memory and briefs, who asked, a "don't remember this chat" run, past conversations to
   *  search, and the processors' settings (src/odeliaMemory/). Without it the run still gets the pinned facts from the
   *  records, the cache-ordered prompt and the processors. */
  memory?: RunMemory;
  /** Tools by intent (src/toolIntent.ts). By default (and "intent") the core tools are offered, plus the groups the
   *  request is about; the rest load when asked for, when called, or when a tool's result names them. "stable" offers
   *  every one of Placetta's own groups from the first call (one tool list, so the prompt cache's prefix holds across
   *  runs: the default from the 9 pass until 2026-12-10, kept for the A/B in scripts/live-eval.ts --tools); false
   *  offers every tool, connected apps' included.
   *  Why intent again: production's runs are rarely within the cache's five minutes of each other (12 of 51 in the 30
   *  days to 2026-12-09), so most runs write the whole prefix cold, and a run costs what its prefix weighs: 20,100
   *  tokens of tools with every group, about 8,200 with the core. */
  toolLoading?: boolean | "intent" | "stable";
  /** Every tool the run may use, as definitions (the live evaluation checks calls against these). */
  onTools?: (defs: { name: string; description: string; input_schema: unknown }[]) => void;
}, landed: () => Promise<void> = async () => undefined): Promise<RoundsResult> {
  const st = o.state;
  st.started ??= new Date().toISOString();
  // the trace: every model call this run makes (the main loop's, the checker's, document reads) as a span
  // a span's start is taken from the same reading of the clock as its length: read twice, a millisecond could pass
  // between the two and the span would end after the next one began (docs/LESSONS.md, 2026-12-05, "one span, one reading")
  const since = (t: number) => t - Date.parse(st.started!);
  const send0 = o.send;
  o = { ...o, send: async (body, deep, role, onText) => {
    const t0 = Date.now(), at = since(t0);
    try {
      const data = await send0(body, deep, role, onText);
      addSpan(st.trace ??= [], { ...modelSpan(role ?? "plan", at, Date.now() - t0, data as { usage?: unknown; model?: unknown; usd?: unknown }), r: st.rounds });
      return data;
    } catch (e) { addSpan(st.trace ??= [], { ...modelSpan(role ?? "plan", at, Date.now() - t0, {}, false), r: st.rounds }); throw e; }
  } };
  // each application's answers as the run found them: the ones it changes get their form filled again at the end
  st.forms ??= Object.fromEntries(o.ws().apps.map(a => [a.id, answersHash(a)]));
  if (st.rounds === 0) {
    // The filings' own record onto each application (confirmation numbers, receipts, the agencies' decisions), so the
    // proof loop reads what really happened, not what anyone said. A record, like the run's link: Undo doesn't take it back.
    // (when the filings can't be read, the record stays as it was: nothing is proven that wasn't)
    let rows: ReturnType<Services["filings"]> = [];
    try { rows = o.svc?.filings() ?? []; } catch { rows = []; }
    if (rows.length) o.apply(w => stampFilings(w, rows));
    // A job she stopped partway and is now asked to carry on is hers again: working, not waiting.
    const ref = /\(job ([^)\s]+)\)/.exec(st.request ?? "")?.[1];
    if (ref) o.apply(w => ({ ...w, jobs: (w.jobs ?? []).map(j => (j.id === ref && j.status === "waiting" && (j.on === "odelia" || (!j.on && j.waiting?.en === STOPPED_HERE.en))
      ? { ...j, status: "running" as const, on: undefined, waiting: undefined, updated: new Date().toISOString() } : j)) }));
    // Seats someone put on file since the last run (Context, a confirmed change card, a store's own seats): the city's
    // place of assembly permit they bring is in the plan before Odelia reads it, and she says so once (src/plan/seatsStep.ts)
    const seated = seatsApplied(o.ws(), daysFromNow(0)).added;
    if (seated.length) {
      o.apply(w => seatsApplied(w, daysFromNow(0)).ws);
      for (const a of seated) st.made.apps = [...new Set([...st.made.apps, a.app])];
      st.seated = `Added to the plan by itself at the start of this run (say it once in your answer, with why): ${seated.map(a => `${a.app} (store ${a.store}): ${a.why[o.lang === "zh" ? "zh" : "en"]}`).join(" ")}`;
    }
    // Live music a store's app lists (Google Business Profile, read onto the store when it connected): the city's
    // entertainment permit is in that store's plan the same way (src/plan/showsStep.ts)
    const shown = showsApplied(o.ws(), daysFromNow(0)).added;
    if (shown.length) {
      o.apply(w => showsApplied(w, daysFromNow(0)).ws);
      for (const a of shown) st.made.apps = [...new Set([...st.made.apps, a.app])];
      st.seated = `${st.seated ? st.seated + " " : "Added to the plan by itself at the start of this run (say it once in your answer, with why): "}${shown.map(a => `${a.app} (store ${a.store}): ${a.why[o.lang === "zh" ? "zh" : "en"]}`).join(" ")}`;
    }
  }
  const made: Made = { apps: new Set(st.made.apps), approvals: [...st.made.approvals], memory: [...st.made.memory], skills: [...(st.made.skills ?? [])], files: [...st.made.files], matches: st.made.matches, table: st.made.table, asks: st.made.asks, show: st.made.show, lastToolAt: st.lastToolAt,
    job: st.made.job ?? o.child?.job, split: st.made.split };
  /* Owner controls (src/autonomy.ts): this run's mode (Ask me first, Usual, Plan first) and Undo's record of what it
     changes (src/rewind.ts), both carried across chunks like the rest of the run. */
  const rec = recorder(st.undo ?? []);
  const outside: Bi[] = [...(st.outside ?? [])];
  /* The shield (src/security): who's asking, the policy on every tool call, and what came in from outside. Carried across
     chunks in the run's state. */
  const actor: Actor = o.actor ?? { id: o.me ?? o.svc?.me ?? null, role: "owner" };
  const shield = new Shield(newRunPolicy(actor, { ws: o.workspaceId }), { log: o.log, check: o.classify, runId: o.runId });
  if (st.security) {
    Object.assign(shield.policy.used, st.security.used); shield.policy.spent = st.security.spent; shield.policy.taint = st.security.taint;
    for (const [e, v] of st.security.untrusted) { shield.policy.untrusted.add(e); shield.seen.set(e, v); }
    for (const [k, v] of st.security.pages ?? []) shield.pages.set(k, { emails: new Set(v.emails), phones: new Set(v.phones) });
  }
  // the person's own words (the request and their earlier turns) are where trusted addresses come from; hidden characters
  // in them (zero-width, direction marks, tag characters) are taken out before any model reads them
  for (const m of st.messages) if (m.role === "user" && typeof m.content === "string") { const n = neutralize(m.content, { html: false }); if (n.changed) m.content = n.text; shield.trust(emailsIn(n.text)); shield.trustHosts(hostsIn(n.text)); }
  if (st.request) { const n = neutralize(st.request, { html: false }); st.request = n.text; }
  const save = (): RunState => ({ ...st, lastToolAt: made.lastToolAt, made: { apps: [...made.apps], approvals: made.approvals, memory: made.memory, skills: made.skills, files: made.files, matches: made.matches, table: made.table, ...(made.asks?.length ? { asks: made.asks } : {}), ...(made.show ? { show: made.show } : {}),
    ...(made.job ? { job: made.job } : {}), ...(made.split?.length ? { split: made.split } : {}) }, undo: rec.recs(), outside,
    security: { used: { ...shield.policy.used } as Record<string, number>, spent: shield.policy.spent, untrusted: [...shield.seen.entries()].filter(([e]) => shield.policy.untrusted.has(e)), taint: shield.policy.taint,
      ...(shield.pages.size ? { pages: [...shield.pages.entries()].slice(-80).map(([k, v]) => [k, { emails: [...v.emails].slice(0, 40), phones: [...v.phones].slice(0, 40) }] as [string, { emails: string[]; phones: string[] }]) } : {}) } });
  const mainRole: Role = o.role ?? "plan";
  const model = messagesModel("server", (body, _signal, deep, role) => o.send(body, deep, role ?? mainRole));
  // A remote request (or plain SMS) can't make changes it's not allowed to, whichever tool would make them.
  const from: { channel?: Channel; plainSms: boolean; mcpReads?: Set<string> } = { channel: o.channel, plainSms: st.plainSms === true };
  // and nothing a run does changes the owner's controls, unless an owner started it to carry out their own approval
  let ownerRun = false;
  const apply = (p: Patch) => o.apply(rec.wrap(guardPatch(from, w => keepOwnerControls(w, p(w), { owner: ownerRun }))));
  shield.apply = apply;
  // Every moment carries when, which bot and which job, for the job's replay.
  const bot = o.child?.store ?? MAIN_BOT;
  const step = (s: Step) => o.step(scrubStep({ at: new Date().toISOString(), bot, ...(made.job ? { job: made.job } : {}), ...s }));
  /** Links this run to the jobs it worked (only when one isn't linked yet, so a round with nothing new saves nothing).
   *  A record of what happened, like the audit trail: not part of her work, so Undo never takes it back. */
  const link = () => { if (!o.runId) return; const w = o.ws(); if (linkRun(w, o.runId, st.started!, o.child?.job) !== w) o.apply(x => linkRun(x, o.runId!, st.started!, o.child?.job)); };

  // A store's bot starts by taking its store's part: off the queue and onto its own run. A part that's gone or was
  // stopped meanwhile isn't worked.
  const mine = o.child ? (o.ws().jobs ?? []).find(j => j.id === o.child!.job) : undefined;
  if (o.child && (!mine || mine.status === "stopped" || mine.status === "done")) {
    return { reply: { text: [B(mine?.status === "done" ? "This store's part is already done." : "This store's part was stopped before its bot started, so nothing was done.", mine?.status === "done" ? "这家门店的部分已经完成。" : "这家门店的部分在助手开始前已被停止，没有做任何事。")] } };
  }
  if (o.child && st.rounds === 0) apply(w => ({ ...w, jobs: (w.jobs ?? []).map(j => (j.id === o.child!.job ? { ...j, status: "running" as const, waiting: undefined, updated: new Date().toISOString() } : j)) }));

  // Woken with every store's bot finished: their results go to the model, and it writes the one summary. Still some
  // working (a wake-up too early): keep waiting, without a model call.
  if (st.waiting && o.family) {
    if ((await o.family.pending()) > 0) return { waiting: save() };
    const res = await o.family.results();
    st.waiting = false; st.woke = true;
    apply(w => reconcile(w));
    st.messages.push({ role: "user", content: familyReport(o.ws(), made.split ?? [], res) });
    made.lastToolAt = st.text.length;
    step({ state: "connecting", label: B("Every store's bot is back. Writing one summary", "各门店的助手都已完成，正在汇总") });
  }

  const me = o.me ?? o.svc?.me;
  // Connected apps' tools (src/mcp.ts): none from plain SMS; from anywhere else outside the app, only the ones that read.
  const mcp = from.plainSms ? [] : ((await o.svc?.mcpTools?.().catch(() => [])) ?? []).filter(t => !isRemote(o.channel) || t.read_only);
  // a store's bot has its own key (several start in the same moment), so its held changes and its undo are its own
  const runKey = "r" + Date.parse(st.started).toString(36) + (o.child ? "-" + o.child.job : "");
  const ctl: ControlCtx = { get: o.ws, apply, mode: childMode(runMode(o.ws(), st.request ?? ""), o.child), remote: isRemote(o.channel), taint: () => shield.policy.taint, run: runKey, made, mark: () => { made.lastToolAt = st.text.length; }, notify: o.notify, outside: x => outside.push(x), ...(o.child ? { store: o.child.store } : {}) };
  // The agencies' own forms (src/forms/versions.ts): the PDFs come through the server's own way (the site's /app/forms/)
  // and the copies filled to check a form before approval are kept, so the run doesn't fill the same answers twice.
  const forms = { load: loaderWith(o.svc?.formPdf), cache: new Map<string, FilledCopy>() };
  const memOut: RunMemoryOut = st.mem ??= emptyOut();
  // the memory tools (when memory is on and this chat is remembered) go through the same policy gate as every other tool
  const tools = secureTools([...withControls(makeTools(o.ws, apply, step, made, o.lang, () => st.text.length, o.account, { model, files: o.files ?? new Map(), svc: o.svc, signal: o.signal, me, mcp, request: st.request, forms, shield,
    ...(isRemote(o.channel) ? { asked: { via: o.channel!, ...(o.sender ? { sender: o.sender.slice(0, 120) } : {}) } } : {}), ...(o.child ? { child: o.child } : {}) }), ctl),
    ...(o.memory ? memoryTools(o.memory, memOut, { w: o.ws, runId: o.runId, now: () => new Date().toISOString(), store: o.child?.store, remote: isRemote(o.channel) }) : [])], shield, { get: o.ws, apply, appReadOnly: mcpReads });
  if (isRemote(o.channel)) from.mcpReads = new Set(tools.map(t => t.name).filter(n => n.startsWith(MCP_PREFIX)));
  /* Tools by intent (src/toolIntent.ts): the core, plus the groups this request is about (its words and the last few
     things the person said, files sent with it, a store's bot, connected apps it names). load_tools goes through the
     policy gate like every other call. A call to a tool that wasn't offered still runs, through the gate, and its group
     is offered from then on. */
  const groupsAll = [...new Set(tools.map(t => groupOf(t.name)).filter((g): g is string => !!g))];
  if (o.toolLoading === false) st.toolGroups = groupsAll;
  st.toolGroups ??= groupsFor([st.request ?? "", ...st.messages.filter(m => m.role === "user" && typeof m.content === "string").slice(-3).map(m => String(m.content))].join("\n"),
    { files: o.files?.size ?? 0, child: !!o.child, apps: groupsAll.filter(g => g.startsWith("app:")).map(g => ({ id: g.slice(4), text: tools.filter(t => groupOf(t.name) === g).map(t => `${t.name} ${t.description}`).join(" ") })),
      // a stable prefix: measured on the 60 fixtures, Placetta's own groups offered every time take the cache hit rate
      // from 76% to 85% and a run's mean cost down 8% (docs/COMPETITIVE.md, the 9 pass)
      own: o.toolLoading === "stable" ? groupsAll.filter(g => !g.startsWith("app:")) : [] });
  const loader = toolLoader(tools, st.toolGroups, t => secureTools([t], shield, { get: o.ws, apply })[0]);
  const defsOf = (list: Tool[]) => list.map(t => ({ name: t.name, description: t.description, input_schema: t.inputSchema }));
  o.onTools?.(defsOf(loader.all));
  /* The agency's forms, once the work is done: every application whose answers this run changed (by any tool) is filled
     again, one new version each, kept in Documents and handed back with the reply; a card for answers that changed is
     taken back and a fresh one put up. Plain SMS changes nothing, so it fills nothing. */
  const fillForms = async (turn: Block[]) => {
    if (from.plainSms) return;
    const ids = o.ws().apps.filter(a => answersHash(a) !== st.forms?.[a.id] || made.apps.has(a.id)).map(a => a.id);
    if (!ids.length) return;
    const rest = () => o.savable?.({ ...save(), half: { turn, done: {}, ending: true } });
    if (!resumed) rest();   // the model's last turn is in hand: that alone is worth keeping
    const r = await refreshForms({ get: o.ws, apply, load: forms.load, cache: forms.cache, ids, keep: o.svc ? (file, a) => o.svc!.saveFile(file, a.id) : undefined, stop: () => o.signal.aborted,
      each: one => {
        st.filled = [...(st.filled ?? []).filter(x => !one.notes.some(y => y.app === x.app)), ...one.notes];
        // a card this run put up and then took back isn't shown; the fresh one is
        made.approvals = [...made.approvals.filter(id => !one.withdrawn.includes(id)), ...one.cards.filter(id => !made.approvals.includes(id))];
        rest();
      } });
    if (r.notes.length) step({ state: "shaping", label: B(`Filled the agency's form: ${r.notes.map(n => `${n.form}, version ${n.version}`).join("; ")}`, `已填写机构表格：${r.notes.map(n => `${n.form}，第 ${n.version} 版`).join("；")}`) });
  };
  /** The run's undo point, once its work is done (src/rewind.ts). */
  const keepUndo = () => { if (!rec.size()) return undefined; const id = "undo-" + runKey; o.apply(addUndo({ id, at: st.started!, title: undoTitle(st.request ?? ""), recs: rec.recs(), ...(outside.length ? { outside } : {}) })); return id; };
  /* An owner's approval, carried out here (src/held.ts): agent-run lets only an owner start these, and only from the app.
     A store's bot never: its words are Odelia's instructions for one store. */
  // only an owner's run carries out an approval: a member can't escalate by typing "/apply" (agent-run checks too)
  const cmd = isRemote(o.channel) || o.child || actor.role !== "owner" ? null : ownerCommand(st.request ?? "");
  if (cmd) ownerRun = true;
  if (cmd && "apply" in cmd) {
    step({ state: "working", label: { en: "Making the changes you approved", zh: "正在完成您批准的更改" } });
    ctl.mode = { mode: "usual", why: "approved" };   // an owner approved exactly these; Never rules still hold
    const r = await applyHeld(o.ws, apply, tools, cmd.apply, o.lang);
    jobsDone({ get: o.ws, apply, notify: o.notify }, st.started);
    const undo = keepUndo();
    link();
    return { reply: { text: [r ? r.text : { en: "Those changes were already made, or the card is gone.", zh: "这些更改已经完成，或卡片已不存在。" }], approvals: [], ...(undo ? { undo } : {}) } };
  }
  if (cmd && "go" in cmd && st.rounds === 0) {
    const work = goPlan(o.ws, apply, cmd.go, o.lang, me);
    // the model reads the job's own request, not the command; the run works it the usual way from here
    if (work) { const lastUser = [...st.messages].reverse().find(m => m.role === "user"); if (lastUser) lastUser.content = work; }
    ctl.mode = runMode(o.ws(), st.request ?? "");
  }
  /* The instant lane (src/instantLane.ts): a requirement question the official forms library answers on its own ends
     here, with the agency's page as its source and no model call. So does "what's left" and "when do we open": the
     workspace's own standing, from the functions Home shows (src/ownStatus.ts). Only a fresh turn that asks (never work, never a
     store's bot, an owner's command or a background check), and only when the library is sure. */
  if (st.rounds === 0 && o.instant !== false && !cmd && !o.child && !st.waiting && mainRole !== "watch" && st.request) {
    const w0 = o.ws();
    const home = ((w0.stores ?? []).find(x => x.stage === "opening") ?? w0.stores?.[0])?.address;
    let hit = instantLane(st.request, { home, files: o.files?.size ?? 0, ws: w0, today: daysFromNow(0) });
    // A seller's fill-in-the-blank template (src/sellerTemplates.ts): a request for one, or a filled copy sent back, is
    // filled, checked and written in code. Server only (the templates never ship to the browser, docs/SECURITY.md), so
    // the app shows no draft first; anything the lane can't read line for line is the model's.
    let template = false;
    if (!hit && !(o.files?.size ?? 0)) {
      try { const t = templateLane(st.request, w0.facts ?? [], daysFromNow(0)); if (t) { hit = { kind: "lookup", text: t.text, texts: t.texts, sources: t.sources, forms: [] }; template = true; } } catch { /* the model takes it */ }
    }
    if (hit) {
      const t0 = Date.now(), at = since(t0);
      if (template) step({ state: "composing", label: B("Filled in the template", "填写模板") });
      else if (hit.sources.length) step({ state: "composing", label: B("Answered from the agency's own page", "根据机构官方页面作答") });
      else if (hit.kind === "status") step({ state: "composing", label: B("Read from your permits and stores", "读取自您的许可和门店") });
      st.text = o.lang === "zh" ? hit.text.zh : hit.text.en;
      st.instant = true;
      st.messages.push({ role: "assistant", content: st.text });
      addSpan(st.trace ??= [], { k: "tool", n: "instant_answer", at, ms: Date.now() - t0, r: 0 });
      o.draft?.(st.text);
      link();
      // on a channel with no buttons the addresses are written out
      if (hit.go?.length && from.channel && from.channel !== "app") { const links = (l: "en" | "zh") => hit!.go!.map(g => `${g.label[l]}: ${g.url}`).join("\n"); hit = { ...hit, texts: [{ en: `${hit.text.en}\n\n${links("en")}`, zh: `${hit.text.zh}\n\n${links("zh")}` }] }; }
      return { reply: { text: hit.texts ?? [hit.text], approvals: hit.approvals ?? [], ...(hit.apps?.length ? { apps: hit.apps } : {}), ...(hit.sources.length ? { sources: hit.sources } : {}), ...(hit.go?.length ? { go: hit.go } : {}) } };
    }
  }
  /* The start lane (src/start.ts, typedStart; 2026-12-04): a line that says what a pick on Home says ("I want an H-1B",
     "renew my seller's permit") makes the same application here with no model call, so the request starts as fast by
     WhatsApp, text or email as by a tap. In production a task's first words came at 13.8 seconds. The same fresh-turn
     conditions as the instant lane, nothing attached, and only on a channel that may prepare an application; the
     change goes through the same guards as any tool's. Anything with a question or a condition in it is the model's. */
  if (st.rounds === 0 && o.instant !== false && !cmd && !o.child && !st.waiting && mainRole !== "watch" && st.request && !(o.files?.size) && !channelRefuses(from, "prepare_application", {})) {
    const today = daysFromNow(0), started = typedStart(st.request, o.ws(), today);
    if (started) {
      const t0 = Date.now(), at = since(t0), before = o.ws();
      apply(w => typedStart(st.request!, w, today)?.ws ?? w);
      const made = o.ws().apps.find(x => !before.apps.some(y => y.id === x.id));
      if (made) {
        step({ state: "composing", label: B(`Prepared ${made.name.en}`, `已准备${made.name.zh}`) });
        const docs = started.documents ?? 0;
        const said = started.kind === "visa"
          ? B(`I've opened ${made.name.en} on ${made.form?.en ?? "the agency's form"} and filled ${started.filled} lines from your records. ${started.open} are left for you${docs ? `, and ${docs} document${docs === 1 ? "" : "s"}` : ""}. I filled it for someone outside the US; tell me if they are here already. Nothing is filed until you approve.`,
              `我已打开${made.name.zh}（${made.form?.zh ?? "机构表格"}），并按您的资料填好 ${started.filled} 项，还有 ${started.open} 项${docs ? `和 ${docs} 份文件` : ""}需要您提供。我按人在美国境外填写，如已在美国请告诉我。未经您批准不会提交。`)
          : started.kind === "tm"
          ? B(`I've opened ${made.name.en} on ${made.form?.en ?? "the agency's form"} and filled ${started.filled} lines from your records. ${started.open} are left for you${docs ? `, and ${docs} document${docs === 1 ? "" : "s"}` : ""}, starting with what it's used on. I took it as the words alone; tell me if it's a logo. Nothing is filed until you approve.`,
              `我已打开${made.name.zh}（${made.form?.zh ?? "机构表格"}），并按您的资料填好 ${started.filled} 项，还有 ${started.open} 项${docs ? `和 ${docs} 份文件` : ""}需要您提供，先从用于哪些商品或服务开始。我按仅文字商标填写，如是图形标志请告诉我。未经您批准不会提交。`)
          : B(`I've prepared the renewal of ${made.name.en} with last time's answers. Check what changed, then approve. Nothing is filed until you do.`, `我已按上次的答案准备好${made.name.zh}的续期。请核对变动后批准，未经您批准不会提交。`);
        st.text = o.lang === "zh" ? said.zh : said.en;
        st.instant = true;
        st.messages.push({ role: "assistant", content: st.text });
        addSpan(st.trace ??= [], { k: "tool", n: "typed_start", at, ms: Date.now() - t0, r: 0 });
        o.draft?.(st.text);
        link();
        return { reply: { text: [said], approvals: [] } };
      }
    }
  }
  /* The opening script (src/openingScript.ts; 2026-12-12): "we're opening a milk tea shop at <address>: add the store,
     map every permit, prepare each one, add the dates" is the same calls in the same order every time, so they are
     written in code and run through the same tools and guards as a model's, with no model call. The same fresh-turn
     conditions as the lanes above; the request must be that job and nothing else, and the script hands the run to
     the model the moment a tool answers anything it doesn't expect. */
  if (st.rounds === 0 && o.instant !== false && !cmd && !o.child && !st.waiting && mainRole !== "watch" && st.request && !(o.files?.size) && !st.script
    && !channelRefuses(from, "prepare_application", {}) && !channelRefuses(from, "add_store", {})) {
    try { st.script = openingAsk(st.request, daysFromNow(0), st.messages.length) ?? undefined; } catch { /* the model takes it */ }
  }
  const mode = ctl.mode;
  const childJob = o.child ? (o.ws().jobs ?? []).find(j => j.id === o.child!.job) : undefined;
  /* The system prompt in cache order (src/odeliaMemory/cache.ts): the rules, then the workspace profile (briefs, the
     pinned facts from the records, approved memories), then what changes every run. "Remember this" and "forget that"
     are told to the model here and carried out by agent-run when the run ends. */
  const memNote = memOut.note ??= o.child ? "" : commandNote(o.memory, st.request ?? "", memOut, { runId: o.runId, remote: isRemote(o.channel), now: new Date().toISOString() });
  // no credential ever goes into a prompt, whatever the workspace or its memory holds (src/security/secrets.ts): every
  // segment is scrubbed before it's laid out, so the cache breakpoints still fall where they should
  // the rules Odelia learned from her own evaluation follow her instructions, when a person has approved any (src/prompt/learned.ts)
  const instructions = withLearned(rules(o.ws(), o.lang, o.account, o.research !== false, o.svc?.connected() ?? [], true, { me, names: tools.map(t => t.name) }));
  /** What the model wrote, safe to show: no link that can carry data out, and never a recital of Odelia's own
   *  instructions, whatever a prompt injection talked the model into (src/security/output.ts). */
  const safeOut = (t: string) => withoutInstructions(sanitizeOutput(t).text, instructions, o.lang === "zh" ? "zh" : "en").text;
  const shaped = systemFor(o.ws(), instructions, o.memory,
    [st.network ?? "", st.seated ?? "", channelHint(o.channel, from.plainSms), controlsBrief(o.ws(), mode), childJob ? storeRules(o.ws(), childJob, o.lang) : "", memNote], { store: o.child?.store, request: st.request, now: new Date().toISOString(), clean: scrubCredentials });
  const system = shaped.system;
  /** The conversation as each call sends it: through the processors (src/odeliaMemory/processors.ts). The run keeps the
   *  whole conversation; the important lines of turns folded away are kept for the brief's proposals. */
  // every call's conversation with the research tools' requests paired with their results (src/serverTools.ts)
  const context = () => {
    if (o.memory?.processors === false) return pairServerTools(st.messages);
    const s = shape(st.messages, o.memory?.processors || {});
    for (const f of s.flushed) if (!memOut.flushed.includes(f.line)) memOut.flushed = [...memOut.flushed, f.line].slice(-40);
    return pairServerTools(s.messages);
  };
  const counted = (data: { usage?: unknown; model?: unknown }) => { st.cache = addCall(st.cache ?? emptyStats(), cacheUse(data.usage as Record<string, unknown> | undefined), shaped.prefix); };
  const sources = new Map(st.sources.map(s => [s.url, s]));
  const max = o.maxRounds ?? MAX_ROUNDS;
  let finished = false, capped = false;
  // The jobs that are this run's own: a store's bot has its store's part; any other run, every job but the stores'
  // parts (their own bots work, check and hand those off, side by side with this one).
  const own = (j: Job) => (o.child ? j.id === o.child.job : !j.parent);
  // The job this run is working: the newest one it touched that's still open.
  const activeJob = (): Job | undefined => (o.ws().jobs ?? []).filter(j => own(j) && j.updated >= st.started! && j.status === "running" && !j.children?.length).sort((a, b) => b.updated.localeCompare(a.updated))[0];
  const checkedNow: string[] = [];
  const unchecked: string[] = [];      // jobs the checker couldn't look at: they stay open, never done on the agent's word
  const recheck = new Set<string>();   // sent back by the checker: checked again after the fixes
  let last: Block[] = [];
  let instantShown = false;
  // this turn was begun by an instance before this one (half): having it in hand is no progress of this one's
  let resumed = false;
  // this round's room to write: ROUND_TOKENS, or ROOMY_TOKENS while a round cut off at the limit is asked again
  let room = ROUND_TOKENS;

  work: for (;;) {
    // A run working a job may hand it through fresh seats; any other run has one seat's rounds.
    const onJob = () => (o.ws().jobs ?? []).some(j => own(j) && j.updated >= st.started!);
    while (st.rounds < (onJob() ? max * MAX_SEATS : max)) {
      // leave room for one more model call and the save
      // (or this instance has been told it is about to be stopped: a fresh one carries on from here)
      if (Date.now() > o.until || o.tired?.()) { link(); return { paused: save() }; }
      // the token cap: stop before the next model call, cleanly, never mid-tool
      if (tokensUsed(st.cache) >= (o.maxTokens ?? TOKEN_CAP)) { capped = true; break; }
      // a turn an instance before this one was in the middle of: it is in hand, with what its tools answered (half)
      const half = st.half; st.half = undefined; resumed = !!half;
      if (half) last = half.turn;
      if (half?.ending) { finished = true; break; }
      let uses = last.filter(c => c.type === "tool_use");
      if (!half) {
        if (st.rounds === 0) step({ state: "searching", label: { en: "Reading your workspace", zh: "读取您的工作区" } });
        st.rounds++; st.seatRounds = (st.seatRounds ?? 0) + 1;
        // streamed into the draft: the app shows the words as the model writes them, not when the round ends
        const before = st.text;
        // (the last round's save went out alongside this call, and has landed before anything acts on its answer)
        // the opening script writes this round itself while it can (src/openingScript.ts); when it can't, it is dropped
        // for good and the model reads everything it did
        let scripted: { content: Block[]; stop_reason: string } | null = null;
        if (st.script) {
          try { scripted = openingTurn(st.script, scriptCalls(st.messages, st.script.from)) as { content: Block[]; stop_reason: string } | null; } catch { scripted = null; }
          if (scripted) st.scripted = (st.scripted ?? 0) + 1; else st.script = undefined;
        }
        if (scripted) await landed();
        const data = scripted ?? await o.send({ messages: context(), max_tokens: room, system, tools: defsOf(loader.offered()), cache_breaks: shaped.breaks, cache_key: shaped.prefix }, o.deep, mainRole,
          o.draft ? t => { if (t) o.draft!(clean((before ? before + "\n\n" + t : t).slice(made.lastToolAt))); } : undefined).finally(landed);
        if (!scripted) counted(data as { usage?: unknown });
        /* Cut off at the length limit: a tool call cut off has an incomplete input (it never runs), words cut off end
           mid-sentence, and a turn that thought until the limit has none. The same round is asked again, once, with room
           (ROOMY_TOKENS), and what was cut off is dropped: until 2026-12-05 the cut-off turn was taken as the run's end,
           so a drafted letter came back as its first line and the letter itself was never written. */
        if (data.stop_reason === "max_tokens" && room < ROOMY_TOKENS) {
          room = ROOMY_TOKENS;
          st.rounds--; st.seatRounds = Math.max(0, (st.seatRounds ?? 1) - 1);
          if (o.draft) o.draft(clean(before.slice(made.lastToolAt)));   // the cut-off words leave the draft; the longer turn's come in
          continue;
        }
        room = ROUND_TOKENS;
        last = data.content;
        // pages the model fetched or searched on the vendor's side: scored like anything else from outside, so a poisoned
        // page taints the run (and is in the audit trail) even though it reached the model directly
        scanServerResults(data.content, shield);
        for (const c of data.content) for (const ci of c.citations ?? []) if (ci.url && !sources.has(ci.url)) sources.set(ci.url, { url: ci.url, title: ci.title || ci.url });
        st.sources = [...sources.values()];
        addUsed(st.used ??= [], usedInBlocks(data.content));
        // a lead handed on earlier in this run, read again on its page in this turn, whatever the turn does next: still
        // there, or gone (item 32; a turn that ends the run is read too, as the turn that says the page changed often is)
        if (st.leadsHanded?.length) try { st.leadReads = readLeads(st.leadsHanded, data.content, st.leadReads); } catch { /* never breaks a run */ }
        const text = data.content.filter(c => c.type === "text").map(c => c.text).join("");
        if (text) { st.text += (st.text ? "\n\n" : "") + text; o.draft?.(safeOut(clean(st.text.slice(made.lastToolAt)))); }
        if (data.stop_reason === "pause_turn") { st.messages.push({ role: "assistant", content: data.content }); continue; }
        uses = data.content.filter(c => c.type === "tool_use");
        if (!uses.length || data.stop_reason !== "tool_use") {
          // Ended without a word while its own job still has open steps: that read as "Done." on unfinished work (the
          // production probe, Seattle and Las Vegas, 2026-10-30). Once, it's sent back to do the steps or say what blocks them.
          const openJob = !text.trim() && (st.quiet ?? 0) < 1 ? (o.ws().jobs ?? []).find(j => own(j) && j.updated >= st.started! && j.status !== "done" && j.status !== "stopped" && j.steps.some(x => !x.done)) : undefined;
          // ... and a run with no words at all (no job either) is sent back the same way: "Done." over nothing was the
          // whole answer three times running on the Texas sales tax probe
          const silent = !text.trim() && !st.text.slice(made.lastToolAt).trim() && (st.quiet ?? 0) < 1;
          // (a turn that spent its whole budget thinking ends on max_tokens with no words: it gets the same second chance;
          // the logs showed every silent run ended this way, 2026-10-30)
          if (openJob || silent) {
            st.quiet = (st.quiet ?? 0) + 1;
            st.messages.push({ role: "assistant", content: data.content.length ? data.content : [{ type: "text", text: "(no reply)" }] });
            st.messages.push({ role: "user", content: openJob
              ? `You stopped without a reply, and job ${openJob.id} (${openJob.title.en}) still has open steps: ${openJob.steps.filter(x => !x.done).map(x => x.title.en).join("; ")}. Do them now with your tools (fill what the person's answers give, estimate what you may, put the card up), then write the reply: what's done and, plainly, what still needs the person.`
              : "You stopped without a reply. Finish what the person asked with your tools (fill what you can, estimate what you may, put the card up), then write the reply: what you did and, plainly, what still needs the person (ask for it with ask_owner, as fields, not as a list)." });
            continue;
          }
          finished = true; break;
        }
        st.messages.push({ role: "assistant", content: data.content });
      }
      // in the order the model asked; several lookups in a row run side by side (READ_ONLY in src/live.ts)
      const roundCalls: RoundCall[] = [], turn = last, done = { ...half?.done };
      const rest = () => o.savable?.({ ...save(), half: { turn, done: { ...done } } });
      if (!half) rest();   // the model's turn is in hand: that alone is worth keeping
      const results: Record<string, unknown>[] = await runAll(uses, async u => {
        const name = String(u.name ?? ""), input = (u.input ?? {}) as Record<string, unknown>;
        const had = done[String(u.id ?? "")];
        if (had) { roundCalls.push(had.call); return had.out; }
        // stopped, or handed on in the middle of this round: nothing more is begun here
        if (o.signal.aborted) return { type: "tool_result", tool_use_id: String(u.id ?? ""), content: "Stopped.", is_error: true };
        const before = o.ws();
        const refused = channelRefuses(from, name, input) ?? childRefuses(o.child, name);
        st.toolCalls = (st.toolCalls ?? 0) + 1;   // for the team's Agent health page
        let out: Record<string, unknown>, content: string, error: boolean;
        const t0 = Date.now(), at = since(t0);
        if (refused) {
          // a refusal never ends at "no": it names the one next step past it and who takes it (src/nextPath.ts)
          const said = withNextPath(name, refused);
          out = { type: "tool_result", tool_use_id: String(u.id ?? ""), content: said, is_error: true };
          content = said; error = true;
        } else {
          // prepare or fill and put it up for approval in the same call, through the same rules (src/oneRound.ts)
          const r = await runTool(chainApproval(loader.all, (n, inp) => channelRefuses(from, n, inp) ?? childRefuses(o.child, n)), u);
          loader.used(name, r.is_error ? undefined : String(r.content ?? "")); st.toolGroups = loader.loaded();
          // the first answer, from the registry, while the model still works (src/plan/instant.ts): only before the
          // model has written anything, once a run, and replaced by the model's own words when it writes
          if (name === "find_official_forms" && !r.is_error && !instantShown && !st.text.trim() && o.draft) {
            const line = instantAnswer(r.content, o.lang === "zh" ? "zh" : "en");
            if (line) { instantShown = true; o.draft(line); }
          }
          if (!r.is_error) addUsed(st.used ??= [], usedBy(name, input, r.content, o.ws()));
          if (!r.is_error) try { const h = handedLeads(name, input, String(r.content ?? ""), o.ws()); if (h.length) st.leadsHanded = [...(st.leadsHanded ?? []), ...h].slice(-12); } catch { /* never breaks a run */ }
          const note = r.is_error ? null : channelNote(from, name);
          const said = r.is_error ? withNextPath(name, String(r.content ?? "")) : r.content;
          out = (note ? { ...r, content: `${said}\n\nNote: ${note}` } : { ...r, content: said }) as unknown as Record<string, unknown>;
          content = said; error = !!r.is_error;
        }
        roundCalls.push({ name, input, content, error });
        if (error) st.toolErrors = (st.toolErrors ?? 0) + 1;
        try { noteCall(st.self ??= { slips: [], fixes: [] }, { name, input, content, error }, o.ws()); } catch { /* learning never breaks a run */ }
        addSpan(st.trace ??= [], { k: "tool", n: name.slice(0, 80), at, ms: Date.now() - t0, ...(error ? { ok: false } : {}), r: st.rounds });
        // the replay: what she used, what she gave it, what came back and what it changed, and any approval it put up
        if ((st.moments ?? 0) < MAX_MOMENTS) {
          st.moments = (st.moments ?? 0) + 1;
          const m = toolMoment({ name, input, content, error, before, after: o.ws() });
          step(m);
          for (const a of approvalMoments(m.diff)) step(a);
        }
        if (u.id) { done[String(u.id)] = { out, call: { name, input, content, error } }; rest(); }
        return out;
      });
      // The harness: a seat that has handed off gives the job to a fresh agent with a clean context (no compaction);
      // one that's nearly out of room is told to write its handoff first.
      const job = activeJob();
      if (job && st.handing) {
        const seat = (job.seat ?? 1) + 1;
        apply(w => ({ ...w, jobs: (w.jobs ?? []).map(j => (j.id === job.id ? { ...j, seat } : j)) }));
        st.messages = [{ role: "user", content: harnessBrief(o.ws(), { ...job, seat }, st.request ?? "", o.lang) }];
        st.seatRounds = 0; st.handing = false;
        step({ state: "shaping", kind: "shift", job: job.id, label: { en: `A fresh shift picked up the job (shift ${seat})`, zh: `新一班接手了这项工作（第 ${seat} 班）` } });
        link();
        await o.round?.(save());
        continue;
      }
      const full = (st.seatRounds ?? 0) >= max - 1 || JSON.stringify(st.messages).length + JSON.stringify(results).length > CONTEXT_CHARS;
      if (job && full && (job.seat ?? 1) < MAX_SEATS && st.rounds < max * MAX_SEATS - 1) {
        results.push({ type: "text", text: `You're out of room in this conversation. Call hand_off now for job ${job.id}: what's done, what's next and how, open questions, files to reuse. A fresh agent takes the job over from its harness and your note; do nothing else this turn.` });
        st.handing = true;
      }
      st.messages.push({ role: "user", content: results });
      link();
      await o.round?.(save());
      // The weld (src/oneRound.ts): every call in this round put its filing up for the owner's approval and carried the
      // words to end on, so the run ends on them; the model call that would only have said so is not made.
      const welded = st.handing ? null : weldedReply(roundCalls);
      if (welded) {
        made.lastToolAt = st.text.length;
        st.text += (st.text ? "\n\n" : "") + welded;
        last = [{ type: "text", text: welded }];   // the turn it ends on, not the calls before it (sent back by the checker, those have been answered)
        st.messages.push({ role: "assistant", content: last });
        o.draft?.(safeOut(clean(st.text.slice(made.lastToolAt))));
        finished = true; break;
      }
    }
    // out of rounds with tool results the model never saw: say the work isn't finished, never "Done."
    if (!finished) { const more = capped ? overTokens(o.lang) : outOfSteps(o.lang); st.text += (st.text ? "\n\n" : "") + more; made.lastToolAt = Math.min(made.lastToolAt, st.text.length - more.length); break; }

    // Split across stores and the stores' bots are still at it: this run waits for them. Its answer so far (who's on
    // what) goes to the person now; when the last store's bot finishes, the run wakes with their results and writes
    // the one summary (above). The split job isn't checked before then.
    if (o.family && made.split?.length && !st.woke) {
      const pending = await o.family.pending();
      if (pending > 0) {
        const said = safeOut(clean(st.text.slice(made.lastToolAt).trim() || st.text.trim()));
        st.waiting = true;
        st.messages.push({ role: "assistant", content: last });
        made.lastToolAt = st.text.length;
        step({ state: "breathing", label: B(`Waiting for ${pending} store bot${pending === 1 ? "" : "s"} to finish`, `等待 ${pending} 家门店的助手完成`) });
        link();
        const interim = honest(said, o.lang) || (o.lang === "zh" ? "每家门店的助手都在处理各自的部分，完成后我会汇总。" : "Each store's bot is on its part. I'll write one summary when they finish.");
        return { waiting: save(), reply: { text: [same(interim)], ...(made.approvals.length ? { approvals: made.approvals } : {}) } };
      }
      // the stores' bots were quicker: their results now, and the summary in this same run
      const res = await o.family.results();
      st.woke = true;
      st.messages.push({ role: "assistant", content: last });
      apply(w => reconcile(w));
      st.messages.push({ role: "user", content: familyReport(o.ws(), made.split, res) });
      made.lastToolAt = st.text.length;
      finished = false;
      step({ state: "connecting", label: B("Every store's bot is back. Writing one summary", "各门店的助手都已完成，正在汇总") });
      continue work;
    }

    // The proof: before a job counts as done, a separate checker, which never saw the work, verifies its done list
    // against the workspace and the reply. What fails goes back to the agent (up to MAX_CHECKS times); after that the
    // job waits, saying plainly what isn't done. The forms are filled first, so the reviewer sees each one's read-back.
    await fillForms(last);
    const reply = clean(st.text.slice(made.lastToolAt).trim() || st.text.trim());
    // (a split job whose stores are all proven waits on its summary: it's due once this run has it in hand)
    const due = (o.ws().jobs ?? []).filter(j => own(j) && j.updated >= st.started! && j.done?.length && (j.status === "done" || ((j.status === "running" || (j.status === "waiting" && !!j.children?.length)) && j.steps.every(x => x.done))) && (!j.checked || j.checked.at < j.updated || recheck.has(j.id) || (!!j.children?.length && !(j.done ?? []).every(d => d.ok === true))));
    if (!due.length) break;
    step({ state: "weaving", label: { en: "A separate reviewer is checking the work", zh: "独立检查正在核对工作" } });
    const final = (st.checks ?? 0) >= MAX_CHECKS || st.rounds >= max * MAX_SEATS - 1;
    const sendBack: string[] = [];
    for (const j of due) {
      let verdict: { ok: boolean; why: string }[];
      try {
        // the review role: by default a different vendor from the one that did the work, so no model grades itself
        const data = await o.send({ system: CHECKER_SYSTEM, messages: [{ role: "user", content: [{ type: "text", text: checkerPrompt(j, evidence(o.ws(), j, reply)) }] }], max_tokens: 1500 }, false, "review");
        verdict = parseVerdict(data.content.filter(c => c.type === "text").map(c => c.text).join(""), j.done!.length);
        // a job whose filled form doesn't match its answers isn't done, whatever the reviewer read into the evidence
        const bad = formFailures(o.ws(), j, [...made.apps]);
        if (bad.length) verdict = verdict.map(v => (v.ok ? { ok: false, why: `The filled ${bad[0]}` } : v));
      } catch {
        // The checker couldn't run (its model was down). The job used to keep the agent's word and count as done with
        // nothing checked; now it waits, saying so, until a check can run.
        apply(w => ({ ...w, jobs: (w.jobs ?? []).map(x => (x.id === j.id && (x.status === "done" || x.status === "running") ? { ...x, status: "waiting" as const, waiting: B("A separate reviewer couldn't check this yet. Ask Odelia to check it again.", "独立检查暂时无法核对这项工作。请让 Odelia 再检查一次。"), updated: new Date().toISOString() } : x)) }));
        if (!unchecked.includes(j.id)) unchecked.push(j.id);
        step({ state: "weaving", kind: "check", job: j.id, ok: false, label: B("A separate reviewer couldn't check it yet, so it stays open", "独立检查暂时无法核对，工作仍未完成") });
        continue;
      }
      apply(applyVerdict(j.id, verdict, { final, lang: o.lang }));
      step(checkMoment(j, verdict));
      if (!(st.firstChecks ??= []).some(c => c.job === j.id)) st.firstChecks.push({ job: j.id, passed: verdict.filter(v => v.ok).length, of: verdict.length });
      if (!checkedNow.includes(j.id)) checkedNow.push(j.id);
      recheck.delete(j.id);
      // A filing's proof line waits on the agency (or the person's approval), not on more work: it isn't sent back, and
      // the job waits on whoever has the filing (src/jobs.ts reconcile)
      const missing = j.done!.map((d, k) => ({ d, v: verdict[k] })).filter(x => !x.d.check?.proof && !x.v.ok).map(x => `- ${x.d.text.en}: ${x.v.why}`);
      if (missing.length && !final) recheck.add(j.id);
      if (missing.length && !final) sendBack.push(`Job ${j.id} (${j.title.en}) isn't done yet. The checker found:\n${missing.join("\n")}`);
    }
    if (!sendBack.length) break;
    st.checks = (st.checks ?? 0) + 1;
    st.messages.push({ role: "assistant", content: last });
    st.messages.push({ role: "user", content: `${sendBack.join("\n\n")}\n\nFix what you can now with your tools, update the plan (set_plan), and say plainly what still needs the person (ask for it with ask_owner, as fields, not as a list). Your earlier answer won't be sent; write the answer again.` });
    made.lastToolAt = st.text.length;   // the answer they get is the one after the fixes
    finished = false;
    step({ state: "shaping", label: { en: "The reviewer sent work back; finishing it", zh: "检查发现未完成项，继续完成" } });
    continue work;
  }

  await fillForms(last);   // a run that ran out of steps still hands back the forms it changed
  apply(settleJobs(st.started, { child: o.child?.job }));
  // every job against its proof (a filing waits on the agency, not on the person; a split job ticks from its stores as
  // they're checked), the renewals of what the agencies approved, and the report on each job that just finished
  apply(w => finishWork(w));
  link();
  /* Business rules: each job this run finished fires "a job is done" once. Then the run's undo point, so the person
     can put back what it changed (src/rewind.ts). */
  jobsDone({ get: o.ws, apply, notify: o.notify }, st.started);
  const undoId = keepUndo();
  // a reply that says "done" while a job it worked is still open gets that job's open steps, so it can't claim more
  // no image, link or address in the reply that could carry data out (src/security/output.ts)
  const said = safeOut(clean(st.text.slice(made.lastToolAt).trim() || st.text.trim()));
  const open = saysDone(said) || !said ?(o.ws().jobs ?? []).filter(j => own(j) && j.updated >= st.started! && j.status !== "done" && j.status !== "stopped" && j.steps.some(s => !s.done) && !checkedNow.includes(j.id)).slice(0, 2) : [];
  const proof = [...open.map(j => openLine(j, o.lang)),...checkedNow.map(id => (o.ws().jobs ?? []).find(j => j.id === id)).filter((j): j is Job => !!j).map(j => proofLine(j, o.lang)),
    ...unchecked.filter(id => !checkedNow.includes(id)).slice(0, 1).map(() => (o.lang === "zh" ? "独立检查暂时无法核对，所以这项工作仍未完成。" : "A separate reviewer couldn't check the work yet, so the job stays open."))].filter(Boolean).join(" ");
  // a business fact put up for an owner's approval: the reply says it's waiting, even when the model didn't
  const waits = factCards(o.ws(), made.approvals).length > 0 && !/approv|confirm|批准|确认/i.test(said) ? waitingLine(o.lang) : "";
  // a form that didn't come out right is said in the reply, whatever the model wrote: it isn't ready to file
  const formLine = (st.filled ?? []).filter(n => !n.ok && n.problem).map(n => (o.lang === "zh" ? `${n.form}还不能提交。${n.problem!.zh}` : `The ${n.form} isn't ready to file. ${n.problem!.en}`)).join(" ");
  // a job that finished in this run says what was filed, the proof and the next renewal, from the record (src/finish.ts)
  const reported = (o.ws().jobs ?? []).filter(j => own(j) && j.status === "done" && !!j.report && j.report.at >= st.started!)
    .flatMap(j => reportLines(o.ws(), j, o.lang, new Date().toISOString().slice(0, 10))).slice(0, 4).join(" ");
  // no words and a job still open: the open line says it, never "Done." on top of it
  // No words at all, even after being sent back once (probe: Texas sales tax, Las Vegas food, 2026-10-30): the reply is
  // still an answer, written from the record of what this run touched, never a bare "Done." or an apology alone.
  if (!honest(said, o.lang) && !open.length) console.error("run ended without words", JSON.stringify({ rounds: st.rounds, quiet: st.quiet ?? 0, apps: made.apps.size, approvals: made.approvals.length }));
  // the applications this run touched, or else the ones still open in the workspace (a run after an upload may touch none)
  const touched = made.apps.size ? [...made.apps] : o.ws().apps.filter(a => ["draft", "needs", "ready", "todo"].includes(a.status)).sort((x, y) => (x.status === "ready" ? -1 : 0) - (y.status === "ready" ? -1 : 0)).map(a => a.id);
  // no words: in the app, what the touched applications still need comes up as fields under the line (src/AskFields.tsx),
  // so the line only points to them; by text, call or email it names them
  const inApp = !isRemote(o.channel);
  const recordAsks = !honest(said, o.lang) && !open.length && !made.asks?.length && inApp ? asksFromApps(o.ws(), touched.slice(0, 4), o.lang) : [];
  const fromRecord = !honest(said, o.lang) && !open.length ? stateLine(o.ws(), touched, made.approvals, o.lang, recordAsks.length) : "";
  const final = [honest(said, o.lang) || fromRecord || (open.length ? "" : o.lang === "zh" ? "我没写完回复就停下了。请再问我一次，或在“工作”里看我做了什么。" : "I stopped before writing a reply. Ask me again, or open Work to see what I did."), waits, formLine, proof, reported].filter(Boolean).join("\n\n");
  const cited = [...st.sources.filter(x => official(x.url)), ...st.sources.filter(x => !official(x.url))].slice(0, 4);

  /* ---- Sources: from what this run's tools read, never from the model's words (src/sources.ts) ---- */
  const used = addUsed([...(st.used ?? [])], citedPages(st.sources));
  const line = sourcesLine(said, used, o.lang, o.channel === "sms" || o.channel === "voice");
  const links = line ? sourceLinks(said, used) : [];
  /* ---- end Sources ---- */

  step(replyMoment(line ? `${final}\n\n${line}` : final));
  // the agent memories that fit this request, each with why, shown under the answer (ChatGPT's memory Sources); none for
  // a store's bot, a temporary chat or with memory off
  const recalled = !o.child && o.memory && using(o.memory) && st.request
    ? usedFor(o.memory.memory, st.request, { me: o.memory.me, now: new Date().toISOString(), names: { ...scopeNames(o.ws()), ...(o.memory.names ?? {}) } }) : [];
  return { reply: { text: [same(line ? `${final}\n\n${line}` : final)], apps: [...made.apps].slice(0, 3), approvals: made.approvals, memory: made.memory, skills: made.skills.length ? made.skills : undefined, matches: made.matches,
    ...(made.show ? { show: made.show } : {}), ...(recalled.length ? { recalled } : {}),
    files: made.files.length ? made.files.slice(0, 6) : undefined, table: made.table, asks: made.asks?.length ? made.asks : recordAsks.length ? recordAsks : undefined, sources: line ? (links.length ? links : undefined) : cited.length ? cited : undefined, ...(undoId ? { undo: undoId } : {}),
    // the filled forms go back with the answer: a card in the app, an attachment by email, a short link by text or chat
    ...(st.filled?.length ? { forms: st.filled } : {}) } };
}

/** Where the applications a run touched stand, from the workspace itself: what's up for approval, and what each one
 *  still needs (empty lines, missing documents). The reply when the model wrote none. */
export function stateLine(w: Workspace, apps: string[], _approvals: string[], lang: "en" | "zh", asked = 0): string {
  const zh = lang === "zh";
  const out: string[] = [];
  let pointed = false;
  for (const id of apps.slice(0, 4)) {
    const a = w.apps.find(x => x.id === id);
    if (!a) continue;
    const name = a.name[lang] || a.name.en;
    const card = w.approvals.some(x => x.app === id && x.kind === "file");
    const empty = a.fields.filter(f => !String(f.value ?? "").trim()).map(f => f.label[lang] || f.label.en);
    const docs = a.checklist.filter(c => c.state === "missing").map(c => c.label[lang] || c.label.en);
    if (card) { out.push(zh ? `${name}已提交给您批准。` : `The ${name} is up for your approval.`); continue; }
    const need = [...empty.slice(0, 4), ...docs.slice(0, 3)];
    // the fields under the reply ask for these themselves: the line says how many, once, for the first that needs any
    if (asked && need.length) { if (!pointed) out.push(zh ? `还需要您提供下面 ${asked} 项。` : `${asked === 1 ? "One thing" : `${asked} things`} from you, below.`); pointed = true; continue; }
    out.push(need.length ? (zh ? `${name}还需要：${need.join("；")}。` : `The ${name} still needs: ${need.join("; ")}.`) : (zh ? `${name}已填好。` : `The ${name} is filled in.`));
  }
  return out.join(zh ? "" : " ");
}
