import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { type Due, receiptMessage, receiptRows, sendReceipts, type SigningRecord, whenUtc } from "./signing_receipt.ts";

const signed: SigningRecord = {
  id: "7d0b1c1e-0000-4000-8000-000000000001", kind: "autopilot_signed", workspace_id: "11111111-1111-4111-8111-111111111111", business: "Moonleaf <Tea>", grant_id: "g1",
  email: "mei@moonleaf.test", signer_name: "Mei Lin", signer_title: "Managing Member", at: "2026-12-03T05:01:30.123456Z", ip: "198.51.100.7", user_agent: "Safari test",
  version: "2026-10-29", statement: "I've read and agree to the Autopilot section of the Filing Authorization, and I have authority to sign for this business.", seal: "ab".repeat(32),
  terms: { scope: { stores: ["s1"], agencies: ["City of San José"], forms: ["sj-sign"] }, cap_per_filing: 100, cap_monthly: 500, expires_at: "2027-12-03T05:01:30.000000Z" },
  client: { stores: ["Moonleaf, San José"], filings: ["Sign permit"] }, signature: { kind: "typed" },
};

Deno.test("the time reads as a date and a UTC clock", () => {
  assertEquals(whenUtc("2026-12-03T05:01:30.123456Z"), "Dec 3, 2026, 05:01:30 UTC");
  assertEquals(whenUtc("not a time"), "not a time");
});

Deno.test("the receipt says who, when, from where, what, the caps, and carries the record and its seal", () => {
  const rows = receiptRows(signed), get = (k: string) => rows.find((x) => x.en === k)?.v ?? "";
  assertEquals(get("Signed by"), "Mei Lin, Managing Member (mei@moonleaf.test)");
  assertEquals(get("When"), "Dec 3, 2026, 05:01:30 UTC");
  assert(get("From").includes("198.51.100.7") && get("From").includes("Safari test"));
  assert(get("Agreed to").includes("I have authority to sign") && get("Agreed to").includes("2026-10-29"));
  assertEquals(get("Stores"), "Moonleaf, San José");            // the names the signer saw, not the ids
  assertEquals(get("Agencies"), "City of San José");            // the scope's own when the screen sent none
  assertEquals(get("Fee caps"), "$100 a filing, $500 a month");
  assertEquals(get("Record"), signed.id);
  assertEquals(get("Seal (SHA-256)"), signed.seal);
  const m = receiptMessage(signed, "https://www.placetta.com");
  assert(m.subject.startsWith("Autopilot is on for Moonleaf <Tea>"));
  assert(m.text.includes(signed.seal) && m.text.includes("If you did not sign this") && m.text.includes("封印"));
  assert(m.html.includes("Moonleaf &lt;Tea&gt;") && !m.html.includes("Moonleaf <Tea>"), "the business name is escaped in the HTML");
  assert(m.html.includes("https://www.placetta.com/app/?ws=11111111-1111-4111-8111-111111111111"));
});

Deno.test("turning it off gets its own receipt", () => {
  const off: SigningRecord = { ...signed, kind: "autopilot_revoked", statement: "Turned off Autopilot", terms: { stopped_unsent: 2 }, client: {}, signature: {} };
  const m = receiptMessage(off, "");
  assert(m.subject.startsWith("Autopilot is off for"));
  assert(m.text.includes("Filings stopped before sending: 2") && !m.text.includes("Fee caps") && !m.text.includes("Open Placetta"));
});

Deno.test("every receipt owed is sent and written down, delivered or not", async () => {
  const due: Due[] = [{ record: signed, to_email: "mei@moonleaf.test" }, { record: signed, to_email: "jun@moonleaf.test" }, { record: signed, to_email: "boom@moonleaf.test" }];
  const wrote: [string, string, boolean, string][] = [], mailed: string[] = [];
  const r = await sendReceipts(
    { due: (ws, limit) => { assertEquals([ws, limit], ["w1", 20]); return Promise.resolve(due); }, wrote: (id, email, ok, detail) => { wrote.push([id, email, ok, detail]); return Promise.resolve(); } },
    (to) => { mailed.push(to); if (to.startsWith("boom")) throw new Error("provider down"); return Promise.resolve(to.startsWith("mei") ? { ok: true, detail: "resend msg_1" } : { ok: false, detail: "422 bounced" }); },
    { app: "https://www.placetta.com", ws: "w1" });
  assertEquals(r, { sent: 1, failed: 2 });
  assertEquals(mailed, ["mei@moonleaf.test", "jun@moonleaf.test", "boom@moonleaf.test"]);
  assertEquals(wrote.map((w) => [w[1], w[2]]), [["mei@moonleaf.test", true], ["jun@moonleaf.test", false], ["boom@moonleaf.test", false]]);
  assert(wrote[0][3] === "resend msg_1" && wrote[1][3] === "422 bounced" && wrote[2][3].includes("provider down"));
});
