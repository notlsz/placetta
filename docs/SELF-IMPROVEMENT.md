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

Most of the loop these projects describe is built. Found in the code on 2026-12-09:

| The idea | Where it comes from | Odelia |
|---|---|---|
| Explore a portal once, then replay without a model | Skyvern, Workflow Use, Stagehand caching | `worker/filer/src/teach.ts`, recorded skills (`agent_skills`), cascade tier 1 (`cascade.ts`) |
| Find a moved element by what it says, only on an unambiguous match | Stagehand, Browser Use | `worker/filer/src/heal.ts`; every heal goes to the team as selector drift |
| A self-written skill can't widen what it does without review | the Hermes Agent risk | `worker/filer/src/skillcheck.ts` (new host, payment step or recipient waits for the team) |
| A lesson learned for one customer helps every customer | Reflexio, SkillWeaver | Partly: a skill the team publishes (`agent_skills.published`) is readable by every workspace |
| A checker that never saw the work | Anthropic, Perplexity | `src/harness.ts` (`CHECKER_SYSTEM`, `MAX_CHECKS`) |
| Local formats (dates, phones, country codes) only where the field asks | Pydantic-style validation | `worker/filer/src/derive.ts`, held-out tests |
| Traces of every run | Langfuse, LangSmith | `src/trace.ts` (modeled on Langfuse's observations) |
| An eval of real tasks, many trials | Anthropic, OpenAI | `scripts/live-eval.ts`, `docs/EVAL.md`, `--trials` |

## The gaps, in the order to close them

1. **Real filings as the eval set.** The 63 scenarios test the agent; they are not 30 to 50 completed real filings
   with the right fields, fees, attachments and order. Every gap below is scored against that set, and nothing can
   be called improved without it. Ties to the first 20 real filings (`docs/FIRST-REAL-FILING.md`).
2. **Failed runs become tests by themselves.** *Built 2026-12-09* (`worker/filer/src/cases.ts`,
   `supabase/migrations/20261209120000_filer_cases.sql`): every run that stops short for a reason that is Odelia's to fix
   is kept as a case (portal, form, page, step, reason; never a value), a later submit on that form closes it, and the
   same case after that is a regression for the team (`filer_cases_open()`). Before: A rejected or corrected filing should land in the eval set the same
   day (Langfuse datasets, or the same thing in `scripts/eval`). Today a failure becomes a lesson by hand
   (`docs/LESSONS.md`).
3. **An optimizer on the prompts and skill text.** *Built 2026-12-09* (`scripts/eval/optimize.ts`, `npm run
   eval:optimize`): GEPA's loop over the live evaluation, rewriting a system-prompt addendum from the failing checks'
   own words, kept only when it beats its parent; it never applies anything. Before: Nothing in the repo optimizes prompts against the eval. GEPA reads
   the agency's own error text, not only pass or fail, which is what rejected filings give. It is Python, so it runs
   offline over the eval and proposes a prompt change; a person merges it like any other change.
4. **A base skill per kind of filing.** *Built 2026-12-09* (`worker/filer/src/nearest.ts`): a portal with no
   steps gets the order of steps of the closest form of the same kind elsewhere, as an outline only (no host, selector,
   quote or fee from the other site). Before: Playbooks and skills are per portal (`playbooks.ts`, `agent_skills`). A
   business license, a food permit and an LLC formation share most of their steps everywhere (identity, entity,
   address, fee, attachments). PolySkill's shape, a base skill with a short override per portal, is how a portal
   never seen starts from the closest one already filed instead of from nothing.
5. **Lessons shared across customers without the team in every loop.** Today a skill is shared only when the team
   publishes it. Reflexio's model (a lesson scoped to a portal, tested, revocable, with an audit trail) fits the
   two-key rule if a shared lesson that changes a host, a payment step or a recipient still waits for review, as
   `skillcheck.ts` already requires.
6. **Agency PDFs read as data.** The filer saves PDFs (`status.ts`) but doesn't parse requirement PDFs. Docling turns
   fee schedules and checklists into tables, each value keeping its page, so `src/sources.ts` can quote it.
7. **Requirements as code.** A jurisdiction's done list (what must be true before submit) written as small rules
   (Catala, or plain TypeScript checks in the same shape) makes "is anything missing" a check that passes or fails,
   not the model's reading.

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
