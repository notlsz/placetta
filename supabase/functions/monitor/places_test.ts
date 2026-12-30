// deno test supabase/functions/monitor/places_test.ts
// The week's location read with nobody in the app (places.ts): which workspaces' apps are read today.
import "./test_env.ts";
import { deepStrictEqual as assertEquals } from "node:assert";
import { placesWeekDue } from "./places.ts";

const store = { id: "fl", name: { en: "Flushing", zh: "法拉盛" }, address: "41-28 Main St, Flushing, NY 11355", apps: [] };
const ws = (id: string, meta: Record<string, unknown> = {}, autonomy?: string) => ({ id, name: "Moonleaf", state: { business: { en: "Moonleaf Tea", zh: "月叶茶" }, apps: [], stores: [store], meta, ...(autonomy ? { controls: { autonomy } } : {}) } });
const day = (_id: string) => 3;
const read = (on: string) => ({ placesRead: ["square:", "square:fl"], placesReadOn: { square: on } });
const sq = (...ids: string[]) => new Map(ids.map((id) => [id, ["square"]]));

Deno.test("a Square read more than a week ago is read on the workspace's weekday", () => {
  assertEquals(placesWeekDue([ws("a", read("2026-12-17")), ws("b", read("2026-12-25"))], sq("a", "b"), 3, day, new Set(), "2026-12-27"), [{ ws: "a", sources: ["square"] }]);
});
Deno.test("never read, or a store it hasn't been read for: read too", () => {
  assertEquals(placesWeekDue([ws("a"), ws("b", { placesRead: ["square:"], placesReadOn: { square: "2026-12-26" } })], sq("a", "b"), 3, day, new Set(), "2026-12-27").map((x) => x.ws), ["a", "b"]);
});
Deno.test("not on another day, not twice in a week, not without a location app", () => {
  assertEquals(placesWeekDue([ws("a")], sq("a"), 4, day, new Set(), "2026-12-27"), []);
  assertEquals(placesWeekDue([ws("a")], sq("a"), 3, day, new Set(["a"]), "2026-12-27"), []);
  assertEquals(placesWeekDue([ws("a")], new Map(), 3, day, new Set(), "2026-12-27"), []);
  assertEquals(placesWeekDue([ws("a")], new Map([["a", ["gmail"]]]), 3, day, new Set(), "2026-12-27"), []);
});
Deno.test("not under Ask me first or Plan first: nothing changes by itself there", () => {
  assertEquals(placesWeekDue([ws("a", {}, "ask"), ws("b", {}, "plan"), ws("c", {}, "auto")], sq("a", "b", "c"), 3, day, new Set(), "2026-12-27").map((x) => x.ws), ["c"]);
});
Deno.test("a state that can't be read is skipped, never thrown", () => {
  assertEquals(placesWeekDue([{ id: "a", name: "x", state: null }, { id: "b", name: "x", state: "bad" }], sq("a", "b"), 3, day, new Set(), "2026-12-27"), []);
});
