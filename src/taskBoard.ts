/* The Tasks panel's board (src/TasksPanel.tsx): everything Odelia has for this business, in the four groups Claude Duet's
   task list uses (the founder, Dec 15: "build it exactly like claude duet so its easier to navigate and look back on
   conversations and tasks"):

     Important   what needs the owner. The same list, in the same order, as Home's "Do this next" (src/doNext.ts todos),
                 so Home, the tab's count and this group always say one number.
     Can wait    work that is moving without the owner: Odelia is on it, it is with the agency or Placetta's team, or it
                 waits its turn. Every row ends "Nothing for you to do."
     Suggested   work nobody asked for yet that the records say is worth doing (src/ideas.ts), each with Start.
     Resolved    finished jobs and answered conversations, newest first: what was asked, and what came of it.

   One thing is not copied. Duet moves an older task that needs you down to Can wait; here an approval that has waited
   three weeks is more urgent, not less (two fee questions once sat 22 days for a tap), so what needs the owner never
   leaves Important.

   Scheduled is the routines (src/jobs.ts): when each runs next, when it last ran, and a run that could not start or
   finish said in red; paused ones sit under Not running.

   Pure, so the panel, the tab's count and scripts/task-board-test.ts read the same board. */
import { B, type Bi } from "./bi";
import type { Application, Approval, ChatLine, Deadline, Store } from "./model";
import { awayWait, family, nextAction, nextRun, progress, proven, runsOn, storeOf, type Job, type Routine } from "./jobs";
import { headline, todos, type Todo } from "./doNext";
import type { Idea } from "./ideas.ts";

type Ws = { apps: Application[]; approvals: Approval[]; closed: Approval[]; deadlines: Deadline[]; jobs?: Job[]; stores?: Store[]; routines?: Routine[] };

export type Group = "important" | "wait" | "suggested" | "resolved";
export const GROUPS: Group[] = ["important", "wait", "suggested", "resolved"];
export const GROUP_NAME: Record<Group, Bi> = {
  important: B("Important", "重要"), wait: B("Can wait", "可以等"), suggested: B("Suggested", "建议"), resolved: B("Resolved", "已解决"),
};

/** One exchange: what the person said, and what Odelia answered. */
export type Turn = { at: string; you: string; agent: string };
/** A past conversation: the turns of one sitting, named by the first thing the person said. */
export type Conversation = { id: string; at: string; title: string; turns: Turn[] };

export type Row =
  | { key: string; group: "important"; kind: "todo"; todo: Todo; job?: Job; store?: string }
  | { key: string; group: "wait" | "resolved"; kind: "job"; job: Job; store?: string; also?: string[] }
  | { key: string; group: "wait"; kind: "queued"; id: string; text: string }
  | { key: string; group: "suggested"; kind: "idea"; idea: Idea }
  | { key: string; group: "resolved"; kind: "chat"; chat: Conversation };
export type Board = Record<Group, Row[]>;

const open = (j: Job) => j.status !== "done" && j.status !== "stopped";
/** An hour of quiet ends a sitting: the next thing said starts a new conversation. */
export const SITTING_MIN = 60;

/** Past chats as conversations, newest first. The lines come as the app keeps them (model.ts ChatLine): what the person
 *  said, then what Odelia answered, oldest first. A line of Odelia's with nothing said before it is kept as a turn of
 *  its own, so nothing she wrote is lost. */
export function conversations(lines: ChatLine[] | undefined, gapMin = SITTING_MIN): Conversation[] {
  const turns: Turn[] = [];
  for (const l of lines ?? []) {
    if (!l || typeof l.text !== "string" || !l.text.trim()) continue;
    const last = turns[turns.length - 1];
    if (l.role === "you") turns.push({ at: l.at, you: l.text, agent: "" });
    else if (last && !last.agent) last.agent = l.text;
    else turns.push({ at: l.at, you: "", agent: l.text });
  }
  const out: Conversation[] = [];
  for (const t of turns) {
    const cur = out[out.length - 1], prev = cur?.turns[cur.turns.length - 1];
    const gap = prev ? (Date.parse(t.at) - Date.parse(prev.at)) / 60_000 : Infinity;
    if (cur && gap >= 0 && gap < gapMin) cur.turns.push(t);
    else out.push({ id: "c-" + t.at, at: t.at, title: "", turns: [t] });
  }
  for (const c of out) {
    const first = c.turns.find(t => t.you)?.you ?? c.turns[0].agent;
    c.title = oneLine(first, 90);
    c.at = c.turns[c.turns.length - 1].at;
  }
  return out.reverse();
}

