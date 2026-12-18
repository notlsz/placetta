/* How often the owner hears that something waits on them, and what Updates shows of it (src/notice.ts).
   Run: npm run test:notice

   The case this exists for (the founder's Updates page, Dec 4): two approvals waited 22 days and made 44 notices, two a
   morning, plus a Monday "all clear" beside them. Told once and reminded on days 3 and 10, that is 3. */
import { announced, announcedByText } from "../src/renewalNews";
import { foldUpdates, isStanding, noticeKey, reminderNo, standingNotice, textedRows, toldBefore, toldKeys, toldOf, REMIND_AFTER, REMIND_EVERY, type Foldable } from "../src/notice";
import { same } from "../src/model";
import { dayGroup } from "../src/time";

let fails = 0, n = 0;
const ok = (c: unknown, m: string, x?: unknown) => { n++; if (c) console.log("ok  ", m); else { console.error("FAIL", m, x === undefined ? "" : JSON.stringify(x).slice(0, 600)); fails++; } };
const eq = (a: unknown, b: unknown, m: string) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });
const day = (iso: string, plus: number) => new Date(Date.parse(iso + "T12:00:00Z") + plus * 864e5).toISOString().slice(0, 10);

const irvine = { key: "a:ap-irvine", title: same("Ask City of Irvine for tenant improvement permit fees") };
const oc = { key: "a:ap-oc", title: same("Ask OC Environmental Health for plan check and health permit fees") };

/* ---- the key is the things, not the day ---- */
eq(noticeKey(["a:1", "a:2"]), noticeKey(["a:2", "a:1"]), "the same things in any order are the same notice");
ok(noticeKey(["a:1", "a:2"]) !== noticeKey(["a:1", "a:3"]) && noticeKey(["a:1"]) !== noticeKey(["a:1", "a:2"]), "different things are a different notice");
ok(/^[0-9a-f]{16}$/.test(noticeKey(["a:1"])), "the key is short and plain");

/* ---- reminders: day 3, day 10, day 24, then every 30 ---- */
eq([0, 1, 2, 3, 9, 10, 23, 24, 53, 54, 84].map(d => reminderNo("2026-11-12", day("2026-11-12", d))), [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 5], "which reminder is due on each day");
eq([REMIND_AFTER, REMIND_EVERY], [[3, 10, 24], 30], "the schedule itself");

