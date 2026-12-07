// node --experimental-strip-types --test test/status.test.ts (no browser, no database)
// A portal status check: sign in with the saved login, read the status, check the read in code, take the license.
import { test } from "node:test";
import assert from "node:assert";
import type { PageState } from "../src/guards.ts";
import type { ToolCall } from "../src/model.ts";
import { markOf, markText, MAX_TRAIL, replayOk, runStatusCheck, statusPrompt, walkTrail, type StatusJob, type StatusModel, type StatusPage, type StatusReplay, type StatusResult, type StatusStore } from "../src/status.ts";
import { SupabaseStore } from "../src/store.ts";
import type { SupabaseClient } from "@supabase/supabase-js";

const job: StatusJob = { job_id: "j1", filing_id: "f1", workspace_id: "w1", host: "sjpermits.org", tenant: null, start_url: "https://sjpermits.org/login", official: "sj-btr",
  title: { en: "Business tax registration", zh: "营业税登记" }, agency: { en: "City of San José" }, confirmation_number: "BT-778812", submitted_at: "2026-09-01T00:00:00Z" };
const empty = (o: Partial<PageState>): PageState => ({ url: "https://sjpermits.org/", title: "", headings: [], controls: [], buttons: [], links: [], text: "", frames: [], markers: [], ...o });
const SIGNIN = empty({ url: "https://sjpermits.org/login", title: "Sign in", headings: ["Sign in"], buttons: [{ selector: "button:Sign in", text: "Sign in" }],
  controls: [{ selector: "#user", tag: "input", type: "text", label: "Username", name: "user", id: "user", autocomplete: "username", value: "" },
    { selector: "#pw", tag: "input", type: "password", label: "Password", name: "pw", id: "pw", autocomplete: "current-password", value: "" }] });
const LIST = empty({ url: "https://sjpermits.org/records", title: "My records", headings: ["My records"], text: "BT-778812 Business tax registration Status: Issued. Download certificate",
  buttons: [{ selector: "button:Pay fees", text: "Pay fees" }], links: [{ selector: "link:Download certificate", text: "Download certificate", href: "https://sjpermits.org/cert/778812.pdf" }] });

class Page implements StatusPage {
  pages: PageState[]; i = 0; filled: string[] = []; clicked: string[] = []; fetched: string[] = []; closed = false;
  constructor(pages: PageState[]) { this.pages = pages; }
  gotos = 0;
  async goto() { this.gotos++; this.i = 0; }
  async state() { return this.pages[Math.min(this.i, this.pages.length - 1)]; }
  async fill(sel: string, v: string) { this.filled.push(`${sel}=${v}`); }
  async click(sel: string) { this.clicked.push(sel); this.i++; }
  async wait() {}
  async pdf(url: string) { this.fetched.push(url); return new TextEncoder().encode("%PDF-1.7 license"); }
  async close() { this.closed = true; }
}
class Model implements StatusModel {
  calls = 0; seen: string[] = []; script: ToolCall[];
  constructor(script: ToolCall[]) { this.script = script; }
  async next(i: { job: StatusJob; state: PageState; recent: string[]; signedIn: boolean }) { this.seen.push(statusPrompt(i)); return this.script[this.calls++] ?? { name: "give_up", input: { reason: "script over" } }; }
}
class Store implements StatusStore {
  log: string[] = []; result: StatusResult | null = null; error: string | null = null; login = true;
  async claimStatus() { return job; }
  async beginStatus() { this.log.push("begin"); }
  async statusLogin() { this.log.push("login"); return this.login ? { username: "owner1", password: "pw-secret", host: "sjpermits.org" } : null; }
  async saveLicense(_j: StatusJob, name: string) { this.log.push(`license ${name}`); return `w1/receipts/f1-${name}`; }
  async reportStatus(_j: StatusJob, r: StatusResult | null, e: string | null) { this.result = r; this.error = e; this.log.push("report"); }
  async endStatus() { this.log.push("end"); }
  prev: StatusResult | null = null;
  async statusPrev() { return this.prev; }
}
const READ = { name: "read_status", input: { state: "issued", status: "Issued", confirmation_seen: "BT-778812", license_link: "https://sjpermits.org/cert/778812.pdf", expires: "2027-12-31" } };

