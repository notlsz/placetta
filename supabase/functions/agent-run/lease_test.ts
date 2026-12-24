// Run: deno test supabase/functions/agent-run/lease_test.ts
// The run lease and the workspace save, against an in-memory table that applies each conditional update atomically,
// the way Postgres does.
import { deepStrictEqual as assertEquals, ok as assert, rejects } from "node:assert";
import { claim, landedOrBusy, type LeasedRun, type RunsTable, saveOnto, stamp, stampAfter } from "./lease.ts";

type Row = LeasedRun & { id: string; [k: string]: unknown };
const STALE = 180_000;

function table(rows: Row[], o: { down?: () => boolean } = {}) {
  const db = new Map(rows.map((r) => [r.id, { ...r }]));
  const writes: { fields: Record<string, unknown>; where: Record<string, unknown> }[] = [];
  const t: RunsTable<Row> = {
    async read(id) { await Promise.resolve(); const r = db.get(id); return r ? { ...r } : null; },
    async update(id, fields, where) {
      await Promise.resolve();
      if (o.down?.()) return null;
      writes.push({ fields, where });
      const r = db.get(id);
      if (!r) return 0;
      if (where.heartbeat_at !== undefined && r.heartbeat_at !== where.heartbeat_at) return 0;
      if (where.heartbeat_before !== undefined && !(Date.parse(r.heartbeat_at) < Date.parse(where.heartbeat_before))) return 0;
      if (where.status !== undefined && r.status !== where.status) return 0;
      Object.assign(r, fields);
      return 1;
    },
  };
  return { t, db, writes };
}
const fresh = (over: Partial<Row> = {}): Row => ({ id: "r1", status: "running", attempts: 0, heartbeat_at: stamp(), ...over });

Deno.test("stamps are unique enough to stand for one holder", () => {
  const s = new Set(Array.from({ length: 200 }, () => stamp(1_700_000_000_000)));
  assert(s.size > 150, "random microseconds");
  assert(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}Z$/.test(stamp()), "six fractional digits, as Postgres keeps them");
});

Deno.test("a new run is taken once: a duplicated start or continue with the same ticket finds it taken", async () => {
  const ticket = stamp();
  const { t, db } = table([fresh({ heartbeat_at: ticket })]);
  const [a, b] = await Promise.all([claim(t, "r1", ticket, STALE), claim(t, "r1", ticket, STALE)]);
  assert(!!a !== !!b, "exactly one of two racing instances gets the run");
  assertEquals(db.get("r1")!.attempts, 1);
  assertEquals(await claim(t, "r1", ticket, STALE), null, "a late duplicate gets nothing");
  assertEquals(await claim(t, "r1", null, STALE), null, "nor does the watchdog while the holder is alive");
});

// docs/LESSONS.md, 2026-12-10, "the same stamp": Math.random pinned, so every stamp of one millisecond is the same
// string, the one-in-a-thousand draw that let both of two racing instances take a run in CI.
Deno.test("a claim or a renewal never puts back the value it found, even when the random part repeats", async () => {
  const real = Math.random;
  Math.random = () => 0.999;
  try {
    const now = 1_700_000_000_000;
    assertEquals(stamp(now), stamp(now), "pinned: two stamps of one millisecond are equal");
    assert(stampAfter(stamp(now), now) !== stamp(now) && /\.\d{6}Z$/.test(stampAfter(stamp(now), now)), "a different stamp of the same shape");
    for (const r of [0, 0.5, 0.9995]) { Math.random = () => r; assert(stampAfter(stamp(now), now) !== stamp(now), `differs at ${r}`); }
    Math.random = () => 0.999;
    // a new run claimed twice in the millisecond its ticket was made
    const ticket = stamp(now);
    const { t, db } = table([fresh({ heartbeat_at: ticket })]);
    const [a, b] = await Promise.all([claim(t, "r1", ticket, STALE, now), claim(t, "r1", ticket, STALE, now)]);
    assert(!!a !== !!b, "one of the two gets the run");
    assertEquals(db.get("r1")!.attempts, 1);
    assertEquals(await claim(t, "r1", ticket, STALE, now), null, "the used ticket opens nothing");
    // a hand-over in one millisecond: the instance that left can't write on the ticket it left
    const first = (a ?? b)!;
    const before = db.get("r1")!.heartbeat_at;
    assert(await first.lease.write({ steps: [1] }));
    assert(db.get("r1")!.heartbeat_at !== before, "a renewal changes the value");
    const next = (await first.lease.release({}))!;
    const second = (await claim(t, "r1", next, STALE, now))!;
    assert(second && db.get("r1")!.heartbeat_at !== next, "the next instance's value isn't the ticket");
    assertEquals(await claim(t, "r1", next, STALE, now), null, "a retried continue finds it taken");
    assert(await second.lease.write({ steps: [2] }));
    assertEquals(db.get("r1")!.steps, [2]);
  } finally { Math.random = real; }
});

