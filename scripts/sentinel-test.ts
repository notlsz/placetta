/* Sentinel (src/sentinel.ts): every item at every stage. Run: npm run test:sentinel */
import { normalizeState } from "../src/core";
import { answersHash } from "../src/forms/versions";
import { B, same, type Application, type Store, type Workspace } from "../src/model";
import { readFileSync } from "node:fs";
import { again, BUILD_FIRST, CLEAN_TO_CLOSE, markerOf, readsBuilt, reconcile, redact, ROTATION, rotationPick, withMarker } from "./sentinel-issues.mjs";
import { holdsFor, NOTIFY_MAX, review, reviewApp, sentinelBrief, sweepPlan, tallyOf } from "../src/sentinel";

let fails = 0;
const ok = (cond: unknown, m: string, extra?: unknown) => { if (cond) console.log("ok  ", m); else { console.error("FAIL", m, extra === undefined ? "" : JSON.stringify(extra).slice(0, 900)); fails++; } };
const TODAY = "2026-12-09";
const plus = (n: number) => { const d = new Date(TODAY + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const f = (label: string, value: string) => ({ id: label, label: same(label), value });
const clean = [f("EIN", "12-3456789"), f("Business email", "mei@goldenox.com"), f("Phone", "(718) 555-0100"), f("ZIP code", "11354"), f("State", "NY"),
  f("Legal business name", "Golden Ox Noodle LLC"), f("Premises address", "39-01 Main St, Flushing, NY 11354")];
const app = (id: string, o: Partial<Application> = {}): Application => ({
  id, name: same(id), agency: same("Agency"), level: "city", status: "draft", fees: [], est: same("about 2 weeks"), source: { label: "x", url: "https://x" },
  fields: clean, checklist: [], ...o,
});
const store = (o: Partial<Store> = {}): Store => ({ id: "s1", name: same("Main St"), address: "39-01 Main St, Flushing, NY 11354", stage: "open", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, ...o });
const ws = (o: Partial<Workspace> = {}): Workspace => ({
  ...normalizeState("Golden Ox", {}),
  facts: [{ id: "f-name", group: "business", label: B("Legal name", "法定名称"), value: same("Golden Ox Noodle LLC"), source: same("Articles") }],
  ...o,
});
const kinds = (w: Workspace, id: string) => reviewApp(w, id, TODAY).map(x => x.kind);

/* ---------------- a clean business says nothing ---------------- */
{
  const w = ws({ apps: [app("a1"), app("a2", { status: "approved", receipt: "r.pdf" })] });
  const fs = review(w, TODAY);
  ok(fs.filter(x => x.severity === "error").length === 0, "a clean draft and an issued filing with its copy have no errors", fs);
  ok(sentinelBrief(ws({ apps: [] }), TODAY) === "", "an empty business gives Odelia no Sentinel block");
}

/* ---------------- before: what it says against what it has ---------------- */
{
  const a = app("a1", { status: "ready", fields: [...clean, f("Owner's SSN last four", "")], checklist: [{ id: "c1", label: same("Lease"), state: "missing" }] });
  const w = ws({ apps: [a] });
  const r = reviewApp(w, "a1", TODAY).find(x => x.kind === "ready.missing");
  ok(r && r.severity === "error" && r.holds && /Lease/.test(r.note.en) && /SSN/.test(r.note.en), "marked ready with a line and a document missing holds, naming both", r);
  ok(holdsFor(w, "a1", TODAY).some(x => x.kind === "ready.missing"), "holdsFor returns it");
  ok(!kinds(ws({ apps: [app("a1", { status: "draft", fields: [...clean, f("Owner's SSN last four", "")] })] }), "a1").includes("ready.missing"), "a draft with blanks isn't called out as falsely ready");
}

/* ---------------- before: one EIN on every filing ---------------- */
{
  const w = ws({ apps: [app("a1"), app("a2"), app("a3", { fields: clean.map(x => x.id === "EIN" ? f("EIN", "12-3456798") : x) })] });
  const bad = reviewApp(w, "a3", TODAY).find(x => x.kind === "same.ein");
  ok(bad && bad.holds && bad.note.en.includes("12-3456798") && bad.note.en.includes("12-3456789"), "the one filing whose EIN differs from the rest holds, showing both", bad);
  ok(!kinds(w, "a1").includes("same.ein") && !kinds(w, "a2").includes("same.ein"), "the filings that agree aren't flagged");
  const tie = ws({ apps: [app("a1"), app("a3", { fields: clean.map(x => x.id === "EIN" ? f("EIN", "12-3456798") : x) })] });
  ok(!review(tie, TODAY).some(x => x.kind === "same.ein"), "two filings that disagree with no record to settle it: no guess at which is wrong");
  const fact = ws({ apps: [app("a1"), app("a3", { fields: clean.map(x => x.id === "EIN" ? f("EIN", "12-3456798") : x) })],
    facts: [{ id: "f-ein", group: "business", label: B("EIN", "EIN"), value: same("12-3456798"), source: same("IRS letter") }] });
  ok(kinds(fact, "a1").includes("same.ein") && !kinds(fact, "a3").includes("same.ein"), "the business's own EIN on record settles it");
  const filed = ws({ apps: [app("a1"), app("a2"), app("a3", { status: "approved", receipt: "r", fields: clean.map(x => x.id === "EIN" ? f("EIN", "12-3456798") : x) })] });
  ok(!kinds(filed, "a3").includes("same.ein"), "an issued filing isn't re-checked line by line");
}

/* ---------------- filled: the form Odelia filled ---------------- */
{
  const base = app("a1");
  const v = { n: 1, at: TODAY, hash: answersHash(base), answers: {}, changed: [], read: { ok: false, checked: 9, problems: [{ id: "EIN", label: same("EIN"), kind: "wrong" as const, note: same("reads 12-345678") }] } };
  const w = ws({ apps: [{ ...base, versions: [v] }] });
  const r = reviewApp(w, "a1", TODAY).find(x => x.kind === "read.wrong");
  ok(r && r.stage === "filled" && r.holds && r.field === "EIN", "a filled form that reads back wrong holds, on its line", r);
  const old = ws({ apps: [{ ...base, versions: [{ ...v, hash: "old" }] }] });
  ok(!kinds(old, "a1").includes("read.wrong"), "a read-back of answers since changed isn't held against the new answers");
  const stale = ws({ apps: [{ ...base, official: "irs-ss4", versions: [{ ...v, hash: "old", read: { ok: true, checked: 9, problems: [] } }] }] });
  ok(kinds(stale, "a1").includes("read.stale"), "a filled form older than its answers says so");
}

/* ---------------- pending: with the agency ---------------- */
{
  const late = ws({ apps: [app("a1", { status: "review", est: same("about 2 weeks"), filed: { status: "submitted", submitted: plus(-40), confirmation: "C-1" } })] });
  const l = reviewApp(late, "a1", TODAY).find(x => x.kind === "agency.late");
  ok(l && l.severity === "warn" && /40 days/.test(l.note.en) && l.fix, "40 days with an agency that publishes 2 weeks: chase it", l);
  const fresh = ws({ apps: [app("a1", { status: "review", filed: { status: "submitted", submitted: plus(-5), confirmation: "C-1" } })] });
  ok(!kinds(fresh, "a1").length, "5 days in, with a confirmation: nothing to say", reviewApp(fresh, "a1", TODAY));
  const noProof = ws({ apps: [app("a1", { status: "review", filed: { status: "submitted", submitted: plus(-5) } })] });
  ok(kinds(noProof, "a1").includes("proof.sent"), "sent with no confirmation or receipt on file: get one");
  const asks = ws({ apps: [app("a1", { filed: { status: "needs_info", note: "Send the floor plan" } })] });
  const n = reviewApp(asks, "a1", TODAY)[0];
  ok(n?.kind === "agency.asks" && n.severity === "error" && !n.holds && n.note.en.includes("floor plan"), "the agency asked for something: an error that doesn't hold (it's already filed), with what it asked", n);
  const back = ws({ apps: [app("a1", { filed: { status: "rejected", note: "Wrong owner name" } })] });
  ok(kinds(back, "a1").includes("agency.returned"), "sent back: say why");
}

/* ---------------- done: issued ---------------- */
{
  const bare = ws({ apps: [app("a1", { status: "approved", renews: same("Every year") })] });
  const k = kinds(bare, "a1");
  ok(k.includes("proof.issued") && k.includes("renewal.missing"), "approved with no copy and a yearly renewal off the calendar: both", k);
  const withDoc = ws({ apps: [app("a1", { status: "approved" })], docs: [{ id: "d1", name: "permit.pdf", kind: "pdf", size: "1 KB", by: "you", at: TODAY, app: "a1", tag: "permit" } as Workspace["docs"][number]] });
  ok(!kinds(withDoc, "a1").includes("proof.issued"), "a document filed under it counts as the copy");
  const expired = ws({ apps: [app("a1", { status: "approved", receipt: "r", renews: same("Every year") })], deadlines: [{ id: "d", date: plus(-3), kind: "renewal", title: same("Renew"), app: "a1" }] });
  const e = reviewApp(expired, "a1", TODAY).find(x => x.kind === "expired");
  ok(e && e.severity === "error", "a renewal date in the past: expired", e);
  const later = ws({ apps: [app("a1", { status: "approved", receipt: "r", renews: same("Every year") })], deadlines: [{ id: "d", date: plus(200), kind: "renewal", title: same("Renew"), app: "a1" }] });
  ok(!kinds(later, "a1").length, "issued, copy on file, renewal on the calendar: nothing");
}

/* ---------------- stores ---------------- */
{
  const w = ws({ apps: [], stores: [store({ permits: [{ name: same("Health permit"), expires: plus(-1) }, { name: same("Sign permit"), expires: plus(12) }, { name: same("Fire permit"), expires: plus(90) }] })] });
  const fs = review(w, TODAY);
  ok(fs.some(x => x.kind === "store.expired" && x.title.en.includes("Health")), "an expired store permit is an error", fs);
  ok(fs.some(x => x.kind === "store.expiring" && x.title.en.includes("Sign") && /12 days/.test(x.note.en)), "12 days left with no renewal on the calendar: warn");
  ok(!fs.some(x => x.title.en.includes("Fire")), "90 days left: nothing yet");
  const cal = ws({ apps: [], stores: [store({ permits: [{ name: same("Sign permit"), expires: plus(12) }] })], deadlines: [{ id: "d", date: plus(10), kind: "renewal", title: same("Renew the sign permit") }] });
  ok(!review(cal, TODAY).length, "a renewal already on the calendar: nothing");
  const opening = ws({ apps: [], stores: [store({ stage: "opening", permits: [{ name: same("Health permit"), expires: plus(-1) }] })] });
  ok(!review(opening, TODAY).length, "a store still opening isn't held to permits on file");
}

/* ---------------- the whole review ---------------- */
{
  const w = ws({
    apps: [app("a1", { status: "ready", fields: [...clean, f("Owner name", "")] }), app("a2", { status: "approved", renews: same("Every year") }),
      app("a3", { abstain: true, status: "ready", fields: [f("x", "")] }), app("a4", { filed: { status: "needs_info" } })],
    stores: [store({ permits: [{ name: same("Health permit"), expires: plus(-1) }] })],
  });
  const fs = review(w, TODAY);
  ok(new Set(fs.map(x => x.id)).size === fs.length, "every finding has its own id");
  ok(JSON.stringify(fs.map(x => x.id)) === JSON.stringify(review(w, TODAY).map(x => x.id)), "the same workspace gives the same findings in the same order");
  const firstWarn = fs.findIndex(x => x.severity === "warn");
  ok(firstWarn === -1 || fs.slice(firstWarn).every(x => x.severity === "warn"), "errors come first");
  ok(!fs.some(x => x.item.id === "a3"), "an application Odelia abstained on isn't reviewed");
  ok(fs.every(x => x.title.en && x.title.zh && x.note.en && x.note.zh), "every finding reads in both languages");
  const t = tallyOf(fs);
  ok(t.errors + t.warnings === fs.length && t.errors >= 3, "the tally counts them", t);
  const brief = sentinelBrief(w, TODAY);
  ok(brief.includes("application_id a1") && brief.includes("holds filing") && brief.split("\n")[0].includes("[error"), "Odelia's brief names the application and leads with an error", brief);
  ok(sentinelBrief(w, TODAY, 2).endsWith(`and ${fs.length - 2} more`), "the brief is capped and says how many more");
}

/* ---------------- the server's sweep ---------------- */
{
  const w = ws({ apps: [app("a1", { status: "ready", fields: [...clean, f("Owner name", "")] }), app("a2", { status: "approved", renews: same("Every year") })] });
  const found = review(w, TODAY), at = TODAY + "T12:00:00.000Z";
  const first = sweepPlan("w1", found, [], at);
  ok(first.rows.length === found.length && first.rows.every(r => r.workspace_id === "w1" && r.last_seen === at), "every finding becomes a row");
  ok(first.notify.length === found.filter(x => x.severity === "error").length && first.notify.every(u => u.kind === "agent" && u.dedupe.startsWith("sentinel:") && u.dedupe.endsWith(TODAY)), "each new error is told once, in the feed", first.notify);
  ok(first.notify.every(u => u.title.en && u.title.zh && u.body.en && u.body.zh), "what it tells reads in both languages");
  const again = sweepPlan("w1", found, found.map(x => ({ finding_id: x.id })), at);
  ok(!again.notify.length && !again.cleared.length, "the same findings next sweep: nothing told again, nothing cleared");
  const fixed = sweepPlan("w1", found.filter(x => x.kind !== "ready.missing"), found.map(x => ({ finding_id: x.id })), at);
  ok(fixed.cleared.includes("a1:ready.missing") && !fixed.notify.length, "a fixed finding clears");
  const many = Array.from({ length: 9 }, (_, i) => ({ ...found.find(x => x.severity === "error")!, id: "x" + i }));
  ok(sweepPlan("w1", many, [], at).notify.length === NOTIFY_MAX, "at most a few new errors reach the feed from one sweep");
  ok(!sweepPlan("w1", found.filter(x => x.severity === "warn"), [], at).notify.length, "a warning never pings the business");
}

/* ---------------- the 30-minute schedule keeps everything tick() did ---------------- */
{
  const body = (f: string) => { const t = readFileSync(f, "utf8"); const i = t.indexOf("create or replace function public.tick()"); return t.slice(i, t.indexOf("end $$;", i)); };
  const before = body("supabase/migrations/20261204120000_inbox_documents.sql"), after = body("supabase/migrations/20261214070000_sentinel.sql");
  const lost = before.split("\n").map(l => l.trim()).filter(Boolean).filter(l => !after.includes(l));
  ok(!lost.length, "the new tick() keeps every line of the one before", lost);
  ok(/m % 30 = 0[\s\S]*'monitor'[\s\S]*"action":"sentinel"/.test(after), "and calls the monitor's Sentinel sweep every 30 minutes");
}

/* ---------------- the code hunt's issues (scripts/sentinel-issues.mjs) ---------------- */
{
  const F = (fp: string, scope: string) => ({ fp, scope, severity: "high", title: "Sentinel: " + fp, body: "what " + fp });
  const one = reconcile([], [F("test:risk:fails", "test:risk")], ["test:risk", "live"]);
  ok(one.create.length === 1 && markerOf(one.create[0].body)?.fp === "test:risk:fails" && markerOf(one.create[0].body)?.clean === 0, "a new finding opens one issue, with its marker", one);
  const issue = { number: 7, title: "x", body: one.create[0].body };
  const still = reconcile([issue], [F("test:risk:fails", "test:risk")], ["test:risk"]);
  ok(!still.create.length && !still.update.length && !still.close.length, "found again, unchanged: nothing to do", still);
  const other = reconcile([issue], [], ["live"]);
  ok(!other.update.length && !other.close.length, "its check didn't run this time: it isn't counted clean", other);
  const c1 = reconcile([issue], [], ["test:risk"]);
  ok(c1.update.length === 1 && markerOf(c1.update[0].body)?.clean === 1 && !c1.close.length, "one clean run: counted, still open", c1);
  const c2 = reconcile([{ ...issue, body: c1.update[0].body }], [], ["test:risk"]);
  ok(CLEAN_TO_CLOSE === 2 && c2.close.length === 1 && c2.close[0].number === 7, "two clean runs in a row: closed", c2);
  const back = reconcile([{ ...issue, body: c1.update[0].body }], [F("test:risk:fails", "test:risk")], ["test:risk"]);
  ok(back.update.length === 1 && markerOf(back.update[0].body)?.clean === 0, "back before it closed: clean count starts over", back);
  ok(reconcile([], [F("a", "live"), F("a", "live")], ["live"]).create.length === 1, "the same finding twice in a run is one issue");
  ok(redact("key sk-ant-api03-abcdefghijklmnop and eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijklmn").split("[redacted]").length === 3, "a key or a JWT never reaches a public issue");
  ok(markerOf(withMarker(withMarker("b", { fp: "x", scope: "s", clean: 1 }), { fp: "x", scope: "s", clean: 0 }))?.clean === 0 && withMarker(withMarker("b", { fp: "x", scope: "s", clean: 1 }), { fp: "x", scope: "s", clean: 0 }).match(/sentinel:/g)?.length === 1, "one marker per issue, the newest");
  const picks = new Set(Array.from({ length: 48 }, (_, i) => rotationPick(ROTATION, Date.parse("2026-12-09T00:00:00Z") + i * 1_800_000)));
  ok(picks.size === ROTATION.length, "a day of half-hour runs covers every test in the rotation");
  const pkg = JSON.parse(readFileSync("package.json", "utf8")).scripts;
  ok(ROTATION.every((t: string) => pkg[t]), "every test in the rotation is a script in package.json", ROTATION.filter((t: string) => !pkg[t]));

  // a suite that reads a built file is not run on a bare checkout (2026-12-29: test:lessons, "fails on main" for a missing file)
  const text = (f: string) => readFileSync(f, "utf8"), huntSrc = text("scripts/sentinel-hunt.mjs");
  const made: Record<string, string> = { "test:a": "node scripts/a.mjs", "test:b": "npm run guides:build && node scripts/a.mjs", "test:c": "npm run -s test:a && node scripts/c.mjs", "test:d": "node scripts/d.mjs" };
  const files: Record<string, string> = { "scripts/a.mjs": 'const i = JSON.parse(readFileSync("site/guides/plan/index.json", "utf8"));', "scripts/c.mjs": "1", "scripts/d.mjs": 'if (!existsSync("site/guides/plan/index.json")) process.exit(2); const i = readFileSync("site/guides/plan/index.json");' };
  const rb = (t: string) => readsBuilt(t, made, (f: string) => { if (!(f in files)) throw new Error("no file"); return files[f]; });
  ok(same(rb("test:a"), ["scripts/a.mjs"]) && same(rb("test:c"), ["scripts/a.mjs"]) && !rb("test:b").length && !rb("test:d").length && !rb("test:none").length,
    "a suite that reads site/guides/ is named, also through the suite it runs; one that builds the guides or asks first is not", [rb("test:a"), rb("test:b"), rb("test:c"), rb("test:d")]);
  const need = ROTATION.filter((t: string) => readsBuilt(t, pkg, text).length);
  ok(need.includes("test:lessons"), "test:lessons reads the built guides, and the rotation knows", need);
  const at = huntSrc.indexOf("execSync(BUILD_FIRST"), run = huntSrc.indexOf("execSync(`npm run -s ${test}`");
  ok(/readsBuilt\(test,/.test(huntSrc) && at > 0 && run > at && /if \(built\) try \{ execSync\(`npm run -s \$\{test\}`/.test(huntSrc), "the hunt builds before a suite that reads built files, and doesn't run it on a failed build");
  // 2026-12-30: and a suite it can finish. test:lessons' three time zones took 21.5 minutes in CI (run 52658825287); the hunt gives a suite 15
  const lessonsMin = 21.5, zones = (pkg["test:lessons"].match(/LESSONS_TZ:-([^}]+)\}/)?.[1] ?? "").split(" ");
  ok(zones.length === 3 && /LESSONS_TZ: "UTC"/.test(huntSrc) && /timeout: 15 \* 60_000[^\n]*LESSONS_TZ/.test(huntSrc) && lessonsMin / zones.length < 15, "test:lessons runs in three time zones, and in one where the hunt has 15 minutes", zones);
  ok(BUILD_FIRST.split("&&").every((c: string) => pkg[c.trim().replace(/^npm run -s /, "")]) && /guides:build/.test(BUILD_FIRST), "what it builds with are scripts in package.json, the guides among them", BUILD_FIRST);

  // the line dropped under a read (2026-12-25): asked again, and only then
  const dropped = () => Object.assign(new TypeError("fetch failed"), { cause: { code: "EPIPE" } });
  const noWait = { sleep: async () => {} };
  let asks = 0;
  const got = await again(async () => { if (++asks < 3) throw dropped(); return "issues"; }, noWait);
  ok(got === "issues" && asks === 3, "a read whose connection dropped twice is asked a third time and answers", { got, asks });
  asks = 0;
  const gone = await again(async () => { asks++; throw dropped(); }, noWait).then(() => "", e => String(e));
  ok(/fetch failed/.test(gone) && asks === 3, "a line that stays down stops the run after three asks", { gone, asks });
  asks = 0;
  const refused = await again(async () => { asks++; throw Object.assign(new Error("GET x: 403"), { answered: true }); }, noWait).then(() => "", e => String(e));
  ok(/403/.test(refused) && asks === 1, "an answer with a status is the answer: asked once", { refused, asks });
  const hunt = readFileSync("scripts/sentinel-hunt.mjs", "utf8");
  ok(/=== "GET" \? again\(ask\) : ask\(\)/.test(hunt), "the hunt asks GitHub's reads again and its writes once");
}

if (fails) { console.error(`\n${fails} failed`); process.exit(1); }
console.log("\nsentinel: all passed");
