// npm test: a run that stops short for a reason that is Odelia's to fix becomes a case (cases.ts); by-design
// hand-backs don't; no case carries a customer's value.
import { test } from "node:test";
import assert from "node:assert";
import { BY_DESIGN, caseOf, leaks, slug } from "../src/cases.ts";
import type { Filing, Result, TraceStep } from "../src/types.ts";

const f: Filing = { id: "f1", workspace_id: "w", app_id: "a", title: { en: "LLC formation", zh: "" }, status: "approved", channel: "portal",
  agent_state: "running", agent_log: [], handoff_url: null, submit_clicked_at: null, attempts: 1, confirmation_number: null,
  payload: { official: "tx-llc", form: { en: "Certificate of Formation", zh: "" }, fields: [{ label: { en: "Legal name", zh: "" }, value: "Acme Noodles LLC" }] } };
const trace: TraceStep[] = [
  { action: "fill", selector: "label:Legal name", field: "Legal name", url: "https://sos.tx.gov/form?id=42&name=Acme", heading: "Entity information", at: 1 },
  { action: "click", selector: "button:Next", url: "https://sos.tx.gov/review?x=1", heading: "Review your filing", at: 2 },
];
const end = (r: Partial<Result> & { kind: Result["kind"] }) => ({ trace, message: { en: "", zh: "" }, ...r }) as Result;

test("a stop that is Odelia's to fix is a case, keyed by portal, form, reason and page", () => {
  const c = caseOf(f, end({ kind: "handoff", reason: "review_differs" }), "sos.tx.gov")!;
  assert.equal(c.key, "sos.tx.gov|tx-llc|review_differs|review your filing");
  assert.equal(c.kind, "llc or corporation");
  assert.equal(c.path, "/review", "the path only, never the query");
  assert.equal(c.step, "click:button:Next");
  const again = caseOf({ ...f, id: "f2" }, end({ kind: "handoff", reason: "review_differs" }), "sos.tx.gov")!;
  assert.equal(again.key, c.key, "the same slip on the same page is one case");
});

test("the model's own words for why it stopped become a stable slug", () => {
  const c = caseOf(f, end({ kind: "needs_you", reason: "Question not covered: county of formation?" }), "sos.tx.gov")!;
  assert.equal(c.reason, "question_not_covered_county_of_formation");
  assert.equal(slug("  "), "unknown");
});

test("hand-backs by design, a clean submit, a stop by the customer and the team's review make no case", () => {
  for (const reason of BY_DESIGN) assert.equal(caseOf(f, end({ kind: "handoff", reason }), "sos.tx.gov"), null, reason);
  assert.equal(caseOf(f, end({ kind: "submitted", confirmation: "1", summary: "", seconds: 1, replayed: false } as Result), "sos.tx.gov"), null);
  assert.equal(caseOf(f, end({ kind: "stopped" }), "sos.tx.gov"), null);
  assert.equal(caseOf(f, end({ kind: "review" }), "sos.tx.gov"), null);
});

test("a submit that had to find moved fields again is a drift case", () => {
  const c = caseOf(f, end({ kind: "submitted", confirmation: "1", summary: "", seconds: 1, replayed: true } as Result), "sos.tx.gov", ["label:Name -> label:Legal name"])!;
  assert.equal(c.reason, "selector_drift");
  assert.ok(c.step.startsWith("heal:"));
});

test("no case carries a value the customer approved; leaks() catches one that would", () => {
  const c = caseOf(f, end({ kind: "needs_you", reason: "limit" }), "sos.tx.gov")!;
  assert.deepEqual(leaks(c, f), []);
  assert.ok(!JSON.stringify(c).includes("Acme"), "not from the query string either");
  const bad = caseOf(f, end({ kind: "needs_you", reason: "Name Acme Noodles LLC is taken" }), "sos.tx.gov")!;
  assert.deepEqual(leaks(bad, f), ["Acme Noodles LLC"]);
});