Deno.test("the watchdog takes only a quiet run, and only one watchdog does", async () => {
  const now = Date.now();
  const { t } = table([fresh({ heartbeat_at: new Date(now - 60_000).toISOString() }), fresh({ id: "r2", heartbeat_at: new Date(now - STALE - 1000).toISOString() }), fresh({ id: "r3", status: "done", heartbeat_at: new Date(0).toISOString() })]);
  assertEquals(await claim(t, "r1", null, STALE, now), null, "a run whose holder spoke a minute ago");
  assertEquals(await claim(t, "r3", null, STALE, now), null, "a finished run");
  const [a, b] = await Promise.all([claim(t, "r2", null, STALE, now), claim(t, "r2", null, STALE, now)]);
  assert(!!a !== !!b, "two watchdogs at once: one wins");
  assertEquals(await claim(t, "r2", "not-the-ticket", STALE, now), null, "a wrong ticket gets nothing");
});

Deno.test("a hand-over: the ticket passes the run on, and the instance that left can't write any more", async () => {
  const start = stamp();
  const { t, db } = table([fresh({ heartbeat_at: start })]);
  const first = (await claim(t, "r1", start, STALE))!;
  assert(await first.lease.write({ steps: [1] }), "the holder saves");
  const ticket = (await first.lease.release({ state: { rounds: 3 } }))!;
  assertEquals([db.get("r1")!.heartbeat_at, (db.get("r1")!.state as { rounds: number }).rounds], [ticket, 3]);
  assertEquals(await first.lease.write({}), false, "a late renewal from the instance that left writes nothing");
  assertEquals(db.get("r1")!.heartbeat_at, ticket, "so the ticket still opens the run");
  // the continue with the ticket, twice (a retried request): one instance
  const [a, b] = await Promise.all([claim(t, "r1", ticket, STALE), claim(t, "r1", ticket, STALE)]);
  const second = (a ?? b)!;
  assert(second && !(a && b));
  assertEquals(await first.lease.write({ steps: [2] }), false, "the old instance's writes still fail once the next one has it");
  assert(await second.lease.write({ steps: [3] }));
  assertEquals(db.get("r1")!.steps, [3]);
});

Deno.test("a holder that went quiet loses the run to the watchdog, and stops", async () => {
  const start = stamp();
  const { t, db } = table([fresh({ heartbeat_at: start })]);
  const slow = (await claim(t, "r1", start, STALE))!;
  // its model call ran long and nothing renewed the lease: the watchdog takes over
  const later = Date.now() + STALE + 5000;
  const dog = (await claim(t, "r1", null, STALE, later))!;
  assert(dog, "the watchdog takes the quiet run");
  assertEquals(await slow.lease.write({ status: "done", reply: "twice" }, { running: true }), false, "the slow instance can't finish it");
  assert(slow.lease.lost);
  assertEquals(db.get("r1")!.reply, undefined, "and no answer was recorded from it");
  assert(await dog.lease.write({ status: "done", reply: "once" }, { running: true }), "the holder finishes");
  assertEquals(await dog.lease.write({ status: "done", reply: "again" }, { running: true }), false, "finishing twice doesn't: the run isn't running any more");
});

Deno.test("finish answers only when its update marked the run done", async () => {
  const start = stamp();
  const { t, db } = table([fresh({ heartbeat_at: start })]);
  const h = (await claim(t, "r1", start, STALE))!;
  assert(await h.lease.write({ steps: ["working"] }), "steps save while it runs");
  db.get("r1")!.status = "stopped";   // the person pressed Stop
  assert(await h.lease.write({ steps: ["stopped"], draft: null }), "the clean-up after a stop still saves");
  assertEquals(await h.lease.write({ status: "done" }, { running: true }), false, "but the run isn't marked done, so nothing is sent");
  assertEquals(db.get("r1")!.status, "stopped");
});

Deno.test("a database that doesn't answer isn't a lost lease", async () => {
  let down = false;
  const start = stamp();
  const { t } = table([fresh({ heartbeat_at: start })], { down: () => down });
  const h = (await claim(t, "r1", start, STALE))!;
  down = true;
  assertEquals(await h.lease.write({ steps: [1] }), false);
  assert(!h.lease.lost, "it may still be ours");
  down = false;
  assert(await h.lease.write({ steps: [2] }), "and when the database is back, it is");
});

Deno.test("writes go one at a time, each on the value the one before left", async () => {
  const start = stamp();
  const { t, writes } = table([fresh({ heartbeat_at: start })]);
  const h = (await claim(t, "r1", start, STALE))!;
  const results = await Promise.all([h.lease.write({ a: 1 }), h.lease.write({ b: 2 }), h.lease.write({ c: 3 })]);
  assertEquals(results, [true, true, true], "a flush and a round save at once don't trip over each other");
  // writes[0] is the claim; each later write is conditional on the value the write before it left
  const chainOk = writes.length === 4 && writes.slice(1).every((w, i) => w.where.heartbeat_at === writes[i].fields.heartbeat_at);
  assert(chainOk, "each write is conditional on the previous one's value");
});

