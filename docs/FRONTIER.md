# Odelia against the frontier agent designs

Started 2026-12-02. The founder sent 30 links (Anthropic, OpenAI, xAI, Perplexity, Meta, Instinct) and asked: take
their strengths and designs, name their weaknesses, make Odelia the best agent at getting licenses.

**What was read.** 22 of the 30 loaded and were read on 2026-12-02. Anthropic's six (building effective agents, the
multi-agent research system, evals, context engineering, long-running harnesses, writing tools); OpenAI's practical
guide, new tools for building agents, the Codex agent loop, Operator and the deep research system card; xAI's
"Designing Grok Bot" and its multi-agent API page; Perplexity's harness engineering, Computer, Agent API, "search as
code generation" and "how people use AI agents"; Meta's Muse Spark 1.3 post and the first 100,000 characters of its
evaluation report; Built In's article and the Velofy paper on Instinct. Not read: xAI's Grok 3, Grok 4 and Grok 4.1
Fast posts (they redirect to another site and the fetch was not approved), Perplexity's research index and its
knowledge-work post, Meta's Muse Code and open-weights posts. Nothing below is claimed about a page that was not
read. "Odelia has" means it was found in the code on the same day.

## The techniques, and where Odelia stands

| Technique | Who states it | Odelia | Where |
|---|---|---|---|
| The simplest thing that works; a workflow where steps are known, an agent where they are not | Anthropic, OpenAI | Has. A question the library answers gets no model call at all; a filing follows a playbook; only open work runs the loop | `src/instantLane.ts`, `follow_playbook` |
| Routing by kind of request | Anthropic, Perplexity | Has: instant lane, then model roles (plan, deep, fast) | `supabase/functions/_shared/llm.ts` |
| Ground truth from the environment at each step | Anthropic | Has. A step ticks only when the workspace shows the work; nothing is ticked by hand | `src/jobs.ts` reconcile |
| A stopping condition | Anthropic, OpenAI | Has: 16 rounds a seat, 4 seats a job, a token cap | `src/serverRun.ts` `MAX_ROUNDS`, `TOKEN_CAP`; `src/harness.ts` `MAX_SEATS` |
| Evaluator and optimizer; a checker that never saw the work | Anthropic, Perplexity | Has. A separate checker reads the evidence against the job's done list and sends work back at most twice | `src/harness.ts` `MAX_CHECKS`, `CHECKER_SYSTEM` |
| Long work across context windows: a brief, a progress record, a clean start, no compaction | Anthropic (harnesses) | Has, by the same design: playbook, toolbox, done list and handoffs live on the job; a seat hands off before 160,000 characters | `src/harness.ts` |
| Orchestrator and workers | Anthropic, Perplexity, OpenAI | Has: a job split across stores gives each store its own bot and brief | `storeBrief`, store bots |
| A citation attached to every claim | Anthropic (research system), Perplexity | Has, and stricter: the fact carries its sentence and page before the model ever sees it, re-read nightly, dropped after 90 days | `src/sources.ts`, `scripts/eval/proof-read.py` |
| Human checkpoint before anything irreversible | all six | Has: filing, paying and sending wait for approval | approvals, `src/security/policy.ts` |
| The owner types the login; the agent never sees the password | OpenAI Operator, Grok Bot | Has | logins vault |
| Fewer approval prompts, so people still read them | Perplexity ("too many approval prompts lead people to approve without reading") | Has: what she may do without asking is the owner's setting; one approval can cover a batch | autonomy settings, approve all |
| Prompt cache kept stable | OpenAI (Codex) | Has (cache control on the system prompt and tools) | `llm.ts` |
| Tools that return names, not ids; errors that say how to fix the call | Anthropic (tools) | Mostly. 134 tool errors name the parameter; the one that did not list the valid values now does | `src/live.ts` |
| An eval of 20 to 50 real tasks, graded on the outcome, with a judge from another vendor | Anthropic, OpenAI | Has: 63 scenarios, outcome checks, a judge from a different vendor, 18 planted faults the graders must catch | `scripts/live-eval.ts` |
| A behavior tested where it should happen and where it must not | Anthropic (evals) | **Added Dec 2** for visas: a verified country must be answered from the library; an unverified one must be said to be unverified with no fee or timeline | `tools-7`, `tools-8` |
| Many trials; pass every time, not once (pass^k) | Anthropic (evals) | **Added Dec 2**: `npm run eval:live -- --trials 3` reports how many scenarios passed every time and which are flaky | `scripts/live-eval.ts` |
| Many lookups in one turn, not a turn each | Perplexity ("search as code": tokens down 85% on its case study) | **Added Dec 2** for visas: `visa_options` takes up to 8 countries in one call. `plan_markets` already did this for markets | `src/live.ts`, eval `tools-9` |
| Presence: idle, working, waiting, blocked, done, shown without asking | xAI (Designing Grok Bot) | Has: each job's state, and the orb's state while she works | `src/Work.tsx`, the bot |
| Say "unknown" when the evidence is not there | OpenAI (deep research card: its model "rarely selects Unknown") | Has, and tested: an unverified country or license is said to be unverified | evals `tools-8`, properties "visa:", "major license:" |
| Clearing stale tool results inside one context | Anthropic (context) | **Not built.** She hands off to a fresh seat instead. Clearing earlier results also breaks the prompt cache, so it needs a live measurement before it is worth doing |  |
| A response size switch on tools (concise or detailed) | Anthropic (tools) | **Not built.** Worth it only for the three tools with the largest results; needs the same measurement |  |
| A monitor model that can pause a run | OpenAI Operator | Partly: rules, the red-team suite (150 attacks) and the checker; no second model watching live |  |

