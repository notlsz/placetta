/* A run cut off anywhere and carried on by a fresh instance ends as if nobody had cut it. Supabase stops an instance of a
   function at 2 seconds of processor time, and a new customer's first request ("we're opening a milk tea shop at ...")
   fills more forms than that has room for: every fresh instance used to start again from the first one, and after a few
   the person read "The agent stopped responding" (Houston and Seattle, docs/LESSONS.md, 2026-12-24).
   Here the run loop itself (runRounds, src/serverRun.ts) works a request through instances that keep and lose what
   agent-run's do: changes wait in memory until a round lands, and one that leaves hands on the newest state it was
   given (savable) with the changes up to it. It leaves at every event there is, one run for each; then every instance of
   a run leaves after its second event, its third, and so on. Each time the workspace, the reply and the number of tools
   run are those of the uncut run: nothing lost, nothing done twice, and the model asked again only when it was cut off
   in the middle of its answer.
   npm run test:handover. The same on Supabase's own runtime, with real limits: npm run test:cpu. */
import { readFileSync } from "node:fs";
import { answersHash } from "../src/forms/versions";
import type { Workspace } from "../src/model";
import { runRounds, startState, type RunState, type Send } from "../src/serverRun";
import { breath, heavy, heavyRoom, holdBreath } from "../src/breath";
import { normalizeState } from "../src/core";
import type { Block, Services } from "../src/live";

let failed = 0, passed = 0;
const ok = (cond: unknown, m: string, detail?: unknown) => { if (cond) { passed++; console.log("ok  ", m); } else { failed++; console.error("FAIL", m, detail === undefined ? "" : JSON.stringify(detail).slice(0, 900)); } };
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

type Turn = { content: Block[]; stop_reason: string };
/** The model as a function of the conversation it is sent, so any instance gets the same answer at the same point. */
type Model = (turn: number, results: (tool: string) => Record<string, any>[]) => Turn;
const uses = (turn: number, ...calls: [string, Record<string, unknown>][]): Turn => ({ content: calls.map(([name, input], k) => ({ type: "tool_use", id: `toolu_${turn}_${k}`, name, input })), stop_reason: "tool_use" });
const says = (text: string): Turn => ({ content: [{ type: "text", text }], stop_reason: "end_turn" });

/** What outlives an instance: the workspace and the run's state as last saved. */
type Kept = { w: Workspace; state: RunState };
type Left = { reply?: { text: { en: string }[]; approvals?: string[]; forms?: { app: string; version: number }[] }; events: number; asked: number };
const GONE = "this instance is gone";

/** One instance: it works the run from what is kept, and leaves at its `cut`-th event (Infinity: never). */
async function instance(kept: Kept, model: Model, cut: number): Promise<Left> {
  let w = copy(kept.w), events = 0, asked = 0, gone = false;
  type Patch = (w: Workspace) => Workspace;
  const pending: Patch[] = [], stop = new AbortController();
  let rest: { state: RunState; patches: number } | null = null;
  const save = (n: number, state: RunState) => { kept.w = copy(pending.slice(0, n).reduce((x, p) => p(x), kept.w)); kept.state = copy(state); };
  const event = () => {
    if (gone) throw new Error(GONE);
    if (++events < cut) return;
    gone = true; if (rest) save(rest.patches, rest.state);
    stop.abort(); throw new Error(GONE);
  };
  const send: Send = async (body) => {
    await new Promise((r) => setTimeout(r, 0));   // the last round lands while the model writes (agent-run waits for it)
    asked++; event();
    const messages = body.messages as { role: string; content: unknown }[], names = new Map<string, string>(), out: [string, Record<string, any>][] = [];
    for (const m of messages) if (Array.isArray(m.content)) for (const b of m.content as Record<string, any>[]) {
      if (b.type === "tool_use") names.set(b.id, b.name);
      if (b.type === "tool_result") { let v = {}; try { v = JSON.parse(String(b.content)); } catch { /* an error's words */ } out.push([names.get(b.tool_use_id) ?? "?", v]); }
    }
    return model(messages.filter((m) => m.role === "assistant").length, (tool) => out.filter(([n]) => n === tool).map(([, v]) => v)) as never;
  };
  const files = new Map<string, File>();
  const svc = { filings: () => [], connected: () => [], me: "u1", async saveFile(f: File) { const path = `ws/${f.name}`; files.set(path, f); return { path }; },
    async formPdf(file: string) { return new Uint8Array(readFileSync(`public/forms/${file.split("/").pop()}`)); } } as unknown as Services;
  try {
    const out = await runRounds({
      state: copy(kept.state), ws: () => w, lang: "en", deep: false, account: true, svc, signal: stop.signal, until: Date.now() + 600_000, research: false, runId: "run-1",
      apply: (p) => { event(); w = p(w); pending.push(p); }, step: () => undefined, send,
      round: async (state) => { event(); save(pending.length, state); pending.length = 0; rest = null; },
      savable: (state) => { rest = { state: copy(state), patches: pending.length }; event(); },
    });
    if (!("reply" in out)) throw new Error("it neither ended nor left");
    save(pending.length, kept.state);
    return { reply: out.reply as Left["reply"], events, asked };
  } catch (e) { if (gone) return { events, asked }; throw e; }
}

