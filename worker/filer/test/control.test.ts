// npm test (needs a Chromium): Take control. The owner asks for Odelia's browser while she files (the file function's
// take_control); she hands it over at her next step with the live view, waits without notifying anyone (they asked),
// and carries on from the page as they left it once they hand it back. An ask is answered once.
import { test, after } from "node:test";
import assert from "node:assert";
import { openBrowser } from "../src/main.ts";
import type { Model, StepInput, ToolCall } from "../src/model.ts";
import { controlPending, Worker } from "../src/run.ts";
import type { Store } from "../src/store.ts";
import type { Filing, LogEntry } from "../src/types.ts";
import { startPortal } from "./portal/server.ts";

const b = (s: string) => ({ en: s, zh: s });
const VALUES: [string, string][] = [["Legal name", "Acme Noodles LLC"], ["Business address", "1 Main St, San Jose, CA"], ["Owner name", "Li Wei"], ["Title", "Manager"], ["Activity", "Restaurant"]];
const filing = (id: string): Filing => ({ id, workspace_id: "w-" + id, app_id: "llc", title: b("LLC"), status: "in_progress", channel: "portal", agent_state: "running", agent_log: [],
  handoff_url: null, submit_clicked_at: null, attempts: 1, confirmation_number: null,
  payload: { official: "test-llc", fields: VALUES.map(([l, v]) => ({ label: b(l), value: v })), attachments: [{ name: "articles.pdf", path: "w/articles.pdf" }] } } as Filing);

class One implements Store {
  f: Filing; notices: string[] = []; states: string[] = [];
  constructor(f: Filing) { this.f = f; }
  async claim() { return null; }
  async reload() { return { ...this.f }; }
  async step(_f: Filing, e: LogEntry | null, patch: Record<string, unknown> = {}) {
    if (e) this.f.agent_log = [...this.f.agent_log, e];
    for (const [k, v] of Object.entries(patch)) if (!(k === "submit_clicked_at" && this.f.submit_clicked_at)) (this.f as unknown as Record<string, unknown>)[k] = v;
    if (typeof patch.agent_state === "string") this.states.push(patch.agent_state);
    return { ...this.f };
  }
  async login() { return { username: "demo", password: "s3cret", host: "127.0.0.1" }; }
  async skill() { return null; }
  async saveSkill() {}
  async skillFailed() { return { disabled: false }; }
  async selfFiled() { return 99; }
  async download() { return new TextEncoder().encode("%PDF-1.4 test"); }
  async saveDoc(_f: Filing, name: string) { return `w/receipts/${name}`; }
  async saveProof(_f: Filing, name: string) { return `w/proof/${name}`; }
  async teamTask() {}
  async notify(_f: Filing, title: { en: string }) { this.notices.push(title.en); }
  async takeHeld() { return false; }
}

/** Claude's stand-in: fills each field from the approved values, then continues; asks for control after its first call. */
class Scripted implements Model {
  calls = 0; notes: string[] = []; onFirst?: () => void;
  async next(i: StepInput): Promise<ToolCall> {
    this.calls++;
    if (i.note) this.notes.push(i.note);
    if (this.calls === 1) this.onFirst?.();
    const s = i.state, p = i.filing.payload;
    const m = /Confirmation number: (\S+)/.exec(s.text);
    if (m) return { name: "done", input: { confirmation_number: m[1], summary: "Filed" } };
    for (const c of s.controls) {
      if (c.type === "password" && !c.value) return { name: "fill_login", input: { selector: c.selector, which: "password" } };
      if (c.label === "Username" && !c.value) return { name: "fill_login", input: { selector: c.selector, which: "username" } };
      if (c.type === "file" && !i.recent.some((r) => r.startsWith("upload"))) return { name: "upload", input: { selector: c.selector, attachment: "articles.pdf" } };
      const v = p.fields?.find((f) => f.label.en === c.label)?.value;
      if (v && c.value !== v) return c.tag === "select" ? { name: "select", input: { selector: c.selector, option: v } } : { name: "fill", input: { selector: c.selector, value: v } };
    }
    return { name: "click", input: { selector: s.buttons[0]?.selector ?? s.links[0].selector } };
  }
}

