// The road test: Odelia's real worker on real government pages (bench/road.json), typing a made-up business's answers.
// formbench.ts only reads a page; the gym (test/gym.test.ts) only knows pages we made up. This is the step between them
// and a filing: the agency's own HTML, scripts and controls, filled by the same code that files (run.ts), then read back
// box by box. Its idea is a car's shadow mode: drive the real road, touch nothing.
//
// Nothing can be sent. Every request that isn't GET or HEAD is refused inside the browser before it leaves (readsOnly),
// web sockets are closed, the worker is in dry run (it stops at the agency's own submit), no page that asks for an
// account, a CAPTCHA or an identity number is gone past, and a page robots.txt closes is not opened.
//
// It measures seeing and doing (finding each box, choosing, typing, reading back), with a stand-in for the model that
// knows each page's question by its words. It doesn't measure the model's judgment, nor pages behind a server's answer.
//
//   CHROMIUM_PATH=... node --experimental-strip-types src/road.ts [--out dir] [--only id]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Page } from "playwright-core";
import { robotsAllows } from "./formbench.ts";
import { heldBy, type Control, type PageState } from "./guards.ts";
import type { Model, StepInput, ToolCall } from "./model.ts";
import { pageState } from "./page.ts";
import { launchLocal, type Launch } from "./probe.ts";
import { Worker, type Session } from "./run.ts";
import type { Store } from "./store.ts";
import type { Filing, LogEntry } from "./types.ts";

export type RoadForm = { id: string; agency: string; what: string; url: string; values: Record<string, string>;
  /** For an answer whose box she keeps out of the log (guards.ts secretControl): the words in the address that answer leads to. */
  leads?: Record<string, string> };
export type RoadResult = { id: string; agency: string; what: string; status: "driven" | "closed" | "error"; want: number; right: number; wrong: string[]; missed: string[];
  extra: string[]; pages: number; refused: number; end: string; ms: number };

const low = (x: string | null | undefined) => (x ?? "").replace(/\s+/g, " ").replace(/[:*?]|\((required|optional)\)|required field/gi, "").trim().toLowerCase();
/** Whether a control's words ask this approved question: the same words, or the question opening the control's label. */
export function asks(said: string, question: string): boolean {
  const s = low(said), q = low(question);
  return !!q && (s === q || (s.startsWith(q) && !/[\p{L}\p{N}]/u.test(s[q.length] ?? "") ) || (q.length > 14 && s.startsWith(q)));
}
/** The approved question a control answers, and whether this control is its answer (a radio button is one of several). */
export function matchOf(c: Control, values: Record<string, string>): { q: string; v: string; mine: boolean } | null {
  const choice = c.type === "radio" || c.type === "checkbox";
  for (const [q, v] of Object.entries(values)) {
    if (!choice) { if (asks(c.label, q)) return { q, v, mine: true }; continue; }
    if (asks(c.group ?? "", q)) return { q, v, mine: low(c.label) === low(v) };
    // a radio whose question is only in its own words: "Is this business a non-profit? No"
    if (asks(c.label, q)) return { q, v, mine: low(c.label).endsWith(` ${low(v)}`) };
  }
  return null;
}
/** What a control holds is the approved value: its words, or a list's shown choice. */
export const holds = (c: Control, v: string) => c.type === "radio" || c.type === "checkbox" ? !!c.checked : low(heldBy(c)) === low(v) || low(heldBy(c)).replace(/[,$]/g, "") === low(v);

/** Refuses, inside the browser, everything but a plain read. It wraps context.route because the worker's own sandbox
 *  (sandbox.ts harden) decides each request, and the last handler registered runs first. */
export async function readsOnly(page: Page, onRefused: (what: string) => void): Promise<void> {
  const ctx = page.context(), route = ctx.route.bind(ctx);
  const READ = /^(GET|HEAD)$/;
  ctx.route = ((url: Parameters<typeof route>[0], handler: Parameters<typeof route>[1], o?: Parameters<typeof route>[2]) => route(url, (r, q) => {
    if (!READ.test(q.method())) { onRefused(`${q.method()} ${q.url().slice(0, 120)}`); return r.abort("blockedbyclient"); }
    return handler(r, q);
  }, o)) as typeof ctx.route;
  await ctx.route("**/*", (r) => r.continue());
  await ctx.routeWebSocket(/.*/, (w) => { onRefused("web socket"); void w.close(); });
}

