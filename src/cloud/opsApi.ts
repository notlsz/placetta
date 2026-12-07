import type { Span } from "../trace";
import type { Bi } from "../model";
import type { OutcomeMetrics, OutcomeRow } from "../outcomes";
import type { OverheadReport, OverheadRow } from "../overhead";
import { supabase, type ApiError } from "./api";

/* ------------------------------------------------------------------ *
 * Specialist reviews (supabase/migrations/20261017210200_specialist_reviews.sql),
 * Agent health, the incident log and the weekly governance summary
 * (20261017210300_agent_health.sql). The team's calls need two-step
 * sign-in; the database checks it on every one.
 * ------------------------------------------------------------------ */

export type ReviewRow = {
  app_id: string; kind: "two_key" | "requested"; status: "requested" | "done"; reviewer_name: string | null; reviewed_at: string | null;
  outcome: "looks_right" | "changes_needed" | null; comment: string | null; requested_at: string | null; due_at: string | null;
};
export type QueueReview = {
  id: string; workspace_id: string; business: string; app_id: string; title: Bi; note: string | null; requested_by: string | null;
  requested_at: string; due_at: string; status: "requested" | "done"; reviewer_name: string | null; reviewed_at: string | null;
  outcome: "looks_right" | "changes_needed" | null; comment: string | null;
};

export type HealthDay = {
  day: string; runs: number; done: number; failed: number; first_try_pct: number | null; checked: number; tool_calls: number; tool_error_pct: number | null;
  reply_p50_s: number | null; reply_p95_s: number | null; done_p50_s: number | null; done_p95_s: number | null;
  ai_cost_usd: number; cost_per_run_usd: number | null; saver_pct: number | null; throttles: number;
};
export type HealthRun = {
  id: string; business: string | null; kind: string; channel: string | null; status: string; title: string | null; created_at: string;
  reply_s: number | null; done_s: number | null; cost_usd: number; tool_calls: number | null; tool_errors: number | null;
};
export type Health = {
  days: number; since: string; by_day: HealthDay[];
  totals: Omit<HealthDay, "day" | "checked"> & { checked: number | null };
  by_vendor: { provider: string; model: string; calls: number; cost_usd: number }[];
  slowest: HealthRun[]; costliest: HealthRun[];
  measured_since: { first_reply: string | null; tools: string | null; saver: string | null };
};
export type RunReplay = {
  id: string; workspace_id: string; business: string | null; kind: string; channel: string | null; status: string; title: Bi | null; prompt: string;
  error: string | null; created_at: string; first_reply_at: string | null; done_at: string | null; tool_calls: number | null; tool_errors: number | null;
  steps: { state: string; label: Bi; tool?: string }[]; reply: Bi[] | null; cost_usd: number;
  calls: { at: string; kind: string; role: string | null; provider: string | null; model: string | null; cost_usd: number; saver: boolean | null }[];
  checks: { job_id: string; passed: number; of: number; at: string }[];
  /** Each model and tool call (src/trace.ts), and the run's own token, cache and cost totals; absent on older servers. */
  trace?: Span[];
  run_tokens?: { calls: number | null; input: number | null; output: number | null; cache_read: number | null; cache_write: number | null; cost_usd: number | null };
};
export type Incident = { id: string; happened_at: string; title: string; impact: string; fix: string | null; public: boolean; by: string | null; created_at: string };
export type GovernanceReport = { week: string; summary: Partial<Health>; emailed_to: number; updates: number };

const pg = (e: { message?: string; code?: string; hint?: string } | null): ApiError => {
  const m = e?.message ?? "Something went wrong.";
  if (m === "rate_limited") return { code: "rate_limited", message: e?.hint ?? "Too many requests today." };
  return { code: e?.code ?? "db_error", message: m.replace(/^.*?:\s/, "") };
};
async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase().rpc(fn, args);
  if (error) throw pg(error);
  return data as T;
}

export const reviewsFor = (ws: string) => rpc<ReviewRow[]>("specialist_reviews_for", { ws });
export const requestReview = (ws: string, appId: string, title: Bi, note?: string) =>
  rpc<ReviewRow & { id: string }>("request_specialist_review", { ws, p_app_id: appId, p_title: title, p_note: note ?? null });
export const reviewQueue = () => rpc<QueueReview[]>("review_queue");
export const reviewFinish = (id: string, outcome: "looks_right" | "changes_needed", comment?: string) =>
  rpc<QueueReview>("review_finish", { p_id: id, p_outcome: outcome, p_comment: comment ?? null });

export const agentHealth = (days = 14) => rpc<Health>("agent_health", { p_days: days });
export const runReplay = (id: string) => rpc<RunReplay>("agent_run_replay", { p_id: id });
/** Cost and tokens per workspace and day, from each run's own totals (migration 20261023141500_trace_rollup). */
export type WorkspaceDay = { workspace_id: string; business: string | null; day: string; runs: number; input: number; output: number; cache_read: number; cache_write: number; cost_usd: number; tool_calls: number; tool_errors: number };
export const usageByWorkspace = (days = 14) => rpc<WorkspaceDay[]>("agent_usage_by_workspace", { p_days: days });
/** Runs whose trace has a call to this tool, a failed call or a slow one. */
export type TraceHit = HealthRun & { prompt: string; hits: number };
export const traceFind = (o: { tool: string | null; failed: boolean; slowMs: number | null; days: number }) =>
  rpc<TraceHit[]>("agent_trace_find", { p_tool: o.tool, p_failed: o.failed, p_slow_ms: o.slowMs, p_days: o.days });
