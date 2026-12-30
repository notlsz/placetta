# Sentinel

Sentinel is a second check on everything Placetta and Odelia do, running around the clock. It has two halves.

1. **For customers:** every business's applications, filled forms, filings and store permits, checked at every stage.
2. **For us:** Placetta's own code and services, hunted for bugs, with each one flagged as a GitHub issue and a fix PR
   opened.

## 1. Customers: every licence and permit, at every stage

`src/sentinel.ts` `review(w, today)` is pure: no network, no clock but `today`. The app, Odelia's runs, the server's
sweep and the tests all call the same code, so they all see the same findings.

| Stage | What it checks | Severity |
| --- | --- | --- |
| before | Every line against the form, the agency's rules and the business's records (`preflight`) | error holds, warn |
| before | Marked ready while a line is empty or a document is missing | error, holds |
| before | One EIN on every filing (the business's own on record, else the majority; a tie says nothing) | error, holds |
| before | Odelia's estimates still waiting for the owner to confirm | warn |
| filled | The filled PDF read back wrong (missing, wrong, overflow, characters, secret) | error, holds |
| filled | The filled PDF is older than the answers | warn |
| pending | The agency asked for something, or sent it back | error |
| pending | Past the agency's own published time by more than a week (`overdue`) | warn |
| pending | Sent 3+ days ago with no confirmation or receipt on file | warn |
| done | Approved with no copy in Documents | warn |
| done | Renews, with no renewal on the calendar | warn |
| done | Renewal date passed | error |
| store | An open store's permit expired | error |
| store | An open store's permit expires within 30 days, with no renewal on the calendar | warn |

### Where findings show up

- **Odelia:** findings are in her instructions on every run (`src/live.ts`, "Sentinel found"). The errors come first,
  capped at 12 lines. She works through them before calling a job done, and never files one marked "holds filing".
- **The application:** each application shows its findings, each with a "Fix with Odelia" button. A clean one says
  "Checked by Sentinel: nothing to fix" (`src/SentinelPanel.tsx`, in `AppDrawer`).
- **The approval card:** an error that holds blocks the Approve button (`ApproveModal`, `held`). The card shows only
  what the line check, the missing-items list and the filled-form gate don't already show.
- **Autopilot:** the same holds are a `check` Need, so a held filing never goes out alone (`src/autopilot.ts`).
- **The server, every 30 minutes:** `tick()` calls `monitor {action:"sentinel"}` (migration
  `20261214070000_sentinel`). It runs `review` on every workspace and writes `public.sentinel_findings`, one row per
  finding:
  - a finding seen again moves `last_seen`;
  - a fixed one gets `resolved_at`;
  - a finding that comes back opens again.

  Each new error goes into the business's Updates feed once, at most 3 per sweep, with dedupe
  `sentinel:<id>:<day>`. Warnings never ping anyone. Staff see the totals with `sentinel_summary()`.
  `SENTINEL=off` on the monitor function turns the sweep off.

Sentinel never files, pays or sends anything. Its "fix" is a request to Odelia, and filing, paying and sending still
wait for approval.

### Adding a check

Add it to `appFindings` or `storeFindings` with a stable `kind`, then add a case to `scripts/sentinel-test.ts`.

- An error holds only when filing it as it stands would likely get it rejected.
- Anything already filed can't be held, so it's an error without `holds`, or a warning.

## 2. Placetta's own code: the bug hunt

`.github/workflows/sentinel.yml` runs every 30 minutes (`:11` and `:41`) on GitHub's free runners, through
`scripts/sentinel-hunt.mjs`. Each run checks:

- **live:** placetta.com and its sitemap answer with the right page. A failed request is tried twice, 15 seconds apart.
- **ci:** the newest finished run of CI and each deploy on main passed.
- **jobs:** the scheduled watchers (heartbeat, probe, edge finder, quality, nightly flows, production scan) passed.
- **sweep:** the customers' sweep has written within 90 minutes. This needs `SUPABASE_ACCESS_TOKEN`: one read-only
  SELECT.
- **test:\*:** one hermetic test suite, in rotation (`ROTATION` in `scripts/sentinel-issues.mjs`). Every suite runs
  several times a day, so a test that a date or the run order breaks is found the day it breaks.
  `test:lessons` runs in one time zone here (`LESSONS_TZ=UTC`, about 7 minutes): all three take 21 on GitHub's
  machine, past the 15 the hunt gives a suite.

### Issues

Each finding opens one issue, labelled `sentinel` and `sentinel:high` or `sentinel:medium`.

- A marker in the issue's body keeps its fingerprint and how many runs in a row its own check ran clean.
- It closes after 2 clean runs. A check that didn't run this time never counts toward closing it.
- Anything that looks like a key or a token is redacted, since the repo is public.

### Fix pull requests

A new failing test or check on main gets a fix job:

- Claude Code (`anthropics/claude-code-action`, needs `ANTHROPIC_API_KEY`) fixes the cause, never the test.
- It pushes `sentinel-fix/<day>-<name>` and opens a PR that says "Fixes #n".
- CI is started on the branch with a workflow dispatch, since a push from the job's own token doesn't start it.
- At most 4 fix PRs a day.
- A person reviews and merges every PR. Sentinel never merges, pushes to main or deploys.

GitHub may start a scheduled run late or skip one when it's busy; the next run catches up. Manual run: Actions,
Sentinel, Run workflow; pick a test to run instead of the rotation's pick.
