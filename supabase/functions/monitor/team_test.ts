// deno test supabase/functions/monitor/team_test.ts
// New hires with nobody asking (team.ts): which workspaces' team is read today.
import "./test_env.ts";
import { deepStrictEqual as assertEquals } from "node:assert";
import { teamDue } from "./team.ts";

const fh = { id: "fh", name: { en: "Food handler cards", zh: "食品从业人员卡" }, agency: { en: "Santa Clara County", zh: "圣克拉拉县" }, level: "county", status: "needs", fees: [], est: { en: "", zh: "" },
  source: { label: "x", url: "https://example.com" }, fields: [], checklist: [], official: "ca-food-handler" };
const hp = { ...fh, id: "hp", name: { en: "Health permit", zh: "卫生许可证" }, official: "ca-scc-food-permit" };
const ws = (id: string, apps: unknown[], autonomy?: string) => ({ id, name: "Lucky Leaf", state: { business: { en: "Lucky Leaf Bistro", zh: "幸运叶" }, apps, ...(autonomy ? { controls: { autonomy } } : {}) } });
const day = (_id: string) => 1;

Deno.test("a workspace with Square and a staff list is read on its weekday", () => {
  assertEquals(teamDue([ws("a", [fh]), ws("b", [hp]), ws("c", [fh])], new Set(["a", "b"]), 1, day, new Set()), ["a"]);
});
Deno.test("not on another day, not twice in a week, not without a point of sale", () => {
  assertEquals(teamDue([ws("a", [fh])], new Set(["a"]), 2, day, new Set()), []);
  assertEquals(teamDue([ws("a", [fh])], new Set(["a"]), 1, day, new Set(["a"])), []);
  assertEquals(teamDue([ws("a", [fh])], new Set(), 1, day, new Set()), []);
});
Deno.test("not under Ask me first or Plan first: nothing changes by itself there", () => {
  assertEquals(teamDue([ws("a", [fh], "ask"), ws("b", [fh], "plan"), ws("c", [fh], "auto")], new Set(["a", "b", "c"]), 1, day, new Set()), ["c"]);
});
Deno.test("a state that can't be read is skipped, never thrown", () => {
  assertEquals(teamDue([{ id: "a", name: "x", state: null }, { id: "b", name: "x", state: "bad" }], new Set(["a", "b"]), 1, day, new Set()), []);
});
