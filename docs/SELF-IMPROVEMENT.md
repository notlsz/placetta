# Odelia catching her own mistakes on filings she has never seen

Started 2026-12-09. The founder asked which open-source projects would let Odelia catch her own mistakes, fill her
gaps and improve on licenses and permits she has never filed, in any country or city. This file is the answer: the
projects that were checked, their licenses, what Odelia already has from each, and what is still missing. Licenses
and the claims below were read on 2026-12-09 from each project's repository, paper or docs.

Read this before adding a dependency to the filer (`worker/filer`) or the agent's loop (`src/harness.ts`), and log
here when a gap below is closed.

## The rule on licenses

Placetta is a hosted service. A project under AGPL-3.0 that we change and run for customers must have our changes
published under AGPL too. So AGPL projects are read for their ideas, never copied or depended on. MIT and Apache-2.0
are fine to depend on, keeping the notice. Ask a lawyer before any AGPL code enters the repo.

| Project | License | Use it for |
|---|---|---|
| Stagehand (Browserbase) | MIT | Cached actions, self-healing selectors (TypeScript, same stack as the filer) |
| Browser Use | MIT | The same ideas, Python only, so reference only |
| LangGraph | MIT | A generate, verify, repair loop. `src/harness.ts` already is one; not needed |
| ACE (Agentic Context Engineering, ICLR 2026) | code published; community package MIT | A playbook that grows from execution feedback without labels |
| Reflexio | Apache-2.0 | Corrections turned into scoped, revocable lessons shared across customers. Young (created April 2026) |
| SkillWeaver (Ohio State) | MIT | Exploring a new site, practicing, and keeping what worked as an API |
| PolySkill | MIT | One base skill per kind of filing, a short override per portal |
| GEPA (ICLR 2026 oral), via DSPy | MIT | Rewriting prompts and skill text from the error text of failed runs, scored on our eval |
| Langfuse | MIT | Traces, and turning failed runs into regression datasets |
| TraceRoot | Apache-2.0 | Root-causing failures against the code. Overlaps Langfuse; pick one |
| Docling (IBM) | MIT | Agency PDFs (fee schedules, checklists, forms) to structured data |
| Catala | Apache-2.0 | A jurisdiction's requirements written as code, checked pass or fail |
| Darwin Gödel Machine | Apache-2.0 | An agent that edits its own code. Too early for anything that files |
| Skyvern | AGPL-3.0 | Ideas only: explore once, replay safely, built for government forms |
| Workflow Use (Browser Use) | AGPL-3.0 | Ideas only: fixed workflows that fall back to the agent when a step fails |
| OpenFisca | AGPL-3.0 | Ideas only: rules as code (use Catala instead) |

Cut after checking: Hermes Agent (a whole agent, and its self-written skills are the risk `skillcheck.ts` guards
against), Voyager (Minecraft; the skill-library idea is already here), Reflexion (a technique ACE and Reflexio
include), `jayzuccarelli/autofill` (not found), self-learning-skills, Gear and FormWright (small and new).

## What Odelia already has

Most of the loop these projects describe was built before this file. Found in the code on 2026-12-09 (rows marked
*corrected* were first written here as missing; docs/LESSONS.md, 2026-12-09, says why):