test("signs in with the saved login, reads the status, matches the receipt's number and takes the license", async () => {
  const page = new Page([SIGNIN, LIST]), store = new Store();
  const model = new Model([{ name: "fill_login", input: { selector: "#user", which: "username" } }, { name: "fill_login", input: { selector: "#pw", which: "password" } },
    { name: "click", input: { selector: "button:Sign in" } }, READ]);
  const how = await runStatusCheck(job, { store, model, open: async () => page });
  assert.strictEqual(how, "read:issued");
  assert.deepStrictEqual(page.filled, ["#user=owner1", "#pw=pw-secret"]);
  assert.deepStrictEqual(page.fetched, ["https://sjpermits.org/cert/778812.pdf"]);
  assert.strictEqual(store.result?.matched, true);
  assert.strictEqual(store.result?.license_path, "w1/receipts/f1-license-BT-778812.pdf");
  assert.strictEqual(store.result?.expires, "2027-12-31");
  assert.deepStrictEqual(store.log, ["begin", "login", "license license-BT-778812.pdf", "report", "end"]);
  assert.ok(page.closed);
  // the model never sees the saved login
  assert.ok(!model.seen.some((p) => p.includes("pw-secret") || p.includes("owner1")));
});

test("a read whose number isn't on the page decides nothing and takes no license", async () => {
  const page = new Page([empty({ url: "https://sjpermits.org/records", text: "Status: Issued" })]), store = new Store();
  const how = await runStatusCheck(job, { store, model: new Model([READ]), open: async () => page });
  assert.strictEqual(how, "unmatched");
  assert.strictEqual(store.result?.state, "unknown");
  assert.deepStrictEqual(page.fetched, []);
});

test("never clicks what submits or pays, never types the password into a text box", async () => {
  const page = new Page([LIST]), store = new Store();
  const model = new Model([{ name: "click", input: { selector: "button:Pay fees" } }, { name: "fill_login", input: { selector: "#user", which: "password" } }, READ]);
  await runStatusCheck(job, { store, model, open: async () => page });
  assert.deepStrictEqual(page.clicked, []);
  assert.deepStrictEqual(page.filled, []);
});

test("a CAPTCHA, leaving the portal, or no saved login ends the check: nobody solves it", async () => {
  const cap = new Store();
  assert.strictEqual(await runStatusCheck(job, { store: cap, model: new Model([READ]), open: async () => new Page([empty({ frames: ["https://www.google.com/recaptcha/api2/bframe"], text: "I'm not a robot" })]) }), "captcha");
  assert.match(cap.error ?? "", /nobody solves it/);
  const off = new Store();
  assert.strictEqual(await runStatusCheck(job, { store: off, model: new Model([READ]), open: async () => new Page([empty({ url: "https://evil.example/" })]) }), "off_portal");
  const none = new Store(); none.login = false;
  let opened = false;
  assert.strictEqual(await runStatusCheck(job, { store: none, model: new Model([READ]), open: async () => { opened = true; return new Page([LIST]); } }), "no_login");
  assert.strictEqual(opened, false);
});

test("the store reaches the database only through the status functions, with the run's token, auditing before the password", async () => {
  const calls: { fn: string; args: Record<string, unknown>; headers?: Record<string, string> }[] = [];
  const client = (headers: Record<string, string> = {}) => ({
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.push({ fn, args, headers });
      if (fn === "filer_status_begin") return { data: "t".repeat(64), error: null };
      if (fn === "filer_status_logins") return { data: [{ id: "l1", url: "https://sjpermits.org/" }], error: null };
      if (fn === "filer_status_open_login") return { data: [{ username: "u", password: "p" }], error: null };
      return { data: null, error: null };
    },
    from: (t: string) => { throw new Error(`table access: ${t}`); },
  }) as unknown as SupabaseClient;
  const s = new SupabaseStore("https://x.supabase.co", "k", client(), client);
  await s.beginStatus(job);
  assert.deepStrictEqual(await s.statusLogin(job, "sjpermits.org"), { username: "u", password: "p", host: "sjpermits.org" });
  await s.reportStatus(job, null, "x");
  await s.endStatus(job);
  assert.deepStrictEqual(calls.map((c) => c.fn), ["filer_status_begin", "filer_status_logins", "filer_status_open_login", "filer_status_report", "filer_status_end"]);
  assert.strictEqual(calls[2].headers?.["x-filer-run"], "t".repeat(64));
});

