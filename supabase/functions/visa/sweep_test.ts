import { assert, assertEquals } from "jsr:@std/assert@1";
import { prepareAndTell, reconcile, sweep, type Deps, type Due } from "./sweep.ts";
import type { Data, TripDetails } from "./order.ts";
import raw from "../../../site/data/visas.json" with { type: "json" };

const data = raw as unknown as Data;
const online = data.places.flatMap((p) => p.routes.filter((r) => r.sell && r.portal && !r.only).map((r) => ({ p, r })));
const trip: TripDetails = { name: "ADA LOVELACE", surname: "LOVELACE", given: "ADA", sex: "female", born: "1990-01-02", pob: "London", issued: "2024-01-01", expires: "2034-01-01", arrive: "2027-05-01", leave: "2027-05-10", purpose: "tourism",
  stay: "Hotel One, 1 Main St", phone: "+1 415 555 0134", job: "Engineer, Acme", home: "1 Main St, San Francisco, CA", entry: "Main airport" } as TripDetails;

/** The database's rules in memory: an order is due until its application is mailed, and is claimed by one sweep. */
function world(n: number, o: { mail?: (to: string, k: number) => number } = {}) {
  type Row = Due & { status: string; mailed: boolean; claimed: boolean; nudges: number };
  const rows = new Map<string, Row>(), sent: { to: string; subject: string; text: string }[] = []; let k = 0;
  for (let i = 0; i < n; i++) { const { p, r } = online[i % online.length], session = `cs_test_${String(i).padStart(12, "0")}`;
    rows.set(session, { kind: "prepare", session, ref: `PV-${i}`, route: r.id, to: p.code, from: "US", email: `t${i}@example.com`, lang: i % 3 ? "en" : "zh", details: trip, prepared: false, due: "2027-01-01", status: "preparing", mailed: false, claimed: false, nudges: 0 }); }
  const db = { rpc: (fn: string, a: Record<string, unknown> = {}) => {
    const row = rows.get(String(a.p_session)); let out: unknown = null;
    if (fn === "visa_orders_due") { const due = [...rows.values()].filter((x) => !x.mailed && !x.claimed && x.status !== "refunded").slice(0, Number(a.p_limit)); for (const x of due) x.claimed = true; out = due.map((x) => ({ ...x })); }
    if (fn === "visa_order_prepared" && row) { row.prepared = true; if (a.p_ready && row.status === "preparing") row.status = "ready"; out = { status: row.status }; }
    if (fn === "visa_order_mailed" && row) row.mailed = true;
    if (fn === "visa_order_nudged" && row) row.nudges++;
    if (fn === "visa_order_record") { const s = String(a.p_session), created = !rows.has(s); if (created) rows.set(s, { status: "paid" } as Row); out = { ref: a.p_ref, created }; }
    return Promise.resolve({ data: out, error: null });
  } };
  const f = ((_u: string, i: RequestInit) => { const b = JSON.parse(String(i.body)) as { to: string[]; subject: string; text: string }, to = b.to[0], st = o.mail?.(to, k++) ?? 200; if (st === 200) sent.push({ to, subject: b.subject, text: b.text }); return Promise.resolve(new Response('{"id":"1"}', { status: st })); }) as unknown as typeof fetch;
  const env = (x: string) => ({ RESEND_API_KEY: "re_x", MAIL_FROM: "Placetta <hello@placetta.com>" } as Record<string, string>)[x];
  const deps: Deps = { db: db as Deps["db"], env, data, site: "https://www.placetta.com", f };
  return { rows, sent, deps, release: () => { for (const x of rows.values()) x.claimed = false; } };
}
const mine = (w: ReturnType<typeof world>) => w.sent.filter((x) => x.to.endsWith("@example.com"));