/** An application's id without the number this process counted up to. */
const plain = (id = "") => id.replace(/-\d+$/, "");
/** What a person would see of it, without the clock: each store, application, answer, filled copy, card, date and file. */
const seen = (w: Workspace) => ({
  stores: (w.stores ?? []).map((s) => s.name.en), dates: w.deadlines.map((d) => `${d.date} ${d.title.en}`).sort(), files: w.docs.map((d) => d.name).sort(),
  apps: w.apps.map((a) => ({ id: plain(a.id), status: a.status, answers: answersHash(a), copies: (a.versions ?? []).map((v) => `${v.n} ${v.hash} ${v.read.ok}`) })),
  cards: w.approvals.map((a) => `${a.kind} ${plain(a.app)} ${a.title.en}`).sort(), closed: w.closed.length, jobs: (w.jobs ?? []).map((j) => `${j.title.en} ${j.status} ${j.steps.map((s) => +!!s.done).join("")}`),
});
const told = (r: Left["reply"]) => ({ text: r!.text.map((t) => t.en).join(" "), cards: (r!.approvals ?? []).length, forms: (r!.forms ?? []).map((f) => `${plain(f.app)} ${f.version}`).sort() });

/** Works a request through instances that each leave at the event `cut` says, until one ends it. */
async function through(start: Kept, model: Model, cut: (instance: number) => number) {
  const kept = copy(start); let asked = 0, instances = 0;
  for (;;) {
    const r = await instance(kept, model, cut(instances)); asked += r.asked; instances++;
    if (r.reply) return { end: { seen: seen(kept.w), told: told(r.reply), tools: kept.state.toolCalls ?? 0 }, events: r.events, asked, instances };
    if (instances > 400) throw new Error("it never ends");
  }
}

async function everywhere(name: string, prompt: string, model: Model, forms: number, modelTurns: number) {
  console.log(`\n# ${name}`);
  const start: Kept = { w: normalizeState("Lucky Leaf", { facts: [["Legal name", "Lucky Leaf Tea LLC"], ["Trade name", "Lucky Leaf"], ["Owner", "Mei Chen, managing member"], ["Phone", "718-555-0100"]].map(([l, v], k) => ({ id: `f${k}`, group: "business", label: { en: l, zh: l }, value: { en: v, zh: v }, source: { en: "You told me", zh: "You told me" } })) }), state: startState([], prompt) };
  const whole = await through(start, model, () => Infinity), filled = whole.end.seen.apps.filter((a) => a.copies.length).length;
  ok(filled === forms && whole.asked === modelTurns && whole.end.told.forms.length === forms, `uncut: ${whole.end.seen.apps.length} applications, ${filled} of their forms filled, the model asked ${whole.asked} times, ${whole.events} events`, whole.end);
  const same = (r: Awaited<ReturnType<typeof through>>) => JSON.stringify(r.end) === JSON.stringify(whole.end);
  // left once, at each event in turn
  const bad: unknown[] = []; let most = 0;
  for (let k = 1; k <= whole.events; k++) { const r = await through(start, model, (n) => (n ? Infinity : k)); most = Math.max(most, r.asked - whole.asked); if (!same(r)) bad.push({ at: k, got: r.end }); }
  ok(!bad.length, `left at each of its ${whole.events} events: the same workspace, reply and tools run, every time`, { bad: bad.length, first: bad[0], want: whole.end });
  ok(most <= 1, "and the model asked again once at most, for the answer it was cut off in", most);
  // every instance leaves, after so many events of its own (fewer than six and one can't get to the end of anything: agent-run
  // counts the instances in a row that got nothing done, and says so to the person after five)
  for (const each of [6, 8, 11, 17]) { const r = await through(start, model, () => each); ok(same(r), `${r.instances} instances, each leaving at its event ${each}: the same end`, { got: r.end, want: whole.end }); }
}