const portals: { close(): Promise<void> }[] = [];
after(async () => { for (const p of portals) await p.close(); });

test("an ask for control is pending until the hand-over, its refusal or the carry-on after it", () => {
  const e = (kind: string, ref?: string) => ({ kind, ...(ref ? { ref } : {}) });
  assert.equal(controlPending({ agent_log: [] }), false);
  assert.equal(controlPending({ agent_log: [e("fill"), e("take_control")] }), true);
  assert.equal(controlPending({ agent_log: [e("take_control"), e("fill")] }), true, "her own steps don't answer it");
  assert.equal(controlPending({ agent_log: [e("take_control"), e("need_person", "control")] }), false, "handed over");
  assert.equal(controlPending({ agent_log: [e("take_control"), e("need_person", "captcha")] }), true, "another hand-back isn't this one");
  assert.equal(controlPending({ agent_log: [e("take_control"), e("need_person", "control"), e("resume")] }), false, "handed back");
  assert.equal(controlPending({ agent_log: [e("take_control"), e("control_refused", "recording_consent")] }), false, "refused once, not again");
  assert.equal(controlPending({ agent_log: [e("take_control"), e("need_person", "control"), e("resume"), e("take_control")] }), true, "a second ask is a new one");
  assert.equal(controlPending({ agent_log: null }), false);
});

