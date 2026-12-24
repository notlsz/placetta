// A problem that lasts, told to the team once. Until 2026-12-24 each day's check filed a new task: the $149 price missing
// from Stripe made 56 of them, one a day, and a list of 56 tasks is a list nobody reads (docs/LESSONS.md). One key, one
// task: its words follow the problem, it opens again if someone ticks it off while the problem is still there, and it is
// closed the day the problem is gone, with the dated copies from before.
type Res = PromiseLike<{ error: { message?: string; code?: string } | null }>;
type Done = { eq(c: string, v: string): { is(c: string, v: null): Res }; like(c: string, v: string): { is(c: string, v: null): Res } };
export type StandingDb = { from(t: string): { upsert(row: Record<string, unknown>, o: { onConflict: string }): Res; update(row: Record<string, unknown>): Done } };

export async function standing(db: StandingDb, key: string, problem: { title: string; detail?: Record<string, unknown> } | null, now = new Date()): Promise<void> {
  const gone = { done_at: now.toISOString() };
  const old = await db.from("team_tasks").update(gone).like("dedupe", `${key}:%`).is("done_at", null);
  const r = problem
    ? await db.from("team_tasks").upsert({ kind: "billing", workspace_id: null, title: problem.title.slice(0, 200), detail: problem.detail ?? {}, dedupe: key, done_at: null, done_by: null }, { onConflict: "dedupe" })
    : await db.from("team_tasks").update(gone).eq("dedupe", key).is("done_at", null);
  const e = old.error ?? r.error;
  if (e) console.error("standing task", key, String(e.code ?? e.message ?? "").slice(0, 120));
}