/* ------------------------------------------------------------------ the same status, with no model (2026-12-07) */

const SIGN_IN_STEPS: ToolCall[] = [{ name: "fill_login", input: { selector: "#user", which: "username" } }, { name: "fill_login", input: { selector: "#pw", which: "password" } }, { name: "click", input: { selector: "button:Sign in" } }];
const REVIEW = { ...LIST, text: "BT-778812 Business tax registration Status: In review. Last updated November 30, 2026", links: [] };
const READ_REVIEW = { name: "read_status", input: { state: "in_review", status: "In review", confirmation_seen: "BT-778812" } };
const NOW = Date.parse("2026-12-07T18:00:00Z"), DAY = 86_400_000;
/** A first check with the model, and what it reported. */
async function first(pages: PageState[] = [SIGNIN, REVIEW], read: ToolCall = READ_REVIEW, now = NOW) {
  const store = new Store(), model = new Model([...SIGN_IN_STEPS, read]);
  const how = await runStatusCheck(job, { store, model, open: async () => new Page(pages), now: () => now });
  return { how, model, result: store.result! };
}

test("a check that read the status keeps the way it took and the page's mark", async () => {
  const a = await first();
  assert.strictEqual(a.how, "read:in_review");
  assert.strictEqual(a.model.calls, 4);
  assert.deepStrictEqual(a.result.replay?.trail, [{ do: "user", selector: "#user" }, { do: "pass", selector: "#pw" }, { do: "click", selector: "button:Sign in", text: "Sign in" }]);
  assert.strictEqual(a.result.replay?.url, "https://sjpermits.org/records");
  assert.match(a.result.replay!.mark, /^[0-9a-f]{64}$/);
  assert.ok(!JSON.stringify(a.result).includes("pw-secret") && !JSON.stringify(a.result).includes("owner1"), "the kept way never holds the login");
  assert.ok(replayOk(a.result.replay));
});

test("the next check walks that way in code: the same page is reported with no model asked", async () => {
  const a = await first();
  const page = new Page([SIGNIN, REVIEW]), store = new Store(), model = new Model([]);
  store.prev = a.result;
  const how = await runStatusCheck(job, { store, model, open: async () => page, now: () => NOW + DAY });
  assert.strictEqual(how, "same:in_review");
  assert.strictEqual(model.calls, 0, "no model call");
  assert.deepStrictEqual(page.filled, ["#user=owner1", "#pw=pw-secret"]);
  assert.deepStrictEqual(page.clicked, ["button:Sign in"]);
  assert.strictEqual(store.result?.unchanged, true);
  assert.strictEqual(store.result?.state, "in_review");
  assert.strictEqual(store.result?.matched, true);
  assert.deepStrictEqual(store.result?.replay, a.result.replay, "and the way is kept for the check after");
  assert.deepStrictEqual(store.log, ["begin", "login", "report", "end"]);
  assert.ok(page.closed);
  // and again, a week on: still nothing to ask
  const page2 = new Page([SIGNIN, REVIEW]), store2 = new Store(), model2 = new Model([]);
  store2.prev = store.result;
  assert.strictEqual(await runStatusCheck(job, { store: store2, model: model2, open: async () => page2, now: () => NOW + 7 * DAY }), "same:in_review");
  assert.strictEqual(model2.calls, 0);
});