/** A text as one line of at most n characters, cut at a word where it can be. */
export function oneLine(s: string, n: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n), sp = cut.lastIndexOf(" ");
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,.;:，。；：、]+$/, "") + "…";
}

/** The store a to-do is for: its job's store, or the store its application belongs to. */
function storeOfTodo(stores: Store[] | undefined, x: Todo, job?: Job): string | undefined {
  if (job) { const s = storeOf(stores, job); if (s) return s.id; }
  const app = x.kind === "doc" ? x.app.id : x.kind === "approval" ? x.app?.id ?? x.a.app : x.app?.id;
  return app ? (stores ?? []).find(s => s.apps?.includes(app))?.id : undefined;
}

/** The open job a to-do belongs to, when there is one: the job itself, the job whose next step is that approval, or
 *  the job waiting on that application's documents. */
function jobOfTodo(ws: Ws, x: Todo, acts: Map<string, ReturnType<typeof nextAction>>): Job | undefined {
  if (x.kind === "job") return x.job;
  const jobs = (ws.jobs ?? []).filter(open);
  for (const j of jobs) {
    const act = acts.get(j.id);
    if (!act || act.who !== "you") continue;
    if (x.kind === "approval" && act.kind === "approve" && act.id === x.a.id) return j;
    if (x.kind === "approval" && x.a.app && (act.kind === "upload" || act.kind === "answer") && act.app === x.a.app) return j;
    if (x.kind === "doc" && act.kind === "upload" && act.app === x.app.id) return j;
  }
  return undefined;
}

/** Everything on the board. queued: what was asked while Odelia was busy. chats: this person's own past chats.
 *  store: keep one store's rows ("" keeps the rows that belong to no store). q: keep what matches these words. */
export function board(ws: Ws, today: string, o: { queued?: { id: string; text: string }[]; ideas?: Idea[]; chats?: ChatLine[]; store?: string; q?: string } = {}): Board {
  const jobs = ws.jobs ?? [], stores = ws.stores;
  const acts = new Map(jobs.filter(open).map(j => [j.id, nextAction(ws, j)] as const));
  const list = todos(ws, today);
  const important: Row[] = list.map(x => { const job = jobOfTodo(ws, x, acts); return { key: x.key, group: "important" as const, kind: "todo" as const, todo: x, ...(job ? { job } : {}), store: storeOfTodo(stores, x, job) }; });
  // a job whose next move is the owner's is already above, as the thing to do; it is not also "moving without you"
  const mine = new Set(important.flatMap(r => (r.kind === "todo" && r.job ? [r.job.id] : [])));
  const needsOwner = (j: Job) => mine.has(j.id) || acts.get(j.id)?.who === "you" || (j.status === "waiting" && !awayWait(j) && !j.children?.length);
  const top = jobs.filter(j => !j.parent);
  // a job split across stores belongs to each store it has a part in: one store's filter keeps it
  const parts = (j: Job) => { const ids = (j.children ?? []).map(id => jobs.find(k => k.id === id)).flatMap(k => (k ? [storeOf(stores, k)?.id] : [])).filter((x): x is string => !!x); return ids.length ? { also: ids } : {}; };
  const rank = (j: Job) => (j.status === "running" ? 0 : awayWait(j) ? 1 : j.status === "queued" ? 3 : 2);
  const wait: Row[] = [
    ...top.filter(j => open(j) && !needsOwner(j)).sort((a, b) => rank(a) - rank(b) || b.updated.localeCompare(a.updated))
      .map(j => ({ key: "j:" + j.id, group: "wait" as const, kind: "job" as const, job: j, store: storeOf(stores, j)?.id, ...parts(j) })),
    ...(o.queued ?? []).map(q => ({ key: "q:" + q.id, group: "wait" as const, kind: "queued" as const, id: q.id, text: q.text })),
  ];
  // an open job the owner has to move that no to-do covers (it should not happen; if it does, it is never dropped)
  for (const j of top.filter(j => open(j) && needsOwner(j) && !mine.has(j.id) && !(j.children ?? []).some(id => mine.has(id)))) {
    if (j.children?.length) wait.unshift({ key: "j:" + j.id, group: "wait", kind: "job", job: j, store: storeOf(stores, j)?.id, ...parts(j) });
    else important.push({ key: "j:" + j.id, group: "important", kind: "todo", todo: { key: "j:" + j.id, kind: "job", job: j, blocks: false }, job: j, store: storeOf(stores, j)?.id });
  }
  const suggested: Row[] = (o.ideas ?? []).map(idea => ({ key: "i:" + idea.id, group: "suggested" as const, kind: "idea" as const, idea }));
  const resolved: Row[] = [
    ...top.filter(j => !open(j)).map(j => ({ key: "j:" + j.id, group: "resolved" as const, kind: "job" as const, job: j, store: storeOf(stores, j)?.id, ...parts(j), at: j.updated })),
    ...conversations(o.chats).map(chat => ({ key: chat.id, group: "resolved" as const, kind: "chat" as const, chat, at: chat.at })),
  ].sort((a, b) => b.at.localeCompare(a.at)).map(({ at: _at, ...r }) => r as Row);
  const all: Board = { important, wait, suggested, resolved };
  const keep = (r: Row) => (o.store === undefined || ("store" in r ? (r.store ?? "") === o.store || (r.kind === "job" && !!o.store && !!r.also?.includes(o.store)) : false)) && (!o.q || matches(r, o.q));
  return o.store === undefined && !o.q ? all : { important: important.filter(keep), wait: wait.filter(keep), suggested: suggested.filter(keep), resolved: resolved.filter(keep) };
}