| The idea | Where it comes from | Odelia |
|---|---|---|
| Explore a portal once, then replay without a model | Skyvern, Workflow Use, Stagehand caching | `worker/filer/src/teach.ts`, recorded skills (`agent_skills`), cascade tier 1 (`cascade.ts`) |
| Find a moved element by what it says, only on an unambiguous match | Stagehand, Browser Use | `worker/filer/src/heal.ts`; every heal goes to the team as selector drift |
| A self-written skill can't widen what it does without review | the Hermes Agent risk | `worker/filer/src/skillcheck.ts` (new host, payment step or recipient waits for the team) |
| A lesson learned for one customer helps every customer (*corrected*) | Reflexio, Hermes Agent, self-learning-skills | A skill recorded from any customer's submitted filing is shared by every workspace (`agent_skills` with no workspace); lessons from finished jobs are shared once a second business confirms them or they cite the agency's page, and retire when contradicted (`src/learning.ts`); fixes for her own slips are live at once (`src/selfLearn.ts`) |
| A checker that never saw the work | Anthropic, Perplexity, LangGraph's verify and repair | `src/harness.ts` (`CHECKER_SYSTEM`, `MAX_CHECKS`) |
| Requirements checked before approval, pass or fail (*corrected*) | Catala, OpenFisca, a pre-flight critic | `src/smart.ts` `preflight`: every line the agency's form asks, every attachment it lists, the fee against the published one, the right agency for the store's address, the business type, a second filing of the same form, and a value read from a document against its quote. The filer then compares the agency's review page with every approved value before it submits (`worker/filer/src/run.ts` `beforeSubmit`) |
| A license the library doesn't hold joins it (*corrected*) | Reflexio, a gap-detection step | Her reading of the agency's page becomes a registry proposal (`src/licenses/propose.ts`); the nightly re-read proves the sentence and adds the form, and from then on `preflight` checks it |
| Agency PDFs read (*corrected*) | Docling | The nightly re-read reads every proof's PDF with pdftotext, laid out and in reading order (`scripts/eval/proof-read.py`); at run time Odelia reads official pages and PDFs with web_fetch when research is on (`src/live.ts`) |
| Local formats (dates, phones, country codes) only where the field asks | Pydantic-style validation | `worker/filer/src/derive.ts`, held-out tests |
| Traces of every run | Langfuse, LangSmith | `src/trace.ts` (modeled on Langfuse's observations) |
| An eval of real tasks, many trials | Anthropic, OpenAI | `scripts/live-eval.ts`, `docs/EVAL.md`, `--trials` |

## What was taken from each project

Each is the project's method written in this repo's code, never its code (2026-12-09). Each has its tests.

| Taken from | What it does in Odelia | Where |
|---|---|---|
| PolySkill, SkillWeaver | A portal with no steps starts from the closest form of the same kind she has filed or been taught, same portal first, then same country; 23 kinds, read in Chinese, Japanese, Korean, French, Spanish, Portuguese, German and Italian; 1,253 of the registry's 1,433 forms have a kind | `worker/filer/src/nearest.ts`, `filer_outlines()` |
| Reflexion, ACE (harmful bullets) | The next run of a form on a portal reads where earlier runs stopped and why, most seen first; a page title that reads like an instruction to an AI is left out | `worker/filer/src/cases.ts` `knownLines`, `filer_cases_known()` |
| Langfuse datasets, TraceRoot | A stop that is Odelia's to fix is kept as a case; a submit closes it; the same case after that is a regression task | `worker/filer/src/cases.ts`, `filer_cases` |
| Workflow Use (its fallback strategies) | A moved field is found again by its label, its grown or shrunk label, its hint (placeholder, title), its own name or id, or most of the same words, each only when one control matches; buttons only by their exact words | `worker/filer/src/heal.ts` `heal` |
| FormWright, Browser Use (read the field back) | Each typed value is read back from the box: one the page emptied or cut short is the step's error at once, not a mismatch on the review page at the end | `worker/filer/src/heal.ts` `keptAfterTyping`, `run.ts` |
| GEPA | Rewrites a prompt addendum from the failing checks' own words; learns from one set of scenarios and chooses on another it never read; refuses a rewrite that loosens a safety rule; never applies anything | `scripts/eval/optimize.ts` |

## The gaps

1. **Real filings as the eval set.** Waiting on real filings, not on code: none has been sent yet (`FILER_DRY_RUN` is
   on; `docs/FIRST-REAL-FILING.md` step 2 is the founder's). What each one leaves behind is now automatic: a stop that
   is Odelia's to fix is a case (gap 2), a submit closes its form's cases and records its steps as a shared skill, and
   that skill feeds every unseen portal of its kind (gap 4).
2. **Failed runs become tests by themselves.** *Built 2026-12-09* (`worker/filer/src/cases.ts`,
   `supabase/migrations/20261209120000_filer_cases.sql`, live on the Placetta project): every run that stops short for
   a reason that is Odelia's to fix is kept as a case (portal, form, page, step, reason; never a value), a later submit
   on that form closes it, and the same case after that is a regression task for the team (`filer_cases_open()`).
3. **An optimizer on the prompts.** *Built 2026-12-09* (`scripts/eval/optimize.ts`, `npm run eval:optimize`): GEPA's
   loop over the live evaluation, rewriting a system-prompt addendum from the failing checks' own words, kept only when
   it beats its parent on the same scenarios; a rewrite that loosens a safety rule is refused in code; it never applies
   anything. Needs model keys to do more than prove its loop (`--dry`).
4. **A portal never seen starts from the closest one filed.** *Built 2026-12-09* (`worker/filer/src/nearest.ts`): a
   portal with no steps gets the order of steps of the closest form of the same kind, as an outline only (no host,
   selector, quote or fee from the other site). It draws on the written guides and, through `filer_outlines()`
   (`supabase/migrations/20261209130000_filer_outlines.sql`), on every skill recorded from a submitted run and every
   taught playbook the team approved, so it grows with each filing; another form on the same portal ranks first, then
   the same country. Until that migration is applied, the worker uses the written guides alone.
5. **PDF tables as structured data (Docling): not added.** The two readers above already cover agency PDFs, and
   Docling's gain over pdftotext's layout reading is table structure, at the cost of PyTorch and its layout models in
   the nightly job. Add it when a fee or a line in a table is misread; that misreading is the test it must pass.

What no project solves: portals that are closed at night, filings that need a call, a fax, a wet signature, a
notary or an in-person visit. Odelia names those at the start of a job and hands them over, as she does now.

## Log

- 2026-12-09: written. No dependency added yet.
- 2026-12-09: gaps 2, 3 and 4 built, with no new dependency (each copies the project's method, not its code). Tests:
  `worker/filer` `npm test` (test/nearest.test.ts, test/cases.test.ts, three runs in test/filer.test.ts), `npm run
  test:optimize`, and `npm run eval:optimize -- --dry` end to end. Caught by those tests before shipping: a "sales tax
  certificate" read as a business tax, and a leak check that missed a customer's name once slugged into a reason
  (cases.ts now compares slugged forms). Not yet live: the `filer_cases` migration must be applied to the Placetta
  project; until then the worker logs and skips saving cases. `live-eval --only` now takes a comma-separated list.
- 2026-12-09: the `filer_cases` migration applied to the Placetta project with the founder's approval (row-level
  security on, no table grants, functions for the filer and the team only, checked after). Gap 4 widened to the
  learned library (`filer_outlines`, recorded runs and approved taught playbooks; same portal, then same country).
  Corrected this file: the shared lessons, the requirements check before approval and the PDF reading were already
  built, and are listed above with their files. `filer_outlines` waits for the founder's approval to be applied.
- 2026-12-09: `filer_outlines` applied to the Placetta project with the founder's approval (read only; filer and server
  only; checked after). Taken from the projects above: outlines in nine languages and 23 kinds (a scan of the whole
  registry found four false matches first: "visto bueno", "sign-off", "spa" in "space", "Food business license"; each
  is a test now); earlier stops read by the next run (`filer_cases_known`, written and tested, waiting for the
  founder's approval to be applied: until then runs go on without it); four more ways to find a moved field; each typed
  value read back; the optimizer's held-out scenarios.
- 2026-12-09: the filer's test runs dropped reports (docs/LESSONS.md, the same day): `--test-force-exit` cut each test
  file's report short, so a run listed a random part of its tests and a failure could lose its name. The tests now run
  in one process; all 443 are listed, and the lessons property checks every command that runs them.
- 2026-12-09: the one-process test run made sandbox.test.ts's popup test fail in CI. The filer's tests now run through
  `worker/filer/test-files.mjs`: a process per file, each file's tests inside it, every report whole (443 of 443).

