// Overhead across every filing (supabase/migrations/20261207090000_overhead_ledger.sql): what the team console's
// Overhead tab shows and exports, and the timer that measures the team's own minutes. The founder, Dec 7: "log all
// filing cost and minutes done thru odelia in the future for us to easily be able to track and monitor our overhead
// across thousands hundreds of filings."

export type OverheadRules = { price_usd: number; baseline_cost_usd: number; target_six_month_usd: number; target_end_usd: number; contribution_target_pct: number };
export type OverheadMonth = {
  month: string; filed: number; approved: number; cost_mean: number | null; team: number | null; ai: number | null; browser: number | null; telephony: number | null;
  stripe: number | null; team_minutes: number | null; revenue: number | null; cost: number | null; contribution_pct: number | null; human_free_pct: number | null;
  first_try_pct: number | null; median_days_to_submit: number | null;
};
export type OverheadForm = { form: string; agency: string | null; filed: number; cost_mean: number | null; team_minutes: number | null; human_free_pct: number | null; first_try_pct: number | null; median_days_to_approval: number | null };
export type OverheadDear = { id: number; form: string | null; agency: string | null; status: string; month: string; cost_usd: number; team_minutes: number; ai_usd: number };
export type OverheadReport = {
  rules: OverheadRules; as_of: string; filings: number; filed: number; synced_at: string | null;
  cost: { n: number; mean: number | null; median: number | null; total: number | null; team: number | null; ai: number | null; browser: number | null; telephony: number | null; stripe: number | null };
  team_minutes: { n: number; mean: number | null; median: number | null; total: number | null; measured_pct: number | null };
  odelia_minutes: { n: number; mean: number | null; replayed_steps: number; ai_calls: number };
  contribution: { n: number; revenue: number | null; cost: number | null; pct: number | null };
  accuracy: { n: number; first_try_pct: number | null };
  speed: { n: number; median_days_to_submit: number | null };
  competence: { n: number; human_free_pct: number | null; forms_end_to_end: number };
  by_month: OverheadMonth[]; by_form: OverheadForm[]; dearest: OverheadDear[];
};
export type OverheadRow = Record<string, string | number | boolean | null>;

export const OVERHEAD_COLUMNS = ["row", "workspace", "form", "agency", "tier", "channel", "status", "month", "created_at", "submitted_at", "decided_at", "days_to_submit",
  "days_to_approval", "owner_touches", "team_minutes", "team_minutes_measured", "odelia_minutes", "runs", "ai_calls", "replayed_steps", "human_free", "first_try",
  "rejections", "resubmissions", "price_usd", "agency_fee_usd", "team_usd", "ai_usd", "browser_usd", "telephony_usd", "stripe_usd", "cost_usd", "deleted"] as const;

/** One CSV cell: quoted when it must be, and never a formula a spreadsheet would run. */
export function csvCell(v: unknown): string {
  if (v == null) return "";
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** The export: one line per filing, then the summary with each number's sample size. */
export function overheadCsv(rows: OverheadRow[], r: OverheadReport | null): string {
  const lines = [OVERHEAD_COLUMNS.join(","), ...rows.map(x => OVERHEAD_COLUMNS.map(c => csvCell(x[c])).join(","))];
  if (r) {
    lines.push("", "metric,value,n");
    const add = (k: string, v: unknown, n: number) => lines.push([k, v, n].map(csvCell).join(","));
    add("cost_usd_per_filing_mean", r.cost.mean, r.cost.n);
    add("cost_usd_per_filing_median", r.cost.median, r.cost.n);
    add("team_usd_per_filing", r.cost.team, r.cost.n);
    add("ai_usd_per_filing", r.cost.ai, r.cost.n);
    add("browser_usd_per_filing", r.cost.browser, r.cost.n);
    add("phone_fax_usd_per_filing", r.cost.telephony, r.cost.n);
    add("card_fee_usd_per_filing", r.cost.stripe, r.cost.n);
    add("team_minutes_per_filing", r.team_minutes.mean, r.team_minutes.n);
    add("team_minutes_measured_pct", r.team_minutes.measured_pct, r.team_minutes.n);
    add("odelia_minutes_per_filing", r.odelia_minutes.mean, r.odelia_minutes.n);
    add("contribution_pct", r.contribution.pct, r.contribution.n);
    add("approved_first_try_pct", r.accuracy.first_try_pct, r.accuracy.n);
    add("median_days_start_to_submission", r.speed.median_days_to_submit, r.speed.n);
    add("filed_with_no_person_pct", r.competence.human_free_pct, r.competence.n);
    add("forms_filed_end_to_end", r.competence.forms_end_to_end, r.competence.n);
    add("target_today_usd", r.rules.baseline_cost_usd, 0);
    add("target_six_month_usd", r.rules.target_six_month_usd, 0);
    add("target_end_usd", r.rules.target_end_usd, 0);
  }
  return lines.join("\n") + "\n";
}

/** Where the measured cost stands against the founder's three marks: at or under the end state, the six-month target,
 *  today's count, or over it. Null until a filing has been measured. */
export function standing(mean: number | null | undefined, rules: OverheadRules): "end" | "six_month" | "today" | "over" | null {
  if (mean == null || !Number.isFinite(Number(mean))) return null;
  const m = Number(mean);
  return m <= rules.target_end_usd ? "end" : m <= rules.target_six_month_usd ? "six_month" : m <= rules.baseline_cost_usd ? "today" : "over";
}

/* ------------------------------------------------------------------ the team's timer */

/** How long without a key, a click or a scroll before a person counts as away. */
export const IDLE_MS = 120_000;
/** How often the console reports, and the most one report may carry (the server refuses more than an hour). */
export const REPORT_MS = 60_000, MAX_REPORT_S = 3600;

/** Seconds worked: every tick adds the time since the last one while the tab is seen and the person was active within
 *  IDLE_MS; a tick after a long gap (a sleeping laptop, a throttled tab) adds nothing rather than the whole gap. Pure,
 *  so its edges are tested (scripts/overhead-test.ts): never negative, never NaN, never more than the wall clock. */
export class WorkClock {
  private last: number;
  private lastActive: number;
  private ms = 0;
  constructor(now: number) { this.last = now; this.lastActive = now; }
  /** The person did something. */
  active(now: number) { if (Number.isFinite(now)) this.lastActive = Math.max(this.lastActive, now); }
  /** A tick of the clock; visible: the tab is on screen. */
  tick(now: number, visible: boolean) {
    if (!Number.isFinite(now)) return;
    const gap = now - this.last;
    this.last = Math.max(this.last, now);
    // a gap over 5 seconds is a tab that was asleep: the timer runs every second while it is awake
    if (gap <= 0 || gap > 5000 || !visible || now - this.lastActive > IDLE_MS) return;
    this.ms += gap;
  }
  /** Whole seconds not yet reported; taking them leaves the rest of a second for next time. */
  take(): number {
    const s = Math.min(MAX_REPORT_S, Math.floor(this.ms / 1000));
    this.ms -= s * 1000;
    return s > 0 ? s : 0;
  }
  /** Seconds waiting to be reported, without taking them. */
  get pending(): number { return Math.floor(this.ms / 1000); }
}
