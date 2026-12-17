/* Odelia's Tasks (src/taskBoard.ts, src/TasksPanel.tsx): the board Claude Duet's task list was copied into. What must
   hold: Important is Home's own list (one number everywhere); every open job is in exactly one place, and never
   dropped; a row under Can wait says there is nothing for the owner to do; Resolved holds finished jobs and answered
   conversations, newest first; search reads tasks and conversations; a routine is called failed only when the server's
   runs say so. Run inside npm run test:home, which renders the panel the way people see it. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppCtx } from "../src/ctx";
import { CollabCtx } from "../src/Comments";
import { TasksPanel } from "../src/TasksPanel";
import { SAMPLE_WS } from "../src/sample";
import { S, fmt, type Lang } from "../src/i18n";
import { todos } from "../src/doNext";
import { ideas } from "../src/ideas.ts";
import { reconcile, type Job, type Routine } from "../src/jobs";
import { daysFromNow } from "../src/time";
import type { ChatLine, Workspace } from "../src/model";
import { board, conversations, hitLine, matches, needCount, oneLine, routineState, rowTitle, scheduled, standing, type Row, type WatchRun } from "../src/taskBoard";
import { CHAT_KEEP, keepChat } from "../src/memory";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
const noop = () => undefined;
const B = (en: string, zh = en) => ({ en, zh });
const team = { me: { id: "me", name: "Me", role: "owner" }, people: [], hqShared: false, comments: [], assignments: [], notices: [], thread: () => [], openCount: () => 0,
  assigneeOf: () => undefined, post: async () => true, resolve: async () => undefined, assign: async () => undefined, mine: false, setMine: noop, isMine: () => false,
  forAgent: async () => [], updates: [], readAll: noop };

function render(ws: Workspace, lang: Lang, o: { queued?: { id: string; text: string }[]; view?: string } = {}): string {
  const ctx = new Proxy({
    lang, ws, busy: false, live: null, mode: "demo", queued: o.queued ?? [], updates: [], cloud: null, uploading: null, me: "you",
    t: (k: keyof typeof S, v?: Record<string, string | number>) => (v ? fmt(S[k][lang], v) : S[k][lang]),
    b: (x: { en: string; zh: string }) => x[lang],
  } as Record<string, unknown>, { get: (t, k: string) => (k in t ? t[k] : noop) });
  // the view the panel opens on is kept in the browser; a test says which
  const g = globalThis as { localStorage?: unknown }, had = g.localStorage;
  g.localStorage = { getItem: (k: string) => (k === "placetta-tasks-view" ? o.view ?? null : k === "placetta-tasks-shut" ? "[]" : null), setItem: noop };
  try { return renderToStaticMarkup(createElement(AppCtx.Provider, { value: ctx as never }, createElement(CollabCtx.Provider, { value: team as never }, createElement(TasksPanel)))); }
  finally { g.localStorage = had; }
}
const count = (h: string, re: RegExp) => (h.match(re) ?? []).length;
const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ");
const job = (id: string, status: Job["status"], done: number, of: number, extra: Partial<Job> = {}): Job => ({
  id, title: B("Job " + id), status, started: "2026-12-01T10:00:00Z", updated: "2026-12-02T10:00:00Z",
  steps: Array.from({ length: of }, (_, i) => ({ title: B("step " + (i + 1)), done: i < done })), ...extra });
const bare = (over: Partial<Workspace> = {}) => ({ ...SAMPLE_WS, apps: [], approvals: [], closed: [], deadlines: [], jobs: [], routines: [], stores: [], chats: {}, ...over }) as Workspace;

export function taskBoardTests(ok: Ok) {
  console.log("\n# Tasks: the board (Important, Can wait, Suggested, Resolved) and Scheduled");
  const today = daysFromNow(0), ws = reconcile(SAMPLE_WS);
  const list = todos(ws, today), bd = board(ws, today, { ideas: ideas(ws, today) });

  // one number: Home's list is Important, in Home's order
  ok(bd.important.length === list.length && needCount(ws, today) === list.length && list.length > 0, "Important is Home's own list: one count for what needs the owner", [bd.important.length, list.length]);
  ok(bd.important.every((r, i) => r.kind === "todo" && r.todo.key === list[i].key), "Important keeps Home's order: the first row is Home's Do this next");
  // every open job is in exactly one place, and none is dropped
  const open = (ws.jobs ?? []).filter(j => !j.parent && j.status !== "done" && j.status !== "stopped");
  const inWait = new Set(bd.wait.flatMap(r => (r.kind === "job" ? [r.job.id] : []))), inImportant = new Set(bd.important.flatMap(r => (r.kind === "todo" && r.job ? [r.job.id, ...(r.job.parent ? [r.job.parent] : [])] : [])));
  ok(open.length >= 3 && open.every(j => inWait.has(j.id) || inImportant.has(j.id)), "every open job is on the board: under Can wait, or as the thing the owner does next", open.filter(j => !inWait.has(j.id) && !inImportant.has(j.id)).map(j => j.id));
  ok(open.every(j => !(inWait.has(j.id) && bd.important.some(r => r.kind === "todo" && r.job?.id === j.id))), "a job the owner has to move is not also listed as moving without them");
  ok(bd.important.some(r => r.kind === "todo" && r.todo.kind === "approval" && r.job?.id === "job-cards"), "an approval is tied to the job it moves (the text to staff, to the food handler cards job)", bd.important.map(r => r.kind === "todo" && [r.todo.key, r.job?.id]));
  // Can wait says whose move it is
  ok(bd.wait.length > 0 && bd.wait.every(r => r.kind !== "job" || /Nothing for you to do\.$| needs? you\.$/.test(standing(ws, r.job).line.en)), "a job under Can wait ends \"Nothing for you to do.\" unless a store needs the owner", bd.wait.map(r => r.kind === "job" && standing(ws, r.job).line.en));
  ok(bd.wait.every(r => r.kind !== "job" || /您无需处理。$|需要您处理。$/.test(standing(ws, r.job).line.zh)), "and says so in Chinese");
  ok(bd.resolved.some(r => r.kind === "job" && r.job.id === "job-map") && bd.resolved.every(r => r.kind !== "job" || r.job.status === "done" || r.job.status === "stopped"), "Resolved holds the finished jobs, and only those");
  ok(bd.suggested.length > 0 && bd.suggested.every(r => r.kind === "idea"), "Suggested is what the records say is worth doing");

  // standing, for each state a job can be in
  const w0 = bare({ apps: [{ ...SAMPLE_WS.apps[0], id: "a1", agency: B("Santa Clara County", "圣克拉拉县"), status: "review" }] });
  const st = (j: Job, w: Workspace = w0) => standing(w, j).line.en;
  ok(st(job("r", "running", 2, 7)) === "Step 3 of 7. Odelia is working on it. Nothing for you to do.", "a running job says its step and that the owner does nothing", st(job("r", "running", 2, 7)));
  ok(st(job("q", "queued", 0, 3)) === "Waiting its turn. Nothing for you to do.", "a job in line says so");
  ok(st(job("t", "waiting", 3, 4, { on: "team" })) === "Step 4 of 4. With Placetta's team. Nothing for you to do.", "a job with Placetta's team says so", st(job("t", "waiting", 3, 4, { on: "team" })));
  ok(/^Step 4 of 4\. With (the agency|Santa Clara County)\. Nothing for you to do\.$/.test(st(job("a", "waiting", 3, 4, { on: "agency", apps: ["a1"] }))), "a job with the agency says so", st(job("a", "waiting", 3, 4, { on: "agency", apps: ["a1"] })));
  ok(st(job("d", "done", 2, 2)) === "Done and checked" && st(job("s", "stopped", 1, 2)) === "Stopped", "a finished job says done; a stopped one says stopped");
  ok(st(job("one", "running", 0, 1)) === "Odelia is working on it. Nothing for you to do.", "a job of one step names no step count");
  const kids = [job("k1", "done", 2, 2, { parent: "p" }), job("k2", "running", 1, 2, { parent: "p" })], par = job("p", "running", 1, 2, { children: ["k1", "k2"] });
  ok(standing(bare({ jobs: [par, ...kids] }), par).line.en === "1 of 2 stores done. Nothing for you to do.", "a job split across stores counts the stores done", standing(bare({ jobs: [par, ...kids] }), par).line.en);
  const need = [kids[0], job("k2", "waiting", 1, 2, { parent: "p", waiting: B("Your lease") })];
  ok(standing(bare({ jobs: [par, ...need] }), par).line.en === "1 of 2 stores done. One store needs you.", "and says when a store needs the owner", standing(bare({ jobs: [par, ...need] }), par).line.en);

  // a job the owner must move that no card covers is never lost: it becomes the thing to do
  const lone = bare({ jobs: [job("stuck", "waiting", 1, 3, { waiting: B("Tell me the opening date") }), job("go", "running", 1, 3)] });
  const lb = board(lone, today);
  ok(lb.important.length === 1 && lb.important[0].kind === "todo" && lb.important[0].job?.id === "stuck" && lb.wait.length === 1 && lb.wait[0].kind === "job" && lb.wait[0].job.id === "go", "a job waiting on the owner is Important; one that is moving is Can wait", [lb.important.map(r => r.key), lb.wait.map(r => r.key)]);
  const qb = board(lone, today, { queued: [{ id: "q1", text: "Renew the sign permit" }] });
  ok(qb.wait.some(r => r.kind === "queued" && r.text === "Renew the sign permit"), "what was asked while she was busy waits under Can wait");

  // conversations: one sitting is one conversation, named by its first question
  const at = (min: number) => new Date(Date.parse("2026-12-10T09:00:00Z") + min * 60_000).toISOString();
  const lines: ChatLine[] = [
    { at: at(0), role: "you", text: "What's still missing for the plan check?" }, { at: at(0), role: "agent", text: "Two files: the floor plan and the equipment list." },
    { at: at(6), role: "you", text: "Can my contractor send them?" }, { at: at(6), role: "agent", text: "Yes. Ask them to email the files." },
    { at: at(200), role: "you", text: "营业税证书批下来了吗？" }, { at: at(200), role: "agent", text: "还没有。圣何塞市仍显示审核中。" },
    { at: at(400), role: "agent", text: "The county approved the plan check this morning." },
  ];
  const cs = conversations(lines);
  ok(cs.length === 3 && cs[2].turns.length === 2 && cs[2].title === "What's still missing for the plan check?", "turns within the hour are one conversation, named by its first question", cs.map(c => [c.title, c.turns.length]));
  ok(cs[0].turns[0].you === "" && cs[0].turns[0].agent.startsWith("The county approved") && cs[0].title.startsWith("The county approved"), "a line of hers with no question before it is kept, never dropped");
  ok(cs[0].at > cs[1].at && cs[1].at > cs[2].at, "newest conversation first");
  ok(conversations(undefined).length === 0 && conversations([{ at: at(0), role: "you", text: "   " }]).length === 0, "no chats, or an empty line, is no conversation");
  ok(oneLine("a".repeat(200), 90).length <= 91 && oneLine("Get the floor plan  and\nthe equipment list", 90) === "Get the floor plan and the equipment list", "a long title is cut to one line, a short one kept whole");
  const cb = board(lone, today, { chats: lines });
  ok(cb.resolved.filter(r => r.kind === "chat").length === 3, "each past conversation is a row under Resolved");
  const mixed = board(bare({ jobs: [job("old", "done", 2, 2, { updated: at(100) })] }), today, { chats: lines }).resolved;
  ok(mixed.map(r => r.kind).join() === "chat,chat,job,chat", "Resolved runs newest first, jobs and conversations together", mixed.map(r => r.kind));

  // what is kept as a past chat, and what never is (2026-12-15: a chat marked "don't remember this chat" was kept)
  const k1 = keepChat(undefined, "u1", "Do we have our EIN yet?", "Yes. The IRS issued it.", at(0));
  ok(k1?.u1.length === 2 && k1.u1[0].role === "you" && k1.u1[1].role === "agent" && k1.u1[0].at === k1.u1[1].at, "an exchange is kept as the question and its answer, under the person who asked");
  ok(keepChat(k1, "u1", "And the seller's permit?", "It is in.", at(5), { temp: true }) === k1, "a chat marked \"don't remember this chat\" is kept nowhere: the record is the same object");
  ok(keepChat(k1, "u2", "Mine", "Yours", at(6))?.u1 === k1!.u1 && keepChat(k1, "u2", "Mine", "Yours", at(6))?.u2.length === 2, "one person's chat never lands under another's");
  ok(keepChat(k1, "u1", "  ", "x", at(7)) === k1 && keepChat(k1, "u1", "x", "", at(7)) === k1 && keepChat(k1, "", "x", "y", at(7)) === k1, "nothing said, nothing answered or nobody asking keeps nothing");
  let many = k1; for (let i = 0; i < CHAT_KEEP; i++) many = keepChat(many, "u1", "q" + i, "a".repeat(5000), at(10 + i));
  ok(many!.u1.length === CHAT_KEEP && many!.u1[many!.u1.length - 1].text.length === 2000 && many!.u1[0].text !== "Do we have our EIN yet?", "past chats keep the latest lines, each cut to its limit");
  ok(conversations(keepChat(k1, "u1", "And the seller's permit?", "It is in.", at(5))!.u1).length === 1, "what is kept reads back as a conversation");

  // search: tasks and conversations, in either language
  const find = (q: string) => board(ws, today, { chats: lines, ideas: ideas(ws, today), q });
  const hits = (q: string) => Object.values(find(q)).flat() as Row[];
  ok(hits("plan check").some(r => r.kind === "chat") && hits("plan check").some(r => r.kind === "todo"), "a search finds the conversation and the task that name it", hits("plan check").map(r => rowTitle(r).en));
  ok(hits("证书").some(r => r.kind === "chat"), "a Chinese phrase finds the conversation that holds it");
  ok(hits("zzzz no such thing").length === 0 && hits("  ").length === Object.values(board(ws, today, { chats: lines, ideas: ideas(ws, today) })).flat().length, "words nothing holds find nothing; an empty search keeps everything");
  ok(hitLine(cs[2], "contractor") === "Yes. Ask them to email the files." || hitLine(cs[2], "equipment").includes("equipment list"), "a conversation's hit shows her answer, not the question again", [hitLine(cs[2], "contractor"), hitLine(cs[2], "equipment")]);
  ok(hitLine(cs[2], "missing") === "Two files: the floor plan and the equipment list.", "when only the question matched, the row shows what she answered", hitLine(cs[2], "missing"));
  const row = bd.important[0];
  ok(matches(row, rowTitle(row).en.split(" ")[0]) && !matches(row, "qqqqqq"), "a row matches a word of its own title, and not a word it doesn't hold");

  // the store filter
  const sj = board(ws, today, { ideas: ideas(ws, today), store: "sanjose" });
  const ofStore = (r: Row, id: string) => "store" in r && (r.store === id || (r.kind === "job" && !!r.also?.includes(id)));
  ok(sj.important.length > 0 && [...sj.important, ...sj.wait, ...sj.resolved].every(r => ofStore(r, "sanjose")) && sj.suggested.length === 0, "one store's filter keeps only that store's rows", [...sj.important, ...sj.wait, ...sj.resolved].map(r => "store" in r && r.store));
  const fl = board(ws, today, { store: "flushing" });
  ok(fl.wait.some(r => r.kind === "job" && r.job.id === "job-ready") && fl.important.length === 0, "a job split across stores shows under each store it has a part in", [fl.wait.map(r => r.key), fl.important.map(r => r.key)]);

  // Scheduled: a failure is said only when the server's runs say so
  const mon = (d: string) => new Date(d + "T12:00:00Z").getUTCDay();
  const day0 = "2026-12-16";   // a Wednesday
  const rt = (over: Partial<Routine> = {}): Routine => ({ id: "rt", title: B("Check every filing"), prompt: "Check each filing.", every: "weekly", day: 1, from: "2026-11-01", created: "2026-11-01T10:00:00Z", ...over });
  const run = (day: string, status = "done", prompt = "Check each filing."): WatchRun => ({ prompt, status, created_at: day + "T15:00:00Z" });
  ok(mon("2026-12-14") === 1, "the test's Monday is a Monday");
  const rs = (r: Routine, runs: WatchRun[] | null, utc = day0) => routineState(r, day0, runs, utc);
  ok(rs(rt(), null).failed === undefined && rs(rt(), null).next === "2026-12-21", "with no runs to read (the sample, or offline), nothing is called a failure", rs(rt(), null));
  ok(rs(rt(), [run("2026-12-14")]).failed === undefined && rs(rt(), [run("2026-12-14")]).last === "2026-12-14", "a run on its day: no failure, and the day it last ran");
  ok(rs(rt(), [run("2026-12-07")]).failed?.why === "start" && rs(rt(), [run("2026-12-07")]).failed?.day === "2026-12-14", "a day it was due with no run: couldn't start", rs(rt(), [run("2026-12-07")]));
  ok(rs(rt(), [run("2026-12-07")], "2026-12-14").failed === undefined, "on the day itself, by the server's clock, it is not yet missed");
  ok(rs(rt(), [run("2026-12-07")], "2026-12-15").failed?.day === "2026-12-14", "the day after, it is");
  ok(rs(rt(), [run("2026-12-14", "failed")]).failed?.why === "finish", "a run that began and failed: couldn't finish");
  ok(rs(rt({ last: "2026-12-15" }), [run("2026-12-14", "failed")]).failed === undefined, "run again by hand after a failure: no longer failed");
  ok(rs(rt({ last: "2026-12-14" }), []).failed === undefined && rs(rt({ last: "2026-12-13" }), []).failed === undefined, "run by hand on its day (the person's own date, a day either side) counts as run");
  ok(rs(rt(), [run("2026-12-14", "done", "Some other routine's words")]).failed?.why === "start", "another routine's run is not this one's");
  ok(rs(rt({ paused: true }), []).failed === undefined && rs(rt({ paused: true }), []).next === null, "a paused routine has no next run and is never called missed");
  ok(rs(rt({ from: "2026-12-15" }), []).failed === undefined, "a routine that may first run this week has missed nothing");
  ok(rs(rt({ every: "daily", day: undefined, created: "2026-12-15T13:00:00Z" }), []).failed === undefined, "a routine set up yesterday, after the server's daily start, has missed nothing");
  ok(rs(rt({ every: "daily", day: undefined }), [run("2026-12-14")]).failed?.day === "2026-12-15", "a daily routine with no run yesterday: couldn't start", rs(rt({ every: "daily", day: undefined }), [run("2026-12-14")]));
  ok(rs(rt({ every: "daily", day: undefined }), [run("2026-12-15")]).failed === undefined, "a daily routine that ran yesterday is fine");
  const rows = [{ r: rt({ id: "a" }), s: { next: "2026-12-21" } }, { r: rt({ id: "b" }), s: { next: "2026-12-28", failed: { why: "start" as const, day: "2026-12-14" } } }, { r: rt({ id: "c", paused: true }), s: { next: null, last: "2026-12-01" } }, { r: rt({ id: "d" }), s: { next: "2026-12-17" } }];
  const sc = scheduled(rows);
  ok(sc.running.map(x => x.r.id).join() === "b,d,a" && sc.idle.map(x => x.r.id).join() === "c", "Scheduled: a failure first, then soonest; a paused one under Not running", [sc.running.map(x => x.r.id), sc.idle.map(x => x.r.id)]);

  // the panel as people see it
  for (const lang of ["en", "zh"] as Lang[]) {
    const h = render(ws, lang), t = text(h);
    const L = (en: string, zh: string) => (lang === "zh" ? zh : en);
    ok(h.includes(L("Add a task and Odelia starts on it", "添加任务，Odelia 立即开始")), `${lang}: one line hands Odelia a task`);
    ok([L("Important", "重要"), L("Can wait", "可以等"), L("Suggested", "建议"), L("Resolved", "已解决")].every(n => count(h, new RegExp(`<h2 class="tk-gh">(<button[^>]*>)?<span>${n}</span>`, "g")) === 1), `${lang}: the four groups, each once`);
    ok(count(h, /class="tk-row tk-todo/g) === list.length, `${lang}: Important shows Home's ${list.length} rows`, count(h, /class="tk-row tk-todo/g));
    const need = h.slice(h.indexOf("tk-g-important"), h.indexOf("tk-g-wait"));
    ok(count(need, /<li class="tk-row/g) === count(need, /class="tk-act"/g), `${lang}: every row that needs the owner has its one button`, [count(need, /<li class="tk-row/g), count(need, /class="tk-act"/g)]);
    const wait = h.slice(h.indexOf("tk-g-wait"), h.indexOf("tk-g-suggested"));
    ok(count(wait, /class="tk-act"/g) === 0 && wait.includes(L("Nothing for you to do.", "您无需处理。")), `${lang}: nothing under Can wait asks the owner for anything`);
    ok(text(h.slice(h.indexOf("tk-g-resolved"))).includes(L("Answered", "已回答")), `${lang}: Resolved lists the answered conversations`);
    ok(!/[·•—]/.test(t), `${lang}: no dot separators or em dashes in what the owner reads`, t.match(/.{0,30}[·•—].{0,30}/)?.[0]);
    // a row once carried a bare "job" and took the plan card's box; a row's classes are the panel's own (tk-), or a state
    const odd = [...h.matchAll(/<li class="(tk-row[^"]*)"/g)].flatMap(m => m[1].split(" ")).filter(c => !/^(tk-[\w-]+|on|need|bad)$/.test(c));
    ok(odd.length === 0, `${lang}: a row's class names are the panel's own, never a name another component styles`, odd);
    const q = render(ws, lang, { queued: [{ id: "q1", text: "Renew the sign permit" }] });
    ok(q.includes("Renew the sign permit") && q.includes(L("Up next.", "排队中。")), `${lang}: a task added while she is busy shows as up next`);
    const s = render(ws, lang, { view: "scheduled" }), ts = text(s);
    ok(ts.includes(L("Not running", "未运行")) && count(s, /class="tk-row tk-routine/g) === (ws.routines ?? []).length, `${lang}: Scheduled lists every routine, the paused one under Not running`, count(s, /class="tk-row tk-routine/g));
    ok(!ts.includes(L("Couldn't", "未能")), `${lang}: the sample, with no server runs to read, calls nothing a failure`);
    const sg = render(ws, lang, { view: "suggested" });
    ok(count(sg, /class="tk-row tk-idea/g) === bd.suggested.length && count(sg, /class="tk-row tk-starter/g) === 9, `${lang}: Suggested lists her offers, then three jobs she knows and six for the rest of a store's life`, [count(sg, /class="tk-row tk-idea/g), count(sg, /class="tk-row tk-starter/g)]);
  }
  // a Latin name inside a Chinese sentence takes a space each side ("提醒 Marco D. 续期"), as the rest of the app sets
  // one: the Suggested rows once read "提醒Marco D.续期"
  const tight = ideas(ws, today).flatMap(i => [i.title.zh, i.why.zh, i.ask.zh]).filter(x => /[\u4e00-\u9fff][A-Za-z]|[A-Za-z.][\u4e00-\u9fff]/.test(x));
  ok(tight.length === 0, "zh: a suggestion sets a Latin name off with a space each side", tight);
  // nothing needs the owner: the calm card, and no count
  const calm = render(bare({ jobs: [job("go", "running", 1, 3)] }), "en");
  ok(calm.includes("Nothing needs you") && calm.includes("Odelia is on the other 1.") && !/<span>Important<\/span><em>/.test(calm), "with nothing waiting on the owner, Important says so and shows no count", text(calm).slice(0, 300));
}