## Each one's weakness for a license, from its own page

| Who | What its page admits or omits | What that means for a license | Odelia |
|---|---|---|---|
| Anthropic's research system | About 15 times the tokens of a chat; poor at tasks with many dependencies; hard to debug | A filing is all dependencies (the county before the city, the EIN before the tax account) | Order is data on the job, not something agents negotiate; one agent per store, only when the work is separable |
| OpenAI Operator | "May make mistakes"; struggles with complex interfaces; declines banking and high-stakes tasks | Agency portals are complex interfaces, and a license is high-stakes | Each portal's steps can be recorded once and replayed (built; the live filing worker is the founder's setup step); a person from the team steps in where a portal needs one |
| OpenAI's guide | "A single guardrail is unlikely to provide sufficient protection" | Agreed | Layers: sourced facts, the policy on every tool, the checker, the approval |
| Perplexity Computer | No limitation stated; no source of truth for a regulated fact; no account of what a wrong answer costs | A general worker finds a fee on some page and uses it | A fee is stated only with its sentence, from the agency's own page, read in the last 90 days |
| Perplexity's harness | Mistakes carry into later steps; no single check catches everything | A wrong business address in step 1 is on every form | The business facts are one record every form fills from; a change re-fills the forms that used it |
| Meta Muse Spark 1.3 | No weakness stated; benchmark numbers only as an image | Nothing a buyer can check | Every public number on our page is computed from the log it names |
| Instinct | Users report unauthorized actions and phishing; behavior "unpredictable"; terms allow disclosing usage data | The opposite of what a filing needs | Nothing leaves without approval; planted instructions in a page or email are flagged, not followed (150 red-team cases) |
| Grok Bot (product page and design post) | No source behind a fact, no price; up to about 50 bots an account to manage; the design post says nothing of approvals or security | See docs/COMPARE-ALL.md, section 5 | One agent, one list, a published price |
| xAI multi-agent API | 4 or 16 agents a request, every agent's tokens billed; no custom tools | 16 agents debating a fee is 16 chances to be wrong at 16 times the cost | The fee comes from one quoted sentence; no debate |
| OpenAI computer use | 38.1% on OSWorld against a person's 72.4%; "not yet reliable"; oversight recommended | A portal filed by clicking around fails most of the time | Recorded steps per portal, and a person where a portal needs one |
| OpenAI deep research | Injection "near 0% on most tests" with residual risk; picks "Unknown" rarely (63% on ambiguous questions) | An agent that won't say "I don't know" invents a requirement | Not verified is an answer she is tested on |
| Meta Muse Spark 1.3 (evaluation report) | 5.1 to 5.7% of verifiable claims hallucinated; browser injection succeeds 17.5%; "unfinished work reported as complete"; sycophancy 40.5% | One fee in twenty wrong; a job called done that is not | Facts are quoted, not generated; done is the checker's call against the workspace, not the agent's word |
| Instinct (Velofy paper) | No benchmarks; an email sent without approval; a user shown another person's document; training on user data on by default | Each is disqualifying for filings | Approval on every send; workspaces isolated by the database's row rules; no training on customer content |