test("take control mid-run: the browser goes to the owner with the live view, no notice, and the filing carries on after Hand back", async () => {
  const p = await startPortal(); portals.push(p);
  const store = new One(filing("f1"));
  const m = new Scripted();
  // the owner taps Take control while she works (the file function appends take_control)
  m.onFirst = () => { store.f.agent_log = [...store.f.agent_log, { en: "You asked for the browser.", zh: "您要求接管浏览器。", kind: "take_control", ref: "owner@acme.test" }]; };
  let done = false, handedAt = 0;
  const live = { open: () => { handedAt = Date.now(); return { token: "t".repeat(32), url: "https://worker.test/live/t" }; }, done: () => done, touched: () => 0, close() {} };
  setTimeout(() => { done = true; }, 900);   // they hand it back
  const r = await new Worker({ store, model: m, open: openBrowser, portalOf: () => "127.0.0.1", startUrl: () => p.url + "/", dryRun: false, twoKey: 10, maxSteps: 80, maxMs: 120000,
    holdMs: 30_000, pollMs: 100, live: live as never }).run(store.f);
  const handed = store.f.agent_log.filter((e) => e.kind === "need_person" && e.ref === "control");
  assert.equal(handed.length, 1, "handed over once");
  assert.match(handed[0].en, /You have control of Odelia's browser/);
  assert.ok(handedAt > 0 && store.states.includes("needs_you"), "the live view was opened and the filing waited on them");
  assert.ok(!store.notices.some((n) => /needs you/i.test(n)), `no "needs you" notice for a hand-over they asked for (${store.notices.join(", ")})`);
  assert.ok(store.f.agent_log.some((e) => e.kind === "resume"), "carried on after Hand back");
  assert.equal(r?.kind, "submitted", "and the filing still went through");
  assert.equal(p.submissions, 1);
});

// Skydive's pause before a step that can't be undone (2026-12-23): Submit is counted down in her pill; Stop in it keeps
// the filing from going in, and nothing is marked submitted until the countdown ends untouched.
test("the countdown before Submit: Stop during it sends nothing; untouched, it submits", async () => {
  const p = await startPortal(); portals.push(p);
  const run = (id: string, stopIt: boolean) => {
    const store = new One(filing(id));
    const watch = setInterval(() => {
      if (stopIt && store.f.agent_log.some((e) => e.kind === "submit_soon") && store.f.status !== "canceled") store.f.status = "canceled" as never;
    }, 50);
    return new Worker({ store, model: new Scripted(), open: openBrowser, portalOf: () => "127.0.0.1", startUrl: () => p.url + "/", dryRun: false, twoKey: 10, maxSteps: 80, maxMs: 120000,
      holdMs: 30_000, pollMs: 100, submitGraceMs: 1200 }).run(store.f).then((r) => { clearInterval(watch); return { r, store }; });
  };
  const before = p.submissions;
  const stopped = await run("g1", true);
  assert.ok(stopped.store.f.agent_log.some((e) => e.kind === "submit_soon" && /Submitting in 1 seconds/.test(e.en)), "the countdown was shown");
  assert.equal(stopped.r?.kind, "stopped");
  assert.equal(stopped.store.f.submit_clicked_at, null, "nothing marked submitted");
  assert.equal(p.submissions, before, "and nothing reached the agency");
  const sent = await run("g2", false);
  assert.equal(sent.r?.kind, "submitted");
  assert.equal(p.submissions, before + 1);
});

// ---------------------------------------------------------------- the moment they touch it (2026-12-23)

const ask = (spot?: [number, number, number, number]) => ({ en: "You took control.", zh: "您已接管。", kind: "take_control", ref: "owner@acme.test", ...(spot ? { spot } : {}) });
type Held = { page: import("playwright-core").Page; at: number };
/** A run whose owner, once handed the page, does `theirs` on it and hands it back. */
async function taken(m: Model, store: One, theirs: (h: Held) => Promise<void> = async () => undefined, more: Record<string, unknown> = {}) {
  const p = await startPortal(); portals.push(p);
  let done = false; const held: Held[] = [], watched: string[] = [];
  const live = { open: (page: Held["page"], _t: number, staff: unknown) => {
    if (staff) { watched.push("w"); return { token: "w".repeat(32), url: "https://worker.test/live/w" }; }
    held.push({ page, at: Date.now() }); void theirs(held[held.length - 1]).then(() => { done = true; });
    return { token: "t".repeat(32), url: "https://worker.test/live/t" };
  }, done: (t: string) => t.startsWith("t") && done, touched: () => 0, close() {} };
  const r = await new Worker({ store, model: m, open: openBrowser, portalOf: () => "127.0.0.1", startUrl: () => p.url + "/", dryRun: false, twoKey: 10, maxSteps: 80, maxMs: 60_000, holdMs: 15_000, pollMs: 100, live: live as never, ...more }).run(store.f);
  return { r, p, held, watched };
}

test("they touch it while she's thinking: the page is theirs at once, not when she's done", { timeout: 90_000 }, async () => {
  const store = new One(filing("t1")); let asked = 0;
  class Slow extends Scripted { n = 0; override async next(i: StepInput) { if (++this.n === 2) { asked = Date.now(); store.f.agent_log = [...store.f.agent_log, ask()]; await new Promise((r) => setTimeout(r, 12_000)); } return super.next(i); } }
  const { r, held, watched } = await taken(new Slow(), store);
  assert.equal(held.length, 1); assert.ok(held[0].at - asked < 2500, `handed over in ${held[0].at - asked} ms while the model took 12 s`);
  assert.equal(r?.kind, "submitted"); assert.ok(watched.length >= 1, "her page was there to watch, live");
});

test("their click lands: the box they clicked has the caret; what they change stays, and she says so", { timeout: 90_000 }, async () => {
  const store = new One(filing("t2")); let box = "", kept = "";
  class Asks extends Scripted {
    page: Held["page"] | null = null;
    override async next(i: StepInput) {
      const c = i.state.controls.find((x) => x.label === "Title");
      if (c && !store.f.agent_log.some((e) => e.kind === "take_control")) {
        const b = await this.page!.getByLabel("Title").boundingBox(), v = this.page!.viewportSize()!;
        store.f.agent_log = [...store.f.agent_log, ask([(b!.x + 10) / v.width, (b!.y + b!.height / 2) / v.height, 0, 0])];
        return { name: "wait", input: { ms: 50 } };
      }
      if (c?.value === "Director") kept = c.value;
      if (c && kept && !this.notes.includes("tried")) { this.notes.push("tried"); return { name: "fill", input: { selector: c.selector, value: "Manager" } }; }
      if (kept) { kept = `${c?.value ?? kept}`; return { name: "need_person", input: { reason: "r", message: "m" } }; }
      return super.next(i);
    }
  }
  const m = new Asks();
  await taken(m, store, async ({ page }) => {
    box = await page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.labels?.[0]?.textContent?.trim() ?? "");
    if (box) { await page.keyboard.press("Control+A"); await page.keyboard.type("Director"); }
  }, { holdMs: 3000, open: async (...a: Parameters<typeof openBrowser>) => { const s = await openBrowser(...a); m.page = s.page as never; return s; } });
  assert.match(box, /Title/, "the caret is in the box they clicked");
  assert.equal(kept, "Director", "she doesn't write over it");
  assert.ok(store.f.agent_log.some((e) => e.kind === "your_change" && /Title/.test(e.en)), "and says what they changed");
});

