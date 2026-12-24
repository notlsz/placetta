import { assertEquals } from "jsr:@std/assert@1";
import { standing, type StandingDb } from "./standing.ts";

type Row = { dedupe: string; title: string; done_at: string | null };
function fake(rows: Row[]): StandingDb {
  const ok = Promise.resolve({ error: null });
  return { from: () => ({
    upsert: (row) => { const r = row as unknown as Row, at = rows.find((x) => x.dedupe === r.dedupe); if (at) Object.assign(at, r); else rows.push({ ...r }); return ok; },
    update: (row) => { const set = (hit: (x: Row) => boolean) => ({ is: () => { for (const x of rows) if (hit(x) && x.done_at === null) Object.assign(x, row); return ok; } });
      return { eq: (_c, v) => set((x) => x.dedupe === v), like: (_c, v) => set((x) => x.dedupe.startsWith(v.slice(0, -1))) }; },
  }) };
}

Deno.test("a problem that lasts is one task: kept current, opened again if ticked off too soon, closed when it's gone", async () => {
  const rows: Row[] = [...Array(56)].map((_, i) => ({ dedupe: `billing-health:2026-10-${i}`, title: "Billing health: 1 problem", done_at: null })).concat({ dedupe: "quote:x", title: "Another", done_at: null });
  const db = fake(rows), open = () => rows.filter((r) => !r.done_at).map((r) => r.title);
  await standing(db, "billing-health", { title: "Billing health: 1 problem", detail: { problems: ["no price"] } });
  assertEquals(open(), ["Another", "Billing health: 1 problem"]);
  await standing(db, "billing-health", { title: "Billing health: 2 problems" });
  assertEquals(open(), ["Another", "Billing health: 2 problems"]);
  rows.find((r) => r.dedupe === "billing-health")!.done_at = "ticked off by hand";
  await standing(db, "billing-health", { title: "Billing health: 2 problems" });
  assertEquals(open(), ["Another", "Billing health: 2 problems"]);
  await standing(db, "billing-health", null);
  assertEquals(open(), ["Another"]);
});