/** How many things need the owner: Home's number, the tab's count, and Important's. */
export const needCount = (ws: Ws, today: string) => todos(ws, today).length;

/** A row's title, in the reader's two languages. */
export function rowTitle(r: Row): Bi {
  if (r.kind === "todo") return headline(r.todo);
  if (r.kind === "job") return r.job.title;
  if (r.kind === "queued") return B(r.text, r.text);
  if (r.kind === "idea") return r.idea.title;
  return B(r.chat.title, r.chat.title);
}

/** Everything a row says, for search: its title in both languages, what it waits on, its steps, and (a conversation)
 *  every line of it. */
function haystack(r: Row): string {
  const t = rowTitle(r), parts = [t.en, t.zh];
  const job = r.kind === "job" ? r.job : r.kind === "todo" ? r.job : undefined;
  if (job) parts.push(job.title.en, job.title.zh, job.waiting?.en ?? "", job.waiting?.zh ?? "", ...job.steps.flatMap(s => [s.title.en, s.title.zh]));
  if (r.kind === "idea") parts.push(r.idea.why.en, r.idea.why.zh);
  if (r.kind === "chat") for (const x of r.chat.turns) parts.push(x.you, x.agent);
  return parts.join("\n").toLowerCase();
}
/** Every word of the search is somewhere in the row (Chinese has no spaces: the whole phrase is one word). */
export function matches(r: Row, q: string): boolean {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const h = haystack(r);
  return words.every(w => h.includes(w));
}
/** The line of a conversation that answers a search, for the row's second line. Her answer comes first (the row's
 *  title is already the question): the sentence of hers that holds a word of the search, or, when only the question
 *  matched, the start of what she answered. */
export function hitLine(c: Conversation, q: string): string {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const at = (s: string) => { const low = s.toLowerCase(); return words.map(w => low.indexOf(w)).filter(n => n >= 0).sort((a, b) => a - b)[0]; };
  const cut = (s: string, i: number) => oneLine((i > 40 ? "…" : "") + s.slice(Math.max(0, i - 40)), 110);
  for (const t of c.turns) { const i = at(t.agent); if (i !== undefined) return cut(t.agent, i); }
  for (const t of c.turns) {
    const i = at(t.you);
    if (i !== undefined) return t.agent ? oneLine(t.agent, 110) : t.you === c.title ? "" : cut(t.you, i);
  }
  return "";
}

/** Where a job stands, said so nobody has to guess whose move it is ("Step 3 of 7. With the county. Nothing for you
 *  to do."). For the rows under Can wait and Resolved. */