Deno.test("500 paid orders in one day: each prepared and mailed exactly once, whatever order the sweeps come in", async () => {
  const w = world(500); const t = performance.now(); let runs = 0;
  while ([...w.rows.values()].some((x) => !x.mailed)) { await Promise.all([sweep(w.deps), sweep(w.deps)]); w.release(); assert(++runs < 40, "it never finished"); }
  const got = mine(w);
  assertEquals(got.length, 500); assertEquals(new Set(got.map((x) => x.to)).size, 500, "no traveler written to twice");
  assert(got.every((x) => x.text.length > 400), "each email carries the application");
  // the way to the button that types the answers (src/fillPage.ts), to that order's own page, in the email's language
  assert(got.every((x) => /https:\/\/www\.placetta\.com\/visas-thanks\.html\?session_id=cs_test_\d{12}#trip/.test(x.text) && /(one button types these answers into the government's form|一个按钮就会把这些答案填进政府的表格)/.test(x.text)), "each email opens the page with the button");
  assertEquals(new Set(got.map((x) => /cs_test_\d{12}/.exec(x.text)![0])).size, 500, "and never another traveler's");
  console.log(`   500 orders in ${runs} double sweeps, ${Math.round(performance.now() - t)} ms of work; at one sweep every 3 minutes, 25 each, that is 500 an hour`);
});

Deno.test("a mail provider that fails is tried again, and the order is not called done until the email goes", async () => {
  let down = true; const w = world(3, { mail: (to) => (down && to.endsWith("@example.com") ? 500 : 200) });
  assertEquals((await sweep(w.deps)).failed, 3); assert([...w.rows.values()].every((x) => !x.mailed)); assertEquals(mine(w).length, 0);
  down = false; w.release(); assertEquals((await sweep(w.deps)).prepared, 3); assertEquals(mine(w).length, 3);
  assertEquals(w.sent.filter((x) => /^Trip details in/.test(x.subject)).length, 3, "the team is told once, not again on the second try");
});

Deno.test("one order that breaks doesn't stop the others", async () => {
  const w = world(6), rpc = w.deps.db.rpc;
  w.deps.db.rpc = (fn, a) => { if (fn === "visa_order_prepared" && String(a?.p_session).endsWith("2")) throw new Error("the database blinked"); return rpc(fn, a); };
  const r = await sweep(w.deps); assertEquals([r.prepared, r.failed], [5, 1]);
});

Deno.test("paid and left: the reminder carries the way back and never asks for a passport number; and carries no dots", async () => {
  const w = world(1), row = [...w.rows.values()][0]; row.kind = "nudge"; row.details = null; row.lang = "en";
  assertEquals((await sweep(w.deps)).nudged, 1); assertEquals(row.nudges, 1);
  assert(mine(w)[0].text.includes(`https://www.placetta.com/visas-thanks.html?session_id=${row.session}#trip`)); assert(/never ask for your passport number/.test(mine(w)[0].text)); assert(!/[·—]/.test(mine(w)[0].text));
});

Deno.test("a trip Odelia checks first is written to the traveler once she has read the rule, never before", async () => {
  const w = world(1), row = [...w.rows.values()][0], o = { ...row, route: "check", to: "KW", from: "CN" };
  const c = await prepareAndTell(w.deps, o, trip); assert(c.prepared && !c.prepared.rule); assertEquals([c.mailed, mine(w).length, row.status], [false, 0, "preparing"]);
  const checked = { at: "2026-12-24T19:00:00Z", page: "https://www.moi.gov.kw/visas", facts: [{ kind: "rule", say_en: "Chinese citizens apply for a visit visa online.", say_zh: "中国公民须在线申请访问签证。", quote: "Visit visas are applied for online.", url: "https://www.moi.gov.kw/visas", agency_en: "Ministry of Interior", agency_zh: "内政部" }] };
  const r = await prepareAndTell(w.deps, { ...o, lang: "en", checked }, trip); assertEquals([r.mailed, mine(w).length, r.status], [true, 1, "preparing"]);
  assert(mine(w)[0].text.includes("Chinese citizens apply for a visit visa online. https://www.moi.gov.kw/visas"), "with what the government says and its page");
});

Deno.test("with the mail off an order waits for it, and goes out when it comes on", async () => {
  const w = world(2), env = w.deps.env, waits: string[] = [], rpc = w.deps.db.rpc;
  w.deps.db.rpc = (fn, a) => { if (fn === "visa_order_wait") waits.push(String(a?.p_session)); return rpc(fn, a); };
  w.deps.env = () => undefined; const r = await sweep(w.deps);
  assertEquals([r.prepared, r.failed, waits.length, w.sent.length], [0, 2, 2, 0]); assert([...w.rows.values()].every((x) => x.prepared && !x.mailed));
  w.deps.env = env; w.release(); assertEquals((await sweep(w.deps)).prepared, 2); assertEquals(mine(w).length, 2);
});

Deno.test("Stripe's list against ours: a payment whose webhook never came becomes an order, once, across pages", async () => {
  const w = world(0), { p, r } = online[0], cents = (r.price?.[0] ?? 49) * 100;
  const s = (i: number, paid = "paid") => ({ id: `cs_live_${String(i).padStart(12, "0")}`, payment_status: paid, amount_total: 4900, currency: "usd", metadata: { kind: "visa", route: r.id, to: p.code, from: "US", tier: "standard" }, customer_details: { email: `t${i}@example.com` } });
  assert(cents > 0); const asked: string[] = [];
  const stripe = { get: (path: string) => { asked.push(path); return Promise.resolve(path.includes("starting_after") ? { data: [s(3), { id: "cs_live_other0000000", metadata: { kind: "gift" }, payment_status: "paid" }], has_more: false } : { data: [s(1), s(2, "unpaid")], has_more: true }); } };
  assertEquals(await reconcile(w.deps, stripe), 2); assertEquals(w.rows.size, 2); assert(asked[0].includes("status=complete") && asked[1].includes("starting_after=cs_live_000000000002"));
  const before = w.sent.length; await reconcile(w.deps, stripe); assertEquals(w.sent.length, before, "the second look writes to nobody");
});
