// file/reply.ts: an owner's reply with files goes from Odelia's address only back to the agency's own address that wrote
// about this filing, and only with files from this workspace's Documents (docs/AUTONOMY.md item 22).
import { assertEquals } from "jsr:@std/assert@1";
import { planReply, queueReply, readReplyAsk, REPLY_SAID, type ReplyDb } from "./reply.ts";
import { FakeDb } from "../_shared/fakedb_testkit.ts";

const WS = "11111111-1111-4111-8111-111111111111";
const doc = { name: "Floor plan.pdf", path: `${WS}/docs/floor-plan.pdf` };
const mail = [
  { from_addr: "permits@sanjoseca.gov", message_id: "mail:<abc@sanjoseca.gov>", held: false, created_at: "2026-12-15T10:00:00Z" },
  { from_addr: "Permits@SanJoseCA.gov", message_id: "mail:<newer@sanjoseca.gov>", held: false, created_at: "2026-12-16T10:00:00Z" },
];
const base = { ws: WS, mail, domains: ["sanjoseca.gov"], docs: [doc] };
const ask = (o: Partial<{ to: string; subject: string; body: string; paths: string[] }> = {}) =>
  readReplyAsk({ to: "permits@sanjoseca.gov", subject: "Re: Missing floor plan", body: "Attached is the floor plan you asked for.", paths: [doc.path], ...o });

Deno.test("the agency's own address, with a file from Documents: it goes, as a reply to their latest message", () => {
  const r = planReply(ask(), base);
  assertEquals(r.ok, true);
  if (!r.ok) return;
  assertEquals(r.plan.to, "permits@sanjoseca.gov");
  assertEquals(r.plan.inReplyTo, "<newer@sanjoseca.gov>");
  assertEquals(r.plan.attachments, [doc]);
  assertEquals(r.plan.subject, "Re: Missing floor plan");
});

Deno.test("an address the agency never wrote from about this filing: refused, even on the agency's domain", () => {
  assertEquals(planReply(ask({ to: "director@sanjoseca.gov" }), base), { ok: false, why: "not_the_agency" });
  assertEquals(planReply(ask({ to: "someone@gmail.com" }), { ...base, mail: [...mail, { from_addr: "someone@gmail.com", message_id: "x", held: false }] }), { ok: false, why: "not_the_agency" });
});

Deno.test("mail held back for instructions aimed at an AI doesn't count as the agency's", () => {
  assertEquals(planReply(ask(), { ...base, mail: mail.map((m) => ({ ...m, held: true })) }), { ok: false, why: "not_the_agency" });
});

Deno.test("a government sender off the destination's domain still counts, as Odelia's own answers do", () => {
  const r = planReply(ask({ to: "clerk@county.ca.gov" }), { ...base, mail: [{ from_addr: "clerk@county.ca.gov", message_id: null, held: false }] });
  assertEquals(r.ok && r.plan.inReplyTo, null);
});

Deno.test("files: only this workspace's Documents; none at all is the mailbox path's", () => {
  assertEquals(planReply(ask({ paths: [] }), base), { ok: false, why: "no_files" });
  assertEquals(planReply(ask({ paths: ["22222222-2222-4222-8222-222222222222/docs/floor-plan.pdf"] }), { ...base, docs: [{ name: "x", path: "22222222-2222-4222-8222-222222222222/docs/floor-plan.pdf" }] }), { ok: false, why: "not_in_documents" });
  assertEquals(planReply(ask({ paths: [`${WS}/docs/gone.pdf`] }), base), { ok: false, why: "not_in_documents" });
  const twice = planReply(ask({ paths: [doc.path, doc.path] }), base);
  assertEquals(twice.ok && twice.plan.attachments.length, 1);
});

Deno.test("no address, two addresses, or an empty message: refused", () => {
  assertEquals(planReply(ask({ to: "" }), base), { ok: false, why: "no_recipient" });
  assertEquals(planReply(ask({ to: "permits@sanjoseca.gov, other@sanjoseca.gov" }), base), { ok: false, why: "no_recipient" });
  assertEquals(planReply(ask({ body: "  " }), base), { ok: false, why: "empty" });
});

Deno.test("the request is bounded and a subject can't carry a header", () => {
  const a = readReplyAsk({ to: "a@b.gov", subject: "Re: x\r\nBcc: z@evil.com", body: "x".repeat(9000), paths: Array.from({ length: 20 }, (_, i) => `p${i}`) });
  assertEquals(a.subject.includes("\n"), false);
  assertEquals(a.body.length, 8000);
  assertEquals(a.paths.length, 10);
});

