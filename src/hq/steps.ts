/* A store's permissions as steps (src/hq/rollout.ts), from the plan engine every plan in the app is made with (src/plan/preview.ts):
   the same rows, the same agency times and the same order, so a store never has two plans. */
import { B, type Bi } from "../bi";
import { calendarDays, expediteOptions, extraFee, hostOf } from "../forms/expedite";
import { previewPlan } from "../plan/preview";
import { stepTiming } from "../smart";
import { whenOf, type Rush, type Step } from "./rollout";

/** "Building permit for the build-out: We'll confirm with the City of Tampa" is a building permit; the office is beside it. */
const cut = (b: Bi): Bi => B(b.en.replace(/: We'll confirm[\s\S]*$/, "").trim(), b.zh.replace(/[：:]我们会向[\s\S]*$/, "").trim());

export function stepsOf(what: string, where: string, today: string): Step[] {
  const apps = previewPlan(what, where, undefined, { today }).apps, at = new Map(apps.map((a, i) => [a.id, i]));
  return apps.map((a): Step => {
    const t = stepTiming(a), name = a.abstain ? cut(a.name) : a.name, days = t.days.typical;
    // the quickest lane the agency gives a time for, when it is quicker than the ordinary one. The EIN's is free and only for some owners, so it's no lane to buy
    const x = expediteOptions(a.official, today).filter((o) => o.span && o.feeUsd !== 0).map((o) => ({ o, d: calendarDays(o.span!.typical, o.span!.unit) })).filter((y) => y.d < days).sort((p, q) => p.d - q.d)[0];
    const rush: Rush | undefined = x && { id: `${a.official}:${x.o.id}`, name: x.o.label, days: x.d, usd: extraFee(x.o), ...(x.o.feeNote ? { cost: x.o.feeNote } : {}), ...(x.o.only ? { only: x.o.only } : {}), url: x.o.source.url };
    return { id: a.official ?? a.id, name, by: a.agency, days, own: t.timing.kind !== "default", sure: !a.abstain, ...(t.timing.source ?? a.source.url ? { url: t.timing.source ?? a.source.url } : {}), needs: [...new Set(a.checklist.flatMap((c) => { const d = c.dep && c.state !== "done" ? at.get(c.dep) : undefined; return d === undefined ? [] : [d]; }))], when: whenOf(name.en), ...(rush ? { rush } : {}) };
  });
}
export { hostOf };
