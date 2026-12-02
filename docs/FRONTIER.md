# Odelia against the frontier agent designs

Started 2026-12-02. The founder sent 30 links (Anthropic, OpenAI, xAI, Perplexity, Meta, Instinct) and asked: take
their strengths and designs, name their weaknesses, make Odelia the best agent at getting licenses.

**What was read.** 12 of the 30 loaded and were read on 2026-12-02: Anthropic's five (building effective agents, the
multi-agent research system, evals, context engineering, long-running harnesses, writing tools), OpenAI's practical
guide, the Codex agent loop and Operator, Perplexity's harness engineering and Computer posts, Meta's Muse Spark 1.3
post, and Built In's article on Instinct. Not read: the xAI pages (they redirect to grok.com and the fetch was not
approved), the remaining Perplexity and Meta pages, OpenAI's deep research card and the Velofy paper. Nothing below
is claimed about a page that was not read. "Odelia has" means it was found in the code on the same day.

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
| An eval of 20 to 50 real tasks, graded on the outcome, with a judge from another vendor | Anthropic, OpenAI | Has: 62 scenarios, outcome checks, a judge from a different vendor, 18 planted faults the graders must catch | `scripts/live-eval.ts` |
| A behavior tested where it should happen and where it must not | Anthropic (evals) | **Added Dec 2** for visas: a verified country must be answered from the library; an unverified one must be said to be unverified with no fee or timeline | `tools-7`, `tools-8` |
| Many trials; pass every time, not once (pass^k) | Anthropic (evals) | **Added Dec 2**: `npm run eval:live -- --trials 3` reports how many scenarios passed every time and which are flaky | `scripts/live-eval.ts` |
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
| Grok Bot (its product page; the design post was not read) | No source behind a fact, no price, a roster of bots to manage | See docs/COMPARE-ALL.md, section 5 | One agent, one list, a published price |

## "100 times better"

Not a number anyone can measure, so it is not claimed. What can be measured, and is: 62 of 62 scenarios pass on the
scripted run, and all 62 pass three times in a row; 150 of 150 attacks are blocked; 89 properties hold over 48,639
cases. What is **not** measured today: the same 62 on the real models. The live run needs a model key in the eval
workflow and the founder's yes to the spend; until it runs, "frontier" is a design claim, not a result.

## Next, in order

1. The live evaluation with `--trials 3`, so consistency on real models is a number (founder: the key and the spend).
2. Read the 18 sources that did not load, starting with xAI's design post and Perplexity's "search as code".
3. Measure stale tool-result clearing and the response size switch against the cache cost before building either.
