import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { REMIND_BEFORE_MIN, rungMail, rungOf, type WhiteGloveTask } from "./white_glove.ts";

const due = "2026-12-07T16:00:00Z", at = (iso: string) => Date.parse(iso);
const task = (d: Partial<NonNullable<WhiteGloveTask["detail"]>> = {}): WhiteGloveTask => ({ id: "t", title: "Ohio Articles of Organization", detail: { white_glove: true, due_at: due, ...d } });

Deno.test("white glove on time: reminded before it's due, everyone told at the time, nothing once started", () => {
  assertEquals(rungOf(task(), false, at("2026-12-07T15:00:00Z")), null, "an hour out: nothing yet");
  assertEquals(rungOf(task(), false, at("2026-12-07T15:21:00Z")), "remind", "39 minutes out: the team is reminded");
  assertEquals(rungOf(task({ reminded_at: "x" }), false, at("2026-12-07T15:50:00Z")), null, "reminded once only");
  assertEquals(rungOf(task({ reminded_at: "x" }), false, at("2026-12-07T16:00:00Z")), "escalate", "at the time: everyone");
  assertEquals(rungOf(task({ reminded_at: "x", escalated_at: "y" }), false, at("2026-12-07T17:00:00Z")), null, "told once");
  assertEquals(rungOf(task(), true, at("2026-12-07T16:30:00Z")), null, "a specialist started it: nothing");
  assertEquals(rungOf({ ...task(), detail: { due_at: due } }, false, at("2026-12-07T16:30:00Z")), null, "only white glove");
  assertEquals(rungOf(task({ due_at: null }), false, at("2026-12-07T16:30:00Z")), null, "no time, no ladder");
  assert(REMIND_BEFORE_MIN - 9 >= 30, "a 9-minute monitor still gives at least 30 minutes' notice");
});

Deno.test("white glove on time: the emails say what, for whom, by when, New York time", () => {
  const r = rungMail("remind", "Ohio Articles of Organization", "Jade Garden LLC", due, "https://app.example");
  assertEquals(r.subject, "Start by Mon 11:00 AM ET: Ohio Articles of Organization (Jade Garden LLC)");
  assert(/Placetta Fill/.test(r.text) && r.text.includes("https://app.example/app/queue"));
  const e = rungMail("escalate", "Ohio Articles of Organization", "", due, "");
  assertEquals(e.subject, "Due now, not started: Ohio Articles of Organization (a customer)");
  assert(/Start this filing/.test(e.text) && !/queue:/.test(e.text));
});