test("the live page to watch: her cursor's place and the picture, and nothing pressed in it reaches the page", async () => {
  const { LiveViews } = await import("../src/live.ts"); let clicks = 0;
  const page = { screenshot: async () => new Uint8Array([1]), mouse: { click: async () => { clicks++; }, wheel: async () => { clicks++; } }, keyboard: { type: async () => { clicks++; }, press: async () => { clicks++; } }, viewportSize: () => null, url: () => "https://a.gov/x" };
  const v = new LiveViews("https://w.example.com"), o = v.open(page, 1000, { shot: async () => new Uint8Array([2]), typingBlocked: async () => true }, undefined, undefined, () => ({ x: 0.5, y: 0.25 }))!, at = new URL(o.url).pathname;
  for (const a of [{ kind: "click", x: 1, y: 1, w: 2, h: 2 }, { kind: "type", text: "x" }, { kind: "key", key: "Enter" }]) assert.equal((await v.handle("POST", at + "/act", JSON.stringify(a))).status, 403);
  assert.equal((await v.handle("POST", at + "/done", "")).status, 403); assert.equal(v.done(o.token), false); assert.equal(clicks, 0);
  assert.deepEqual((await v.handle("GET", at + "/frame.jpg", "")).body, new Uint8Array([2]), "the covered picture");
  assert.deepEqual(JSON.parse(String((await v.handle("GET", at + "/at", "")).body)), { at: { x: 0.5, y: 0.25 } });
  assert.match(String((await v.handle("GET", at, "")).body), /<body class="watch">/);
});

test("and in the steps she knows by heart, which she files without thinking", { timeout: 120_000 }, async () => {
  const first = new One(filing("k1")); let skill: unknown = null; first.saveSkill = (async (x: unknown) => { skill = x; }) as never;
  await taken(new Scripted(), first);
  assert.ok(skill, "the first run was learned");
  const store = new One(filing("k2")); store.skill = (async () => skill) as never; let failed = 0; store.skillFailed = async () => { failed++; return { disabled: false }; };
  const step = store.step.bind(store); let asked = 0;
  store.step = async (f, e, patch = {}) => { const r = await step(f, e, patch); if (!asked && e?.kind === "fill") { asked = Date.now(); store.f.agent_log = [...store.f.agent_log, ask()]; } return r; };
  const { r, held, p } = await taken(new Scripted(), store);
  assert.equal(held.length, 1, "handed over in the middle of a replay"); assert.ok(held[0].at - asked < 2500, `${held[0].at - asked} ms`);
  const l = store.f.agent_log.map((e) => e.kind); assert.ok(l.indexOf("need_person") < l.indexOf("submit"), "before anything was sent");
  assert.equal(r?.kind, "submitted"); assert.equal(p.submissions, 1); assert.equal(failed, 0, "not counted against the steps");
});
