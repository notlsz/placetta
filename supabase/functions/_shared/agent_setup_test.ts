// deno test -A supabase/functions/_shared/agent_setup_test.ts
// The email an owner gets when an AI agent sets up Placetta for them: who set it up, what the plan holds, the link,
// that only their address can approve, and that ignoring it changes nothing. In both languages.
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { ownerEmail, type SetupRow } from "./agent_setup.ts";

const row: SetupRow = { what: "Bubble tea shop", place: "Flushing, NY", place_zh: "纽约法拉盛", us_state: "NY", name: "Lucky Leaf Tea", state: {}, permits: 9, lang: "en", owner_email: "owner@luckyleaf.test", agent: "Example agent" };
const link = "https://www.placetta.com/app/?s=AbCdEfGhJk.1893456000.EwczhPtP0QQwO2J3";
const exp = new Date("2026-12-26T12:00:00Z");

Deno.test("the owner's email names the agent, the plan, the link and the way out", () => {
  const m = ownerEmail(row, link, exp);
  assertEquals(m.subject, "Approve your Placetta plan for Bubble tea shop in Flushing, NY");
  assert(m.text.startsWith("Example agent, an AI agent, set up Placetta for Lucky Leaf Tea: 9 permits for Bubble tea shop in Flushing, NY"), m.text);
  assert(m.text.includes(link) && m.text.includes("2026-12-26") && /only for this email address/.test(m.text) && /ignore this email/.test(m.text));
  const one = ownerEmail({ ...row, permits: 1, agent: null }, link, exp);
  assert(one.text.startsWith("An AI agent set up Placetta for Lucky Leaf Tea: 1 permit for"), one.text);
  const zh = ownerEmail({ ...row, lang: "zh", what: "奶茶店" }, link, exp);
  assert(zh.subject.includes("纽约法拉盛奶茶店") && zh.text.includes(link) && zh.text.includes("忽略"), zh.text);
});