export class Memory implements Store {
  f: Filing; constructor(f: Filing) { this.f = f; }
  async claim() { return null; }
  async reload() { return { ...this.f }; }
  async step(_f: Filing, e: LogEntry | null, patch: Record<string, unknown> = {}) {
    if (e) this.f.agent_log = [...this.f.agent_log, e];
    Object.assign(this.f, patch);
    return { ...this.f };
  }
  async login() { return null; }
  async skill() { return null; }
  async saveSkill() {}
  async skillFailed() { return { disabled: false }; }
  async selfFiled() { return 0; }
  async download() { return new Uint8Array(); }
  async saveDoc(_f: Filing, name: string) { return name; }
  async saveProof(_f: Filing, name: string) { return name; }
  async teamTask() {}
  async notify() {}
  async takeHeld() { return false; }
}

/** The stand-in: answers what the page asks from the approved values, then goes on; it never presses anything that sends. */
class Driver implements Model {
  calls = 0; pages = new Set<string>(); tried = new Map<string, number>(); values: Record<string, string>; seen: (s: PageState) => void; did: string[] = [];
  constructor(values: Record<string, string>, seen: (s: PageState) => void) { this.values = values; this.seen = seen; }
  async next(i: StepInput): Promise<ToolCall> {
    this.calls++;
    const s = i.state, go = (k: string, n = 2) => { const t = (this.tried.get(k) ?? 0) + 1; this.tried.set(k, t); return t <= n; };
    this.seen(s);
    if (i.recent.length) this.did.push(i.recent.at(-1)!);
    this.pages.add(`${s.url.split("#")[0]} ${s.headings.slice(0, 3).join("|")}`);
    for (const c of s.controls) {
      const m = matchOf(c, this.values);
      if (!m?.mine || holds(c, m.v) || !go(`${s.url} ${c.selector}`)) continue;
      if (c.type === "radio" || c.type === "checkbox") return { name: "check", input: { selector: c.selector, on: true } };
      return c.type === "select" ? { name: "select", input: { selector: c.selector, option: m.v } } : { name: "fill", input: { selector: c.selector, value: m.v } };
    }
    const on = s.buttons.find((b) => /^(continue|next( question| step)?|weiter)$/i.test(b.text.trim()) && go(`${s.url} ${s.headings.join("|")} ${b.text}`, 1));
    if (on) return { name: "click", input: { selector: on.selector } };
    // nothing of ours on it yet: a page drawn by its own script may still be on its way (a person would look again)
    if (!s.controls.some((c) => matchOf(c, this.values)) && go(`wait ${s.url}`, 3)) return { name: "wait", input: { ms: 1500 } };
    return { name: "need_person", input: { question: "End of the road: nothing more to fill here.", question_zh: "到此为止。" } };
  }
}

const bi = (s: string) => ({ en: s, zh: s });
export async function drive(form: RoadForm, launch: Launch = launchLocal, shot?: string): Promise<RoadResult> {
  const t = Date.now(), refused: string[] = [], held = new Map<string, string>(), extra = new Set<string>();
  const first = new Map<string, string>();   // what the page itself had filled in before she touched it
  const look = (s: PageState) => { for (const [q, to] of Object.entries(form.leads ?? {})) if (s.url.includes(to)) held.set(q, "ok");
    for (const c of s.controls) {
    const m = matchOf(c, form.values);
    if (m) { if (m.mine) { if (holds(c, m.v)) held.set(m.q, "ok"); else if (c.type !== "radio" && c.type !== "checkbox" && heldBy(c) && held.get(m.q) !== "ok") held.set(m.q, heldBy(c)); } else if (c.checked && held.get(m.q) !== "ok") held.set(m.q, c.label); continue; }
    const k = `${s.url.split("#")[0]} ${c.selector}`, now = c.type === "radio" || c.type === "checkbox" ? String(!!c.checked) : c.value ?? "";
    if (!first.has(k)) first.set(k, now); else if (first.get(k) !== now && c.type !== "hidden") extra.add(c.label || c.name || c.selector);
  } };
  const driver = new Driver(form.values, look), hostname = new URL(form.url).hostname;
  const filing = { id: `road-${form.id}`, workspace_id: "road", app_id: "road", title: bi(form.what), status: "in_progress", channel: "portal", agent_state: "running", agent_log: [], handoff_url: null, submit_clicked_at: null, attempts: 1,
    confirmation_number: null, payload: { official: `road-${form.id}`, fields: Object.entries(form.values).map(([l, value]) => ({ label: bi(l), value })), attachments: [] } } as unknown as Filing;
  const store = new Memory(filing);
  let end = "";
  const open = async (): Promise<Session> => {
    const browser = await launch(), ctx = await browser.newContext({ acceptDownloads: false, serviceWorkers: "block", viewport: { width: 1280, height: 900 } }), page = await ctx.newPage();
    await readsOnly(page, (x) => refused.push(x));
    return { browser, page, liveUrl: null, provider: "local", close: async () => {
      await pageState(page).then(look, () => undefined);
      if (shot) await page.screenshot({ path: shot, fullPage: false }).catch(() => undefined);
      await browser.close().catch(() => undefined);
    } };
  };
  let status: RoadResult["status"] = "driven";
  try {
    const r = await new Worker({ store, model: driver, open, portalOf: () => hostname, startUrl: () => form.url, dryRun: true, twoKey: 10, maxSteps: 30, maxMs: 120_000, holdMs: 200, pollMs: 50 }).run(filing) as { kind?: string; reason?: string } | null;
    end = store.f.agent_log.at(-1)?.en ?? r?.kind ?? "";
    if (process.env.ROAD_LOG) console.error([`-- ${form.id}`, ...store.f.agent_log.map((e) => `   ${e.en}`), ...driver.did.map((d) => `   > ${d}`)].join("\n"));
  } catch (e) { status = "error"; end = e instanceof Error ? e.message.split("\n")[0].slice(0, 160) : "error"; }
  if (!driver.calls && status === "driven") { status = "error"; }
  const qs = Object.keys(form.values), right = qs.filter((q) => held.get(q) === "ok");
  return { id: form.id, agency: form.agency, what: form.what, status, want: qs.length, right: right.length, wrong: qs.filter((q) => held.has(q) && held.get(q) !== "ok").map((q) => `${q}: "${held.get(q)}"`), missed: qs.filter((q) => !held.has(q)),
    extra: [...extra], pages: driver.pages.size, refused: refused.length, end: end.slice(0, 200), ms: Date.now() - t };
}