test("the clock, today's date and a session's token on the page are not a change", async () => {
  const at = (stamp: string) => ({ ...REVIEW, text: `${REVIEW.text} Signed in as owner. ${stamp}` });
  const a = await first([SIGNIN, at("Monday, December 7, 2026 10:42 AM PST session 9f8e7d6c5b4a39281706f5e4d3c2b1a0e1f2")]);
  const page = new Page([SIGNIN, at("Tuesday, December 8, 2026 9:01 AM PST session 0a1b2c3d4e5f60718293a4b5c6d7e8f90a1b")]), store = new Store(), model = new Model([]);
  store.prev = a.result;
  assert.strictEqual(await runStatusCheck(job, { store, model, open: async () => page, now: () => NOW + DAY }), "same:in_review");
  assert.strictEqual(model.calls, 0);
  assert.strictEqual(markText({ title: "", headings: [], text: "Status: In review 12/7/2026 10:42 AM" }, NOW), markText({ title: "", headings: [], text: "Status: In review   12/08/2026 09:01 am" }, NOW + DAY));
  assert.notStrictEqual(markText({ title: "", headings: [], text: "Status: In review. Updated November 30, 2026" }, NOW), markText({ title: "", headings: [], text: "Status: In review. Updated December 3, 2026" }, NOW),
    "a date that isn't today is part of what the page says");
  assert.doesNotThrow(() => markText({ title: "", headings: [], text: "x" }, NaN));
  assert.match(await markOf({ title: "", headings: [], text: "x" }, Infinity), /^[0-9a-f]{64}$/);
});

test("a page that changed is read by the model from where the walk ended: one call, and the new mark kept", async () => {
  const a = await first();
  const page = new Page([SIGNIN, LIST]), store = new Store(), model = new Model([READ]);
  store.prev = a.result;
  const how = await runStatusCheck(job, { store, model, open: async () => page, now: () => NOW + DAY });
  assert.strictEqual(how, "read:issued");
  assert.strictEqual(model.calls, 1, "the model reads the changed page, and nothing else");
  assert.strictEqual(page.gotos, 1, "from where the walk ended, not from the start");
  assert.strictEqual(store.result?.state, "issued");
  assert.ok(!store.result?.unchanged);
  assert.notStrictEqual(store.result?.replay?.mark, a.result.replay?.mark);
  assert.deepStrictEqual(store.result?.replay?.trail, a.result.replay?.trail);
  assert.strictEqual(store.result?.license_path, "w1/receipts/f1-license-BT-778812.pdf");
  assert.match(model.seen[0], /its status text has changed since/);
});

test("a way that no longer fits the portal is dropped and the check starts over the old way", async () => {
  const a = await first();
  // the sign-in button now says something else
  const moved = { ...SIGNIN, buttons: [{ selector: "button:Sign in", text: "Continue with ID.me" }] };
  const page = new Page([moved, REVIEW]), store = new Store(), model = new Model([{ name: "give_up", input: { reason: "the sign-in changed" } }]);
  store.prev = a.result;
  assert.strictEqual(await runStatusCheck(job, { store, model, open: async () => page, now: () => NOW + DAY }), "gave_up");
  assert.strictEqual(page.gotos, 2, "back to the start");
  assert.deepStrictEqual(page.clicked, [], "the renamed button was not pressed");
  assert.strictEqual(model.calls, 1);
  // the filing's number is no longer on the page the way leads to: not "the same", the model is asked
  const other = { ...REVIEW, text: "BT-000001 Another record Status: In review. Last updated November 30, 2026" };
  const page2 = new Page([SIGNIN, other]), store2 = new Store(), model2 = new Model([{ name: "give_up", input: { reason: "not listed" } }]);
  store2.prev = a.result;
  assert.strictEqual(await runStatusCheck(job, { store: store2, model: model2, open: async () => page2, now: () => NOW + DAY }), "gave_up");
  assert.strictEqual(model2.calls, 1);
  assert.ok(!store2.result);
});