export function standing(ws: Ws, job: Job): { key: "working" | "agency" | "team" | "queued" | "stores" | "done" | "unchecked" | "stopped" | "you"; line: Bi } {
  const p = progress(job), n = Math.min(p.done + 1, Math.max(p.all, 1));
  const step = p.all > 1 ? B(`Step ${n} of ${p.all}. `, `第 ${n}/${p.all} 步。`) : B("", "");
  const none = B("Nothing for you to do.", "您无需处理。");
  const say = (key: ReturnType<typeof standing>["key"], en: string, zh: string, tail = true) => ({ key, line: B(`${step.en}${en}${tail ? " " + none.en : ""}`, `${step.zh}${zh}${tail ? none.zh : ""}`) });
  if (job.status === "done") return { key: proven(job) ? "done" : "unchecked", line: proven(job) ? B("Done and checked", "已完成并通过检查") : B("Done, not checked yet", "已完成，待检查") };
  if (job.status === "stopped") return { key: "stopped", line: B("Stopped", "已停止") };
  if (job.children?.length) {
    const f = family(ws, job);
    const of = B(`${f.done} of ${f.all} stores done.`, `${f.all} 家门店已完成 ${f.done} 家。`);
    return f.needs ? { key: "you", line: B(`${of.en} ${f.needs === 1 ? "One store needs" : `${f.needs} stores need`} you.`, `${of.zh}${f.needs} 家门店需要您处理。`) }
      : { key: "stores", line: B(`${of.en} ${none.en}`, `${of.zh}${none.zh}`) };
  }
  if (job.status === "queued") return { key: "queued", line: B(`Waiting its turn. ${none.en}`, `排队中。${none.zh}`) };
  if (awayWait(job)) {
    if (job.on === "team") return say("team", "With Placetta's team.", "快哉团队办理中。");
    const act = nextAction(ws, job), app = act && "app" in act ? ws.apps.find(a => a.id === act.app) : undefined;
    const ag = app?.agency;
    return ag ? say("agency", `With ${ag.en}.`, `${ag.zh}办理中。`) : say("agency", "With the agency.", "机构办理中。");
  }
  if (job.status === "waiting") return say("you", "Odelia stopped here.", "Odelia 停在这一步。", false);
  return say("working", "Odelia is working on it.", "Odelia 正在处理。");
}

/* ------------------------------------------------------------------ Scheduled */

/** A background run as the app can read it (agent_runs, kind "watch"): the instructions it ran, how it ended, when. */
export type WatchRun = { prompt: string; status: string; created_at: string; error?: string | null };
export type RoutineState = {
  next: string | null;                    // the next day it runs, or null when paused
  last?: string;                          // the day it last ran
  /** start: a day it was due and no run began; finish: its last run began and failed. Only said when the server's
   *  runs were read: with no runs to read (the sample, or offline) nothing is called a failure. */
  failed?: { why: "start" | "finish"; day: string };
};

const DAYMS = 864e5;
const dayOf = (iso: string) => iso.slice(0, 10);
const addDays = (d: string, n: number) => new Date(Date.parse(d + "T12:00:00Z") + n * DAYMS).toISOString().slice(0, 10);

/** Where a routine stands. runs: the workspace's background runs, or null when they could not be read. A routine's own
 *  runs are the ones that ran its instructions, word for word.
 *  The server starts routines once a day by its own clock (UTC, supabase/functions/monitor), so a day it was due is
 *  read in UTC: "Couldn't start" is said once that UTC day is over and no run began on it. The day after a routine was
 *  set up is the first day it can have missed, and a day it was run by hand counts as run (that day is the person's
 *  own date, so the day either side of it counts too). utc: today by the server's clock. */
export function routineState(r: Routine, today: string, runs: WatchRun[] | null, utc = new Date().toISOString().slice(0, 10)): RoutineState {
  const next = nextRun(r, today);
  if (!runs) return { next, ...(r.last ? { last: r.last } : {}) };
  const mine = runs.filter(x => x.prompt === r.prompt).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const ran = mine[0], ranDay = ran ? dayOf(ran.created_at) : undefined;
  const last = [r.last, ranDay].filter((d): d is string => !!d).sort().pop();
  if (ran && ran.status === "failed" && (!r.last || r.last <= ranDay!)) return { next, last, failed: { why: "finish", day: ranDay! } };
  if (!r.paused) {
    const since = [r.from, addDays(dayOf(r.created), 1)].sort().pop()!;
    const byHand = (d: string) => !!r.last && Math.abs(Date.parse(r.last + "T12:00:00Z") - Date.parse(d + "T12:00:00Z")) <= DAYMS;
    // the latest day it was due that is over
    for (let d = addDays(utc, -1), i = 0; i < 35 && d >= since; d = addDays(d, -1), i++) {
      if (!runsOn(r, d)) continue;
      if (!mine.some(x => dayOf(x.created_at) === d) && !byHand(d)) return { next, ...(last ? { last } : {}), failed: { why: "start", day: d } };
      break;
    }
  }
  return { next, ...(last ? { last } : {}) };
}

/** Scheduled, in two lists: what runs (soonest first, a failure before the rest), and what does not (paused). */
export function scheduled<T extends { r: Routine; s: RoutineState }>(rows: T[]): { running: T[]; idle: T[] } {
  const running = rows.filter(x => !x.r.paused).sort((a, b) => Number(!!b.s.failed) - Number(!!a.s.failed) || (a.s.next ?? "9").localeCompare(b.s.next ?? "9") || a.r.id.localeCompare(b.r.id));
  const idle = rows.filter(x => x.r.paused).sort((a, b) => (b.s.last ?? "").localeCompare(a.s.last ?? "") || a.r.id.localeCompare(b.r.id));
  return { running, idle };
}