/* ---- the founder's 22 days: the monitor runs every morning with the same two things waiting ---- */
{
  const written = new Map<string, string>();   // dedupe -> the day it was written (the database keeps one row per key)
  const START = "2026-11-12";
  for (let d = 0; d <= 22; d++) {
    const today = day(START, d);
    const base = `needs:${noticeKey([irvine.key, oc.key])}`, first = written.get(base) ?? null;
    const reminded = Math.max(0, ...[...written.keys()].map(k => Number(/:r(\d+)$/.exec(k)?.[1] ?? 0)));
    const u = standingNotice([irvine, oc], [], today, { first, reminded, oneTap: 2 });
    if (u && written.has(u.dedupe)) ok(false, `day ${d}: wrote a notice it had already written`);
    if (u && !written.has(u.dedupe)) written.set(u.dedupe, today);
  }
  eq(written.size, 3, "22 mornings, the same two things: 3 notices (it was 44)");
  eq([...written.values()], [START, day(START, 3), day(START, 10)], "on the first day, day 3 and day 10");
  const firstU = standingNotice([irvine, oc], [], START, { first: null, oneTap: 2 })!;
  ok(/^2 things need you$/.test(firstU.title.en) && /both can be approved in one tap/.test(firstU.body.en) && /City of Irvine/.test(firstU.body.en) && /Nothing is filed, paid, signed or sent/.test(firstU.body.en), "the first says what, how to answer in one tap, and that nothing goes without a yes", firstU);
  ok(/需要您/.test(firstU.title.zh) && /一键批准/.test(firstU.body.zh), "in Chinese too");
  const r1 = standingNotice([irvine, oc], [], day(START, 3), { first: START, oneTap: 2 })!;
  ok(/Still waiting on you: 2 things, 3 days now/.test(r1.title.en) && r1.dedupe.endsWith(":r1"), "a reminder says how long it has waited");
  eq(standingNotice([irvine, oc], [], day(START, 4), { first: START, reminded: 1 }), null, "the day after a reminder: nothing");
  // a morning the monitor missed is made up the next day, under the same key, so it can only land once
  eq(standingNotice([irvine, oc], [], day(START, 5), { first: START, reminded: 0 })?.dedupe, r1.dedupe, "a missed reminder is written the next morning");
}
/* ---- a new thing is told at once; one answered is a new, smaller set ---- */
{
  const third = { key: "a:ap-sign", title: same("Sign the health permit application") };
  const u = standingNotice([irvine, oc, third], [], "2026-11-14", { first: null })!;
  ok(/^3 things need you$/.test(u.title.en) && u.dedupe !== `needs:${noticeKey([irvine.key, oc.key])}`, "a third thing waiting is a new notice, the same day");
  const one = standingNotice([oc], [], "2026-11-14", { first: null })!;
  ok(/^1 thing needs you$/.test(one.title.en), "one thing: singular");
  eq(standingNotice([], [], "2026-11-14"), null, "nothing waiting, nothing started: no notice");
}
/* ---- what Odelia started is her progress: its own quiet note, never mixed into a repeat ---- */
{
  const mv = [{ title: same("Asked Lena Park for the signed lease") }];
  const a = standingNotice([], mv, "2026-11-14")!;
  ok(a.dedupe === "started:2026-11-14" && /Odelia started 1 thing on her own/.test(a.title.en) && !/need/.test(a.title.en), "started on a day nothing waits");
  const b = standingNotice([irvine], mv, "2026-11-14", { first: null })!;
  ok(/^1 thing needs you\. Odelia started 1 on her own$/.test(b.title.en) && b.dedupe.startsWith("needs:"), "the first notice carries what she started that day");
  const c = standingNotice([irvine], mv, "2026-11-15", { first: "2026-11-14" })!;
  ok(c.dedupe === "started:2026-11-15" && !/need/.test(c.title.en), "already told, she started something: only that, not the ask again");
  const d2 = standingNotice([irvine], mv, "2026-11-19", { first: "2026-11-14", reminded: 1 })!;
  ok(d2.dedupe === "started:2026-11-19", "reminded already, she started something: only that");
}