test("the walk runs under the guards: never what pays, never the password in a text box, never past a CAPTCHA, never off the portal", async () => {
  const login = { username: "owner1", password: "pw-secret", host: "sjpermits.org" };
  const on = (u: string) => new URL(u).hostname === "sjpermits.org";
  const mark = "a".repeat(64);
  const walk = (pages: PageState[], trail: StatusReplay["trail"], url = "https://sjpermits.org/records") => { const p = new Page(pages); return walkTrail(p, { v: 1, trail, url, mark }, login, on).then((s) => ({ s, p })); };
  let r = await walk([LIST, LIST], [{ do: "click", selector: "button:Pay fees", text: "Pay fees" }]);
  assert.ok(r.s === null && r.p.clicked.length === 0, "a button that pays is never pressed, even from a kept way");
  r = await walk([SIGNIN, LIST], [{ do: "pass", selector: "#user" }]);
  assert.ok(r.s === null && r.p.filled.length === 0, "the password never goes into a text box");
  r = await walk([SIGNIN, LIST], [{ do: "user", selector: "#pw" }]);
  assert.ok(r.s === null && r.p.filled.length === 0, "nor the username into the password box");
  const captcha = empty({ url: "https://sjpermits.org/login", frames: ["https://www.google.com/recaptcha/api2/anchor"], markers: ["g-recaptcha"], text: "I'm not a robot" });
  r = await walk([captcha, LIST], [{ do: "user", selector: "#user" }]);
  assert.ok(r.s === null && r.p.filled.length === 0, "a CAPTCHA stops the walk: nobody solves it");
  r = await walk([SIGNIN, empty({ url: "https://evil.example/records" })], [{ do: "user", selector: "#user" }, { do: "pass", selector: "#pw" }, { do: "click", selector: "button:Sign in", text: "Sign in" }]);
  assert.strictEqual(r.s, null, "ending off the portal is not the page");
  r = await walk([SIGNIN, LIST], [{ do: "click", selector: "button:Sign in", text: "Sign in" }], "https://sjpermits.org/other");
  assert.strictEqual(r.s, null, "ending on another page is not the page");
  r = await walk([SIGNIN, LIST], [{ do: "click", selector: "button:Gone", text: "Gone" }]);
  assert.strictEqual(r.s, null, "a button that is gone ends the walk");
  // a CAPTCHA on the way ends the whole check as before
  const a = await first();
  const page = new Page([captcha]), store = new Store(), model = new Model([]);
  store.prev = a.result;
  assert.strictEqual(await runStatusCheck(job, { store, model, open: async () => page, now: () => NOW + DAY }), "captcha");
  assert.strictEqual(model.calls, 0);
});

test("a kept way read back from the database is checked like any outside data", () => {
  const good: StatusReplay = { v: 1, trail: [{ do: "user", selector: "#user" }], url: "https://sjpermits.org/records", mark: "b".repeat(64) };
  assert.ok(replayOk(good));
  for (const bad of [null, undefined, {}, { ...good, v: 2 }, { ...good, url: "http://sjpermits.org/records" }, { ...good, url: "javascript:alert(1)" }, { ...good, mark: "zz" },
    { ...good, trail: "x" }, { ...good, trail: Array.from({ length: MAX_TRAIL + 1 }, () => ({ do: "wait", ms: 10 })) }, { ...good, trail: [{ do: "eval", selector: "x" }] },
    { ...good, trail: [{ do: "wait", ms: NaN }] }, { ...good, trail: [{ do: "click", selector: "a" }] }, { ...good, trail: [null] }]) {
    assert.ok(!replayOk(bad), JSON.stringify(bad)?.slice(0, 80));
  }
});

test("a way too long to be worth keeping isn't kept, and an unmatched read keeps none", async () => {
  const many: ToolCall[] = Array.from({ length: MAX_TRAIL + 1 }, () => ({ name: "wait", input: { ms: 1 } }));
  const store = new Store(), model = new Model([...many, READ_REVIEW]);
  assert.strictEqual(await runStatusCheck(job, { store, model, open: async () => new Page([REVIEW]), now: () => NOW }), "read:in_review");
  assert.strictEqual(store.result?.replay, undefined);
  const store2 = new Store(), model2 = new Model([{ name: "read_status", input: { state: "issued", status: "Issued", confirmation_seen: "BT-000000" } }]);
  assert.strictEqual(await runStatusCheck(job, { store: store2, model: model2, open: async () => new Page([REVIEW]), now: () => NOW }), "unmatched");
  assert.strictEqual(store2.result?.replay, undefined);
});
