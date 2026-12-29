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

## Memory and context: the projects, and what was taken

Checked 2026-12-09 for the founder's question "are we missing anything on agent memory, context, storage and
retrieval?". Odelia's memory (`src/odeliaMemory/`) already had, before this pass: Mem0's add, merge, supersede or
delete; Zep's valid-from and valid-to dates; Generative Agents' recency, importance and relevance; hybrid BM25 and
vector recall with a compliance glossary across English and Chinese; Claude Code's briefs and the flush before
folding; deterministic context processors (provenance, redaction, tool-output filtering, dedupe, cache-stable
summaries). Single-fact recall was at 100% on its own bench, the saturation MemoryArena warns about: memory that
aces one-fact questions still fails when the answer takes two steps.

| Project | License | Taken |
|---|---|---|
| Graphiti (Zep's engine) | Apache-2.0 | Point-in-time recall: `recall(..., { asOf })` and `memory_recall`'s `as_of`, what was true on a date, replaced facts included, later ones left out. Its graph traversal as one hop over shared names |
| HippoRAG | MIT | Multi-hop retrieval: a name in a match leads to the memories about that name (`names`, `nameParts`, the hop in `recall`) |
| A-Mem | MIT | Linked notes: the same idea of links between memories, kept here as names, not model-written links |
| Mem0 | Apache-2.0 | Already in (the update rules). Its benchmark categories set what this pass measures |
| Letta (MemGPT) | Apache-2.0 | Already in as briefs (its memory blocks). Sleep-time compute: not added (below) |
| LongMemEval, LoCoMo, BEAM, MemoryArena | benchmarks | The four categories of `scripts/memory-longmem-bench.ts`: multi-hop, knowledge update, point in time, abstention |
| Qwen3-Embedding | Apache-2.0 | Not added (below) |
| BGE-M3 | MIT | Not added (below) |

**Measured** (`npm run bench:memory`, and every run of `npm run test:agent`): 59 cases over four sets, 33.9% with
origin/main's recall, 100% after. The sets in the order they were written: the tuned cases 33.3% to 100%; the first
held-out set scored 80.0% before any fix for it and 100% after; the second 83.3% before its two bug fixes and 100%
after; the third, never tuned on, 45.5% with origin/main's recall and 100% after. Single-fact recall stays at 100%
(held-out MRR 0.863). docs/LESSONS.md (2026-12-09, memory recall) says why only the third is the untouched number.

**Other businesses and languages (second pass, 2026-12-09).** The first bench was one US tea chain in English.
`scripts/memory-world-bench.ts` adds a Hong Kong furniture factory (Traditional Chinese and English, mixed) and a Mexico
City taquería (Spanish), each its own memory. Its first set, written before it ran, scored 71.4% and showed five
general gaps, all fixed by rule, not by case: Traditional Chinese folded to Simplified with OpenCC's single-character
table (`src/odeliaMemory/fold.ts`, `t2s.generated.ts`, 18 KB; OpenCC is Apache-2.0), accents off Latin letters, Spanish
and other function words, ¿ and ¡ starting a sentence, the gazetteer's cities as places (`citiesIn` in
`src/geo/places.ts`), Spanish words and freight forwarders in the glossary. A fresh set written after those fixes and
run once scored 93.3% (14 of 15); its one miss led to the last rule, a Chinese person (a common surname and a
two-character name) as a graph node. All 95 multi-hop, update, point-in-time and abstention cases across the three
businesses now pass, and single-fact recall stays at 100%.