/* ---- one card, told once: a run of hers ends with a card waiting and the owner gets that run's email; the next morning
        doesn't tell it again as new. The monitor every morning, reading back the rows the database keeps. ---- */
{
  type Row = { dedupe: string; created_at: string; title: string; body: { en: string; keys?: string[] } };
  const mornings = (o: { start: string; days: number; runs: Record<number, string[]>; needs: (d: number) => typeof irvine[] }) => {
    const rows: Row[] = [];
    for (let d = 0; d <= o.days; d++) {
      const today = day(o.start, d), needs = o.needs(d);
      if (needs.length) {
        const base = `needs:${noticeKey(needs.map(x => x.key))}`, own = rows.filter(r => r.dedupe.startsWith(base));
        const exact = { first: own.find(r => r.dedupe === base)?.created_at ?? null, reminded: Math.max(0, ...own.map(r => Number(/:r(\d+)$/.exec(r.dedupe)?.[1] ?? 0))) };
        const u = standingNotice(needs, [], today, toldOf(rows, needs.map(x => x.key), today, exact));
        if (u && !rows.some(r => r.dedupe === u.dedupe)) rows.push({ dedupe: u.dedupe, created_at: today + "T13:00:00Z", title: u.title.en, body: u.body });
      }
      if (o.runs[d]) rows.push({ dedupe: `run:${d}`, created_at: today + "T18:00:00Z", title: "Placetta finished", body: { en: "Ready", keys: o.runs[d] } });
    }
    return rows;
  };
  const said = (rows: Row[]) => rows.filter(r => !r.dedupe.startsWith("run:")).map(r => [r.created_at.slice(0, 10), r.title]);
  const one = mornings({ start: "2026-12-01", days: 12, runs: { 0: [irvine.key] }, needs: d => (d >= 1 ? [irvine] : []) });
  eq(said(one), [["2026-12-04", "Still waiting on you: 1 thing, 3 days now"], ["2026-12-11", "Still waiting on you: 1 thing, 10 days now"]], "a card the run's own email told: nothing the next morning, reminders on days 3 and 10 from that email");
  const unsent = mornings({ start: "2026-12-01", days: 2, runs: { 0: [] }, needs: d => (d >= 1 ? [irvine] : []) });
  eq(said(unsent), [["2026-12-02", "1 thing needs you"]], "a run whose email never went told nobody, so the morning does");
  const two = mornings({ start: "2026-12-01", days: 4, runs: {}, needs: d => (d >= 2 ? [irvine, oc] : [irvine]) });
  eq(said(two), [["2026-12-01", "1 thing needs you"], ["2026-12-03", "1 new thing needs you"], ["2026-12-04", "Still waiting on you: 2 things, the oldest for 3 days"]], "a second thing: only it is news, and the reminder keeps the first one's day");
  const news = two.find(r => /new thing/.test(r.title))!;
  ok(/OC Environmental Health/.test(news.body.en) && !/City of Irvine/.test(news.body.en) && /1 more you already know about is still waiting\./.test(news.body.en) && /Nothing is filed, paid, signed or sent/.test(news.body.en), "it names the new one and counts the other", news.body.en);
  eq(news.body.keys, [oc.key], "and records only what it named");
  const answered = mornings({ start: "2026-12-01", days: 9, runs: {}, needs: d => (d >= 5 ? [oc] : [irvine, oc]) });
  eq(said(answered).map(x => x[0]), ["2026-12-01", "2026-12-04"], "one of two answered: the other isn't told again as new, nor reminded again the next day");
  // a notice from before the keys were recorded is found by its own row, as it was
  eq(toldOf([{ created_at: "2026-12-01T13:00:00Z", body: same("x") }], [irvine.key], "2026-12-03", { first: "2026-12-01T13:00:00Z", reminded: 0 }), { first: "2026-12-01T13:00:00Z", reminded: 0 }, "rows with no keys: the set's own first notice still counts");
  eq(toldOf([], [irvine.key], "2026-12-03"), { first: null, reminded: 0 }, "no rows: new");
  eq([toldKeys([{ created_at: "2025-12-01T13:00:00Z", body: { keys: [irvine.key] } }], "2026-12-03").size, toldKeys([{ created_at: "2026-11-02T13:00:00Z", body: { keys: [irvine.key, 7, null] } }, { created_at: "2026-11-02T13:00:00Z", body: null }], "2026-12-03").size], [0, 1], "told a year ago is news again; a reminder's longest wait isn't");
  // what a run may count as told: only what went out, to every owner
  const up = ["a", "b"], sent = { emails: 1, mailed: true, texted: 0 };
  eq(announced(up, sent), ["a:a", "a:b"], "emailed: every card in it");
  eq([announced(up, { ...sent, mailed: false }), announced(up, { ...sent, texted: 1 }), announced(up, { emails: 0, mailed: false, texted: 0 })], [[], [], []], "an email that didn't go, an owner reached by text (a queued text can still be dropped), nobody reached: nothing counts as told");
}

