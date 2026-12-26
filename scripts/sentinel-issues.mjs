// Sentinel's code hunt (.github/workflows/sentinel.yml, docs/SENTINEL.md): what one run found, turned into GitHub issues.
// Pure, so scripts/sentinel-test.ts checks it: no network here.
//
// A finding is { fp, scope, severity: "high" | "medium", title, body }. fp is stable for the same problem (the check
// and what it found), scope is the check that found it ("live", "ci", "test:risk"). Each open issue keeps its fp, scope
// and how many runs in a row its scope ran clean in a marker at the end of its body. An issue closes after two clean runs
// of its own scope, so a check that didn't run this time (the test rotation runs one test a run) never closes it.

export const MARK = /<!-- sentinel:(\{.*?\}) -->/;
export const CLEAN_TO_CLOSE = 2;
const SECRETISH = /\b(sk-[A-Za-z0-9_-]{12,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}|gh[pousr]_[A-Za-z0-9]{20,}|sbp_[A-Za-z0-9]{20,})\b/g;

/** Anything that looks like a key, a token or a JWT, out of what goes in a public issue. */
export const redact = (s) => String(s ?? "").replace(SECRETISH, "[redacted]");

export function markerOf(body) {
  const m = MARK.exec(body ?? "");
  if (!m) return null;
  try { const v = JSON.parse(m[1]); return typeof v.fp === "string" ? { fp: v.fp, scope: String(v.scope ?? ""), clean: Number(v.clean ?? 0) || 0 } : null; } catch { return null; }
}
export const withMarker = (body, mk) => `${String(body ?? "").replace(MARK, "").trimEnd()}\n\n<!-- sentinel:${JSON.stringify(mk)} -->`;

/** What to do with the repository's open sentinel issues, given this run's findings and the scopes it checked.
 *  issues: [{ number, title, body }]. Returns { create, reopenCount, close, keep } as plain actions. */
export function reconcile(issues, findings, checked) {
  const ran = new Set(checked), byFp = new Map();
  for (const i of issues) { const mk = markerOf(i.body); if (mk) byFp.set(mk.fp, { ...i, mk }); }
  const create = [], update = [], close = [];
  const seen = new Set();
  for (const f of findings) {
    if (seen.has(f.fp)) continue; seen.add(f.fp);
    const open = byFp.get(f.fp);
    const body = redact(f.body).slice(0, 6000);
    if (!open) create.push({ fp: f.fp, title: redact(f.title).slice(0, 240), body: withMarker(body, { fp: f.fp, scope: f.scope, clean: 0 }), severity: f.severity });
    // still there: back to zero clean runs, with what it shows now
    else if (open.mk.clean !== 0 || open.body.replace(MARK, "").trim() !== body.trim()) update.push({ number: open.number, body: withMarker(body, { ...open.mk, clean: 0 }) });
  }
  for (const [fp, open] of byFp) {
    if (seen.has(fp) || !ran.has(open.mk.scope)) continue;
    const clean = open.mk.clean + 1;
    if (clean >= CLEAN_TO_CLOSE) close.push({ number: open.number, comment: `Cleared: the ${open.mk.scope} check ran clean ${clean} times in a row.` });
    else update.push({ number: open.number, body: withMarker(open.body, { ...open.mk, clean }) });
  }
  return { create, update, close };
}

/** The test suites Sentinel runs in turn on main: fast and hermetic (no network, no model, no browser). */
export const ROTATION = ["test:sentinel", "test:risk", "test:smart", "test:plan", "test:words", "test:notice", "test:stores", "test:turn", "test:lessons", "test:edges", "test:bot", "test:invariants", "test:accuracy"];
/** Which of the rotation's tests this run takes: one per half hour, so each runs several times a day. */
export const rotationPick = (tests, now) => tests[Math.floor(now / 1_800_000) % tests.length];

/** A read asked again when the line dropped under it. The hunt runs a test suite for minutes between its calls to
 *  GitHub (execSync, nothing else moving), and the connection kept open from before is gone by then: the next request
 *  is written to a dead socket ("fetch failed", EPIPE or ETIMEDOUT; 2026-12-25, twice, each before any issue was opened
 *  or closed). Only what threw without an answer is asked again, on a new connection; an answer with a status is the
 *  answer. For reads only: a write asked twice could open one finding's issue twice. */
export async function again(ask, { tries = 3, wait = 2_000, sleep = (ms) => new Promise(ok => setTimeout(ok, ms)) } = {}) {
  for (let n = 1; ; n++) {
    try { return await ask(); }
    catch (e) { if (n >= tries || e?.answered) throw e; await sleep(wait * n); }
  }
}