Deno.test("saving onto a busy workspace: re-applies on a clash, never writes over someone else's save, and gives up", async () => {
  // someone saves between every read and write: the save fails after the tries, and every write was conditional
  let version = 0;
  const attempts: string[] = [];
  const busy = { read: async () => ({ w: { n: version }, version: String(version) }), write: async (_w: { n: number }, v: string) => { attempts.push(v); version++; return false; }, tries: 4, pause: async () => {} };
  await rejects(saveOnto(busy, (w) => ({ n: w.n + 100 })), (e: Error & { code?: string }) => e.code === "save_failed");
  assertEquals(attempts, ["0", "1", "2", "3"], "four tries, each against the version it read");
  // one clash, then it goes through, with the change re-applied to the newest copy
  let clash = true, saved: { n: number } | null = null, v = 7;
  const once = { read: async () => ({ w: { n: v }, version: String(v) }), write: async (w: { n: number }, ver: string) => { if (clash) { clash = false; v = 8; return false; } if (ver !== String(v)) return false; saved = w; return true; }, tries: 4, pause: async () => {} };
  assertEquals(await saveOnto(once, (w) => ({ n: w.n + 1 })), { n: 9 });
  assertEquals(saved, { n: 9 }, "applied onto the copy someone else saved, not over it");
  await rejects(saveOnto({ read: async () => null, write: async () => true, tries: 3 }, (w) => w), /gone/, "a workspace that's gone fails the save");
});

Deno.test("an instance about to be stopped passes the run on: the next one takes it, and nothing more comes from this one", async () => {
  const start = stamp();
  const { t, db } = table([fresh({ heartbeat_at: start, attempts: 0 })]);
  const first = (await claim(t, "r1", start, STALE))!;
  assert(await first.lease.write({ state: { rounds: 2 }, attempts: 0 }), "a round is saved");
  // the round in the works when the warning comes: its write is on its way, and lands before the ticket is made
  const late = first.lease.write({ steps: ["found the form"] });
  const ticket = (await first.lease.pass())!;
  assert(await late && ticket, "what was on its way is kept");
  assertEquals([db.get("r1")!.steps, db.get("r1")!.heartbeat_at], [["found the form"], ticket]);
  assert(first.lease.lost, "this instance is done with it");
  assertEquals([await first.lease.write({ status: "done", reply: "twice" }, { running: true }), await first.lease.release({}), await first.lease.pass()], [false, null, null], "it can't finish it, hand it over or pass it on again");
  const second = (await claim(t, "r1", ticket, STALE))!;
  assertEquals([(second.run as unknown as { state: { rounds: number } }).state.rounds, second.run.attempts], [2, 1], "a fresh instance carries on from the last round, as its first try");
  assert(await second.lease.write({ status: "done", reply: "once" }, { running: true }));
  assertEquals(db.get("r1")!.reply, "once");
});

Deno.test("a run that has ended isn't passed on, so what follows its end still happens here", async () => {
  const start = stamp();
  for (const end of [{ status: "done", reply: "here" }, { status: "failed", error: "x" }, { status: "waiting" }]) {
    const { t, db } = table([fresh({ heartbeat_at: start })]);
    const { lease } = (await claim(t, "r1", start, STALE))!;
    const [ended, ticket] = await Promise.all([lease.write(end, { running: true }), lease.pass()]);
    assertEquals([ended, ticket, lease.lost], [true, null, false], end.status);
    assert(await lease.write({ steps: [1] }), "and its own last writes still land");
    assertEquals(db.get("r1")!.status, end.status);
  }
});

Deno.test("a database that doesn't answer during the warning leaves the run with this instance", async () => {
  const start = stamp();
  const { t, db } = table([fresh({ heartbeat_at: start })]);
  const { lease } = (await claim(t, "r1", start, STALE))!;
  const update = t.update; t.update = () => Promise.resolve(null);
  assertEquals([await lease.pass(), lease.lost], [null, false]);
  t.update = update;
  assert(await lease.write({ status: "done", reply: "still ours" }, { running: true }));
  assertEquals(db.get("r1")!.reply, "still ours");
});

Deno.test("a warned instance waits for a round that waits on others, and not for one that eats the time it has left", async () => {
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), took = async (p: Promise<void>) => { const t = performance.now(); await p; return performance.now() - t; };
  assert(await took(landedOrBusy(wait(120), { most: 700, busy: 50 })) > 110, "an agency's page on its way: the round lands");
  const idle = await took(landedOrBusy(new Promise(() => undefined), { most: 150, busy: 50 }));
  assert(idle > 140 && idle < 260, `never longer than the most (${Math.round(idle)} ms)`);
  // work in one piece, and work in small pieces between turns of the loop (as the PDF reader does it)
  const spin = (ms: number) => { const t = performance.now(); while (performance.now() - t < ms); };
  for (const piece of [40, 5]) {
    let stop = false; const work = (async () => { while (!stop) { spin(piece); await wait(0); } })();
    const t = await took(landedOrBusy(work, { most: 700, busy: 50 })); stop = true; await work;
    assert(t < 260, `busy in pieces of ${piece} ms: left after ${Math.round(t)} ms`);
  }
});
