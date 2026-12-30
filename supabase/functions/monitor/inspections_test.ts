// deno test supabase/functions/monitor/inspections_test.ts
import "./test_env.ts";
import { deepStrictEqual as eq, ok } from "node:assert";
import { inspectionWork, PREP } from "./inspections.ts";
import { deadlineUpdates } from "./index.ts";

const b = (s: string) => ({ en: s, zh: s + "（中）" });
const state = { bookings: [
  { id: "bk-1", store: "s1", inspection: "health-preopening", name: b("Pre-operating inspection"), agency: b("NYC Health"), method: "phone", status: "with_team", slot: "2026-11-03, morning", script: "Calling..." },
  { id: "bk-2", store: "s1", inspection: "building-final", name: b("Building final"), agency: b("LADBS"), method: "portal", status: "booked", slot: "2026-10-20, morning" },
  { id: "bk-3", store: "s1", inspection: "fire-final", name: b("Fire final"), agency: b("LAFD"), method: "portal", status: "booked", slot: "2026-10-20, morning", result: { outcome: "passed" } },
  { id: "bk-4", store: "s1", inspection: "fire-final", name: b("Fire final"), agency: b("LAFD"), method: "portal", status: "awaiting_approval", slot: "2026-11-01, morning" },
] };

Deno.test("a phone or email booking is a team task with the call script; a past inspection with no result asks how it went", () => {
  const w = inspectionWork("w", state, "2026-10-22");
  eq(w.tasks.length, 1); ok(/Book the Pre-operating inspection with NYC Health \(phone\), preferred 2026-11-03, morning/.test(w.tasks[0].title));
  eq(w.tasks[0].detail.script, "Calling...");
  eq(w.updates.map((u) => u.dedupe), ["insp-result:bk-2:2026-10-20"], "only the booked one without a result, not the passed one or the one awaiting approval");
  ok(/How did the Building final go/.test(w.updates[0].title.en) && /结果如何/.test(w.updates[0].title.zh));
  eq(inspectionWork("w", null, "2026-10-22"), { tasks: [], updates: [] });
});

Deno.test("an inspection's reminder carries the prep; other deadlines don't", () => {
  const u = deadlineUpdates("w", [{ id: "insp-bk-2-2026-10-25", date: "2026-10-25", kind: "milestone", title: b("Building final, morning") }, { id: "d1", date: "2026-10-25", kind: "due", title: b("Sales tax") }], "2026-10-22");
  ok(u[0].body!.en.includes(PREP.en) && u[0].body!.zh.includes(PREP.zh));
  ok(!u[1].body!.en.includes("mock inspection"));
});

Deno.test("a store its app says closed: no booking task, no how-did-it-go, and its reminder says why it waits (item 147)", () => {
  const stores = [{ id: "s1", apps: ["insp-app"], closedApp: { source: "Square", on: "2026-10-01" } }];
  const before = inspectionWork("w", state, "2026-10-22");
  const w = inspectionWork("w", { ...state, stores }, "2026-10-22");
  eq([before.tasks.length, before.updates.length, w.tasks.length, w.updates.length], [1, 1, 0, 0], "1 team task and 1 ask before, none now");
  const other = inspectionWork("w", { ...state, stores: [{ id: "s2", closedApp: { source: "Square", on: "2026-10-01" } }] }, "2026-10-22");
  eq([other.tasks.length, other.updates.length], [1, 1], "another store closed: this one's work goes on");
  const dl = [{ id: "insp-bk-2-2026-10-25", date: "2026-10-25", kind: "milestone", app: "insp-app", title: b("Building final, morning") }];
  const u = deadlineUpdates("w", dl, "2026-10-22", [], [], stores);
  ok(/Square says this location closed, so Odelia holds the inspection's booking and prep/.test(u[0].body!.en) && !u[0].body!.en.includes("mock inspection"), u[0].body!.en);
  ok(/暂缓检查的预约和准备/.test(u[0].body!.zh));
  ok(deadlineUpdates("w", dl, "2026-10-22", [], [], [])[0].body!.en.includes(PREP.en), "open store: the prep as before");
});
