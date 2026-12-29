// deno test -A supabase/functions/visa/refund_test.ts : a visa order's fee goes back once, whatever Stripe answers.
// The rules of who may get one are the database's (supabase/tests/visa_through.sql); the whole way is scripts/visa-through.mjs.
import { assert, assertEquals } from "jsr:@std/assert@1";
import { refund, sessionOf, type Stripe } from "./refund.ts";
import { refundEmail, reminder, WHY } from "./tell.ts";

const SID = "cs_test_abcdefghijkl", none = () => undefined;
function world(o: { may?: unknown; post?: () => unknown; kind?: string; pi?: unknown } = {}) {
  const rpcs: string[] = [], posts: [Record<string, string>, string | undefined][] = [];
  const db = { rpc: (fn: string, a: Record<string, unknown> = {}) => { rpcs.push(fn === "visa_refund_failed" ? `${fn}: ${a.p_why}` : fn); return Promise.resolve({ data: fn === "visa_refund_start" ? (o.may ?? { ok: true, state: "asked" }) : null, error: null }); } };
  const stripe: Stripe = { get: () => Promise.resolve({ payment_intent: o.pi === undefined ? "pi_1" : o.pi, metadata: { kind: o.kind ?? "visa" } }), post: (_p, b, k) => { posts.push([b, k]); return Promise.resolve().then(() => o.post?.() ?? { id: "re_1" }); } };
  return { db, stripe, rpcs, posts };
}

Deno.test("allowed: the whole payment, with a key of the order's own, and kept as done", async () => {
  const w = world(); assertEquals(await refund(w.db, w.stripe, none, SID, "unconfirmed"), "sent");
  assertEquals(w.posts, [[{ payment_intent: "pi_1", reason: "requested_by_customer", "metadata[kind]": "visa_refund", "metadata[why]": "unconfirmed" }, `visa-refund-${SID}`]]); assertEquals(w.rpcs, ["visa_refund_start", "visa_refund_done"]);
  assert(!("amount" in w.posts[0][0]), "no amount named is all of it");
});
Deno.test("not allowed, already made, or switched off: Stripe isn't asked", async () => {
  for (const [may, want] of [[null, "no"], [{ ok: false }, "no"], [{ ok: false, state: "sent" }, "already"]] as const) { const w = world({ may }); if (may === null) w.db.rpc = () => Promise.resolve({ data: null, error: null }); assertEquals(await refund(w.db, w.stripe, none, SID, "duplicate"), want); assertEquals(w.posts.length, 0); }
  const off = world(); assertEquals(await refund(off.db, off.stripe, (k) => k === "VISA_REFUNDS" ? "off" : undefined, SID, "unprepared"), "asked"); assertEquals(off.posts.length, 0); assert(/switched off/.test(off.rpcs[1]), "and a person is told why");
});
Deno.test("Stripe down: asked again later. Made by somebody's hand meanwhile: done. A payment that isn't a visa's: never", async () => {
  const down = world({ post: () => { throw new Error("Stripe is down"); } }); assertEquals(await refund(down.db, down.stripe, none, SID, "unprepared"), "asked"); assertEquals(down.rpcs[1], "visa_refund_failed: Stripe is down");
  const hand = world({ post: () => { throw new Error("Charge ch_1 has already been refunded."); } }); assertEquals(await refund(hand.db, hand.stripe, none, SID, "unprepared"), "sent");
  for (const w of [world({ kind: "license" }), world({ pi: null })]) { assertEquals(await refund(w.db, w.stripe, none, SID, "team"), "asked"); assertEquals(w.posts.length, 0); }
  assertEquals(await sessionOf({ get: () => Promise.resolve({ data: [{ id: SID, metadata: { kind: "visa" } }] }) }, "pi_1"), SID);
  assertEquals(await sessionOf({ get: () => Promise.resolve({ data: [{ id: SID, metadata: { kind: "license" } }] }) }, "pi_1"), null);
});

Deno.test("every letter: both languages, the way back, never a passport number asked, nothing promised that isn't so", () => {
  const o = { session: SID, ref: "PV-AAAA-BBBB", to: "TH", from: "US", cents: 4900 };
  for (const lang of ["en", "zh"]) for (const k of ["nudge", "settle", "send", "decision", "before"] as const) {
    const m = reminder(k, { ...o, lang }, lang === "zh" ? "泰国" : "Thailand", "https://www.placetta.com");
    assert(m.subject.includes("PV-AAAA-BBBB") && m.text.includes(`https://www.placetta.com/visas-thanks.html?session_id=${SID}#trip`), `${k} ${lang}`);
    assert(!/[·—]|undefined|\bteam\b|团队|guarantee/.test(m.subject + m.text), `${k} ${lang}: ${m.text}`); assertEquals(/[\u4e00-\u9fff]/.test(m.text), lang === "zh");
  }
  assert(/tdac\.immigration\.go\.th/.test(reminder("before", { ...o, lang: "en" }, "Thailand", "https://www.placetta.com").text), "before flying, the arrival card that place asks for");
  for (const reason of Object.keys(WHY)) for (const lang of ["en", "zh"]) { const m = refundEmail({ ...o, lang, reason }, "Thailand"); assert(m.text.includes("$49") && !/undefined/.test(m.text) && m.text.includes(WHY[reason][lang === "zh" ? 1 : 0]), `${reason} ${lang}`); }
});
