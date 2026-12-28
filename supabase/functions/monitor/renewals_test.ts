// deno test supabase/functions/monitor/renewals_test.ts
// Renewal jobs: every permit expiring within 60 days, or lapsed, gets one job (worded normal, urgent or lapsed), and
// never two for the same permit and expiry. It used to start only for a renewal first seen 31 to 60 days out.
import "./test_env.ts";
import { deepStrictEqual as eq, ok } from "node:assert";
import { deadlineUpdates, LAPSED_DAYS, storeUpdates, renewalJobs, renewalKey, startRenewals, type RenewalIO } from "./index.ts";
import { urgency } from "../_shared/odelia.ts";

const today = "2026-10-17";
const add = (n: number) => new Date(Date.parse(today + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const CJK = /[一-鿿]/;
const dl = (id: string, n: number, title: string, app?: string) => ({ id, date: add(n), kind: "renewal", title: { en: title, zh: title === "Sign permit renewal" ? "招牌许可续期" : title }, ...(app ? { app } : {}) });
const store = (permits: { name: string; zh?: string; n: number }[], apps: string[] = []) => ({ id: "st-1", name: { en: "Flushing", zh: "法拉盛" }, stage: "open", apps,
  permits: permits.map((p) => ({ name: { en: p.name, zh: p.zh ?? p.name }, expires: add(p.n) })) });

Deno.test("first seen 31 to 60 days out: a normal job, and no extra Update", () => {
  const [j, ...rest] = renewalJobs("w", { deadlines: [dl("d1", 45, "Renew the sign permit", "app-sign")] }, today);
  eq(rest.length, 0);
  eq([j.urgency, j.days, j.expires, j.permit, j.app_id, j.update], ["normal", 45, add(45), "app:app-sign", "app-sign", null]);
  ok(j.prompt.startsWith(`Start the renewal: sign permit, expiring ${add(45)}. Find the agency's renewal form`), j.prompt);
  eq(j.title, { en: "Renewal started: sign permit", zh: "已开始续办：sign permit" });
  ok(!/urgent|lapsed/i.test(j.prompt));
});

// until 2026-12-10 it wrote "Approve it soon so it doesn't lapse" here, before anyone knew whether anything would wait
Deno.test("first seen inside 30 days: an urgent job, and nothing said to the owner until it's known what waits for them", () => {
  const [j] = renewalJobs("w", { deadlines: [dl("d1", 12, "Sign permit renewal", "app-sign")] }, today);
  eq([j.urgency, j.days], ["urgent", 12]);
  ok(/^Start the renewal: Sign permit, expiring \d{4}-\d{2}-\d{2}, in 12 days\. This is urgent: do it today\./.test(j.prompt), j.prompt);
  eq(j.title, { en: "Urgent renewal started: Sign permit", zh: "已开始紧急续办：招牌许可" });
  eq(j.update, null);
  // today and tomorrow read as words
  ok(/expiring \S+, today\./.test(renewalJobs("w", { deadlines: [dl("d1", 0, "Sign permit renewal")] }, today)[0].prompt));
  ok(/, tomorrow\./.test(renewalJobs("w", { deadlines: [dl("d1", 1, "Sign permit renewal")] }, today)[0].prompt));
});

Deno.test("already lapsed: a lapsed job telling the owner to stop that activity if the law requires it, and to file now", () => {
  const [j] = renewalJobs("w", { stores: [store([{ name: "Place of assembly permit", zh: "集会场所许可", n: -3 }])] }, today);
  eq([j.urgency, j.days, j.permit, j.app_id], ["lapsed", -3, "store:st-1:place of assembly permit", null]);
  ok(/^Start the renewal: Place of assembly permit at Flushing, which expired on \S+, 3 days ago\. It has lapsed\./.test(j.prompt), j.prompt);
  ok(/already renewed/.test(j.prompt) && /renewal or reinstatement/.test(j.prompt) && /stop that activity until it's renewed/.test(j.prompt) && /check with the agency/.test(j.prompt) && /no other legal advice/.test(j.prompt));
  eq(j.title, { en: "Lapsed permit, renewal started: Place of assembly permit at Flushing", zh: "许可已过期，已开始续办：法拉盛的集会场所许可" });
  const u = j.update!;
  ok(u.title.en === "Lapsed: Place of assembly permit at Flushing. Odelia started the renewal" && CJK.test(u.title.zh), u.title.en);
  ok(/stop that activity until it's renewed/.test(u.body!.en) && /renewal or reinstatement now/.test(u.body!.en) && /Check with the agency/.test(u.body!.en), u.body!.en);
  ok(/暂停/.test(u.body!.zh) && /恢复申请/.test(u.body!.zh) && /主管机构确认/.test(u.body!.zh), u.body!.zh);
  // a renewal reminder that lapsed gets one too (it used to get nothing at all)
  eq(renewalJobs("w", { deadlines: [dl("d2", -10, "Business tax certificate renewal")] }, today)[0]?.urgency, "lapsed");
});

Deno.test("out of range: nothing beyond 60 days, nothing lapsed longer than 90, nothing for other deadlines", () => {
  eq(renewalJobs("w", { deadlines: [dl("d1", 61, "Renew")] }, today), []);
  eq(renewalJobs("w", { deadlines: [dl("d1", -LAPSED_DAYS - 1, "Renew")] }, today), []);
  eq(renewalJobs("w", { deadlines: [{ id: "d1", date: add(5), kind: "due", title: { en: "File", zh: "File" } }] }, today), []);
  eq(renewalJobs("w", null, today), []);
  eq(renewalJobs("w", { deadlines: "x", stores: [{ id: 3 }, { id: "s", permits: [{ name: "", expires: add(3) }, { name: "x", expires: "soon" }] }] }, today), []);
});

Deno.test("one job per permit: a permit and its renewal reminder, two reminders, and a lapsed record that was renewed", () => {
  // the store's sign permit and the reminder on its application are the same permit: one job, the soonest
  const both = renewalJobs("w", { apps: [{ id: "app-sign", name: { en: "Sign permit", zh: "招牌许可" } }], deadlines: [dl("d1", 45, "Renew the sign permit", "app-sign"), dl("d2", 20, "Sign permit renewal", "app-sign")],
    stores: [store([{ name: "Sign permit", n: 20 }], ["app-sign"])] }, today);
  eq(both.map((j) => [j.permit, j.days, j.urgency]), [["app:app-sign", 20, "urgent"]]);
  // a lapsed record with a later expiry on file was renewed: no job for the old one
  eq(renewalJobs("w", { stores: [store([{ name: "Food permit", n: -5 }, { name: "Food permit", n: 300 }])] }, today), []);
  // different permits each get their own
  eq(renewalJobs("w", { stores: [store([{ name: "Food permit", n: 40 }, { name: "Sign permit", n: 10 }])] }, today).map((j) => j.urgency).sort(), ["normal", "urgent"]);
});

/** The claims table and agent-run, in memory. */
function fakeIO(o: { failStarts?: number } = {}) {
  const claims = new Map<string, { run?: string }>(), started: string[] = [], updates: string[] = [];
  let fail = o.failStarts ?? 0;
  const io: RenewalIO = {
    open: async (ws, key, since) => [...claims.keys()].some((k) => { const [w, kk, d] = k.split("|"); return w === ws && kk === key && d >= since; }),
    claim: async (ws, key, expires) => { const k = `${ws}|${key}|${expires}`; if (claims.has(k)) return false; claims.set(k, {}); return true; },
    release: async (ws, key, expires) => { claims.delete(`${ws}|${key}|${expires}`); },
    started: async (ws, key, expires, run) => { claims.get(`${ws}|${key}|${expires}`)!.run = run; },
    start: async (_ws, prompt) => { if (fail > 0) { fail--; return null; } started.push(prompt); return `run-${started.length}`; },
    update: async (u) => { updates.push(u.dedupe); },
  };
  return { io, claims, started, updates };
}

Deno.test("never two jobs for the same permit and expiry, run after run, as the days count down", async () => {
  const f = fakeIO();
  const state = { deadlines: [dl("d1", 45, "Renew the sign permit", "app-sign")], stores: [store([{ name: "Place of assembly permit", n: -3 }])] };
  eq(await startRenewals("w", renewalJobs("w", state, today), today, f.io), 2);
  eq(await startRenewals("w", renewalJobs("w", state, today), today, f.io), 0, "the same day again");
  // 20 days on, the sign permit is urgent (12 days out) and the lapse is 23 days old: still the same jobs
  const later = add(20);
  eq(renewalJobs("w", state, later).map((j) => j.urgency).sort(), ["lapsed", "urgent"]);
  eq(await startRenewals("w", renewalJobs("w", state, later), later, f.io), 0, "as it gets urgent");
  eq(f.started.length, 2);
  eq(f.updates, [`renewal-job:store:st-1:place of assembly permit:${add(-3)}`], "only the lapsed one left an Update; the normal one didn't");
  ok([...f.claims.keys()].every((k) => k.includes(renewalKey("app:app-sign")) || k.includes(renewalKey("store:st-1:place of assembly permit"))) && [...f.claims.values()].every((c) => c.run));
});

Deno.test("an open job for a permit holds a second reminder for it; a renewed permit's next cycle gets a new job", async () => {
  const f = fakeIO();
  await startRenewals("w", renewalJobs("w", { deadlines: [dl("d1", 20, "Sign permit renewal", "app-sign")] }, today), today, f.io);
  // someone adds another reminder for the same application with a different date: the open job covers it
  eq(await startRenewals("w", renewalJobs("w", { deadlines: [dl("d9", 50, "Renew the sign permit", "app-sign")] }, today), today, f.io), 0);
  // a year on, the renewed permit comes due again: its new expiry gets its own job
  const next = add(330);
  eq(await startRenewals("w", renewalJobs("w", { deadlines: [dl("d1", 380, "Sign permit renewal", "app-sign")] }, next), next, f.io), 1);
  eq(f.started.length, 2);
});

Deno.test("a few at a time, most urgent first: the rest start on the next days", async () => {
  const f = fakeIO();
  const state = { stores: [store([{ name: "Food permit", n: 50 }, { name: "Sign permit", n: 9 }, { name: "Assembly permit", n: -2 }])] };
  eq(await startRenewals("w", renewalJobs("w", state, today), today, f.io), 2);
  ok(/Assembly permit/.test(f.started[0]) && /Sign permit/.test(f.started[1]), "the lapsed one, then the soonest");
  eq(await startRenewals("w", renewalJobs("w", state, add(1)), add(1), f.io), 1);
  ok(/Food permit/.test(f.started[2]));
});

Deno.test("a job that couldn't start lets its claim go, so the next day tries again", async () => {
  const f = fakeIO({ failStarts: 1 });
  const jobs = renewalJobs("w", { deadlines: [dl("d1", 12, "Sign permit renewal", "app-sign")] }, today);
  eq(await startRenewals("w", jobs, today, f.io), 0);
  eq([f.claims.size, f.updates.length], [0, 0], "no claim kept and no Update about a job that didn't start");
  eq(await startRenewals("w", jobs, add(1), f.io), 1);
  eq([f.started.length, f.claims.size, f.updates], [1, 1, []]);
});

// 2026-12-09: a renewal started from Home at 80 days and filed was started again by the monitor at 60, and the owner was
// told at 30, 14, 7 and 1 days to ask for a renewal the agency already had.
Deno.test("a renewal already filed or approved: no second job, and nobody is told to start it", () => {
  const apps = (o: Record<string, unknown>) => [{ id: "app-sign", name: { en: "Sign permit", zh: "招牌许可" }, status: "approved" }, { id: "app-sign-r", name: { en: "Sign permit: renewal", zh: "招牌许可：续期" }, renewalOf: "app-sign", ...o }];
  const st = (n: number, o: Record<string, unknown>) => ({ apps: apps(o), deadlines: [dl("d1", n, "Sign permit renewal", "app-sign")], stores: [store([{ name: "Sign permit", zh: "招牌许可", n }], ["app-sign", "app-sign-r"])] });
  const told = (n: number, o: Record<string, unknown>) => { const s = st(n, o); return [...deadlineUpdates("w", s.deadlines, today, s.apps), ...storeUpdates("w", s.stores, today, s.apps)]; };
  const count = (o: Record<string, unknown>) => [90, 60, 30, 14, 7, 1].reduce((k, n) => k + told(n, o).length, 0);
  for (const o of [{ status: "filing" }, { status: "review" }, { status: "approved", filed: { status: "accepted", decided: add(-1) } }]) {
    eq(renewalJobs("w", st(40, o), today), [], `${o.status}: not started twice`);
    eq(count(o), 0, `${o.status}: nothing for the owner to do`);
  }
  // not filed yet, sent back, or approved a round ago: the date still needs someone
  for (const o of [{ status: "draft" }, { status: "review", filed: { status: "rejected" } }, { status: "approved", filed: { status: "accepted", decided: add(-330) } }]) {
    eq(renewalJobs("w", st(40, o), today).length, 1, JSON.stringify(o));
    eq(count(o), 12, JSON.stringify(o));
  }
  // it ran out while the agency has the renewal: the owner is told, once for each record, and not told to file again
  const out = told(-2, { status: "review" });
  eq(out.map((u) => urgency(u, new Set())), ["urgent", "urgent"]);
  ok(out.every((u) => /already filed/.test(u.body!.en) && /check with it whether you may carry on/.test(u.body!.en) && CJK.test(u.body!.zh) && /^(Lapsed: )/.test(u.title.en)), JSON.stringify(out));
  eq(told(-2, { status: "approved", filed: { status: "accepted", decided: add(-5) } }), []);
});

Deno.test("the job names the licence it renews, so last time's answers come over", () => {
  const [j] = renewalJobs("w", { deadlines: [dl("d1", 45, "Renew the sign permit", "app-sign")] }, today);
  ok(/renewal true and renews_application_id app-sign/.test(j.prompt), j.prompt);
});

// 2026-12-10: the 60, 30, 14, 7 and 1 day notices said "Ask Placetta to start the renewal" while Odelia had it ready.
Deno.test("a renewal Odelia has: the date notices say where it stands, not to ask for it", () => {
  const apps = [{ id: "app-sign", name: { en: "Sign permit", zh: "招牌许可" }, status: "approved" }, { id: "app-sign-r", name: { en: "Sign permit: renewal", zh: "招牌许可：续期" }, renewalOf: "app-sign", status: "draft" }];
  const why = { en: "The fee ($900) is over your $500 per-filing cap.", zh: "费用超过上限。" };
  const card = (o: Record<string, unknown> = {}) => [{ id: "ap1", kind: "file", app: "app-sign-r", title: { en: "File the renewal", zh: "提交续期" }, ...o }];
  const told = (n: number, approvals: unknown[]) => [...deadlineUpdates("w", [dl("d1", n, "Sign permit renewal", "app-sign")], today, apps, approvals), ...storeUpdates("w", [store([{ name: "Sign permit", zh: "招牌许可", n }], ["app-sign", "app-sign-r"])], today, apps, approvals)].map((u) => u.body!);
  for (const n of [60, 30, 14, 7, 1]) {
    const open = told(n, []), up = told(n, card()), kept = told(n, card({ autopilotWhy: [why] }));
    eq([open.length, up.length, kept.length], [2, 2, 2], `${n} days`);
    ok([...open, ...up, ...kept].every((b) => !/Ask Placetta|can start/.test(b.en) && !/可以让快哉|可以开始续办/.test(b.zh) && CJK.test(b.zh)), JSON.stringify(open));
    ok(open.every((b) => /Odelia is preparing the renewal/.test(b.en)) && up.every((b) => /waits for your approval\.$/.test(b.en)) && kept.every((b) => b.en.endsWith(why.en) && b.zh.endsWith(why.zh)), JSON.stringify(kept));
  }
  // nothing started: the words stay as they were
  ok(deadlineUpdates("w", [dl("d1", 30, "Sign permit renewal", "app-sign")], today, [apps[0]], [])[0].body!.en.endsWith("Ask Placetta to start the renewal."));
});

// docs/AUTONOMY.md item 115: a store its app says closed has its renewals held until the owner answers
Deno.test("a store its app says closed: no renewal job, and the alert says why it waits", () => {
  const shut = { ...store([{ name: "Sign permit", n: 45 }, { name: "Health permit", n: -3 }], ["app-sign"]), closedApp: { source: "Square", on: today } };
  const other = { ...store([{ name: "Sign permit", n: 45 }]), id: "st-2", name: { en: "Astoria", zh: "阿斯托里亚" } };
  const state = { stores: [shut, other], deadlines: [dl("d1", 40, "Renew the sign permit", "app-sign"), dl("d2", 50, "Renew the business license")] };
  const jobs = renewalJobs("w", state, today);
  eq(jobs.map((j) => j.permit).sort(), ["deadline:d2", "store:st-2:sign permit"], "only the open store's permit and the business-wide reminder");
  // before the mark, the same state starts the closed store's jobs too
  const { closedApp: _c, ...reopened } = shut;
  eq(renewalJobs("w", { ...state, stores: [reopened, other] }, today).length, 5, "Still open puts all five back in play");
  const ups = storeUpdates("w", [{ ...shut, permits: [{ name: { en: "Sign permit", zh: "招牌许可" }, expires: add(60) }, { name: { en: "Health permit", zh: "卫生许可" }, expires: add(-3) }] }], today);
  eq(ups.length, 2);
  ok(ups.every((u) => /Square says this location closed, so Odelia holds the renewal\./.test(u.body!.en) && /Square 显示此门店已关闭/.test(u.body!.zh)), JSON.stringify(ups.map((u) => u.body)));
  ok(!ups.some((u) => /can start the renewal now|Operating without it/.test(u.body!.en)));
  const dls = deadlineUpdates("w", [dl("d1", 60, "Renew the sign permit", "app-sign"), dl("d2", 60, "Renew the business license")], today, [], [], [shut]);
  ok(/holds the renewal/.test(dls[0].body!.en), dls[0].body!.en);
  ok(/Ask Placetta to start the renewal/.test(dls[1].body!.en), "a reminder no store holds is told as before");
});

// bug hunt, 2026-12-28: a business that starts from the store check keeps each license on its store and as a reminder
Deno.test("a license its store keeps and a reminder names: one job and one alert, not two", () => {
  const joes = { ...store([{ name: "Food Service Establishment Permit", n: 20 }]), name: { en: "Joe's Pizza", zh: "乔的披萨" } };
  const rm = (n: number, id = "rn-1") => ({ id, date: add(n), kind: "renewal", title: { en: "Joe's Pizza: renew the Food Service Establishment Permit", zh: "乔的披萨：续期餐饮服务许可" } });
  eq(renewalJobs("w", { stores: [joes], deadlines: [rm(20)] }, today).map((j) => j.permit), ["store:st-1:food service establishment permit"]);
  eq(deadlineUpdates("w", [rm(20)], today, [], [], [joes]).length + storeUpdates("w", [joes], today).length, 1);
  // renewed on the store's page: the old reminder starts nothing
  eq(renewalJobs("w", { stores: [store([{ name: "Sign permit", n: 385 }])], deadlines: [dl("r", 20, "Flushing: renew the sign permit")] }, today).length, 0);
  // a reminder for a license its store doesn't list, or with a later date than the store's, still counts
  eq(renewalJobs("w", { stores: [store([])], deadlines: [dl("r", 20, "Flushing: renew the sign permit")] }, today).map((j) => j.permit), ["deadline:r"]);
  eq(renewalJobs("w", { stores: [store([{ name: "Sign permit", n: -5 }])], deadlines: [dl("r", 20, "Flushing: renew the sign permit")] }, today).map((j) => j.permit).sort(), ["deadline:r", "store:st-1:sign permit"]);
});

Deno.test("a person's own certificate: no job files it, and the owner hears whose it is, also once it lapsed", () => {
  const mine = ["Renew Marco's food protection certificate", "Renew José’s food handler card", "Driver's License expires"];
  eq(renewalJobs("w", { deadlines: mine.map((t, k) => dl("p" + k, 20, t)) }, today).length, 0);
  const u = deadlineUpdates("w", [dl("p", 20, mine[1]), dl("q", -3, mine[0])], today);
  eq(u.map((x) => x.body!.en), [`Expires ${add(20)}. José renews it. Ask Odelia to remind them in the language they read.`, `It expired ${add(-3)}. Marco can't do the work it covers until it's renewed.`]);
  ok(u.every((x) => CJK.test(x.body!.zh)));
  eq(renewalJobs("w", { deadlines: [dl("v", 20, "Renew the vendor's license"), dl("t", 20, "Trader's License expires"), dl("w", 20, "Workers' compensation certificate expires")] }, today).length, 3, "a business's own license still gets its job");
});
