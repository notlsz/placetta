import { B, type Bi } from "./bi";
import { placesOf } from "./forms/registry";
import { proofCurrent } from "./plan/ask";
import type { Workspace } from "./model";
import { cleanName } from "./appWords";

/* ------------------------------------------------------------------ *
 * Each new hire's report, on that person's own date (docs/AUTONOMY.md
 * item 30). The plan's step said "within 20 days of each hire" and left
 * the counting to the owner, once per person. Odelia already reads who
 * works and when they were hired (get_staff, the weekly team read, with
 * QuickBooks' HiredDate), so she names the day each one is due.
 *
 * Only where the state's own page was read: a count is never typed
 * here, it's read out of the agency's sentence (reportDays), and a
 * sentence not seen within MAX_PROOF_AGE days (src/plan/ask.ts
 * proofCurrent, re-read with the other proofs: scripts/eval/proof-dump.ts
 * `new-hire:` rows) gives no date at all. The federal 20 days is not used
 * for any other state, because the federal page itself says "states are
 * given the option of establishing reporting time frames that may be
 * shorter than 20 days" (SOONER, read 2026-12-17).
 *
 * The day counted from is the hire date the payroll keeps. Texas counts
 * from "the date the employee starts earning wages", California from the
 * "start-of-work date", Washington from "the employee's start date": a
 * person starts on or after the day they're hired, so a date counted
 * from the hire is never later than the agency's (the safe side).
 *
 * A business with stores in two states isn't told a state: nothing says
 * which store a person works at, so no date is given (fail closed).
 * Odelia doesn't file these herself (each state's portal needs the
 * employer's own account): she names the date, and the owner, or their
 * payroll service, reports.
 * ------------------------------------------------------------------ */

export type HireRead = { agency: Bi; quote: string; read: string; checked: string };
export const HIRE_REPORT: Record<string, HireRead> = {
  CA: { agency: B("EDD's New Employee Registry", "加州 EDD 新员工登记处"), read: "https://edd.ca.gov/en/payroll_taxes/new_hire_reporting", checked: "2026-12-17",
    quote: "you must report all new or rehired employees who work in California to the NER within 20 calendar days of their start-of-work date" },
  NY: { agency: B("the New York State Tax Department", "纽约州税务局"), read: "https://www.tax.ny.gov/bus/wt/newhire.htm", checked: "2026-12-17",
    quote: "You must report newly hired or rehired employees who will be employed in New York State within 20 calendar days from the hiring date." },
  TX: { agency: B("the Texas Attorney General's new hire registry", "德州总检察长办公室新员工登记处"), read: "https://www.texasattorneygeneral.gov/child-support/employers/new-hire-reporting", checked: "2026-12-17",
    quote: "Federal and state law requires employers to report new hires and rehires within 20 calendar days from the date the employee starts earning wages." },
  WA: { agency: B("Washington's Division of Child Support", "华盛顿州子女抚养处"), read: "https://www.dshs.wa.gov/esa/division-child-support/new-hire-reporting", checked: "2026-12-17",
    quote: "Federal and state laws require employers to report all newly hired or rehired employees working in Washington state to DCS within 20 days of the employee's start date." },
};
/** Why no other state gets the federal 20 days (the federal page, read the same day). */
export const SOONER = { read: "https://www.acf.hhs.gov/css/employers/employer-responsibilities/new-hire-reporting", checked: "2026-12-17",
  quote: "However, states are given the option of establishing reporting time frames that may be shorter than 20 days." };

/** The days a state's sentence gives from the start, or null when it states none (fail closed). */
export function reportDays(quote: string): number | null {
  const m = quote.match(/\bwithin (\d{1,3}) (?:calendar )?days (?:of their start-of-work date|from the hiring date|from the date the employee starts earning wages|of the employee's start date)\b/i);
  return m ? Number(m[1]) : null;
}

/** The one state every store is in, or nothing (no stores, a store abroad or unread, or stores in two states).
 *  A store abroad has its country's code first, and US state codes and country codes share one space ("CA" is
 *  California and Canada, "CO" Colorado and Colombia, "IN" Indiana and India): a code is a state only after "US".
 *  Until 2026-12-18 a Toronto or Vancouver store read as California and got EDD's 20 days (docs/LESSONS.md). */
export function workState(w: Pick<Workspace, "stores">): string | undefined {
  const states = new Set<string>();
  for (const s of w.stores ?? []) {
    const places = placesOf(String(s.address ?? ""));
    const st = places[0] === "US" ? places.find((p, k) => k > 0 && /^[A-Z]{2}$/.test(p)) : undefined;
    if (!st) return undefined;
    states.add(st);
  }
  return states.size === 1 ? [...states][0] : undefined;
}

const dayNum = (iso: string) => Math.floor(Date.parse(iso + "T00:00:00Z") / 864e5);
const isoOf = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
const fmt = (iso: string, zh: boolean) => { const [y, m, d] = iso.split("-").map(Number); return zh ? `${m}月${d}日` : new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }); };

export type HireReport = { name: string; hired: string; due: string; left: number; days: number; state: string; rule: HireRead };

/** Each person whose report is still open today (hired, and not past the state's count), soonest first. */
export function hireReports(w: Pick<Workspace, "stores">, people: { name: string; hired?: string }[], today: string): HireReport[] {
  const state = workState(w), rule = state ? HIRE_REPORT[state] : undefined;
  const days = rule && proofCurrent(rule, today) ? reportDays(rule.quote) : null;
  if (!state || !rule || days == null) return [];
  const seen = new Set<string>(), out: HireReport[] = [];
  for (const p of people) {
    const name = cleanName(p.name), hired = String(p.hired ?? "");
    // a real calendar day (not Feb 30), as the payroll gave it
    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(hired) || isoOf(dayNum(hired)) !== hired || seen.has(name.toLowerCase())) continue;
    const due = isoOf(dayNum(hired) + days), left = dayNum(due) - dayNum(today);
    if (left < 0 || left > days) continue;   // past the state's count, or not hired yet
    seen.add(name.toLowerCase());
    out.push({ name, hired, due, left, days, state, rule });
  }
  return out.sort((a, b) => a.due.localeCompare(b.due) || a.name.localeCompare(b.name));
}

/** The owner's line: who is due by when, to whom, with the count the state gives. Null with nothing open. */
export function hireReportLine(reports: HireReport[]): Bi | null {
  if (!reports.length) return null;
  const r0 = reports[0], shown = reports.slice(0, 6), more = reports.length - shown.length;
  const en = shown.map(r => `${r.name} by ${fmt(r.due, false)}`).join(", ") + (more > 0 ? ` and ${more} more` : "");
  const zh = shown.map(r => `${r.name} 须在 ${fmt(r.due, true)} 前`).join("，") + (more > 0 ? `，另有 ${more} 人` : "");
  return B(`New hire report${reports.length === 1 ? "" : "s"} to ${r0.rule.agency.en}, ${r0.days} days from each start: ${en}.`,
    `新员工须在入职后 ${r0.days} 天内向${r0.rule.agency.zh}报告：${zh}。`);
}

/** What the model is handed (get_staff): each open report with the state's own sentence, to tell the owner once. */
export function hireReportsForModel(reports: HireReport[]): { name: string; due: string; days_left: number; report_to: string; source: string; says: string }[] {
  return reports.slice(0, 50).map(r => ({ name: r.name, due: r.due, days_left: r.left, report_to: r.rule.agency.en, source: r.rule.read, says: r.rule.quote }));
}