/* ------------------------------ heavy work stops at its next breath (src/breath.ts) ------------------------------ */
// (first: what an instance has room for counts everything heavy since it started)
console.log("\n# Holding breath");
{
  const log: string[] = [], work = async (name: string) => { for (let k = 1; k <= 3; k++) { await breath(); log.push(name + k); } };
  const a = work("a"); await new Promise((r) => setTimeout(r, 0)); const before = log.length, held = holdBreath();
  await held.stopped; await new Promise((r) => setTimeout(r, 20));
  const during = log.length; held.goOn(); await a;
  ok(before >= 1 && during < 3 && log.length === 3, "held, work stops at its next breath; let go, it goes on to its end", { before, during, log });
  const again = holdBreath(), b = work("b").then(() => "ended", (e) => String(e.message)); await again.stopped; again.end();
  ok(/handed/.test(await b) && !log.includes("b1"), "handed on, it ends there");
  await work("c"); ok(log.includes("c3"), "and the next run in the same instance breathes as before");
}
{
  const spin = (ms: number) => { const t = performance.now(); while (performance.now() - t < ms); };
  let full = 0; const did: number[] = [];
  heavyRoom(100, () => { full++; });
  for (const k of [1, 2, 3, 4]) await heavy(async () => { spin(40); did.push(k); });
  // 40, then 80, then a third would come to 80 + 28: said before it starts (here nobody leaves, so it is done all the same)
  ok(full === 2 && did.length === 4, "an instance says it has no room before the piece that wouldn't fit, not after", { full, did });
  heavyRoom(Infinity, () => undefined);
  const e = await heavy(async () => { throw new Error("the form's PDF is damaged"); }).then(() => "", (x) => String(x.message));
  ok(/damaged/.test(e), "work that fails says so to whoever asked for it");
}

/* ------------------------------ whole requests ------------------------------ */
// A new customer's first request, written in code (src/openingScript.ts): no model, every form filled at the end
await everywhere("Opening a shop", "We're opening a milk tea shop at 1200 NW Davis St, Portland, OR 97209, planned opening 2027-04-01. Add the store, map every permit, prepare each one and add the dates.", () => { throw new Error("the opening script asked the model"); }, 2, 0);

// The same kind of work asked for by a model, several applications to a round, each with its form filled to be checked
const FORMS = ["irs-ss4", "tx-304", "hou-food-dealer"];
await everywhere("Three applications at once", "We're opening a tea shop in Houston. Add the store, prepare its three applications and put them up for approval.", (turn, results) => {
  const store = results("add_store")[0]?.store_id, prepared = results("prepare_application");
  if (turn === 0) return uses(turn, ["add_store", { name: "Lucky Leaf Houston", address: "9889 Bellaire Blvd", city: "Houston", state: "Texas", planned_open: "2027-04-01" }]);
  if (turn === 1) return uses(turn, ...FORMS.map((f): [string, Record<string, unknown>] => ["prepare_application", { official_form_id: f, store_id: store }]), ["add_deadline", { title: "Lease signed", date: "2027-02-01" }]);
  if (turn === 2) return uses(turn, ...prepared.map((p): [string, Record<string, unknown>] => ["fill_fields", { application_id: p.application_id, fields: (p.empty_fields ?? []).slice(0, 6).map((label: string) => ({ label, value: "Lucky Leaf Tea LLC" })) }]));
  if (turn === 3) return uses(turn, ...prepared.map((p): [string, Record<string, unknown>] => ["request_filing_approval", { application_id: p.application_id }]));
  return says("All three are prepared. A few lines need you.");
}, 3, 5);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
