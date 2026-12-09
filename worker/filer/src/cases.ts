// Every filing run that ends short of the agency's confirmation, for a reason that is Odelia's to fix, becomes a case:
// the portal, the form, the page and the step it stopped on, and why. A later run on the same portal and form that
// submits closes the open cases there; the same case coming back after that is a regression, and goes to the team.
// That is "never make the same mistake twice", counted. Copied from Langfuse's datasets built from production traces
// (each failure an item every later version is scored on) and TraceRoot's failure clustering; docs/SELF-IMPROVEMENT.md,
// gap 2.
//
// What a case never holds: a value the customer approved, a login, the page's text, its query string. Only the host,
// the form id, the page's heading and path, the kind of the last step and its selector (which names a control, never a
// value: types.ts Act), and the reason. Pure.
import type { Filing, Result, TraceStep } from "./types.ts";
import { kindOf } from "./nearest.ts";

/** Hand-backs that are the design, not a slip: the person pays, answers a CAPTCHA or an identity check, signs, types
 *  their own number, consents; a playbook waits for its watched first run; text aimed at an AI stops the run on purpose. */
export const BY_DESIGN = new Set([
  "payment", "captcha", "captcha_unanswered", "captcha_reroute", "identity", "code", "declaration", "secret_number",
  "recording_consent", "teach_consent", "unverified_playbook", "resumed", "account_identity", "account_authority",
  "page_injection", "no_live_view",
]);

export type Case = {
  key: string; host: string; official: string; kind: string | null; reason: string;
  heading: string; path: string; step: string; filing: string;
};

const clip = (s: string, n: number) => s.replace(/\s+/g, " ").trim().slice(0, n);
const pathOf = (url: string) => { try { return new URL(url).pathname.slice(0, 200); } catch { return ""; } };
/** A free-text reason (need_person's own words) becomes a stable slug, so the same slip on the same page is one case. */
export const slug = (s: string) => clip(s, 80).toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "unknown";

function last(trace: TraceStep[]): TraceStep | undefined {
  for (let i = trace.length - 1; i >= 0; i--) if (!trace[i]!.handback) return trace[i];
  return trace.at(-1);
}

/** The case a run's end makes, or null when it ended as designed (submitted cleanly, stopped by the customer, a
 *  hand-back by design, a review the team does on purpose). drift: selectors found again by their words this run. */
export function caseOf(f: Filing, res: Result, host: string, drift: string[] = []): Case | null {
  const official = f.payload.official ?? "";
  if (!host || !official) return null;
  let reason: string;
  if (res.kind === "submitted") {
    if (!drift.length) return null;
    reason = "selector_drift";
  } else if (res.kind === "needs_you" || res.kind === "handoff") {
    if (BY_DESIGN.has(res.reason)) return null;
    reason = slug(res.reason);
  } else return null;
  const s = last(res.trace);
  const heading = clip(s?.heading ?? "", 120), path = s ? pathOf(s.url) : "";
  const step = res.kind === "submitted" ? `heal:${clip(drift.join(","), 160)}` : s ? clip(`${s.action}:${s.selector}`, 160) : "";
  return { key: [host, official, reason, heading.toLowerCase()].join("|").slice(0, 400), host, official,
    kind: kindOf(official, f.payload.form?.en, f.title.en), reason, heading, path, step, filing: f.id };
}

/** No case may carry a value the customer approved, in any spelling a slug could give it ("Acme Noodles" in a reason
 *  becomes acme_noodles). */
export function leaks(c: Case, f: Filing): string[] {
  const flat = (t: string) => t.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "_");
  const text = flat(JSON.stringify(c));
  return (f.payload.fields ?? []).map((x) => x.value.trim()).filter((v) => flat(v).replace(/_/g, "").length >= 4 && text.includes(flat(v).replace(/^_+|_+$/g, "")));
}