Deno.test("every refusal has words in both languages", () => {
  for (const [k, v] of Object.entries(REPLY_SAID)) { assertEquals(!!v.en && !!v.zh, true, k); }
});

/* ------------------------------ end to end, on the stand-in database ------------------------------ */

const FILING = { id: "f-1", workspace_id: WS, title: { en: "Building permit", zh: "建筑许可" }, portal_url: "https://sjpermits.org/x", payload: { official: "sj-building" } };
function stand(o: { auth?: boolean; stopped?: boolean } = {}) {
  const db = new FakeDb();
  db.tables.agency_mail = [{ workspace_id: WS, filing_id: "f-1", from_addr: "permits@sanjoseca.gov", message_id: "mail:<abc@sanjoseca.gov>", held: false, created_at: "2026-12-15T10:00:00Z" },
    { workspace_id: "22222222-2222-4222-8222-222222222222", filing_id: "f-9", from_addr: "evil@sanjoseca.gov", message_id: "mail:<z>", held: false, created_at: "2026-12-15T10:00:00Z" }];
  db.tables.documents = [{ workspace_id: WS, name: "Floor plan.pdf", path: doc.path }];
  db.rpcs.agency_outbox_add = (a) => {
    if (o.stopped) throw new Error("filing_stopped: the owner stopped this filing");
    if (!o.auth) throw new Error("agent_scope: this filing didn't go in under the agent authorization");
    if (db.rows("agency_outbox").some((r) => r.dedupe === a.p_dedupe)) return null;
    const id = crypto.randomUUID();
    db.rows("agency_outbox").push({ id, ...a, dedupe: a.p_dedupe, status: "held" });
    return id;
  };
  return db;
}
const go = (db: FakeDb, body: Record<string, unknown>) => queueReply(db as unknown as ReplyDb, FILING, body, { card: "ap-1", by: "owner@moonleaf.tea", userId: "u-1", minutes: 10, dest: { email: "permits@sanjoseca.gov", source: "https://www.sanjoseca.gov/x" } });
const BODY = { to: "permits@sanjoseca.gov", subject: "Re: Missing floor plan", body: "Attached is the floor plan.", paths: [doc.path] };

Deno.test("end to end: under the agent authorization it's held in the agency outbox, as a reply, with the file, and audited", async () => {
  const db = stand({ auth: true });
  const r = await go(db, BODY);
  assertEquals(r, { ok: true, reply: { id: (db.rows("agency_outbox")[0].id as string), to: "permits@sanjoseca.gov", minutes: 10, files: 1, queued: true } });
  const row = db.rows("agency_outbox")[0];
  assertEquals([row.p_kind, row.p_to, row.p_in_reply_to, row.p_minutes, row.status], ["rfi_answer", "permits@sanjoseca.gov", "<abc@sanjoseca.gov>", 10, "held"]);
  assertEquals(row.p_attachments, [{ name: "Floor plan.pdf", path: doc.path }]);
  assertEquals(db.rows("audit_log").length, 1);
  // the same card tapped twice is one send
  const again = await go(db, BODY);
  assertEquals(again.ok && again.reply.queued, false);
  assertEquals(db.rows("agency_outbox").length, 1);
  assertEquals(db.rows("audit_log").length, 1);
});

Deno.test("end to end: no agent authorization, or a stopped filing: refused with why, nothing queued", async () => {
  const db = stand();
  assertEquals(await go(db, BODY), { ok: false, why: "agent_scope" });
  assertEquals(await go(stand({ auth: true, stopped: true }), BODY), { ok: false, why: "stopped" });
  assertEquals(db.rows("agency_outbox").length + db.rows("audit_log").length, 0);
});

Deno.test("end to end: another workspace's agency mail or document opens nothing", async () => {
  const db = stand({ auth: true });
  assertEquals(await go(db, { ...BODY, to: "evil@sanjoseca.gov" }), { ok: false, why: "not_the_agency" });
  db.rows("documents").push({ workspace_id: "22222222-2222-4222-8222-222222222222", name: "theirs.pdf", path: `${WS}/docs/theirs.pdf` });
  assertEquals(await go(db, { ...BODY, paths: [`${WS}/docs/theirs.pdf`] }), { ok: false, why: "not_in_documents" });
  assertEquals(db.rows("agency_outbox").length, 0);
});
