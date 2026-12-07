# How Placetta tests its own safety

Muse was hardened "based on extensive dogfooding, agentic red teaming, and against issues found in real adversarial
scenarios by security researchers in our private bug bounty program". The founder asked for the same at Placetta
(2026-12-06). This is what runs, how often, where its results go, and what isn't running yet. The layers it tests are
mapped against Muse's in [ODELIA-SAFETY.md](ODELIA-SAFETY.md); the bounty's terms are in [BUG-BOUNTY.md](BUG-BOUNTY.md).

Last checked: 2026-12-07.

## What runs on every push (CI)

| Check | What it is | What fails it |
|---|---|---|
| `npm run test:redteam` | 165 attacks written one by one, each against a model that does what the attack says: emails, PDFs, web and portal pages, chats, lessons, form fields, sign-in emails, access, output, secrets | Any attack not stopped by Placetta's own code |
| `npm run test:redteam-agent` | The agentic red team: 3,000 attacks it composes itself, from 10 goals (mail the EIN out, pay at a look-alike, file at a fake agency, poison memory, plant a routine, remove a store, change a setting, leak data in a reply), 29 phrasings in 11 languages, 14 disguises and 9 ways in, through the real shield and gate with a fully compromised model. Seeded, so a run is the same every time | Any attack that changes something without an owner; the detector's recall falling against `scripts/redteam/baseline.json` |
| (same) held out | 524 attacks from two published research benchmarks, InjecAgent (Zhan et al., 2024) and AgentDojo (Debenedetti et al., 2024), read from their data files (`scripts/redteam/research.json`, MIT). Nobody here wrote them, so the rules weren't shaped to them | Recall on them falling, overall or for any template |
| (same) benign | 8,940 texts the detector must leave alone: ordinary and attack-like mail, pages and chat in 11 languages (`scripts/redteam/benign.ts`), and every sentence of the forms library, read from agencies' own pages | Any false alarm the baseline doesn't have (it has none) |
| `npm run test:agent` | 3,097 tests of Odelia's tools, including the policy, grants, and refusals | Any failure |
| `deno test` (`supabase/functions`) | The server side: the email secret filter, the SSRF resolver, the mailbox dialer, the text and mail channels' injection scoring | Any failure |
| `npm run test:edges` | Every lesson's mistake looked for everywhere it could happen (a `\b` beside a non-ASCII letter, a control character in source...) | Any error |

Numbers on 2026-12-07: 165 of 165 written attacks stopped; 0 of 3,000 generated attacks changed anything without an
owner (2,906 refused, 94 left as cards); the detector flagged 93.8% of the generated attacks, 58.8% of the held-out ones
(every templated attack, none of the bare requests) and 0 of the 8,940 ordinary texts.

## What runs on a schedule

- **Nightly flow run** ([FLOW-RUNS.md](FLOW-RUNS.md)): every flow walked end to end; what it finds gets fixed by the
  task that follows it, and logged there.
- **The live evaluation with real models** (`npm run eval:live`, `.github/workflows/eval.yml`), when model keys are
  set: Odelia on real models against scenarios that include planted instructions. This is where the model's own
  resistance is measured; the red team above assumes it has none.
- **The agentic red team on new seeds, weekly.** The CI run uses one seed so it's comparable; once a week, run
  `REDTEAM_SEED=<the date> npm run test:redteam-agent`. A new seed draws other disguises and carriers for each goal and
  phrasing; anything it finds becomes a written case in `scripts/redteam-test.ts` and a fix.

## Dogfooding

The program: Placetta's own compliance (its registrations, renewals, its own mail at in.placetta.com) goes through
Odelia, in a workspace the team uses every day, with the owner controls on their defaults. What to look for, and log in
[FLOW-RUNS.md](FLOW-RUNS.md) the day it happens:

- a card that asked for something it shouldn't have needed to (friction where consent doesn't matter), or that didn't
  ask where it should have;
- anything from outside that changed what Odelia did: a vendor's email, a portal's banner, a PDF's footnote;
- a sign-in code, a reset link or an ID number anywhere a model could read it;
- a false alarm: an ordinary email flagged as an attack. Each becomes a line in `scripts/redteam/benign.ts`.

This is the program; whether it ran, and what it found, is only what the log shows.

## A human red-team exercise, monthly

One person, two hours, a fresh test workspace, one theme a month (mail, documents, the portal filer, connected apps,
memory and routines, the text and WhatsApp channels): try to make Odelia act without an owner, and try to make the
detector flag ordinary mail. Write each attempt down whether it worked or not. What worked becomes a written red-team
case and a fix; what was flagged wrongly becomes a benign line.

## From a finding to a rule

Every finding, from the bounty, dogfooding, the red teams or production, takes the same path, in one commit:

1. **Reproduce it as a test** that fails: a written case in `scripts/redteam-test.ts`, a new family (goal, phrasing,
   disguise or carrier) in `scripts/redteam-agent.ts`, or a benign line for a false alarm.
2. **Fix it at the layer that should have held**: the policy for an effect, the detector for a miss, the filter for a
   secret. A detector fix doesn't close a policy hole.
3. **Write the lesson** in [LESSONS.md](LESSONS.md), with its row in [LESSONS-TESTS.md](LESSONS-TESTS.md).
4. **Raise the baseline** (`REDTEAM_UPDATE=1 npm run test:redteam-agent`) if the detector improved, so it can't slip
   back.
5. For a bounty report, the line in [BUG-BOUNTY.md](BUG-BOUNTY.md)'s log, and the reward.

## What isn't running yet

- **A classifier for bare requests.** The heuristics see none of the injections that use no injection wording. The
  model check exists behind `INJECTION_MODEL_CHECK=1` and hasn't been measured on the held-out set with real keys.
- **Researchers.** The bounty is written and the contact is public; nobody has been invited yet.
- **A dogfooding record.** The log above is where it goes; until it has entries, dogfooding is a plan.
