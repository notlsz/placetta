// npm run dryrun (needs a Chromium; CHROMIUM_PATH): the founder's dry run. Every agency copy in test/mocks served as a
// working site on 127.0.0.1 (each <template> one page, its buttons posting to the next), and the REAL worker (run.ts),
// the REAL playbook for that agency (its host rebound to 127.0.0.1), the real guards, a made-up business per license.
// The model is SCRIPTED (no API key here): it fills approved values by label and presses the guide's forward buttons;
// everything else (guards, fee hand-off, final-submit guard, confirmation capture, receipts, state) is production code.
// Nothing here opens a real agency site. Writes DRYRUN_OUT (JSON) when set.
import { test, after } from "node:test";
import assert from "node:assert";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { DEST } from "../../../supabase/functions/file/destinations.ts";
import { openBrowser, routeOf } from "../src/main.ts";
import type { Model, StepInput, ToolCall } from "../src/model.ts";
import { PLAYBOOKS } from "../src/playbooks.ts";
import { Worker } from "../src/run.ts";
import type { Store } from "../src/store.ts";
import type { Filing, LogEntry, Skill } from "../src/types.ts";

const DIR = new URL("./mocks/", import.meta.url);
const NAMES: Record<string, string> = {
  "boiefiling.fincen.gov": "Lantern & Ledger Tea Co. LLC", "bizfileonline.sos.ca.gov": "Golden Dumpling Republic LLC",
  "onlineservices.cdtfa.ca.gov": "Sesame Moon Bakery LLC", "ccfs.sos.wa.gov": "Rainy Day Ramen Lab LLC",
  "ecorp.sos.ga.gov": "Peachy Boba Brothers LLC", "gtc.dor.ga.gov": "Midnight Mochi Market LLC",
  "cis.scc.virginia.gov": "Blue Ridge Bao House LLC", "mytax.illinois.gov": "Windy City Wonton Works LLC",
  "etaxstatement.sfgov.org": "Foggy Pearl Milk Tea LLC", "sjpermits.org": "Silicon Spice Noodle Bar LLC",
  "myhealthdepartment.com": "Happy Hen Hot Pot LLC", "aca-prod.accela.com": "Copper Kettle Congee LLC",
  "county-taxes.net": "Sunshine Scallion Pancake LLC", "denvergov.org": "Mile High Mooncake Co. LLC",
  "abc.austintexas.gov": "Lone Star Lychee Lounge LLC", "bsd.sos.mo.gov": "Show-Me Soup Dumpling Co. LLC", "www.access.fda.gov": "Lucky Lotus Noodle Works LLC",
};
const b = (s: string) => ({ en: s, zh: s });
const norm = (s: string) => s.replace(/\s*\*\s*$/, "").replace(/\s+/g, " ").trim().toLowerCase();

type Mock = { host: string; form: string; pages: { title: string; html: string }[] };
const mocks: Mock[] = readdirSync(DIR).filter((f) => f.endsWith(".html") && (!process.env.DRY_ONLY || f.startsWith(process.env.DRY_ONLY))).sort().map((file) => {
  const src = readFileSync(new URL(file, DIR), "utf8");
  return { host: file.replace(/\.html$/, ""), form: /<meta name="replay-form" content="([^"]+)">/.exec(src)?.[1] ?? "",
    pages: [...src.matchAll(/<template data-title="([^"]*)">([\s\S]*?)<\/template>/g)].map((m) => ({ title: m[1], html: m[2] })) };
});

/** A made-up value for a field, by its label. */
function valueFor(label: string, name: string): string {
  const l = label.toLowerCase();
  if (/e-?mail/.test(l)) return "owner@example.test";
  if (/phone/.test(l)) return "(415) 555-0142";
  if (/zip|postal/.test(l)) return "94107";
  if (/address|street|location|office/.test(l) && !/name/.test(l)) return "100 Test Street, San Francisco, CA 94107";
  if (/date/.test(l)) return "10/28/2026";
  if (/employees|number/.test(l)) return "4";
  if (/owner|officer|manager|applicant|organizer|signature|your name|contact/.test(l)) return "Mei Test-Owner";
  return name;
}