/* ---- a text that went counts as told (docs/AUTONOMY.md item 15) ---- */
{
  // a run ended with Irvine's card waiting; its one owner takes texts, so no email went and the run's Update has no keys
  const run = { created_at: "2026-12-14T15:00:00Z", body: { ...same("Placetta finished"), byText: announcedByText(["ap-irvine"], { emails: 0, mailed: false, texters: 1, texts: 0 }) } };
  const went = { approval_id: "ap-irvine", user_id: "u1", sent_at: "2026-12-14T15:10:00Z", note: null };
  const morning = (sent: { approval_id: string; user_id: string; sent_at: string | null; note: string | null }[], today = "2026-12-15", rows: { created_at: string; body: unknown }[] = [run]) =>
    standingNotice([irvine], [], today, toldOf([...rows, ...textedRows(rows, sent)], [irvine.key], today));
  eq(morning([went]), null, "the text went the day before: the morning doesn't tell it again");
  ok(morning([])?.title.en === "1 thing needs you", "no text went (still queued, or dropped by the three-a-day limit): the morning tells it", morning([]));
  ok(morning([{ ...went, sent_at: null }]) !== null, "a text put back after a failed send tells nobody");
  ok(morning([{ ...went, note: "unnamed" }]) !== null, "a text that went without naming the card (past the first four, or cut to fit) tells nobody");
  ok(morning([{ ...went, approval_id: "ap-oc" }]) !== null, "another card's text doesn't count for this one");
  const two = [{ ...run, body: { ...run.body, byText: announcedByText(["ap-irvine"], { emails: 0, mailed: false, texters: 2, texts: 0 }) } }];
  ok(morning([went], "2026-12-15", two) !== null, "two owners texted, one text went: not told");
  eq(morning([went, { ...went, user_id: "u2", sent_at: "2026-12-14T16:00:00Z" }], "2026-12-15", two), null, "both went: told");
  eq(textedRows(two, [went, { ...went, sent_at: "2026-12-14T16:00:00Z" }]), [], "the same owner twice is still one owner");
  eq(textedRows(two, [went, { ...went, user_id: "u2", sent_at: "2026-12-14T16:00:00Z" }]).map(r => r.created_at), ["2026-12-14T16:00:00Z"], "told on the day the last of them went");
  // reminders run from the text's day: day 3 after it, the first reminder
  ok(/^Still waiting on you/.test(morning([went], "2026-12-17")?.title.en ?? ""), "three days after the text: the first reminder, not a first notice", morning([went], "2026-12-17"));
  eq(textedRows([{ created_at: "2026-12-14T15:00:00Z", body: same("x") }, { created_at: "x", body: null }, { created_at: "x", body: { byText: { keys: ["a:ap-irvine"], n: 0 } } }, { created_at: "x", body: { byText: { keys: "a:ap-irvine", n: 1 } } }], [went]), [], "an Update with no byText, a broken one or zero owners counts nothing");
  // what a run may record: only when every other owner was emailed, and nobody hears its words by text without its cards
  eq(announcedByText(["a", "b", "c", "d"], { emails: 1, mailed: true, texters: 1, texts: 0 }), { keys: ["a:a", "a:b", "a:c"], n: 1 }, "emailed the rest, texted one: the three cards texted, to one owner");
  eq([announcedByText(["a"], { emails: 1, mailed: false, texters: 1, texts: 0 }), announcedByText(["a"], { emails: 0, mailed: false, texters: 1, texts: 1 }), announcedByText(["a"], { emails: 1, mailed: true, texters: 0, texts: 0 }), announcedByText([], { emails: 0, mailed: false, texters: 1, texts: 0 })],
    [null, null, null, null], "an email that didn't go, an owner who hears only the run's words by text, nobody texted, no cards: nothing recorded");
}

/* ---- the changeover: someone the old daily notices already told is not told again as new ---- */
{
  const old = [0, 1, 2].map(d => ({ created_at: `2026-11-${12 + d}T13:00:00Z`, body: same(`Only you can do these: - ${irvine.title.en} - ${oc.title.en} Nothing is filed, paid, signed or sent to an agency until you approve.`) }));
  eq(toldBefore(old, [irvine.title.en, oc.title.en]), { first: "2026-11-12T13:00:00Z", last: "2026-11-14T13:00:00Z" }, "the old notices named both things: told since the first of them, last on the newest");
  eq(toldBefore(old, [irvine.title.en, "Sign the health permit application"]), null, "a thing the old notices never named is new");
  eq(toldBefore([], [irvine.title.en]), null, "no old notices: new");
  eq(toldBefore(old, []), null, "nothing waiting: nothing to match");
  // the founder's workspace: told every morning from Nov 12 to Dec 3. What the monitor does on each morning after the
  // change, with what it reads back from the database each time
  const daily = Array.from({ length: 22 }, (_, d) => ({ created_at: `${day("2026-11-12", d)}T13:00:00Z`, body: same(`- ${irvine.title.en}\n- ${oc.title.en}`) }));
  const was = toldBefore(daily, [irvine.title.en, oc.title.en])!;
  const wrote: string[] = [], on: string[] = [];
  for (let d = 22; d <= 60; d++) {
    const today = day("2026-11-12", d);
    const written = Math.max(0, ...wrote.map(k => Number(/:r(\d+)$/.exec(k)?.[1] ?? 0)));
    const u = standingNotice([irvine, oc], [], today, { first: was.first, reminded: Math.max(written, reminderNo(was.first, was.last)) });
    if (u) { ok(!wrote.includes(u.dedupe), `${today}: not written twice`); wrote.push(u.dedupe); on.push(today); }
  }
  eq(on, [day("2026-11-12", 24), day("2026-11-12", 54)], "after the change: silence the first morning, then day 24 and day 54, where it was two a day");
}