**What recall does now.** A fact kept for the Houston store doesn't answer a question about Phoenix, and a question
about a place memory never heard of gets nothing but the pinned lines (abstention: "Say you don't know rather than
guess, and ask."). "Who handles paperwork at our Houston landlord?" brings the landlord (Bayou Realty) and the memory
about Bayou Realty's tenant-files contact, which shares no word with the question. A filing's facts can be read as of
its date: the address, owner or broker it was filed under, even if they have changed since.

**Not added, and when to add them.**
1. *An embedding model* (Qwen3-Embedding-0.6B, BGE-M3). `recall` takes one through `embed` already. Today's vector is
   hashed character trigrams plus the glossary: free, the same every time, and at 100% on both benches. Add a model
   when a real question in a language the glossary doesn't cover misses, and add that question to the bench first.
   Running one costs a server or a provider call on every recall, against a $200-a-month budget.
2. *Sleep-time compute* (Letta). A nightly pass that rereads a workspace's memories and precomputes what the next run
   will need. The nightly walk (`docs/FLOW-RUNS.md`) is where it would go; it needs model calls per workspace, so add
   it once real workspaces have enough memories for recall to cost more than the pass.
3. *A graph database* (Graphiti's Neo4j or FalkorDB). The names are computed at recall time over at most a few hundred
   memories a workspace (the cap is 300), which takes milliseconds. A database is for millions of nodes.

## The loop, in one picture (2026-12-16)

The founder asked for a system "like Tesla FSD that improves itself with every conversation, license filed", with
templates that get better after each filing and always on the government's own form. Most of that engine was already
built, in pieces. This is the whole of it in one place: what each event leaves behind, where it goes, and what every
business after it gets. Nothing here trains a model's weights. It works the way a fleet does: every run sends back
what went wrong, the fix is checked, and the fix ships to everyone.

| What happens | What it leaves behind | Where | Who gets it next |
|---|---|---|---|
| A conversation with Odelia | A slip she made and the fix that worked, as a shape, never a value | `src/selfLearn.ts` (`fixLessons`), kept by `agent-run` | Every business on that form or tool, once it wins more than it loses (`lessonUsable`) |
| A job finishes | Lessons about the place, the agency and the form, each with its source | `src/learning.ts` (the distiller), confirmed by a second business before it is used | Every business filing there |
| A form is filled | The agency's own PDF, each answer on its own line, read back and compared | `src/forms/fill.ts`, `src/forms/readback.ts`, `src/forms/versions.ts` | The owner, before approval: a line that reads back wrong never goes up |
| A filing run stops short | A case: portal, form, page, step, reason | `worker/filer/src/cases.ts`, `filer_cases` | The next run on that page reads it first; the same stop after a pass is a regression |
| A filing is submitted | Its steps, as a skill for that portal | `worker/filer` (`agent_skills`) | Every business on that portal; and, as an outline only, every unseen portal of its kind (`nearest.ts`) |
| An agency changes a page | A proposal to the registry, with the sentence | `src/licenses/propose.ts`, the nightly re-read | Everyone, after the proof is re-read |
| An owner says what to improve | An exact, keyed ask, checked the moment it is sent | `src/feedback.ts`, Settings, Improve Odelia | The builder takes the heaviest first (docs/AUTONOMY.md); the release marks it Shipped for everyone who asked |
| Every 4 hours | One change that takes a step off the owner | The autonomy builder (docs/AUTONOMY.md) | Everyone |

**Molds (built 2026-12-23, `worker/filer/src/mold.ts`).** The founder asked for "templates and tricks that allows each
following run to start with a mold that self improves and corrects itself on as few parts as needed". A finished filing
leaves, for each page, the questions it asked and which approved line answered each one; never an answer, and nothing in
the business's own words. The next business starts from that:
- its own approved answers are poured in by code, in whatever order the page asks today;
- the model is asked only about what the mold can't answer, on that page only, and then the mold goes on;
- what changed goes back into the mold; a question only some businesses are asked stays; a part no filing has met for
  eight runs is dropped;
- a page nobody has filed (`sight`) starts from the boxes asked in an approved line's own words, or in words that confirmed
  filings anywhere proved mean one (`filer_lexicon()`), and only on a page that names nobody but the business. Nothing is
  sent, and nothing agreed to, from first sight.
Measured on made-up forms on one machine with a stand-in model (`test/gymkit.ts`; 24 forms, two businesses that share no
answer, then one change by the agency), never on an agency's live site:

| | Before | With molds |
|---|---|---|
| Second business, filed exactly | 20 of 24, one sent with the first one's answer | 24 of 24 |
| Model steps, second business | 4.4 | 0 |
| Model steps after the agency changes one question | 6.3 | 0.6 |
| A form nobody has filed: model steps (60 forms) | 9.7 | 3.5, 60 of 60 exact |

**The form is always the government's own.** A template here is never a document Placetta wrote. It is the agency's
PDF, downloaded from the agency, plus a map of which answer goes on which of its lines (`src/forms/maps`), or the
agency's portal where a form exists only online. What improves with each filing is the map and what is known about
each line (which answers owners correct, which lines an agency sends back, which steps a portal takes), never the
form. A fill starts from the agency's PDF for a form in the registry and stops if that PDF doesn't load
(`fillForm` in `src/forms/fill.ts`). The only pages Placetta draws itself are receipts, cover sheets and, for a filing
an agency takes only on its website, a plain page of the answers, titled as that and laid out so it can't pass for
the agency's form (`src/forms/summary.ts`).

**What the owner's feedback adds (built 2026-12-16).** It is never a blank box. A person picks one of six things it
can be about, each one something Odelia can act on, then where it happened (their own filings, stores or screens),
then writes two short lines. The lines are checked as they are typed and can't be sent until they name something a
builder can find (a fee, a line, a page, a step). The moment it is sent, code decides whether it is part of her one
job (`triage`): if so it goes on her list with the kind of upgrade it calls for, and if not it is kept and the person
is told plainly it won't be built. The same ask from many businesses is one item (`keyOf`), ranked by how many
businesses sent it and whether it stopped a filing (`queue`). When the builder ships it, one line in
`src/feedbackShipped.ts` turns it to Shipped for everyone who asked. Tests: `scripts/feedback-test.ts`, in
`npm run test:home`.

**What is not there yet, plainly.**
- No filing has been sent to an agency, so the parts that learn from filings (cases, recorded skills, outlines) have
  learned from dry runs and tests only (gap 1 below).
- The optimizer has never run on a real model: no model key is set for it (gap 3 below).
- A map for an official PDF that has none is still written by a person or a run, then checked line by line. Nothing
  drafts a map from the PDF's own fields and a first filled copy. That is the next piece of "templates that write
  themselves": propose the map from the agency's PDF, fill a sample, read it back, and keep it only when every line
  reads back on its own line.
- Lines owners correct before approving (`FormVersion.changed`) are kept on the workspace and not yet counted across
  businesses, so a line every owner fixes is not yet flagged on the form for everyone.
- The owner's asks are read by the builder with a read-only query. There is no team screen for them yet.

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
   loop over the live evaluation, rewriting the rules Odelia learned (`src/prompt/learned.ts`) from the failing checks'
   own words, kept only when it beats its parent on the same scenarios and chosen on scenarios no rewrite read; a
   rewrite that loosens a safety rule is refused in code. Those rules reach production the way any change does: the
   Optimize workflow (`.github/workflows/optimize.yml`, by hand or weekly with the variable `OPTIMIZE_WEEKLY`) writes
   the winner into that one file and opens a draft pull request with its report, CI and the live evaluation run on it,
   and a person merges it or doesn't. On the server they go at the end of Odelia's rules, inside the prompt cache and
   before the workspace (`npm run test:learned`). **Never run on a real model yet:** the repository has no model key
   among its Actions secrets, so the live evaluation and the optimizer skip (each now says so on the run). One secret
   turns both on: `ANTHROPIC_API_KEY`, or `GEMINI_API_KEY` with the variable `GEMINI_PAID` set to 1.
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
- 2026-12-09: gap 3 wired to production. The optimizer starts from the rules live in `src/prompt/learned.ts`, tries each
  candidate where it would go (`live-eval --learned`), and with `--write-learned` rewrites that file only when the
  winner beats the live rules on the scenarios kept back; the Optimize workflow turns that into a draft pull request.
  Empty, the file leaves Odelia's instructions byte for byte as they were. Caught before any commit: the first version
  put the learned rules after the workspace and the person's memory, outside the prompt cache (docs/LESSONS.md). Found
  on the way: no live evaluation has ever run, because no model key is set; its skip and the optimizer's now say so on
  the run, and CI runs the optimizer's tests and its dry loop, which ran only by hand before.
- 2026-12-09: memory and context (the section above). Multi-hop, point-in-time and abstention recall
  (`src/odeliaMemory/retrieve.ts`), `as_of` on `memory_recall` (`src/odeliaMemory/context.ts`), and the LongMemEval-style
  bench (`scripts/memory-longmem-bench.ts`, in `npm run test:agent`; `npm run bench:memory` prints it). No dependency.
- 2026-12-09, second pass: memory in Traditional Chinese and Spanish (the paragraph "Other businesses and languages"
  above). `fold()`, the OpenCC table, the gazetteer's cities, Chinese names as nodes, Spanish in the glossary.
- 2026-12-16: the loop written down in one picture (above), and the owner's side of it built: Settings, Improve Odelia
  (`src/feedback.ts`, `src/Improve.tsx`), the builder's list (`npm run feedback:queue`), the shipped ledger
  (`src/feedbackShipped.ts`) and the builder's step (docs/AUTONOMY.md). No dependency. Caught before any commit:
  `normalizeState` keeps named fields only, so what an owner sent would have vanished on the next load
  (`npm run test:invariants` holds it, and the feedback test saves and loads one).
- 2026-12-23: molds (above): a second business files from the first one's mold with no model step, and a page nobody has
  filed starts from its own words. Found on the way: the worker that is live hadn't been deployed since before December 7,
  so none of the filing improvements since then were running (docs/LESSONS.md); the nightly run now checks.
- 2026-12-23 (later): the gym's second room, the filings Placetta sells on the platforms agencies run
  (`worker/filer/test/worlds.ts`): 15 of 36 exact at first, 90 of 90 unseen ones after, 89 again by a second business. Two
  approved lines that say the same (the owner is also the contact; two dates in one month) are told apart by the question
  each box asks (`mold.ts` `whichLine`), and where it can't be told the next business is asked, never guessed for.
- 2026-12-26 (the founder: "for each document filled, make odelia self improve"): agencies' PDFs have templates now, the way
  portals have recorded skills. Every filled copy an owner approves says what each box of that form is for; the next business
  starts from it, a new edition keeps the boxes that still say the same, and the words help forms nobody filed
  (`src/forms/formMold.ts`, `supabase/migrations/20261226210000_form_molds.sql`, docs/NEW-FORMS.md "Templates"). Measured on
  86 forms: the third business to file a form has 80.5% of what it already told us written, 99.3% of it right, against 36.8%
  and 93.1% before. `form_maps`, which this replaces, had learned nothing in nine days: it kept a box only when her own reader
  had read it and the model remembered to say the owner agreed. Two faults in the reader itself came up on the way
  (docs/LESSONS.md, 2026-12-26).
- 2026-12-26 (later): a license the library doesn't hold line by line is asked what its kind asks (`src/forms/asks.ts`, 1,120 of
  1,236 such forms), and 50,604 more can be looked up by name from their governments' own lists and carried to the same end
  (docs/LICENSE-PAGES.md). Each one a business files makes a template like any other's, so the list gets better where it's used.
- 2026-12-29 (the founder: "work even without prior rehearsal on completely new licenses/permits"): a fleet rehearses every filing on
  the agency's own page and paper, one in four kept back as an exam nobody writes rules from, and a third reader reads forms nobody
  mapped. On the exam she goes from 28.5% to 51.8% of the shared questions written alone and from 37.8% to 85.9% with the owner's one
  yes, with a stand-in for the production model (docs/REHEARSALS.md). CI holds the score (`npm run learn:exam`).