async function site(m: Mock, finalIdx: number, steps: { do: string }[], receipt?: string) {
  let sent = 0, paidAt = -1, paid = false;
  const data: Record<string, string> = {};
  const labelOf: Record<string, string> = Object.fromEntries(m.pages.flatMap((p) => [...p.html.matchAll(/<label for="([^"]+)">([^<]+)<\/label>/g)].map((x) => [x[1], x[2].replace(/\s*\*$/, "").trim()])));
  const labels = (h: string) => [...h.matchAll(/<label for="([^"]+)">([^<]+)<\/label>/g)];
  const srv: Server = createServer(async (req, res) => {
    let raw = ""; for await (const c of req) raw += c;
    if (!String(req.headers["content-type"] ?? "").startsWith("multipart")) for (const [k, v] of new URLSearchParams(raw)) if (v) data[k] = v;
    if (req.url === "/paid") { res.writeHead(200); return res.end(paid ? "yes" : "no"); }
    const i = Number(/^\/p\/(\d+)/.exec(new URL(req.url!, "http://x").pathname)?.[1] ?? 0);
    if (i > finalIdx && req.method === "POST" && i === finalIdx + 1) sent++;
    // past the copy's last page: the guide's receipt page, when the copy stops at the fee (Denver's guide ends there)
    if (i >= m.pages.length) {
      if (!receipt) { res.writeHead(303, { location: `/p/${m.pages.length - 1}` }); return res.end(); }
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(`<!doctype html><html><head><title>${receipt}</title></head><body><h1>${receipt}</h1><p>Confirmation Number: DRY-${m.host.split(".")[0].toUpperCase()}-${1000 + sent}</p></body></html>`);
    }
    const p = m.pages[i];
    // give unlabeled-by-name inputs names so a POST carries them; the receipt page gets the agency's number
    let html = p.html.replace(/<(input|textarea|select) id="([^"]+)"/g, '<$1 id="$2" name="$2"');
    if (steps[i]?.do === "receipt") html += `<p>Confirmation Number: DRY-${m.host.split(".")[0].toUpperCase()}-${1000 + sent}</p>`;
    if (steps[i]?.do === "pay") { paidAt = i; html += `<script>setInterval(() => fetch("/paid").then(r => r.text()).then(t => { if (t === "yes") location.href = "/p/${i + 1}"; }), 100)</script>`; }
    // a review page shows back what was entered, as the agencies' review pages do
    if (["review", "submit", "agree"].includes(steps[i]?.do ?? "") || i === finalIdx) html = Object.entries(data).filter(([k]) => labelOf[k]).map(([k, v]) => `<p>${labelOf[k]}: ${v}</p>`).join("") + html;
    const enc = /type="file"/.test(html) ? ` enctype="multipart/form-data"` : "";
    const body = `<form method="post" action="/p/${i + 1}"${enc}>${html.replace(/<a href="(#[^"]*|javascript:;?)">([^<]*)<\/a>/g, `<a href="/p/${i + 1}">$2</a>`)}</form>`;
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(`<!doctype html><html><head><title>${p.title}</title></head><body>${body}</body></html>`);
    void labels;
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", () => r()));
  return { url: `http://127.0.0.1:${(srv.address() as { port: number }).port}`, sent: () => sent, paidAt: () => paidAt, pay: () => { paid = true; }, close: () => new Promise<void>((r) => srv.close(() => r())) };
}

class Mem implements Store {
  f: Filing;
  constructor(f: Filing) { this.f = f; }
  tasks: string[] = []; docs: string[] = []; logins = 0; timeline: { ms: number; en: string; kind: string }[] = [];
  async claim() { return null; }
  async reload() { return this.f; }
  async step(_f: Filing, e: LogEntry | null, patch: Record<string, unknown> = {}) {
    if (e) { this.f.agent_log = [...this.f.agent_log, e]; this.timeline.push({ ms: Date.now(), en: e.en, kind: e.kind }); }
    for (const [k, v] of Object.entries(patch)) if (!(k === "submit_clicked_at" && this.f.submit_clicked_at)) (this.f as unknown as Record<string, unknown>)[k] = v;
    return { ...this.f };
  }
  async login() { this.logins++; return { username: "dryrun-user", password: "dryrun-pass", host: "127.0.0.1" }; }
  async skill() { return null; }
  async saveSkill(_s: Skill) {}
  async skillFailed() { return { disabled: false }; }
  async selfFiled() { return 99; }   // past the two-key period: this measures the automatic path
  async download() { return new TextEncoder().encode("%PDF-1.4 dry run"); }
  async saveDoc(_f: Filing, name: string) { this.docs.push(name); return `w/receipts/${name}`; }
  async saveProof(_f: Filing, name: string) { return `w/proof/${name}`; }
  async teamTask(_f: Filing | null, kind: string) { this.tasks.push(kind); }
  async notify() {}
  // the person's one tap: the fee paid (or the check done) in the live view
  onHeld: () => void = () => undefined;
  async takeHeld() {
    // the applicant's own line (a visa portal's passport number): they type it in the live view, then "I've done it"
    const last = [...this.f.agent_log].reverse().find((e) => e.kind === "need_person");
    if (["secret_number", "declaration", "account"].includes(last?.ref ?? "") && this.person) { await this.person(last!.ref!); if (last!.ref === "secret_number") this.typed++; else if (last!.ref === "declaration") this.declared++; else this.signedIn++; return true; }
    const held = this.f.agent_log.some((e) => e.kind === "handoff" || e.ref === "payment" || e.kind === "needs_you"); if (held) { this.onHeld(); await new Promise((r) => setTimeout(r, 400)); } return held;
  }
  person?: (ref: string) => Promise<void>;
  typed = 0;
  declared = 0;
  signedIn = 0;
}

const BACK = /cancel|edit|save(?! and continue)|print|previous|pr[ée]c[ée]dent|retour|back|draft|mail|sign up|create|register for an account|exit|log ?out/i;
/** A visa portal's passport-number line: the applicant's own, typed by them in the live view. */
const PASSPORT_NO = /passport number|num[ée]ro (de votre |du |de )?passeport/i;

class Scripted implements Model {
  calls = 0;
  async next(i: StepInput): Promise<ToolCall> {
    this.calls++;
    // DRYRUN_PACE_MS: slow each step down so a person can watch the recording (a real model takes seconds a step)
    const pace = Number(process.env.DRYRUN_PACE_MS ?? 0); if (pace) await new Promise((r) => setTimeout(r, pace));
    const s = i.state, fields = i.filing.payload.fields ?? [];
    const conf = /Confirmation Number: (\S+)/.exec(s.text);
    if (conf) return { name: "done", input: { confirmation_number: conf[1], summary: "Dry run receipt" } };
    for (const c of s.controls) {
      if (c.type === "password" && !c.value) return { name: "fill_login", input: { selector: c.selector, which: "password" } };
      if (/user ?(name|id)|login id|email address/i.test(c.label ?? "") && !c.value && s.controls.some((x) => x.type === "password")) return { name: "fill_login", input: { selector: c.selector, which: "username" } };
      if (c.type === "file" && !i.recent.some((r) => r.startsWith("upload"))) return { name: "upload", input: { selector: c.selector, attachment: "document.pdf" } };
      const v = fields.find((f) => norm(f.label.en) === norm(c.label ?? ""))?.value;
      if (v && c.value !== v && c.value !== "(filled)" && !["checkbox", "radio", "select"].includes(c.type ?? "")) return { name: "fill", input: { selector: c.selector, value: v } };
    }
    // the guide's own link for this page ("[Dashboard] ... (link:Create LLC)"): a real model reads the guide the same way
    const heads = [s.title, ...s.headings].map(norm);
    const guided = (i.guide ?? []).map((g) => /^\d+\. \[([^\]]+)\].*\(link:([^)]+)\)/.exec(g)).find((g) => g && heads.some((h) => h.includes(norm(g[1]))));
    const link = guided ? s.links.find((x) => norm(x.text) === norm(guided[2])) : undefined;
    if (link) return { name: "click", input: { selector: link.selector } };
    const btn = s.buttons.find((x) => !BACK.test(x.text)) ?? s.links.find((x) => !BACK.test(x.text));
    if (btn) return { name: "click", input: { selector: btn.selector } };
    return { name: "need_person", input: { reason: "no_forward", message: "No way forward on this page." } };
  }
}

const servers: { close(): Promise<void> }[] = [];
after(async () => { for (const s of servers) await s.close(); });
const rows: Record<string, unknown>[] = [];
after(() => { if (process.env.DRYRUN_OUT) writeFileSync(process.env.DRYRUN_OUT, JSON.stringify(rows, null, 2)); });

for (const m of mocks) {
  test(`dry run: ${m.host} (${m.form}) for ${NAMES[m.host] ?? "a test business"}`, async () => {
    const pb = PLAYBOOKS.find((p) => p.host === m.host)!;
    const steps = pb.forms[m.form].steps;
    const finalIdx = steps.findIndex((s) => ["review", "submit", "agree"].includes(s.do) && pb.final.some((f) => f.page ? norm(s.page).includes(norm(f.page)) : !!f.button && s.selector === `button:${f.button}`));
    const w = await site(m, finalIdx, steps, steps.at(-1)?.do === "receipt" ? undefined : pb.receipt?.[0]); servers.push(w);
    const name = NAMES[m.host] ?? "Test Business LLC";
    // a sign-in page's lines are the account's, not the filing's: what was approved never holds them
    const labelsSeen = [...new Set(m.pages.filter((p) => !/type="password"/.test(p.html)).flatMap((p) => [...p.html.matchAll(/<label for="[^"]+">([^<]+)<\/label><(input|textarea)(?![^>]*type="(file|checkbox|radio|password)")/g)].map((x) => x[1].replace(/\s*\*$/, "").trim())))];
    // the passport number is never in what Placetta holds (src/start.ts portalFields: identity "By hand")
    const fields = labelsSeen.filter((l) => !/password|user ?(name|id)/i.test(l) && !PASSPORT_NO.test(l)).map((l) => ({ label: b(l), value: valueFor(l, /name/i.test(l) && !/owner|contact|your/i.test(l) ? name : name) }));
    const f: Filing = { id: `dry-${m.host}`, workspace_id: "dry", app_id: m.form, title: b(m.form), status: "in_progress", channel: "portal",
      agent_state: "running", agent_log: [{ en: "", zh: "", kind: "two_key_ok" }], handoff_url: null, submit_clicked_at: null, attempts: 1, confirmation_number: null,
      payload: { official: m.form, fields, attachments: [{ name: "document.pdf", path: "dry/document.pdf" }] } };
    const store = new Mem(f), model = new Scripted();
    store.onHeld = () => w.pay();
    const t0 = Date.now();
    // the person, in the live view: types the passport number into its line (Placetta never does: guards.ts SECRET)
    let live: { page: import("playwright-core").Page } | null = null;
    store.person = async (ref) => {
      const pg = live?.page; if (!pg) return;
      // the applicant reads the declaration and ticks it themselves
      // the applicant signs in to their own account, in the live view
      if (ref === "account") { for (const el of await pg.locator("input").all()) if (!(await el.inputValue())) await el.fill((await el.getAttribute("type")) === "password" ? "applicant-own-pw" : "applicant@example.com"); await pg.locator("button").first().click(); return; }
      if (ref === "declaration") { for (const box of await pg.locator("input[type=checkbox]").all()) if (!(await box.isChecked())) await box.check(); return; }
      for (const el of await pg.locator("input:not([type=file])").all()) {
        const id = await el.getAttribute("id"); const label = id ? await pg.locator(`label[for="${id}"]`).textContent().catch(() => "") : "";
        if (PASSPORT_NO.test(label ?? "") && !(await el.inputValue())) await el.fill("E12345678");
      }
    };
    const r = await new Worker({ store, model, open: async (h?: string) => { const s = await openBrowser(h); live = s; return s; }, portalOf: (id) => (DEST[id]?.portal ? "127.0.0.1" : null),
      // a visa portal runs with its real route (its account kind): the applicant's own account is never gated or made
      ...(pb.applicant ? { routeOf: (id: string) => { const r = routeOf(id); return r ? { ...r, start: undefined, alsoOn: undefined } : null; } } : {}),
      playbookOf: () => ({ playbook: { ...pb, host: "127.0.0.1" }, form: pb.forms[m.form] }), startUrl: () => `${w.url}/p/0`,
      dryRun: false, twoKey: 10, maxSteps: 80, maxMs: 90000, holdMs: 800, pollMs: 100, allowUnverified: true }).run(f).catch((e) => ({ kind: "error", message: String(e) }));
    const last = store.f.agent_log.filter((e) => e.en).slice(-14).map((e) => `${e.kind ?? ""}${e.ref ? `/${e.ref}` : ""}: ${e.en.slice(0, 140)}`);
    rows.push({ host: m.host, form: m.form, business: name, result: (r as { kind?: string } | null)?.kind ?? "none", confirmation: store.f.confirmation_number,
      status: store.f.status, sent: w.sent(), modelSteps: model.calls, pages: m.pages.length, seconds: Math.round((Date.now() - t0) / 1000),
      handedToPerson: store.f.agent_log.filter((e) => e.kind === "handoff" || e.ref === "payment" || e.ref === "secret_number" || e.ref === "declaration" || e.ref === "account").map((e) => e.ref ?? e.kind), passportByPerson: store.typed, declaredByPerson: store.declared, tasks: store.tasks, docs: store.docs, last,
      t0, timeline: store.timeline });
    assert.ok(w.sent() <= 1, "never sent twice");
    if (pb.applicant) {
      // a visa portal, end to end: Odelia files it herself and hands the applicant only what is theirs, the passport
      // number, the declaration and the fee, each once; she types none of them and submits exactly once
      const handed = store.f.agent_log.filter((e) => e.kind === "need_person").map((e) => e.ref);
      assert.equal((r as { kind?: string }).kind, "submitted", `${m.host} reaches its receipt: ${last.slice(-3).join(" | ")}`);
      assert.equal(w.sent(), 1, "submitted once");
      const signIn = m.pages.some((pg) => /type="password"/.test(pg.html));
      // what is theirs on this portal, read from its copy: a passport line, a fee page, and each page that asks for a declaration
      const passport = m.pages.some((pg) => PASSPORT_NO.test(pg.html)), fee = steps.some((s) => s.do === "pay");
      const declared = pb.declares ? steps.filter((_, k) => pb.declares!.some((w) => norm(m.pages[k].title).includes(norm(w)))).length : 1;
      assert.deepEqual([...new Set(handed)].sort(), [...(signIn ? ["account"] : []), "declaration", ...(fee ? ["payment"] : []), ...(passport ? ["secret_number"] : [])], `${m.host} hands back only the applicant's steps: ${handed}`);
      assert.ok(!store.f.agent_log.some((e) => e.kind === "fill_login" || /Signed in|Filled (the )?password/i.test(e.en)), "Odelia never signed in to the applicant's own account");
      assert.ok((!passport || store.typed >= 1) && store.declared === declared, `the applicant typed what is theirs and ticked each declaration (${store.declared} of ${declared})`);
      assert.ok(!store.f.agent_log.some((e) => e.kind === "fill" && PASSPORT_NO.test(e.en)), "Odelia never filled the passport number");
    }
  });
}