/* ---- the Updates page: 44 repeats fold away ---- */
{
  const rows: Foldable[] = [];
  let id = 0;
  for (let d = 22; d >= 0; d--) {
    const at = new Date(Date.parse("2026-12-04T08:00:00Z") - d * 864e5).toISOString();
    rows.push({ id: "u" + id++, key: `approvals:${at.slice(0, 10)}`, title: same("2 things waiting for your approval, 2 in one tap"), body: same("Ask City of Irvine..."), at, read: d > 1 });
    rows.push({ id: "u" + id++, key: `morning:${at.slice(0, 10)}`, title: same("2 things need you today"), body: same("Only you can do these: ..."), at, read: d > 1 });
  }
  for (const d of [4, 11, 18, 25, 32]) rows.push({ id: "u" + id++, key: `week:2026-x-${d}`, title: { en: "Your week: 1 store all clear", zh: "本周概览：1 家门店一切正常" }, body: same("Open Placetta for the full list."), at: new Date(Date.parse("2026-12-04T08:00:00Z") - d * 864e5).toISOString(), read: true });
  rows.push({ id: "f1", key: "filing:f1:accepted:2026-12-01", title: same("Approved by the agency: Seller's permit"), at: "2026-12-01T10:00:00.000Z", read: false });
  rows.push({ id: "m1", key: "morning:2026-11-20", title: same("2 things need you today. Odelia started 1 on her own"), body: same("..."), at: "2026-11-20T08:00:00.000Z", read: true });
  eq(rows.length, 53, "the founder's page: 53 rows");
  const f = foldUpdates(rows);
  eq(f.map(u => u.id), ["f1", "m1"], "what is left: the agency's approval, and the one morning that had news of its own");
  eq(f.filter(u => !u.read).length, 1, "the bell counts 1, not the repeats");
  ok(isStanding("needs:abc") && isStanding("approvals:2026-12-01") && isStanding("morning:2026-12-01") && !isStanding("started:2026-12-01") && !isStanding("filing:f1"), "which notices only say something is waiting");
  // the same words twice show once, with how often
  const twice = foldUpdates([{ id: "a", title: same("Business license: due in 5 days"), at: "2026-12-03T08:00:00Z", read: true }, { id: "b", title: same("Business license: due in 5 days"), at: "2026-12-02T08:00:00Z", read: false }, { id: "c", title: same("Other"), at: "2026-12-01T08:00:00Z", read: true }]);
  eq(twice.map(u => [u.id, u.times ?? 1, u.read]), [["a", 2, false], ["c", 1, true]], "the same words twice: one row, counted, unread if either was");
  // a week with something in it is kept
  eq(foldUpdates([{ id: "w", key: "week:2026-12-07", title: same("Your week: 2 due in the next 2 weeks"), at: "2026-12-07T08:00:00Z", read: true }]).length, 1, "a week with something due is still shown");
}

/* ---------------------------------------------------------------- the list under its day (Dec 4) */
{
  const now = new Date(2026, 11, 4, 15, 0);   // Friday, Dec 4 2026, 3 pm local
  const at = (d: number, h: number) => new Date(2026, 11, d, h, 0).toISOString();
  eq([at(4, 9), at(3, 23), at(1, 10), new Date(2026, 10, 28, 12).toISOString(), new Date(2026, 10, 27, 12).toISOString()].map(x => dayGroup(x, "en", now)),
    ["Today", "Yesterday", "Tuesday", "Saturday", "Nov 27"], "Today, Yesterday, the weekday within the week, then the date (a week ago is a date: its weekday would be today's)");
  eq([at(4, 0), at(3, 0)].map(x => dayGroup(x, "zh", now)), ["今天", "昨天"], "in Chinese: 今天, 昨天");
  eq(dayGroup(at(1, 10), "zh", now), "周二", "the weekday in Chinese");
  eq(dayGroup(new Date(2025, 11, 1, 9).toISOString(), "en", now), "Dec 1, 2025", "another year carries its year");
}

console.log(fails ? `\n${fails} of ${n} failed` : `\nall ${n} passed`);
process.exit(fails ? 1 : 0);