export const incidentsList = () => rpc<{ since: string | null; incidents: Incident[] }>("incidents_list");
export const incidentAdd = (i: { happened_at: string; title: string; impact: string; fix?: string; public: boolean }) =>
  rpc<string>("incident_add", { p_happened_at: i.happened_at, p_title: i.title, p_impact: i.impact, p_fix: i.fix ?? null, p_public: i.public });
export const incidentUpdate = (id: string, fix: string, isPublic: boolean) => rpc<null>("incident_update", { p_id: id, p_fix: fix, p_public: isPublic });
/** The quality triage queue (migration 20261025100000_quality): what the sweeper, the mutation generator and the online
 *  grader found, each with a repro and a proposed fix. */
export type QaFinding = {
  id: string; kind: "drift" | "unreachable" | "stale" | "fee" | "grader" | "edge"; severity: "high" | "medium" | "low"; source: string; subject: string;
  repro: string; fix: string; safe: { form: string; from: number | null; to: number; cite: string } | null; status: "open" | "approved" | "dismissed" | "fixed";
  seen: number; first_seen: string; last_seen: string; due_at: string; note: string | null;
};
export const qaQueue = () => rpc<QaFinding[]>("qa_queue");
export const qaDecide = (id: string, status: "approved" | "dismissed" | "fixed", note?: string) => rpc<QaFinding>("qa_decide", { p_id: id, p_status: status, p_note: note ?? null });
/** Law watch (migration 20261105091000_rule_alerts, src/lawWatch.ts): rule changes from official sources, held for the
 *  team. Approving writes the owners' words; only then does the monitor tell the businesses it affects. */
export type RuleAlert = {
  id: string; origin: "register" | "sweep" | "odelia"; workspace_id: string | null; jurisdiction: string; forms: string[];
  source_url: string | null; source_label: string | null; title: string; excerpt: string | null; published: string | null;
  status: "pending" | "approved" | "dismissed"; headline: Bi | null; body: Bi | null; effective: string | null;
  decided_at: string | null; note: string | null; created_at: string;
};
export const ruleAlertQueue = () => rpc<RuleAlert[]>("rule_alert_queue");
export const ruleAlertDecide = (id: string, status: "approved" | "dismissed", o: { headline?: Bi; body?: Bi; source_url?: string; effective?: string; note?: string } = {}) =>
  rpc<RuleAlert>("rule_alert_decide", { p_id: id, p_status: status, p_headline: o.headline ?? null, p_body: o.body ?? null, p_source_url: o.source_url || null, p_effective: o.effective || null, p_note: o.note || null });
/** Teach mode's taught playbooks (migration 20261030174100_teach_mode): a draft from a recorded run waits here for the
 *  team; approved ones show their record. The body is structure only (worker/filer/src/teach.ts Draft). */
export type TaughtStep = { action: string; selector: string; heading?: string; login?: string; person?: string; ask?: boolean; option?: string; fact?: string; field?: string; submit?: boolean };
export type TaughtPlaybook = {
  id: string; host: string; official: string; name: string; status: "draft" | "approved"; flags: string[]; version: number;
  runs: number; successes: number; failures: number; fails_in_a_row: number; taught_at: string; last_run_at: string | null;
  demoted_at: string | null; demoted_reason: string | null; reviewed_at: string | null;
  body: {
    playbook?: { final?: { page: string; button?: string }[]; receipt?: string[]; forms?: Record<string, { start: string; steps: { page: string; do: string; note: string }[] }> };
    fields?: { selector: string; page: string; fact: string; label: string; validator?: string }[];
    trace?: TaughtStep[];
  };
};
export const playbookQueue = () => rpc<TaughtPlaybook[]>("playbook_queue");
export const playbookDecide = (id: string, status: "approved" | "rejected" | "draft", note?: string) => rpc<{ id: string; status: string }[]>("playbook_decide", { p_id: id, p_status: status, p_note: note ?? null });
export const governanceReports = () => rpc<GovernanceReport[]>("governance_reports_list");
/** Measured outcomes (migration 20261105091400_outcomes): every number with its sample size, and one row per real
 *  filing for the export. Placetta team only. */
export const outcomeMetrics = () => rpc<OutcomeMetrics>("outcome_metrics");
export const outcomeExport = () => rpc<OutcomeRow[]>("outcome_export");
/** Overhead across every filing (migration 20261207090000_overhead_ledger): the cost of a filing by month and by form
 *  against the targets, the three numbers to watch, and one row per filing for a spreadsheet. Placetta team only. */
export const overheadReport = (months = 12) => rpc<OverheadReport>("overhead_report", { p_months: months });
export const overheadExport = () => rpc<OverheadRow[]>("overhead_export");
/** The team console's timer: seconds a person worked on a filing since its last report (src/overhead.ts WorkClock). */
export const teamTimeAdd = (filing: string, seconds: number, kind: "filing" | "review" | "takeover" | "call" | "other" = "filing") =>
  rpc<{ minutes: number; measured_seconds: number; over?: boolean; budget?: number }>("team_time_add", { p_filing: filing, p_seconds: seconds, p_kind: kind });