## What production says (read 2026-12-02)

The scripted evaluation is a rehearsal. These are the real runs, from the production database.

| | |
|---|---|
| Runs ever | 22: 8 tasks people asked for, 14 weekly checks |
| Finished | 21 of 22. One weekly check failed on Oct 27 in under a second and was not charged |
| A task | 19 seconds to finish and 13 seconds to the first words, on average; 2.9 tool calls; no tool errors; about $0.11 |
| A weekly check | About 9 seconds and $0.04 to $0.11, most of it the fee for 3 to 6 web searches |
| Prompt served from cache on tasks | 75% |
| Filings sent to an agency | **0** |
| The filing worker | Last awake Oct 29. It sleeps until a portal filing is queued, and none ever has been |

So the answer to "better at successfully getting licenses" is not another design change. Odelia has never been asked
to send one. Everything after "prepared" is proven on copies only (`worker/filer/test/dryrun.test.ts`, nightly). The
next step is `docs/FIRST-REAL-FILING.md`: one real business, one free form on a live portal, the worker stopped at the
agency's final submit button. Two steps in it are the founder's (the dry-run switch on Render, and signing in to the
agency's portal). Until that run happens, every claim about filing is a rehearsal.

The slowest real number is 13 seconds to the first words. The instant lane (no model call) is the fix that exists;
each library added today moves more questions onto it.

## "100 times better"

Not a number anyone can measure, so it is not claimed. What can be measured, and is: 63 of 63 scenarios pass on the
scripted run, and all 63 pass three times in a row; 150 of 150 attacks are blocked; 89 properties hold over 48,639
cases. What is **not** measured today: the same scenarios on the real models. The live run needs a model key in the eval
workflow and the founder's yes to the spend; until it runs, "frontier" is a design claim, not a result.

## Next, in order

1. The live evaluation with `--trials 3`, so consistency on real models is a number (founder: the key and the spend).
2. Read the 8 sources that did not load.
3. Measure stale tool-result clearing and the response size switch against the cache cost before building either.

## Sight and speed: what was copied on 2026-12-22, and what wasn't

| Who | What they do | What Odelia took |
| --- | --- | --- |
| OpenAI Skydive | Streams the screen to the model as live video instead of a screenshot per step; about 2 minutes a task on OSWorld 2.1 against 11, at "similar" accuracy with no figure published | The end of one model call per action: a page's boxes and its Continue are one call (`fill_page` with `then`, worker/filer/src/run.ts) |
| Groktimus (SpaceX and Tesla) | Two systems: a small fast network plays Diablo IV from raw video, Grok plans above it | The split, not the network: code does the fast part (types, reads back, presses, watches for new questions), the model decides |
| Hybrid Computer Use (arXiv 2610.41432) | Structure first, batches of actions that stop at the first failure, pictures for canvases and what the tree doesn't expose | worker/filer/src/sight.ts: a picture only for a canvas, unnamed boxes, an empty page or a failed step |
| HybridSpec-CUA (arXiv 2612.00870) | Runs ahead with a weak model; a rule holds back anything irreversible for the strong one | `holdThen`: a batch never presses what sends, signs, pays or agrees |

Not taken: a video model. Neither Skydive's nor Groktimus's is something Placetta can train, and a filing isn't a
reflex problem: the time goes to model calls and the agency's own pages. Odelia doesn't play games.
Not measured: any of this with a live model on a live agency site. The tests use local pages and a stand-in model.

## Muse, Skydive, Duet and Groktimus: weak spots, and what Odelia does instead (2026-12-23)

| Weak spot | Who | Odelia |
| --- | --- | --- |
| Software that beats CAPTCHAs ships in its browser, with guidance for 92 sites; at least one bot-protection company now gives it no access by default | Muse | Never. She signs her requests (worker/filer/src/signed.ts, off until FILER_SIGNING_KEY is set and the directory is registered with Cloudflare), stops at the check, and the person gets it filling their phone (`puzzleBox`, live.ts) |
| Fast, but early testers stopped it before a serious mistake | Skydive | She looks again before every Continue (`appeared`), and what sends is checked against the approval and stands alone |
| No published figure for accuracy | Skydive | The gym: any number of made-up forms, scored exactly |
| Learns by playing | Groktimus | The same idea for forms: the gym plays, a failure is pinned |

| Solves the check for you | Muse | Never. 22 families of check are recognized in 25 languages (worker/filer/src/checks.ts); she fills the page first, and a person slides, holds or ticks it from their phone in seconds |

The scores are on local forms with a stand-in model that reads only what she reads. No live agency site is in them.

**The second room (2026-12-23, `worker/filer/test/worlds.ts`).** The six filings Placetta sells, each on nine kinds of site
agencies run, in an agency's words. The first run filed 15 of 36 exactly. After the fixes (docs/LESSONS.md), 90 nobody had
looked at (`WORLDS=90 WORLDS_SEED=52000`): 90 exact, 89 of 90 again by a second business, none sent wrong, 19.6 model steps
the first time and 0.9 the second, 9.4 s each.

Measured 2026-12-23 on 200 forms neither version had seen (GYM_SEED=70000): the version before filed 79 exactly and 9 wrong; this
one filed 200 exactly and none wrong, in 3.1 s each with the stand-in model.

## Whose hands are on the page (2026-12-23)

| Who | What they do | Odelia |
| --- | --- | --- |
| Muse | A tab joined to a lit frame, "Click to take control" under the pointer | The same in navy; the press isn't lost: the box you pressed has the caret |
| Claude's browser | A colored frame, and a cursor labelled with what it is doing | Her cursor says it ("Typing Legal name"), and so does her tab |
| Skydive | Sees the screen as live video | You see hers live while she works (live.ts, to watch; private lines covered) |
| None of them, that was found | | What you change by hand is named back to you and never written over |

## The road test: real government pages (2026-12-23)

Tesla's shadow mode, for forms: the real road, touching nothing. `worker/filer/src/road.ts` runs Odelia's real worker on
seven live pages (San Francisco's business registration, two English councils' licences, Canada's and the UK's visa
checkers, California's tax calculator, Austria's trade register in German), types a made-up business's answers, and reads
each box back. Every request but GET and HEAD is refused inside the browser.

| | Right | Wrong | Boxes touched that nobody approved |
|---|---|---|---|
| First run | 10 of 14 | 1 | 0 |
| After three fixes, twice in a row | 14 of 14 | 0 | 0 |

On San Francisco's form she went on to the second page and stopped herself at the tax ID line. What this does not say:
the stand-in, not a live model, chose the answers from each page's own questions; most pages past the first need the
agency's server to accept a post, so they aren't reached; nothing was filed. The first real filing is still
docs/FIRST-REAL-FILING.md.