export function roadReport(rs: RoadResult[]): string {
  const on = rs.filter((r) => r.status === "driven"), sum = (k: "want" | "right") => on.reduce((n, r) => n + r[k], 0);
  return [`**${on.length} of ${rs.length} real agency pages driven, ${sum("right")} of ${sum("want")} answers right, ${on.reduce((n, r) => n + r.wrong.length, 0)} wrong, ${on.reduce((n, r) => n + r.extra.length, 0)} boxes touched that nobody approved. Sent: nothing.**`, "",
    "| Agency | Form | Result | Right | Wrong | Missed | Pages | Seconds |", "|---|---|---|---|---|---|---|---|",
    ...rs.map((r) => `| ${r.agency} | ${r.what} | ${r.status === "closed" ? "closed to robots, not opened" : r.status === "error" ? `didn't run: ${r.end}` : "driven"} | ${r.right}/${r.want} | ${r.wrong.join("; ") || "0"} | ${r.missed.join("; ") || "0"} | ${r.pages} | ${(r.ms / 1000).toFixed(1)} |`)].join("\n").replace(/\n\n+\|/g, "\n\n|");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const dir = arg("--out") ?? "road-out", only = arg("--only");
  const forms = (JSON.parse(readFileSync(new URL("../bench/road.json", import.meta.url), "utf8")).forms as RoadForm[]).filter((f) => !only || f.id === only);
  mkdirSync(dir, { recursive: true });
  const out: RoadResult[] = [];
  // one page that never settles is that page's result, not the run's: the nightly run was cancelled at its 25 minutes
  // every night from Dec 24 to 28, 2026, and said nothing about the pages that had worked
  const late = (f: RoadForm) => new Promise<RoadResult>((ok) => setTimeout(() => ok({ id: f.id, agency: f.agency, what: f.what, status: "error", want: Object.keys(f.values).length, right: 0, wrong: [], missed: [], extra: [], pages: 0, refused: 0, end: "took over two and a half minutes", ms: 150_000 }), 150_000).unref());
  for (const f of forms) {
    const u = new URL(f.url), txt = await fetch(new URL("/robots.txt", u), { signal: AbortSignal.timeout(15_000) }).then((r) => (r.ok ? r.text() : ""), () => "");
    out.push(robotsAllows(txt, u.pathname + u.search) ? await Promise.race([drive(f, launchLocal, `${dir}/${f.id}.png`), late(f)])
      : { id: f.id, agency: f.agency, what: f.what, status: "closed", want: Object.keys(f.values).length, right: 0, wrong: [], missed: [], extra: [], pages: 0, refused: 0, end: "", ms: 0 });
  }
  writeFileSync(`${dir}/road.json`, JSON.stringify({ when: new Date().toISOString(), results: out }, null, 2));
  writeFileSync(`${dir}/road.md`, roadReport(out) + "\n");
  console.log(roadReport(out)); for (const r of out) console.log(`\n${r.id}: end "${r.end}" refused ${r.refused} extra [${r.extra.join("; ")}]`);
  process.exit(0);   // a browser left open by a page that never settled doesn't hold the run
}
