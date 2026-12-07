// npm run test:overhead: the overhead ledger's client side (src/overhead.ts): the clock that measures the team's
// minutes, the export and where the measured cost stands. The database side is supabase/tests/overhead_ledger.sql.
import { csvCell, IDLE_MS, MAX_REPORT_S, OVERHEAD_COLUMNS, overheadCsv, standing, WorkClock, type OverheadReport, type OverheadRules } from "../src/overhead";

let failed = 0, checks = 0;
const ok = (c: boolean, what: string) => { checks++; if (!c) { failed++; console.log("FAIL " + what); } };
const eq = (a: unknown, b: unknown, what: string) => ok(Object.is(a, b), `${what}: got ${String(a)}, wanted ${String(b)}`);

/* ------------------------------------------------------------------ the work clock */
const run = (steps: (c: WorkClock, t0: number) => void) => { const t0 = 1_800_000_000_000; const c = new WorkClock(t0); steps(c, t0); return c; };
// a person working for 90 seconds, the tab on screen
let c = run((c, t) => { for (let s = 1; s <= 90; s++) { if (s % 20 === 0) c.active(t + s * 1000); c.tick(t + s * 1000, true); } });
eq(c.pending, 90, "90 seconds worked count as 90");
eq(c.take(), 90, "and are taken whole");
eq(c.take(), 0, "once");
// the tab hidden: nothing counts
c = run((c, t) => { for (let s = 1; s <= 60; s++) c.tick(t + s * 1000, false); });
eq(c.pending, 0, "a hidden tab counts nothing");
// nothing touched for over two minutes: the count stops at two minutes
c = run((c, t) => { for (let s = 1; s <= 600; s++) c.tick(t + s * 1000, true); });
eq(c.pending, IDLE_MS / 1000, "an idle person stops counting after two minutes");
// and starts again when they come back
c = run((c, t) => { for (let s = 1; s <= 600; s++) c.tick(t + s * 1000, true); c.active(t + 600_000); for (let s = 601; s <= 630; s++) c.tick(t + s * 1000, true); });
eq(c.pending, IDLE_MS / 1000 + 30, "and counts again when they return");
// a laptop asleep for an hour adds nothing for the hour
c = run((c, t) => { c.tick(t + 1000, true); c.active(t + 3_600_000); c.tick(t + 3_601_000, true); c.tick(t + 3_602_000, true); });
eq(c.pending, 2, "a tab asleep for an hour adds only the seconds either side");
// fractions of a second are kept for next time, never lost and never doubled
c = run((c, t) => { for (let i = 1; i <= 7; i++) c.tick(t + i * 700, true); });
eq(c.take(), 4, "4.9 seconds reports 4");
c.tick(1_800_000_000_000 + 7 * 700 + 700, true);
eq(c.take(), 1, "and the rest joins the next second");
// the clock going backwards, NaN and infinity never make time
c = run((c, t) => { c.tick(t - 5000, true); c.tick(NaN, true); c.tick(Infinity, true); c.tick(-Infinity, true); c.active(NaN); c.active(Infinity); c.tick(t + 1000, true); });
ok(c.pending >= 0 && c.pending <= 1 && Number.isFinite(c.pending), "a clock that jumps back, NaN and infinity make no time");
// one report never carries more than the server takes
c = run((c, t) => { for (let s = 1; s <= 5000; s++) { c.active(t + s * 1000); c.tick(t + s * 1000, true); } });
eq(c.take(), MAX_REPORT_S, "a report is at most an hour");
eq(c.take(), 5000 - MAX_REPORT_S, "and the rest follows");
// never more than the wall clock, whatever the ticks
c = run((c, t) => { for (let i = 0; i < 10_000; i++) { c.active(t + i * 137); c.tick(t + i * 137, i % 3 !== 0); } });
ok(c.pending <= Math.ceil(10_000 * 137 / 1000), "never more seconds than passed");

/* ------------------------------------------------------------------ where the cost stands */
const rules: OverheadRules = { price_usd: 149, baseline_cost_usd: 73, target_six_month_usd: 13, target_end_usd: 1, contribution_target_pct: 80 };
eq(standing(null, rules), null, "nothing measured stands nowhere");
eq(standing(NaN, rules), null, "NaN stands nowhere");
eq(standing(0.6, rules), "end", "60 cents is the end state");
eq(standing(1, rules), "end", "$1 exactly is the end state");
eq(standing(12.99, rules), "six_month", "$12.99 is inside six months");
eq(standing(40, rules), "today", "$40 is inside today's count");
eq(standing(73.01, rules), "over", "$73.01 is over it");

/* ------------------------------------------------------------------ the export */
eq(csvCell(null), "", "nothing is an empty cell");
eq(csvCell("Seller's permit, CA"), "\"Seller's permit, CA\"", "a comma is quoted");
eq(csvCell("=HYPERLINK(\"http://x\")"), "\"'=HYPERLINK(\"\"http://x\"\")\"", "a formula is disarmed");
eq(csvCell("+1 408 555 0100"), "'+1 408 555 0100", "so is a leading plus");
eq(csvCell(-4.5), "-4.5", "a negative number stays a number");
eq(csvCell("@cmd"), "'@cmd", "and a leading at sign");
const report = { rules, as_of: "", filings: 2, filed: 2, synced_at: null,
  cost: { n: 2, mean: 8.5, median: 8.5, total: 17, team: 4, ai: 0.03, browser: 0.01, telephony: 0, stripe: 4.46 },
  team_minutes: { n: 2, mean: 4, median: 4, total: 8, measured_pct: 75 }, odelia_minutes: { n: 2, mean: 6, replayed_steps: 12, ai_calls: 5 },
  contribution: { n: 2, revenue: 298, cost: 17, pct: 94.3 }, accuracy: { n: 1, first_try_pct: 100 }, speed: { n: 2, median_days_to_submit: 1 },
  competence: { n: 2, human_free_pct: 50, forms_end_to_end: 1 }, by_month: [], by_form: [], dearest: [] } satisfies OverheadReport;
const csv = overheadCsv([{ row: 1, form: "cdtfa-400", agency: "CDTFA", status: "accepted", cost_usd: 4.67, team_minutes: 0, human_free: true, deleted: false }, { row: 2, form: "=cmd", status: "submitted", cost_usd: 13 }], report);
const lines = csv.split("\n");
eq(lines[0], OVERHEAD_COLUMNS.join(","), "the header names every column");
eq(lines[1].split(",").length, OVERHEAD_COLUMNS.length, "a row has a cell per column");
ok(lines[2].includes("'=cmd"), "a form name that looks like a formula is disarmed");
ok(csv.includes("cost_usd_per_filing_mean,8.5,2") && csv.includes("approved_first_try_pct,100,1") && csv.includes("target_six_month_usd,13,0"), "the summary carries each number with its sample and the targets");
ok(!OVERHEAD_COLUMNS.includes("filing_id" as never) && !OVERHEAD_COLUMNS.includes("business" as never), "the export has no filing id and no business name");

console.log(failed ? `FAIL ${failed} of ${checks} checks` : `ok   ${checks} checks: the team's clock counts only time worked, the cost is placed against its marks, the export is safe to open`);
process.exit(failed ? 1 : 0);
