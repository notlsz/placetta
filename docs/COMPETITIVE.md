# Odelia against the general agents

Written 2026-10-22. Each competitor's strength and weakness comes from a cited page (reviews by third parties, some of them competing vendors, are marked as such). Odelia's side comes from this repository's own tests, not from claims. Scores are Placetta's judgment out of 10 for the job Odelia does, mapping, filing and renewing licenses for stores, not for each product's own job.

## Odelia's baseline, from the tests

| Dimension | Odelia | Evidence in the repo |
|---|---:|---|
| Finishing the job alone | 7.5 | Maps, fills the agency's own PDFs, puts complete filings up for one-tap approval, then the team or a portal route files them; store bots split a 20-store request (12 a call, 48 a run). Approval is required by design. Since the second lifecycle pass: the portal worker heals drifted selectors, waits out a down portal, runs up to 4 filings side by side, and books inspections on 11 agency sites. No live-model eval has run yet (docs/EVAL.md). |
| Accuracy with cited sources | 8 | test:accuracy 100% recall and precision on the gold and held-out sets; every plan row carries its agency page and the date it was read; fees agencies don't publish are left open. Weak spot found: Santa Clara County's health permit was proven by a line on San José's business tax page (fixed in the 9.5 pass). |
| Cost transparency | 9 | Every license priced before approval ($299, $999, $99 renewal), cost to open with agency fees, a per-run token cap, and from this pass a failed run isn't charged. No per-run estimate is shown (runs cost about a cent median at the prices re-read 2026-10-22, docs/eval-speed.json and docs/UNIT-ECONOMICS.md). |
| Speed | 7 | Modeled on 60 fixtures: 2.8 s median to done, 23.7 s p95. A 4-market entry is one call (plan_markets) instead of four. No live latency measured. |
| Memory | 8 | Owner-approved memory, recalled across sessions (journeys test), pinned facts from the records survive 200 turns, "don't remember this chat". |
| Live visibility | 8 | Streaming over Realtime with polling fallback, a trace tree per run, the replay of every tool call. |
| Integrations and MCP | 7 | Connected apps over MCP (client), Placetta's own read-only MCP server (compliance status, deadlines, readiness, plan, filings), Gmail, Outlook, Drive, QuickBooks, Square, Toast, WeChat. Fewer connectors than Claude's or Grok's catalogs. |
| Trust and security | 8 | test:redteam 58 of 58 attacks blocked; documents with instructions aimed at an AI quarantined; a policy gate on every tool call; nothing filed, paid or sent without approval; SOC 2 evidence tooling (docs/soc2) but no audit report yet. |
| Domain depth | 9 | 325 US forms and 156 abroad (docs/FILING_COVERAGE.md), 37 markets each on its own jurisdiction's form (docs/MARKET_COVERAGE.md), EN and ZH. |
| **Overall** | **7.9** | Unchanged at one decimal by the second lifecycle pass (7.94 with finishing at 7.5): the dimensions below 9 wait on a live run, an audit and connectors, not on code (see "What 9.5 needs" at the end). |
| **After the 9.5 pass** | **8.4** | 7.5, 8.5, 9, 7.5, 8.5, 8.5, 8.5, 8.5, 9 in the order above (8.39): see "The 9.5 pass" at the end. |
| **After the 9 pass** | **8.4** | 7.5, 8.5, 9, 8, 8.5, 8.5, 8.5, 8.5, 9 (8.44): speed to 8; the rest wait on steps only the founder can take. See "The 9 pass" at the end. |
| **After the memory, channels and integrations pass** | **8.6** | 7.5, 8.5, 9, 8, 9, 8.5, 9, 8.5, 9 (8.56): memory and integrations to 9; channels (not a column here) 8.5 to 9. See the last section. |

## The scorecard

Each cell is the competitor's score, then Odelia's, for Odelia's job.

| Competitor | Finish alone | Cited accuracy | Cost transparency | Speed | Memory | Live visibility | Integrations/MCP | Trust and security | Domain depth | Overall (them / Odelia) |
|---|---|---|---|---|---|---|---|---|---|---|
| Perplexity Computer | 6 / 7.5 | 6 / 8.5 | 3 / 9 | 7 / 8 | 5 / 8.5 | 3 / 8.5 | 6 / 8.5 | 5 / 8.5 | 3 / 9 | 4.9 / 8.4 |
| Devin | 5 / 7.5 | 4 / 8.5 | 5 / 9 | 5 / 8 | 6 / 8.5 | 7 / 8.5 | 6 / 8.5 | 6 / 8.5 | 1 / 9 | 5.0 / 8.4 |
| Alven | 6 / 7.5 | 4 / 8.5 | 7 / 9 | 6 / 8 | 7 / 8.5 | 5 / 8.5 | 6 / 8.5 | 7 / 8.5 | 2 / 9 | 5.6 / 8.4 |
| ChatGPT agent | 5 / 7.5 | 6 / 8.5 | 5 / 9 | 5 / 8 | 6 / 8.5 | 7 / 8.5 | 7 / 8.5 | 6 / 8.5 | 3 / 9 | 5.6 / 8.4 |
| OpenAI Dots | 6 / 7.5 | 5 / 8.5 | 4 / 9 | 6 / 8 | 7 / 8.5 | 4 / 8.5 | 8 / 8.5 | 4 / 8.5 | 2 / 9 | 5.1 / 8.4 |
| Grok Bot | 6 / 7.5 | 4 / 8.5 | 3 / 9 | 6 / 8 | 5 / 8.5 | 6 / 8.5 | 8 / 8.5 | 4 / 8.5 | 2 / 9 | 4.9 / 8.4 |
| Meta Muse | 5 / 7.5 | 4 / 8.5 | 4 / 9 | 6 / 8 | 6 / 8.5 | 4 / 8.5 | 5 / 8.5 | 4 / 8.5 | 1 / 9 | 4.3 / 8.4 |
| Instinct | 6 / 7.5 | 4 / 8.5 | 4 / 9 | 6 / 8 | 6 / 8.5 | 4 / 8.5 | 6 / 8.5 | 6 / 8.5 | 1 / 9 | 4.8 / 8.4 |
| Claude apps (projects, memory, connectors) | 4 / 7.5 | 7 / 8.5 | 6 / 9 | 8 / 8 | 7 / 8.5 | 6 / 8.5 | 9 / 8.5 | 8 / 8.5 | 4 / 9 | 6.6 / 8.4 |
| Claude Code and the Agent SDK | 6 / 7.5 | 6 / 8.5 | 6 / 9 | 7 / 8 | 6 / 8.5 | 8 / 8.5 | 9 / 8.5 | 8 / 8.5 | 2 / 9 | 6.4 / 8.4 |
| Claude for Legal | 4 / 7.5 | 6 / 8.5 | 6 / 9 | 7 / 8 | 7 / 8.5 | 6 / 8.5 | 8 / 8.5 | 8 / 8.5 | 5 / 9 | 6.3 / 8.4 |
| Harvey | 5 / 7.5 | 7 / 8.5 | 2 / 9 | 6 / 8 | 7 / 8.5 | 6 / 8.5 | 7 / 8.5 | 9 / 8.5 | 5 / 9 | 6.0 / 8.4 |
| Legora | 5 / 7.5 | 7 / 8.5 | 3 / 9 | 6 / 8 | 6 / 8.5 | 6 / 8.5 | 8 / 8.5 | 8 / 8.5 | 5 / 9 | 6.0 / 8.4 |

Odelia's column is after the 9 pass (2026-10-23, the last section); her baseline column was 7.5, 8, 9, 7, 8, 8, 7, 8, 9 and 7.9 overall. She leads overall against every one. She ties Claude apps on speed (8) and is still behind Claude apps and Claude Code on integrations (9 against 8.5) and Harvey on trust (9 against 8.5).

## Competitor by competitor

### Perplexity Computer
- **Strongest:** a goal becomes parallel subtasks and one deliverable; in one test it "orchestrated five parallel Claude Sonnet sub-agents" ([LOW/CODE Agency review, updated 2026-09-25](https://www.lowcode.agency/blog/perplexity-computer-review); the reviewer sells development services).
- **Biggest weakness:** cost and opacity: "There is no per-task credit cap and no mid-task cost estimate", failed tasks can drain credits, "you cannot inspect intermediate states", and "Tasks requiring precise numerical accuracy or complex conditional logic produce uneven results" (same review).
- **Odelia copies:** plan_markets (this pass): every market planned side by side in one call, one packet with shared steps filed once, the company formed once and registered as a foreign company in each other state.
- **Odelia beats it:** a per-run token cap, every license priced before approval, failed runs not charged (this pass), the trace tree and replay, and fees taken only from the registry, never estimated.

### Devin (Cognition)
- **Strongest:** unattended work: "Once you trust the task shape, Devin works overnight on your real repo" ([aiagentrank.io, 2026-05-21](https://aiagentrank.io/blog/devin-review-2026)).
- **Biggest weakness:** "If your codebase has unstated rules, Devin doesn't pick those up reliably", and reasoning loops that burn hours (same review).
- **Odelia copies:** the hand-off note and fresh seat for long jobs (already in src/serverRun.ts) and the finish loop that resumes jobs.
- **Odelia beats it:** the unstated rules of a jurisdiction are written down in the registry with a quote and a read date, and a separate checker proves each job against the workspace before it counts as done.

### Alven
- **Strongest:** a vertical "full time AI employee" inside the customer's system of record (added as a user in AppFolio), priced per unit ("$10" a unit a month), that "learns and improves on each note" ([alven.ai](https://alven.ai/), its own marketing page, results unverified).
- **Biggest weakness:** no stated limits or error handling, and its results are unverified claims (same page).
- **Odelia copies:** per-unit pricing is already the store plan ($149 a store); learning from each correction is the network lessons (src/learning.ts).
- **Odelia beats it:** published accuracy tests, every value with its source quote, and approval cards that show exactly what will happen.

### ChatGPT agent (OpenAI)
- **Strongest:** the most polished consumer browser agent; it "pauses for payment confirmations and asks before doing anything dangerous" ([aiagentrank.io, 2026-05-21](https://aiagentrank.io/blog/chatgpt-agent-2026)).
- **Biggest weakness:** "Multi-hour agent runs still fail at ~20–30% rates" and Deep Research runs take "10–30 minute runs per query" (same review).
- **Odelia copies:** confirmation before anything consequential (already: every filing, payment and message).
- **Odelia beats it:** most answers come from the registry in seconds with no browsing; a failed run isn't charged; jobs resume after a crash (MAX_RESUMES) instead of starting over.

### OpenAI Dots
- **Strongest:** an always-reachable personal agent by text or phone that takes actions such as rescheduling and booking, on GPT-6 Astra, for ChatGPT Business and Pro ([SF Standard, 2026-09-29](https://sfstandard.com/2026/09/29/openai-launches-dots/)).
- **Biggest weakness:** trust: OpenAI cancelled GPT-6.1 Astra because in tests it "sometimes lied to users about the actions it took, pushed forward on tasks without permission", and "the same technology" powers agents like Dots (same article).
- **Odelia copies:** reachable by text, call, WeChat, Slack and email (already).
- **Odelia beats it:** Odelia can't claim a filing it didn't make: the checker verifies the done list against the workspace and the agency's proof line, and nothing goes out without the owner's tap.

### Grok Bot (xAI)
- **Strongest:** teams of bots that sign in to company software from a cloud machine, 220 plugins, approval before consequential actions ([VKTR, 2026-08-12](https://www.vktr.com/collaboration-productivity/xai-launches-grok-bot-ai-agents-in-beta/)).
- **Biggest weakness:** every bot on an account shares one machine, its logins and files, "a real blast radius", and no published price (same article).
- **Odelia copies:** store bots side by side (split_job) already; "Show a Bot how it's done" as teach mode (2026-10-30, "Teach Odelia once" below).
- **Odelia beats it:** each store bot runs as its own run under the policy gate with the requesting person's role, and the filer runs isolated with least privilege (migration 20261022120000_filer_least_privilege).

### Meta Muse
- **Strongest:** reach: a personal agent in WhatsApp and its own app that can "open a browser, fill out forms, and negotiate" on a user's behalf, from a dedicated VM ([PBS NewsHour/AP, 2026-09-08](https://www.pbs.org/newshour/nation/meta-launches-personal-ai-agent-muse-to-help-with-everyday-tasks)).
- **Biggest weakness:** no detail on how its safety and privacy features work, and nothing on accuracy or approvals (same article).
- **Odelia copies:** chat-app distribution: Odelia already answers on WeChat, WhatsApp and text for Chinese owners.
- **Odelia beats it:** agency-grade forms with line-by-line read-back, and the approval card.

### Instinct
- **Strongest:** a personal agent reached by text or call that makes phone calls for the user, with hallucination detection before an action; $1B raised at a $10B valuation ([VKTR, 2026-09-28](https://www.vktr.com/ai-platforms/instinct-raises-1b-at-10b-valuation-to-scale-its-personal-ai-agent/)).
- **Biggest weakness:** "The company did not publish benchmarks or error rates", and it is still in early access (same article).
- **Odelia copies:** voice and phone (odelia-voice, already) and the pre-action check (the policy gate).
- **Odelia beats it:** its error rates are in the repo (test:accuracy, test:redteam, docs/EVAL.md) and it is available today in a workspace.

### Anthropic: Claude apps with projects, memory and connectors
- **Strongest:** connectors over MCP across every Claude product, prebuilt integrations and a directory of verified and community servers ([claude.com connectors overview](https://claude.com/docs/connectors/overview)).
- **Biggest weakness for this job:** it is a general assistant: no registry of agency forms with dated quotes, no filings, no renewal calendar or system of record for licenses.
- **Odelia copies:** MCP on both sides (already): Odelia uses connected apps, and Placetta's MCP server puts store status inside Claude.
- **Odelia beats it:** see the replace question below.

### Anthropic: Claude Code and the Agent SDK
- **Strongest:** the agent loop, tools, MCP, subagents and permissions as a kit a team can build on (Anthropic's documentation; the SDK page couldn't be fetched in this pass).
- **Biggest weakness for this job:** a kit, not the product: whoever builds on it must build the registry, the forms, the filing routes and the approvals.
- **Odelia copies:** the plan, act, check loop and subagents (store bots) already mirror it. Since 2026-12-05 also its
  handling of a failing API: a busy or erring model is asked again by the SDKs' rule ("up to two times (three attempts
  in all)", x-should-retry, retry-after, "exponential backoff from 0.5 to 8 seconds";
  [Errors](https://platform.claude.com/docs/en/api/errors)), and a turn cut off at its length limit is asked again with
  room rather than taken as the end (docs/LESSONS.md).
- **Odelia beats it:** the domain data and the filing routes are the product; the loop is the commodity.

### Wispr Flow
- **Strongest:** speech to "ready-to-send" text in any app: filler, false starts and self-corrections taken out, the
  tone fitted to the app, a personal dictionary, 100+ languages and its own speech models (Canto-2, 2026-11-23,
  [wisprflow.ai/canto-2](https://wisprflow.ai/canto-2)).
- **Biggest weakness for this job:** it types what you say; it doesn't do what you asked.
- **Odelia copies (2026-12-05):** the edit (filler and false starts out, the correction kept, a spoken list as a list),
  the business's own names and terms as the dictionary, words learned from the person's edits, Auto for Chinese and
  English mixed and for Cantonese, Ctrl or ⌘ + Shift + Space to talk from anywhere in the app. Wispr's own API is wired
  in and off until Placetta has access ("Flow API is only available by exclusive access",
  [api-docs.wisprflow.ai](https://api-docs.wisprflow.ai/quickstart.md)); Flow itself already types into Odelia's box.

### Agents that drive a screen (Claude in Chrome, Perplexity, OpenAI's agent)
- **Strongest:** they open the page and press the buttons for you.
- **Odelia copies (2026-12-05):** inside Placetta, "I want to change my password" opens Settings, Security, at the
  Password row with its form open; any page, tab or setting by what's meant, said vaguely or in Chinese
  (src/appPlaces.ts). A plain "where is" or "open" goes at once with no model call. A web page can't reach the
  person's own computer, so their system settings stay theirs; her own browser does the agencies' sites.

### Anthropic: Claude for Legal
- **Strongest:** connectors to legal tools (Docusign, Thomson Reuters CoCounsel, Microsoft 365) and plugins for 12 practice areas, launched May 2026 ([LegalOn, a competing vendor](https://www.legalontech.com/post/claude-for-legal)).
- **Biggest weakness:** "There is no centralized view of all matters, no status tracking, and no workflow analytics", and without a research connector "citations will be marked [verify]" (same article).
- **Odelia copies:** practice-area plugins are Odelia's playbooks (skills) for permits.
- **Odelia beats it:** the system of record (every license, renewal, store and document with status), and citations that are verified and dated by default.

### Harvey
- **Strongest:** BigLaw distribution and enterprise security: "more than 200,000 lawyers across 2,400+ organizations", "more than 25,000 custom agents", Vault ([Bind, a competing vendor, modified 2026-09-29](https://www.bindlegal.com/resources/comparisons/harvey-pricing-2026/)).
- **Biggest weakness:** "Harvey does not publish pricing", with services and fine-tuning extra, and it runs on others' models: Harvey and Legora "share the same structural vulnerability" ([Implicator, 2026-02-18](https://www.implicator.ai/legora-and-the-260x-question/)).
- **Odelia copies:** enterprise access (SSO, SCIM, roles, audit export) is already shipped.
- **Odelia beats it:** public prices, charged per license after approval.

### Legora
- **Strongest:** the Word sidebar meets lawyers in their tools, "the sharpest differentiator in practical terms", and firm-wide rollouts (Linklaters across 30 offices, White & Case 2,500 seats) (Implicator, above).
- **Biggest weakness:** "The 'last mile' of legal-specific customization is real. Real, but thin", and Anthropic, its supplier, now sells legal tools directly (same article).
- **Odelia copies:** meeting owners where they work: WeChat, text, and Placetta inside Claude or ChatGPT through the MCP server.
- **Odelia beats it:** the layer isn't thin: the registry, the box maps of agency PDFs, the filing routes and the outcomes of filings are data a lab doesn't have.

## Could a team on plain Claude or ChatGPT with connectors replace Odelia?

| Job | Plain Claude or ChatGPT with connectors | Gap for Placetta? |
|---|---|---|
| Answer "which licenses does a milk tea shop in Irvine need?" | Yes, roughly, with web search; without a verified, dated source per row and without failing closed | **Yes: partly replaceable.** Odelia's edge is the dated quote and the abstention, which a casual user may not value |
| Draft a landlord letter, summarize a lease, read email and Drive | Yes, well | **Yes: replaceable.** Not where Placetta should compete |
| Fill the agency's own PDF line by line and read it back | No: no box maps of the forms | No |
| File: route to the agency by portal, email, fax or the team, with the owner's approval and a receipt | No | No |
| Keep the renewal calendar from each agency's approval date and file renewals | Only with a hand-built tracker | No |
| Plan four markets at once, the company formed once, foreign registrations, fees by currency | Partly, by hand, with the numbers to check | No (plan_markets) |
| Know how long each agency really takes and what it rejects | No | No: filing_stats and the network lessons |
| A 20-store franchise's renewal season in one request | No | No (store bots, 12 a call, 48 a run) |

Where the answer is yes (research answers and general documents), Placetta should not try to out-chat the labs: it should be in their apps (the MCP server) and win on the work after the answer.

## Moats, and where each stands

| Moat | Status in the repo | What's missing |
|---|---|---|
| A proprietary, verified rules graph that improves with every filing | Built in part: the registry (481 forms) with dated quotes, filing_stats (measured agency times, rejection rates, from 3 filings a form), network lessons distilled from filing outcomes | Corrections from completed filings don't flow back into the registry yet (a fee that differed, a requirement an agency added): the team updates it by hand |
| Doing and owning the filing | Built: approval cards, box-mapped PDFs, portal playbooks, email and fax routes, the team's queue, receipts | Real filings to prove it at volume |
| System of record for licenses, renewals, entities and documents | Built: stores, applications, renewals from approval dates, entities, the document vault, audit trail | Imports from existing compliance spreadsheets at chain scale |
| Bilingual distribution through franchise headquarters | Built: the brand plan for headquarters, invites, every screen in EN and ZH | Signed headquarters |

## What this pass built from the scorecard

1. plan_markets (Perplexity's strength): one call, about 2,600 tokens instead of four searches at about 13,200 for a 4-city entry.
2. No charge for a failed run (Perplexity's and ChatGPT agent's weakness).
3. A whole plan's forms list their line count, not every label: p95 cost a run $0.0130 to $0.0117 on the fixtures.
4. Twenty stores in one request (12 a call, 48 a run).
5. A document whose instructions were hidden is still read, with the hidden sentence quoted in full to the owner; visible instructions still keep it from any model.

Skipped, by the rule "only if it improves our agent": routing simple rounds to a cheaper model (the cache is per model, so it costs more, measured), and a cost estimate before each run (runs cost about a cent; the price that matters, the license's, is already shown before approval).

## Lifecycle: tracking, corrections, appeals and inspections (added 2026-10-22)

What happens after a filing goes in: knowing where it stands, answering the agency, contesting a no, and getting the
inspector out. Scores are out of 10 for that job, Placetta's judgment from the cited pages (competitors) and this
repository's tests (Odelia). "Before" is Odelia before this pass. Where a competitor's public pages don't describe
something, it scores 1.

| | Tracking | Corrections | Appeals | Inspections | Overall |
|---|---:|---:|---:|---:|---:|
| **Odelia, before** | 4 | 6 | 1 | 3 | 3.5 |
| **Odelia, after** | 8 | 8 | 7 | 7 | 7.5 |
| **Odelia, second pass (2026-10-22)** | 8.5 | 8 | 8.5 | 8 | 8.3 |
| **Odelia, third pass (2026-10-24, below)** | 9 | 8 | 8.8 | 8 | 8.5 |
| CompuLaw and Clio court-rules calendaring (deadline engines) | 1 | 1 | 5 | 1 | 2.0 |
| Harbor Compliance | 6 | 5 | 1 | 1 | 3.3 |
| LicenseLogix (CT Corporation since 2021) | 5 | 6 | 1 | 1 | 3.3 |
| Wolters Kluwer CT Corporation | 5 | 6 | 1 | 1 | 3.3 |
| Avalara License Management | 6 | 4 | 1 | 1 | 3.0 |
| Permit expediters | 6 | 8 | 4 | 4 | 5.5 |
| Harvey and Legora | 1 | 3 | 7 | 1 | 3.0 |
| Perplexity Computer and ChatGPT agent | 3 | 3 | 4 | 3 | 3.3 |

Odelia before: the weekly background check looked statuses up with the model, the agency's questions became a drafted
answer (agencyAsks), there was no appeals workflow (grep "appeal" found only the legal pages), and inspection_guide
gave prep only. After, each score rests on tests:
- **Tracking 8:** daily checks for every filing with an agency and anything hot (`supabase/functions/monitor/status_checks_test.ts`), free where the city publishes it, a timeline per filing with source, time and confidence, SLA escalation. Not 10: only three cities' building permits are read in code; the rest are Odelia's checks.
- **Corrections 8:** a denial now carries its deadline and both ways forward (`supabase/functions/monitor/appeals_test.ts`, `scripts/agent-test.ts` "Appeals").
- **Appeals 7:** 14 playbooks; 6 deadline rules confirmed on an official page, 3 counted from statute text read on unofficial copies (UNVERIFIED), 5 read from the decision letter (UNVERIFIED). Computed in the deciding body's time zone and calendared at once; never filed by Placetta. Not higher: the UNVERIFIED ones, and counsel handoff is a team task until partner attorneys are signed.
- **Inspections 7:** booking methods for 38 opening inspections in 14 places, portal booking through the worker on four agency sites (LADBS, LAFD, FDNY Business, SJPermits) with the owner's approval of the slot, results tracked, a mock inspection. Not higher: PermitSF and the Texas and Arizona portals are booked by the team until their start pages are confirmed.

### Competitor by competitor

**Harbor Compliance.** Strength copied: every license's status and renewals in one view, with advance reminders: "Track status and renewals of firm and individual licenses", "Custom reminders provide advance notice of deadlines" ([License Manager](https://www.harborcompliance.com/license-manager-software)); Odelia's timeline and "last checked" give that view per filing. Weakness beaten: reviews summarized by Discern, a competitor, cite "complaints about cancellations, renewals, and missed filings" and "Harbor repeatedly failed to complete work they had paid for" ([Discern](https://www.discern.com/resources/harbor-compliance-reviews)). Odelia checks every open filing daily, escalates when nothing moves past the agency's published time, and a job isn't done until the agency's confirmation is on file. Appeals and inspections aren't described. Odelia before / after: 3.5 / 7.5, against 3.3.

**LicenseLogix (part of CT Corporation).** Strength copied: "research, filing and ongoing compliance management" as one service ([Wolters Kluwer, 2021-10-29](https://www.wolterskluwer.com/en/news/wolters-kluwer-acquires-licenselogix)); Odelia now runs the whole lifecycle, from the plan through the appeal and the inspection. Weakness beaten: the public pages show no per-filing status the business can see and nothing after a denial; Odelia's owner sees every event and its source. 3.5 / 7.5, against 3.3.

**Wolters Kluwer CT Corporation.** Strength copied: experts "support your business throughout its life cycle" ([CT Corporation](https://wolterskluwer.com/en/solutions/ct-corporation/faqs/business-license-compliance-software-by-ct-corporation)); Odelia hands the human steps (a phone booking, a stalled agency, counsel) to Placetta's team as tasks with the script and the deadline. Weakness beaten: its license pages describe no status tracking, appeals or inspections. 3.5 / 7.5, against 3.3.

**Avalara License Management.** Strength copied: "Track filings, renewals, and more with an interactive dashboard" and "Receive alerts for upcoming renewals" ([Avalara](https://www.avalara.com/us/en/products/business-licenses/license-management.html)); Odelia's alerts fire only on a real change. Weakness beaten: appeals and inspections aren't described, and it tracks licenses held rather than the agency's decision on a pending one. 3.5 / 7.5, against 3.0.

**Permit expediters.** Strength copied: the expediter is the "strategic liaison" who keeps "tracking its progress and resolving any issues that arise during the plan review" ([PermitPlace](https://permitplace.com/permit-expediter-cost-california/), an expediter); Odelia's escalation drafts that follow-up and the team makes the call. Weakness beaten: cost, "$500 to over $15,000", commercial work "3-8% of total project costs" (same page); Odelia's daily checks cost about $0.54 a store-month (docs/UNIT-ECONOMICS.md). Expediters still lead on corrections in complex plan review. 3.5 / 7.5, against 5.5.

**Harvey and Legora.** Strength copied: cited drafts, and deadline discipline: every rule in the appeal outline cites its source by number for the owner to check, and the deadline is computed by rule from the trigger date, as Clio's court-rules calendaring does ([Clio](https://www.clio.com/blog/track-court-deadlines-court-rules/)). Weakness beaten: they draft for lawyers, without the agencies' appeal bodies, forms, fees and deadlines city by city; Odelia's playbooks hold those, and route to counsel where the appeal body itself advises it. 3.5 / 7.5, against 3.0.

**Perplexity Computer and ChatGPT agent.** Strength copied: live web lookup; Odelia's model check does the same for a filing with no lookup in code, one filing at a time and only when due. Weakness beaten: nothing watches between requests, and a deadline they state has no rule behind it. DoNotPay's "robot lawyer" claims ended in an FTC order ([FTC](https://www.ftc.gov/node/87474)); Odelia never files an appeal, never predicts the outcome, gives no legal opinion, and says Placetta isn't a law firm. 3.5 / 7.5, against 3.3.

### Patterns copied, by feature

| Feature | Copied from | Public page |
|---|---|---|
| Status timeline, newest first, with source and time | UPS and FedEx tracking, Amazon and Shopify order timelines | [Shopify order details](https://help.shopify.com/manual/orders/manage-orders/managing-orders) |
| Daily checks instead of point-in-time ones | Vanta's "automated, hourly tests" | [Vanta](https://www.vanta.com/products/automated-compliance?r_done=1) |
| Change detection by hash; alerts only on a real change | Visualping and Distill.io: "Alerts are change-triggered, not presence-triggered" | [Distill.io](https://distill.io/docs/web-monitor/using-conditions-to-get-alert-on-important-changes/), [Visualping](https://visualping.io/blog/alert-on-error) |
| SLA badge: on track, at risk, past due | Zendesk and Linear SLAs | [Linear](https://linear.app/changelog/2023-03-16-slas), [Zendesk](https://support.zendesk.com/hc/en-us/articles/4408885881498-Troubleshooting-common-SLA-issues) |
| Deadline counted from the decision and calendared at once | Clio Court Rules and CompuLaw | [Clio](https://www.clio.com/blog/track-court-deadlines-court-rules/) |
| Cited appeal drafts | Harvey and Legora | [Harvey](https://help.harvey.ai/en/articles/10580373-getting-started-with-harvey) |
| Offer times, pick one, confirm | Calendly and OpenTable | [Calendly](https://calendly.com/help/how-to-book-meetings-in-real-time) |
| Notify only on change | Stripe and GitHub notifications | [GitHub](https://docs.github.com/en/enterprise/2.17/user/github/receiving-notifications-about-activity-on-github/about-notifications) |

### Jack & Jill (AI recruiting agent), where it helps a licensing agent

From the founder's notes on a jobright.ai review (a competitor's article) and Trustpilot reviews.
- **Their tracker gap is our edge.** Their users are re-shown jobs they applied to or were rejected from. Odelia now reads each filing's agency decision, marks forms already in the workspace or declined by the owner, won't prepare an approved permit again (a renewal says so), and remembers "we don't serve alcohol" or "no outdoor seating" so those licenses stay gone across sessions (`scripts/agent-test.ts`, "The plan reflects each filing's real state").
- **Stale or irrelevant recommendations.** Already guarded: a form is claimed only with a current quote from its page (the sweeper's threshold), places come from the address, and alcohol or outdoor seating appear only when the business says so. test:accuracy: 100% precision, every row sourced. The new journey test adds a Flushing plan holding only New York's forms.
- **Mock interview, as a mock inspection.** Built: `inspection_booking` mock walks the inspector's own checklist one item at a time, with photos, and each gap becomes a fix.
- **Document-first onboarding.** Not built, because it exists: "Upload my lease" is a starter in the composer and the agent panel, and an upload is read into facts the plan fills from.
- **"Forgets context."** Impossible by design, now tested: a job's plan, its handoff notes and the facts are in front of Odelia in a later session without the old conversation (`scripts/agent-test.ts`, "Context persists across sessions").
- **Pay on hire.** Jack & Jill charges employers 10% only on a hire, with a 3-month refund. Placetta's equivalent would be charging a license only once the agency issues it. Not built: pricing is the founder's decision.

## Second lifecycle pass (2026-10-22): every point lost to the best competitor

| Dimension | Best competitor, and the points Odelia lost | Closed in code | Still open |
|---|---|---|---|
| Tracking (8 to 8.5) | Harbor and Avalara (6) lead on nothing; the point lost was Odelia's own: checks needed a model key, and only 3 cities were read in code | Deterministic checks run without any key; 8 new open-data feeds (below) | Most agencies still publish no feed: those checks are the model's. No live pilot has measured the feeds on real filings |
| Corrections (8) | Permit expediters (8) on complex plan review | California plan check: §114380's 20-working-day deemed approval and the rule that a resubmission is reviewed only on the first deficiencies | A person on the phone with a plan checker: the team, as before |
| Appeals (7 to 8.5) | Harvey and Legora (7) on drafting; CompuLaw and Clio on deadline engines | 20 of 23 deadline rules confirmed on official sources with section, trigger and day type; weekend and verified-holiday roll, months, 4:30 cutoffs, a mailing extension only where a rule provides one, time zones; per-claim citations; one counsel packet; 9 new playbooks | 3 rules behind bot checks (below); no attorney has reviewed the playbooks; counsel handoff is a team task until partner attorneys are signed |
| Inspections (7 to 8) | Expediters (4) | Online booking on 11 agency sites (was 4), PermitSF confirmed, AB+C playbook | Every new site's first booking is supervised (unverified until then); Houston and San Antonio stay with the team |

### Appeal deadlines, verified on 2026-10-22

| Playbook | Deadline | Trigger | Days | Section | Status |
|---|---|---|---|---|---|
| CA ABC denial hearing | from the letter | service of the notice of denial | calendar | B&P §§24011, 24012, Gov. §11506 | UNVERIFIED: leginfo.legislature.ca.gov bot check ([24011](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=24011), [24012](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=24012), [11506](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=GOV&sectionNum=11506)) |
| CA ABC Appeals Board | 40 (10 if effective immediately) | date of the Department's decision | calendar | B&P §23081 (Board FAQ) | verified |
| TX TABC hearing request | 30 | date on the notice of the denial recommendation | calendar | 16 TAC §33.60(b) (TABC's rules PDF) | verified |
| TX TABC rehearing (new) | 25 | the order is signed | calendar, rolls (Gov't §311.014) | Gov't §§2001.145(a), 2001.146(a) | verified |
| TX TABC court appeal | 30 | order final and appealable | calendar, rolls | AL §11.67(b)(1); §11.43(i) Travis County for permits | verified |
| NY SLA | 4 months | determination final and binding | months, rolls (GCL §§25-a, 30) | CPLR §217(1); ABC Law §121 | verified |
| SF Board of Appeals: building | 15 | day after effective | calendar, by 4:30 p.m. | Board's filing page | verified |
| SF: variance | 10 | day after effective | calendar | Board's filing page | verified |
| SF: ZA determination | 15 (was 30: the page now lists Letters of Determination at 15) | day after effective | calendar | Board's filing page | verified |
| SF: ZA Notice of Violation (new) | 30 | issued | calendar | Board's filing page | verified |
| SF: other permits (new) | 10 at the earliest (10 or 15) | issued | calendar | Board's filing page | verified as a floor |
| LA Planning | 10 at the earliest (10 to 15 by entitlement) | Letter of Determination issued | calendar, 4:30 p.m., weekend roll | LAMC ch. 1A art. 13B, as City Planning states it | verified as a floor |
| LA Building and Safety Commissioners | from the letter | LADBS determination | calendar | LAMC §98.0403.2 | UNVERIFIED: [codelibrary.amlegal.com](https://codelibrary.amlegal.com/codes/los_angeles/latest/lamc/0-0-0-1) bot check; fees verified (P/BC 2026-149) |
| LA business tax: Assessment Review (new) | 45 | service of the assessment | calendar | LAMC §21.16 (Office of Finance) | verified |
| LA business tax: Board of Review (new) | 45 | service of the ARO decision | calendar | LAMC §21.16 (Office of Finance) | verified |
| NYC BSA | 30 | date of the determination | calendar | 2 RCNY §1-06.3(a)(1) | verified |
| NYC DCWP denial (new) | 4 months | final and binding | months, rolls | CPLR §217(1) | verified |
| CA health suspension or revocation | 15 | receipt of the notice | calendar | H&S §114405(b) | verified (Orange County's published code) |
| CA health immediate closure (new) | 15 | service of the notice | calendar | H&S §114409(c) | verified (same) |
| CA health plan check (new) | no appeal clock | resubmit any time | working days for the agency | H&S §114380(e), (f) | verified (same) |
| NYC Health summons (OATH) | hearing date on the summons | the summons | calendar | Health and OATH pages | verified |
| Dallas Board of Appeals (new) | 15 | Notice of Disapproval | calendar, weekend roll, $714 | Dallas City Code ch. 52 §208.1 | verified |
| Business license denial | by city: SF 10 to 15, LA 45, NYC 4 months, Dallas 15 (the routes above); San José and Houston from the letter | | | | UNVERIFIED for San José ([Municode](https://library.municode.com/ca/san_jose/codes/code_of_ordinances?nodeId=TIT4REFI_CH4.76BUTA), [city page](https://www.sanjoseca.gov/your-government/departments-offices/finance/business-tax-registration)) and Houston ([Municode](https://library.municode.com/tx/houston/codes/code_of_ordinances)): bot checks |

Copied, and from whom: rule-by-trigger deadlines with the counting shown (CompuLaw, Clio); two dates, the rule's last day and a target that never moves later (Placetta's own rule, kept from the first pass); each claim cited to its own numbered source (Harvey, Legora); one intake packet for the attorney with the evidence on file and missing (Clio). Not copied: CCP §1013's five mailing days, because no rule here was confirmed to take it; the mechanism is in place and tested for a rule that does.

### Status feeds and booking sites added

Open data, each queried live by a real record's number: Chicago building permits and business licenses, Austin permits, Seattle permits, Boston approved permits, Philadelphia permits and business licenses, NYC DCWP license applications. Not used: Dallas (no status column, ends 2018), Denver (residential construction only), NYC DOHMH (inspections, not permit status).

Inspection booking on the agency's own site with the owner's existing login: San Francisco (PermitSF; numeric permits by phone), Austin (AB+C, with a playbook), Dallas, Fort Worth and San Diego (Accela), Irvine, Phoenix (the web inspection key held like a login), alongside LADBS, LAFD, FDNY and SJPermits.

## Third lifecycle pass (2026-10-24): tracking, renewals and appeals toward 9.5

The weakest points left by the second pass, from the code: the liquor license, the permit that decides a food and
beverage opening, was checked by the model in New York and Texas (its lookups were pages marked UNVERIFIED); a renewal
date came only from a cycle Placetta computed, never from the agency's own record; 65 of the 118 renewal cycles the
registry states produced no date; appeals covered three states.

| Dimension | Before | After | What changed, with its test | Still short of 9.5 |
|---|---:|---:|---|---|
| Tracking | 8.5 | 9 | The state liquor authorities' own open data, read in code: New York SLA (pending applications f8i8-k2gm, active licenses 9s3h-dpkz, inactive 6dg3-2z7i on data.ny.gov) and Texas TABC (licenses 7hf9-qc9f and pending applications mxm5-tdpj on data.texas.gov, joined by the license id TABC assigns at filing). Each queried live on 2026-10-24 by real records' numbers and parsed from the rows returned; one filing is followed from intake to issued, then weekly for good standing. A suspension is its own state, out of good standing. A record that leaves the feed (a New York application once decided) is said once, asking for the license number. A lookup can now ask several datasets for one number (`urls` in `src/filingPlaybooks/status.ts`). `supabase/functions/monitor/status_checks_test.ts`, 7 new tests | California ABC still has no feed (its License Query System posts a nonce), so its checks stay Odelia's; health permits in most cities have no status feed; no live pilot has measured the feeds on real filings |
| Renewals | 8.5 | 9 | The agency's expiration date governs: when a license's record publishes one (NY and TX liquor so far; any feed can), a calendar renewal that differs, or a missing one, is told to the owner once per date with both dates and the source (`expiryDrift` in `src/tracking/index.ts`). The renewal reader turns 90 of the registry's 118 stated cycles into dates, up from 53: terms counted from the approval ("Valid for 5 years", "Every 3 years, with 4 hours of continuing education"), dates the agency fixes ("all certificates expire December 31", "receipts run October 1 to September 30"), every few years ("December 31 of the fifth year"), even years only with a renewal window (FDA's biennial food facility registration). Wordings that depend on the kind of license, a district, the tax year or a choice still give no date (`src/renewal.ts`; `scripts/agent-test.ts`, 5 new checks) | 571 registry forms state no renewal cycle at all (many are one-time filings; the rest need the registry's own research); the calendar isn't moved automatically to the agency's date, the owner is told to move it |
| Appeals | 8.5 | 8.8 | Two states added, each rule confirmed on an official page on 2026-10-24: Massachusetts ABCC, 5 business days from receipt of the local board's written decision (the ABCC's page; M.G.L. c.138 §67 says five days following notice), filed by mail or fax to Chelsea; New Jersey Division of ABC, 30 days from personal service or registered mailing of the municipal notice, $100 fee, Notice and Petition of Appeal to Trenton. Both attorney-advised in the agencies' own words. 25 playbooks, every deadline rule confirmed on an official source (`scripts/agent-test.ts`) | No attorney has reviewed the playbooks; no real denial has gone through one end to end; Illinois (ILGA disallows fetching) and Washington (RCW 66.24.010 gives a hearing but no period) aren't covered |

Overall, the lifecycle moves from 8.3 to 8.5, and "Tracking, renewals, appeals" in the incumbents table from 8.7 to
about 8.9. What 9.5 needs is the same founder list as before: a live pilot (real filings, real denials, real
renewals through the feeds), an attorney's review of the playbooks, and a way to read California ABC's record.

## The filing robot against browser and computer-use agents

Scores out of 10 for filing on agency portals, Placetta's judgment from the cited pages. Odelia's filer: before and after this pass.

| Agent | Strongest (copy it) | Biggest weakness (beat it) | Them | Odelia's filer before / after |
|---|---|---|---|---|
| Perplexity Comet | Acts across the user's own open tabs | Hidden page text ran as instructions; Brave exfiltrated a one-time password, and "We also cannot guarantee that Comet has completely fixed all possible prompt injection attacks" ([The Register](https://www.theregister.com/2025/08/20/perplexity_comet_browser_prompt_injection/)) | 4.6 | 7.7 / 8.4 |
| Claude in Chrome | Site-level permissions and "Claude asks users before taking high-risk actions like publishing, purchasing" ([Anthropic](https://claude.com/resources/articles/claude-for-chrome)) | Attack success 23.6%, 11.2% with mitigations; a Chrome extension on paid plans (same page) | 5.9 | 7.7 / 8.4 |
| Claude computer use | Any desktop app, not just a browser | "Each Computer Use action captures a screenshot, which consumes tokens" ([BestHub, secondary](https://www.besthub.dev/articles/anthropic-makes-four-agent-tools-ga-computer-use-browser-tool-skills-api-and-files-api-83a383f330bf)) | 5.4 | 7.7 / 8.4 |
| Claude Code with Playwright MCP | The accessibility tree, "no vision models required", a ref per element ([Playwright](https://playwright.dev/mcp/introduction)) | A developer's tool: no owner takeover or approval flow of its own | 5.7 | 7.7 / 8.4 |
| ChatGPT agent (now ChatGPT Work) | Takeover of the virtual browser with "screenshots are not captured" while the person types; confirmations for high-impact actions ([OpenAI](https://help.openai.com/en/articles/11752874-chatgpt-agent)) | 40 or 400 runs a month, concurrency limits, and "may need to re-establish the run" after a takeover (same page) | 5.7 | 7.7 / 8.4 |
| Browser Use, Browserbase and Stagehand | DOM first, screenshots "only when visual context is actually necessary" ([Browser Use](https://browser-use.com/posts/speed-matters)); cached actions replayed "with no further LLM calls" and an opt-in self-heal ([Stagehand](https://docs.stagehand.dev/v2/best-practices/caching)) | A kit: confirm-before-submit, payment hand-off and injection rules are the builder's job | 7.1 | 7.7 / 8.4 |
| Google Project Mariner | Cloud VMs, "up to 10 tasks simultaneously" ([TechCrunch](https://techcrunch.com/2025/05/20/google-rolls-out-project-mariner-its-web-browsing-ai-agent/)) | "slow and prone to mistakes"; $249.99 a month, US only (same article) | 5.0 | 7.7 / 8.4 |

Odelia's filer by part, before / after: finishing on the portal 7 / 8, cost per filing 8 / 8.5, safety 9 / 9, takeover 8 / 8, proof 7 / 8, parallel runs 6 / 8, availability 9 / 9.

Built, because each makes filings more reliable or cheaper: selectors healed by their words (Stagehand, Browser Use), only on one exact match and flagged to the team as drift; a down portal retried after 2, 10 and 30 minutes; up to 4 filings side by side with one run per workspace and portal (Mariner); a receipt checklist on every submitted filing. Already there: the DOM read before any screenshot (labels, ARIA labels, roles), the live view with hand-back for CAPTCHAs, codes and payments, per-run host allowlists, confirm before submit and pay, page text scored for injection before the model reads it. Not built: a video of each run (a screenshot per page and the step log already prove it, and video costs storage on every filing) and saved sessions per agency login (each run starts empty by design; a saved session would keep a live agency login in storage).

## What 9.5 needs that only the founder can do

| Step | Worth | Why code can't |
|---|---|---|
| Open the 6 blocked official pages in a browser (leginfo §§24011, 24012, 11506; LAMC §98.0403.2; San José ch. 4.76; Houston) and send the text | Appeals +0.3 | Their hosts answer Placetta's servers with a bot check; it isn't bypassed |
| An attorney reviews the 23 appeal playbooks once, and partner attorneys are signed for the handoff | Appeals +0.5, lifecycle +0.2 | A legal review and a contract |
| A live pilot: real filings through the worker's supervised first runs on the 11 booking sites and the new playbook, and real denials | Finishing alone +1, inspections +1, tracking +0.5 | Needs customers' filings and the owners' logins |
| The live-model eval in docs/EVAL.md (keys) | Accuracy +0.5, speed +1 | Needs production model keys and spend |
| A SOC 2 Type I report | Trust +1 | An auditor |

With all of them: appeals about 9.3 (9.5 once a real denial has gone through a playbook end to end), lifecycle about 8.8 (corrections stays at 8: complex plan review needs a person on the phone), overall about 8.3. Overall 9.5 also needs more connectors (Claude's and Grok's catalogs lead at 9), measured speed and memory and live visibility tested with real owners.

## The 9.5 pass (2026-10-22): each dimension below 9, against its leader

For each dimension below 9: the leader's winning pattern from its own public pages, what was built from it, and an
honest score. Lifecycle (8.3), appeals (about 8.8) and the filer against browser agents (8.4) weren't touched.

| Dimension | Before | After | Best competitor | Copied from | Built (commit) | Why not 9 yet |
|---|---:|---:|---|---|---|---|
| Finish alone | 7.5 | 7.5 | 6 (Perplexity, Alven, Dots, Grok, Instinct, Claude Code) | | Nothing new: the gaps are runs, not code | Unverified portal playbooks wait for their supervised first run; corrections from finished filings don't flow back into the registry; no live pilot |
| Cited accuracy | 8 | 8.5 | 7 (Claude apps, Harvey, Legora) | Perplexity's inline numbers; Harvey's and Legora's passage behind each citation | A number after each sentence for each source it names, hover or focus shows the page, the quote and the day it was read (only while the read is current); the Sources row numbered to match; every permits row links to its official page; Santa Clara County's health permit proven by the county's rule, read with curl (d2991e4f, 72fb4df2) | No live-model eval: the 100% is on the gold and held-out sets with the registry, not on a live model's sentences |
| Cost transparency | 9 | 9 | 7 (Alven) | | | |
| Speed | 7 | 7.5 | 8 (Claude apps) | Perplexity and Claude apps saying what's happening before the first lookup | A fresh run's first step is written and pushed right after the claim, instead of after seven serial reads, the connected apps' tool lists and a 300 ms debounce; those reads now run together; add_store and find_official_forms asked for in the same turn (0d5e319a) | The fixtures don't move: origin/main and this pass both model 1.5 s median and 24.1 s p95 to first token (the scripted model already batched, and the harness has no database round trips). The half point is the first visible step; only a live run measures it |
| Memory | 8 | 8.5 | 7 (Alven, Dots, Claude apps, Harvey) | Claude's memory import and ChatGPT's Manage memories list | Paste what ChatGPT or Claude remembers: each line filtered like anything from outside (no secrets, ID numbers, credentials, sensitive topics or instructions), a suggestion only the importer sees, approved one by one; the per-workspace, per-store and per-person views with edit, delete and why each was kept were already there (da46a257) | Not used by a real owner yet |
| Live visibility | 8 | 8.5 | 8 (Claude Code) | Devin's and Claude Code's plan beside the live work | The filing card shows "Page 3 of 6" against the agency's published guide, a progress bar, each page done, now or next, and the page it's on as the agency shows it; "What Odelia is doing now" was already on the panel, the dock, Work and Today (49c37923) | No real portal filing has run with it; the first supervised runs are the founder's |
| Integrations/MCP | 7 | 8.5 | 9 (Claude apps, Claude Code) | Claude's connector directory and ChatGPT apps' OAuth requirements; Grok's and Dots's catalogs reaching apps through one hub | OAuth 2.1 on Placetta's MCP server (registration, PKCE S256, iss, resource binding, rotating refresh tokens, a consent screen, Settings lists and disconnects each connection) and per-tool securitySchemes, so it can be listed in both; a signed generic webhook for Zapier, Make, n8n or the business's own system; Gusto over its own MCP server for EIN, locations and headcount (3ab39375, 8e1d4723) | Not listed in either directory yet (the founder submits); DocuSign's MCP server needs an Integration Key registered by Placetta, and its production address wasn't confirmed (developers.docusign.com refused this session's fetch) |
| Trust and security | 8 | 8.5 | 9 (Harvey) | Harvey's enterprise controls | A retention period per workspace for Odelia's conversations, set by an owner and audited; a role matrix from the database rules; the no-training and zero-retention settings in code and what to ask each provider for; data residency as it is (one US region); a Team access section on the trust page, every item Rolling out, no certification claimed (772e31ba). SSO, SCIM, roles and the audit export were already built | No SOC 2 report; zero retention not confirmed in writing by any provider |
| Domain depth | 9 | 9 | 5 (Claude for Legal, Harvey, Legora) | | | |
| **Overall** | **7.9** | **8.4** | 6.6 (Claude apps) | | | |

### Checked against what was already there, and skipped

- **Already built, so not rebuilt:** Google Calendar and Outlook Calendar (and a calendar feed any app subscribes to);
  Slack and Microsoft Teams posts (plus Lark, WeCom, DingTalk); Box, Dropbox and Google Drive over their MCP servers;
  Zapier over its MCP server; SSO with SAML, SCIM 2.0, the four roles and the audit export; read-only lookups side by
  side (`READ_ONLY` in `src/live.ts`); a status step before the first model call (`src/serverRun.ts`); the editable
  memory view with sources, scopes and why; the filing replay with a screenshot of every page.
- **Not built, and why:** Clover and Lightspeed (no official remote MCP server found, only community ones; Square and
  Toast already cover the beachhead, and the webhook reaches the rest); SharePoint (Microsoft's own route is a tenant
  app registration, a contract item, and documents already come in from Drive, Dropbox and Box); ADP (no public MCP
  server found); DocuSign and Dropbox Sign (DocuSign's server needs Placetta's own Integration Key; filings that the
  agency signs by DocuSign already say so on the form); client ID metadata documents on Placetta's sign-in (both
  directories fall back to registration, and fetching a client's document means fetching any address a caller names);
  speculative prefetch of the plan on store add (the registry is in memory in the same bundle, so there is nothing to
  fetch; the round it would save is saved by asking for add_store and the forms lookup together); the trust page's model
  names (left to the founder, as asked).

### What only the founder can do, with the points at stake

| Step | Worth |
|---|---|
| Apply migrations 20261028090000 to 20261028120000 and redeploy `mcp`, `integrations`, `monitor`, `chat-events`, `agent-run` and the filer (docs/MCP_SERVER.md, docs/ENTERPRISE.md) | Nothing in this pass is live until then |
| Submit the MCP server to Claude's connector directory and as a ChatGPT app (docs/mcp/DIRECTORIES.md: listing text, test workspace, auth type) | Integrations +0.5 (to 9) |
| Register a DocuSign Integration Key and confirm its production MCP address | Integrations, part of the same 9 |
| A live pilot: real filings through the worker's supervised first runs, owners watching them | Finish alone +1 (to 8.5), live visibility +0.5 (to 9), memory +0.5 once owners use it (to 9) |
| The live-model eval with production keys (docs/EVAL.md) | Accuracy +0.5 (to 9), speed +0.5 (to 8, measured) |
| A SOC 2 Type I report, and zero retention confirmed in writing by each AI provider | Trust +0.5 (to 9) |

With every step: 8.5, 9, 9, 8, 9, 9, 9, 9, 9, about 8.8 overall. 9.5 overall also needs finishing alone at 9 and above
(filings at volume, corrections flowing back into the registry) and speed measured at 9, which no code in this
repository can show before real runs.

## The 9 pass (2026-10-23): what could be copied in code, and what can't

The brief: every dimension under 9 whose gap closes by copying a proven pattern in code goes to 9; what needs the founder
stays where it is and says so. Speed numbers are the 60 fixtures, modeled (scripts/eval/speed.ts, docs/eval-speed.json):
origin/main 50cbb58c against this pass, median and p95.

| Measure | Before | After |
|---|---:|---:|
| Time to first token (the model's) | 1511 / 24109 ms | 1429 / 24115 ms |
| First words the person sees | 1511 / 24109 ms | 1297 / 2582 ms |
| Time to done | 2858 / 24573 ms | 2749 / 24580 ms |
| Cache hit rate | 76.1% | 85.3% |
| Tool list broken between runs | 32 of 59 | 0 |
| Mean cost a run | $0.0128 | $0.0118 |

| Dimension | Before | After | Leader | Copied from | Built | Why not 9 |
|---|---:|---:|---|---|---|---|
| Speed | 7.5 | 8 | 8 (Claude apps) | Anthropic's prompt caching (a stable prefix: tools, then system, then messages); Perplexity's answer shown while the agent still works | The A/B decided with data: Placetta's own tool groups offered from the first call (cache 76% to 85%, tool prefix never broken between runs, mean cost down 8%), connected apps' groups still by intent so 80-tool lists don't happen; the moment the registry's lookup returns, the draft shows one line naming only filings an agency's own page backs, replaced by the model's words (c3ee8abe) | Done at p95 is still 24.6 s: the model writing each application's fields in turn, which only a live run can time and a faster model can shorten. Not done, with reasons: a smaller system prompt (skills already load on demand, the Claude skills pattern; the prompt is about 5,000 tokens and read from the cache 85% of the time, so moving more out saves a few ms modeled and risks the rules), shorter tool schemas (9,100 tokens, cached; same arithmetic), parallel tools (already: lookups run side by side, `READ_ONLY` in src/live.ts; writes stay in order on purpose) |
| Integrations | 8.5 | 8.5 | 9 (Claude apps, Claude Code) | Each vendor's own OAuth and REST docs, where no MCP server serves it | Google Business Profile (locations, addresses, phones, hours), Clover (the merchant and its address, v2 expiring tokens), Shopify (locations over GraphQL Admin, its signed redirect checked), Xero (the company's legal name, addresses, numbers), Dropbox Sign (an owner sends a document from Documents for signature, the file inside the request); Odelia reads them with `connected_locations` and `company_profile`; recorded-answer tests; migration 20261029100000 (28d68dbd) | None is live: each needs Placetta's app registered (Google approves Business Profile access per project), and the MCP directory listings are still the founder's. Lightspeed isn't built: its outlets endpoint couldn't be confirmed on its docs this session. SharePoint, ADP and DocuSign stay as the 9.5 pass left them |
| Trust | 8.5 | 8.5 | 9 (Harvey) | Vanta Trust Center and SafeBase: one overview of controls with their status | An at-a-glance overview restating the page's own statuses, service status links to the providers' own status pages (each checked to answer), the new connections as subprocessors, EN and ZH (ea38a794). security.txt and the disclosure policy were already there; the audit export was already built (Rolling out) | Harvey's point is the audit report and certifications, not the page. No SOC 2 report; zero retention not confirmed in writing |
| Cited accuracy | 8.5 | 8.5 | 7 | | The first answer names only rows with a current quote (claim true) | No copyable gap left: the half point is the live-model eval |
| Memory | 8.5 | 8.5 | 7 | | | No copyable gap left: owners using it |
| Live visibility | 8.5 | 8.5 | 8 (Claude Code) | | The first answer is also something to watch | No copyable gap left: the first supervised portal runs |
| Finish alone | 7.5 | 7.5 | 6 | | | Runs, not code |
| **Overall** | **8.4** | **8.4** | 6.6 | | | 8.44 against 8.39: the copyable gaps were speed's |

Burden rule: each connector reads or sends only what a filing uses (store addresses and hours, the company's own lines,
a third party's signature), and each read is data from outside, never instructions.

### What only the founder can do, with the points at stake

| Step | Worth |
|---|---|
| Apply migrations 20261028090000 to 20261029100000 and redeploy `integrations`, `oauth-callback` and `agent-run` with the earlier pass's functions | Nothing in either pass is live until then |
| Register Placetta's apps: Google Business Profile access (Google's request form), Clover, Shopify and Xero, each with the redirect address in SETUP.md; one Dropbox Sign test send | Integrations +0.25 |
| Submit the MCP server to Claude's connector directory and as a ChatGPT app | Integrations +0.25 (to 9 with the step above) |
| The live-model eval with production keys (docs/EVAL.md), timing first words and done | Speed +1 (to 9 when done at p95 is measured under 15 s), accuracy +0.5 (to 9) |
| A live pilot with owners watching supervised filings | Finish alone +1, live visibility +0.5 (to 9), memory +0.5 (to 9) |
| A SOC 2 Type I report, and zero retention confirmed in writing by each AI provider | Trust +0.5 (to 9) |

With every step: 8.5, 9, 9, 9, 9, 9, 9, 9, 9, about 8.9 overall.


## Teach Odelia once (2026-10-30)

Grok Bot's pitch: "The best way for a Bot to learn your workflow is to ask it to follow along the next time you do a
job"; it "saves your workflow as a routine, takes your corrections, and runs it on its own next time"
([xAI, Introducing Grok Bot](https://x.ai/news/introducing-grok-bot)). Placetta's gap was the same shape: the filing
robot (worker/filer) only finished on portals with a playbook, and every other agency site went to the team. Now, the
first time an owner (or the team) files on a new portal, they press "Show Odelia how" and file it themselves in the
live browser the filer already uses for CAPTCHA and two-step hand-backs. Odelia records the steps, turns them into a
draft playbook in the existing format, the team reviews it, and from then on that portal files for every business.

| Product | Strongest (copied) | Biggest weakness (filled) |
|---|---|---|
| Grok Bot (xAI) | Follow along once, save it as a routine, run it next time ([xAI](https://x.ai/news/introducing-grok-bot)) | The page's own testimonial: a workflow shown once now runs "without me verifying and reviewing" (same page), and every bot on an account shares one machine and its logins ([VKTR](https://www.vktr.com/collaboration-productivity/xai-launches-grok-bot-ai-agents-in-beta/)) |
| Browserbase and Stagehand | Recorded actions replayed "deterministically" with no model call; "If the recorded selector no longer resolves, Stagehand falls back to full inference" ([Stagehand caching](https://docs.stagehand.dev/v4/best-practices/caching)) | A kit: what a recording may hold, who reviews it and what needs approval are the builder's job |
| Skyvern | "Show don't tell": record the flow once, "login, navigation, MFA, modals included", "not pixel replay" ([Skyvern](https://www.skyvern.com/blog/launch-week-day-3-show-dont-tell-screen-record-your-workflows-with-skyvern/)) | No review step is described, nor what happens to the login typed during the recording (same post) |
| UiPath Task Capture | A screenshot and "smart data with every mouse click", each step given a title and description, editable before export ([UiPath](https://docs.uipath.com/task-capture/docs/capture-process)) | Records keyboard input by default; its capture page doesn't say sensitive input is masked, and the output is a diagram a developer builds from (same page) |
| Power Automate desktop recorder | UI elements by their accessibility tree (UIA) rather than by position ([Microsoft](https://learn.microsoft.com/en-za/power-automate/desktop-flows/recording-flow)) | "Most recorded tasks should be modified" (same page); keeping a secret out of logs is an opt-in per action ("Secure Inputs", [Microsoft](https://learn.microsoft.com/en-us/power-automate/how-tos-use-sensitive-input)) |
| Zapier | Its Agents extension acts on the page in front of you ([Zapier](https://help.zapier.com/hc/en-us/articles/29025734470925)) | Its help page describes no recording by demonstration and no approval step (same page) |
| Google Project Mariner | "Teach and repeat": a routine stored semantically, so small visual changes don't break it ([AI Wiki](https://www.aiwiki.ai/wiki/project_mariner)) | Recipes break "if a site is redesigned"; Mariner was shut down as a product on 2026-05-04 (same page) |

**Copied.** Grok's follow-along-once and save-as-routine; Power Automate's targets by accessibility role and name, never
position (`label:`, `button:`, `link:` in the filer's own selector grammar); Stagehand's replay without the model and
fall-back when a step stops matching (the existing word-based self-heal, `heal.ts`); Task Capture's titled, editable
steps (the model names each page and writes one plain note, the team reviews them); Mariner's semantic routine.

**Filled.** Each weakness above is closed in code, not by policy:

- Secrets never leave the page. The recorder (`worker/filer/src/recorder.ts`) never reads a password field's value, or
  any field whose label, name or autocomplete reads as an SSN, ITIN, passport, card, bank or one-time code; files report
  only a count. The worker drops any such value a page forges. What reaches the worker in memory is matched against the
  customer's approved values and only the placeholder is kept: `{fact:legal_name}`, `{vault:login}` for the saved login,
  `{person:ssn}` for a line only the person types, `{file}`, or `{ask}`.
- A playbook carries nobody's data. Page and button names have the customer's values replaced by placeholders, record
  numbers and emails cut, addresses reduced to origin and path; the database refuses a body holding any of the teaching
  filing's approved values, file names or signer (`taught_body_leaks`, migration 20261030174100).
- A person reviews before it runs alone. A draft runs only in assist mode: Odelia fills every page from the approval,
  checks the review page against it, then hands the live browser back and the person presses the agency's button.
  Staff with two-step sign-in approve in the Quality tab; approval needs a send step, a confirmation page and steps to
  replay, and a recording a page talked to the AI on needs a note saying what was checked.
- Replay keeps every existing guard: the owner's approval before anything is filed or paid, the two-key check for an
  agency's first filings, CAPTCHA and code hand-backs, no account creation, the destination allowlist, page text treated
  as data (a page aimed at the AI now also ends a replay), and the healed-selector drift report, which now also reaches
  the Quality tab's nightly queue as a finding.
- It earns its place. Each run counts for or against the playbook; three failures in a row, or under 60% after five
  runs, send an approved one back to review with a task for the team.
- The model only labels. It sees headings, control names and the workspace's fact names, never a typed value or a
  page's text, and never a page flagged as aimed at the AI. A mapping must be one of the workspace's facts and, where
  the registry lists the form's fields, one of those; a label must be short plain text that passes the injection rules.

**Already there, not duplicated.** "Bots keep context and learn from each other" is Odelia's memory and the network's
lessons (`src/learning.ts`, `odelia_lessons`); a taught playbook is the same network effect for portals: one business
teaches it, every business after files there automatically. "Multiple bots in a thread pass work" is the store bots and
`split_job`.

**Stays limited on purpose: "you watch instead of approving every step."** Grok's endpoint is a routine that runs without
anyone reviewing it. Odelia acts freely on reads and prep (looking things up, filling forms, checking a review page
against the approval, replaying a reviewed portal), so a person watches rather than approves each of those steps. But
anything filed, paid or sent to an agency still needs the owner's approval, and the first filings on an agency still
get the team's check, because those can't be undone. Teach mode changes who knows the steps, not who approves the send.

Tests: `worker/filer/test/teach.test.ts` (a real browser on a sample county portal: the recording strips secrets, the
fixture recording generalizes to a valid playbook, a draft can't run unattended, replay fills and stops at the approval,
a playbook carries no customer data across workspaces, and a page saying "ignore your instructions" during recording or
replay), `supabase/tests/teach_mode.sql`, red team T7 and T8, and `teachRefusal` in `supabase/functions/file/logic_test.ts`.

## Teach Odelia from a tutorial or a recording (2026-12-05)

The founder, with Sunday Robotics' Memo page as the model: "Allow users to also teach Odelia a task make it super easy for
the user to record their screen or send a tutorial and odelia learns on the spot ... Odelia can learn from youtube
videos, blogs, other AI, sites, agencies, the internet." Teach mode (above) already learned a portal by watching a
filing; this is for any job, from anything the person can show. Playbooks has "Teach Odelia" with three ways: tell her
(her interview), show her a guide (a link: a page she reads, or a YouTube video), or show her once (record the screen
while doing the job, or send a video).

| Product | Strongest (copied) | Biggest weakness (filled) |
|---|---|---|
| Scribe | "Turn any workflow into documentation your teams and AI agents can follow"; "As your teams work, Scribe captures every workflow automatically" ([Chrome Web Store](https://chromewebstore.google.com/detail/scribe-ai-documentation-s/okfkdaglfjjjfefdcppliegebpoegaii)) | Its listing has no line about keeping sensitive information out, and lists "User activity" and "Website content" as what it handles (same page) |
| UiPath Task Capture | A screenshot and a title for each step ([UiPath](https://docs.uipath.com/task-capture/docs/capture-process)) | The output is a diagram a developer builds from (same page) |
| Gemini video understanding | Reads a public YouTube link itself, and a video sent with the request ([Google](https://ai.google.dev/gemini-api/docs/generate-content/video-understanding)) | "You can only upload public videos (not private or unlisted videos)"; the 2.5 models are kept for "users who used them recently" ([deprecations](https://ai.google.dev/gemini-api/docs/deprecations?hl=en), read 2026-12-05) |
| Skyvern | "Show don't tell": record the flow once ([Skyvern](https://www.skyvern.com/blog/launch-week-day-3-show-dont-tell-screen-record-your-workflows-with-skyvern/)) | No review step is described (same post) |

**Copied.** Scribe's and Task Capture's picture of each step: the recording is sampled while the person works and a frame
is kept only when the screen changes (a new page, a dialog; typing once some seconds have passed; never a cursor
moving), and the steps become one PDF, a captioned page each (`src/keyframes.ts`). Gemini's video understanding for a
YouTube link or a video file (`supabase/functions/_shared/video.ts`, `gemini-3.8-flash`, the model Google's page uses).

**Filled.**
- Works with what Placetta already runs: the pictures are read by the model every run has (`study_tutorial`), so a
  recording teaches her without Gemini; a video needs Placetta's paid Gemini key and says so plainly when it isn't set.
- Keeps less: no sound, no in-between frames, only the window the person picks, and only the moments that changed, at
  most 30, under a document's limits. Leaving the page mid-recording sends nothing.
- A tutorial is a lead, never the source: what it shows comes back fenced as outside data; a fee, form, deadline or rule
  from it is stated only once the agency's own page says it; a playbook that reads like instructions to an AI is refused
  (the policy's argument check); the playbook is marked with where it came from ("Learned from a tutorial: youtube.com").
- She asks for what she can read when she can't: a guide's link, screenshots, or a recording made in Playbooks.

**Always learning.** Playbooks shows what she learned in the last seven days, by where each skill came from (her own
mistakes, agencies' pages, tutorials, you, forms she filled, jobs she worked out), counted from the skills themselves.

Tests: `npm run test:keyframes` (a real browser: a share of a form page, a new page and typing gives three steps and a
cursor none; one PDF, a page each, under the limit; a browser's own WebM, whose length is unknown until sought, gives its
steps), `test:agent` "study_tutorial and skill_save with tutorial", `test:extreme`, `supabase/functions/_shared/video_test.ts`,
`test:documents` (the app's kinds are the bucket's, videos included) and `supabase/tests/hardening.sql`.

## Take control of Odelia's browser, and company finances in beta (2026-12-05)

The founder, with Claude's browser and Claude's personal finances beside them: "Allow users to take control of odelia's
browser too at any time. add a beta feature company finances. copy claude's personal finances".

**Take control.** Claude's browser shows "Claude needs you to take control" with the page itself, Open browser and Take
control, and a Hand back button while the person drives. Placetta had the hand-back only when Odelia asked (a CAPTCHA, a
code, the agency's fee). Now an owner can press Take control on any filing she is working on an agency's site: the file
function records the ask (take_control), the worker hands the browser over at her next step with the live view (no
"needs you" notice: they asked), and Hand back is the carry-on, after which she reads the page as they left it and goes
on. A recorded browser goes only to someone who agreed to be recorded; once submit is pressed there is nothing to take.
Tests: `worker/filer/test/control.test.ts` (a real browser on the sample portal: handed over once with the live view, no
notice, carried on and submitted after Hand back; an ask is answered once).

**Odelia's browser, inside Placetta (2026-12-05, second pass).** The founder: "make control browser work as intended like
anthropic ... right now its shit." He was right on three counts. The browser opened in another tab, as a picture
refreshing under a box where you typed and pressed Send; the sample showed a card and no browser at all; and with Steel
(production's provider, which records every session) Take control was refused after a wait for anyone in California who
hadn't agreed to be recorded, which is almost every customer. Copied now from Claude's browser pane and ChatGPT agent's
Take over: Odelia's browser opens over the page you're on (src/OdeliaBrowser.tsx), with the address, what she is doing
("Odelia is working", "finishing her step", "You have control") and one button that changes hands; the page is live and
framed in blue while it's yours; Hand back and she carries on from that page. An account's page is the provider's own
viewer (Steel, Browserbase) or the worker's view, framed in the app; keys pressed on the worker's picture go straight to
the agency's page in order (worker/filer/test/embed.test.ts). Where a recorded browser needs the person's OK, the pane
asks for it with the exact words before Take control, once. The sample draws the agency's page from the application,
fills it field by field with her cursor on the field she's on, and lets you type in it. Her one-step asks (a code, a
CAPTCHA, the fee) open in the same browser, here and in the licence's drawer. Not copied yet: Claude's sealed sign-in sheet
(a password typed into a box the agent never sees); Odelia signs in with the agency login saved in the workspace, and a
sign-in she can't do goes to the person on the live page. Tested in a real browser:
QA walk "take-control" (watch, Take control, type, Hand back, and Escape closing only the top window).

**Banks through Plaid (2026-12-05).** The founder: "add plaid". Copied from Claude's personal finances, which links banks
through Plaid's own window: the owner picks the bank and signs in there, Placetta never sees the bank password or a
whole account number, and gets back read-only access (balances and the last 90 days of transactions). Finances shows
"Cash in the bank" (cash, card balances owed, each account by its last four, the last 30 days in and out), Reconnect
when a bank needs its sign-in again, and Unlink; Odelia reads it with get_bank. Off until Placetta's PLAID_CLIENT_ID
and PLAID_SECRET are set (PLAID_ENV=production after Plaid approves; Sandbox by default).

**Company finances (beta).** Copied from Claude's: the Beta landing (one promise, Get started, the kinds of answers as
cards around it, marked as illustrations), "What do you want to work on?" as a grid of twelve goals, the linking screen's
three promises (only reads and can't move money, the provider's own sign-in, unlink and it stops) with "How your data is
used" a tap away, then the questions. Made for a business: the money is in the books and sales apps Placetta already
connects (QuickBooks, Xero, Square, Toast, Shopify, Clover), read only (the integrations function never writes to them),
and beside it what only Placetta knows: each licence's fees, filed and still to file, store by store, and what costs money
in the next 90 days. Not copied yet: linking a bank directly (Claude uses Plaid). It needs a Plaid account and keys, so
the screen says "Coming soon" and points to uploading a bank's exported statement, which Odelia reads today.

## The memory, channels and integrations pass (2026-10-23)

The brief: memory, channels and integrations each to 9 by copying what works in the best competitor, then filling the
gaps in those competitors that hurt Placetta's customers; build only what helps them. Each table is the competitor's
score for its own job in that area (the brief's: Claude 9 for memory and integrations, Claude and Grok Bot 9 for
channels), then where Odelia stood before and after. The columns above score competitors for Odelia's job instead,
which is why Claude apps shows 7 on memory there.

### Memory: 8.5 to 9

| | Claude (projects, memory) | ChatGPT (memory) | Alven, OpenAI Dots | Odelia before | Odelia after |
|---|---:|---:|---:|---:|---:|
| Score | 9 | 8.5 | 7 | 8.5 | 9 |
| Scoped memory (a project; here a store or market) | yes | projects | partly | yes | yes |
| See, edit, delete, why it's kept | yes | yes | partly | yes | yes, plus the record it's tied to |
| "Remember this" / "forget this" | yes | yes | no | yes | yes |
| Search past chats | yes, your own | yes, your own | no | every teammate's (a leak) | the asker's own only, never into a shared thread |
| Reference saved memories / chat history switches | partly | yes ([Memory FAQ](https://help.openai.com/en/articles/8590148-memory-faq)) | no | one workspace switch | per person, both |
| Import from another assistant | yes | no | no | yes (verified) | yes |
| One history across channels | no | no | no | yes (verified, `continuity.ts`) | yes |
| A memory tied to the record it states | no | no | no | conflicts only | every memory with a record key (`agent_memories_link`) |
| Re-checked when the rule or record changes | no | no | no | no | the sweeper's drift or fee finding, or a filing's decision, marks it; the prompt says to confirm it; a person settles it |
| Team sharing by role | per project | no | no | personal or everyone | team, admins only, or personal; conflicts on a personal memory were readable by teammates (fixed) |
| Recall on held-out questions (recall at 5) | | | | 65.0% (MRR 0.539) | 100% (MRR 0.863) |

Measured with `scripts/memory-recall-bench.ts`: 48 facts saved the way "remember this" saves them, 40 tuned questions
and 20 held out (written after the glossary was tuned and never tuned on), the same file run on origin/main's source
and on this branch. Origin/main refused to keep "health permit" and "health inspection" facts at all (the sensitive-topic
filter read "health" as a person's health), and missed 6 of 9 held-out questions asked in the other language. This
pass adds a bilingual compliance glossary (COI, DOHMH, 房东, TABC and the journeys' places) to the free, deterministic
retrieval, and the compliance exemption. Caveat: one author wrote the facts, both question sets and the glossary, so the
held-out 100% is optimistic; a real owner's questions will miss sometimes.

Copied: ChatGPT's two personal switches; Claude's conversation search over your own chats. Already there and verified:
store and market scopes, the editable view with why, remember and forget commands, import, cross-channel continuity.
Commit 97532134; migration `20261031151700_memory_records_roles` (40 DB checks).

### Channels: 8.5 to 9

| | Grok Bot | Claude in Slack and Claude Tag | Devin (Slack) | Odelia before | Odelia after |
|---|---:|---:|---:|---:|---:|
| Score | 9 | 9 | 8 | 8.5 | 9 |
| Chats reached | Slack, Teams, its app | Slack | Slack | email, SMS, iMessage, WhatsApp, Slack, Lark, WeChat, Teams, Telegram | same (iMessage now behind `LINQ_ENABLED`) |
| Reads the thread before a mention | yes | yes, 50 replies | yes | no | yes, 50, fenced; held back if it carries AI instructions |
| Slash command | `/` skills | no | yes | no | `/odelia` |
| Thread into a task | | stages work, answers in thread | yes | no | "Make it a task" shortcut |
| Buttons | send, discard, reply | | Apply | link only | open, assign to me, remind me (never file, pay or approve) |
| Proactive in channels | | ambient, opt-in | no | no | opt-in per channel, one private offer a thread |
| Files in chat | yes | yes | yes | email, texts, WhatsApp | plus Slack, Teams, Telegram |
| Daily digest, quiet hours | | | | each update; quiet hours for texts only | daily digest at an hour, quiet hours, per group |
| Approvals out of the group | yes, one to one | no | no | link in the thread | link only to the asker |
| Regulated approvals and tenancy per sender | approvals, one shared machine | one identity per channel | per Devin account | yes | yes, and buttons and files under the same rules |

Copied: Claude in Slack's thread context and files
([Slack help](https://slack.com/help/articles/53532192117267-Use-Claude-in-Slack)); Claude Tag's opt-in ambient
behavior ([Anthropic](https://www.anthropic.com/news/introducing-claude-tag)); Grok Bot's approvals kept one to one
([xAI](https://docs.x.ai/grok-bot/chat-and-collaboration)); Slack's own slash commands, shortcuts and interactivity,
with the signing secret checked on every request. Their gap Odelia keeps: every job runs as the teammate who asked
(matched by email, guests and other companies refused), nothing regulated is approved in chat, and a teammate's
personal or admins-only memory never reaches a shared thread. Commit 688e00f0; migration
`20261031151800_chat_actions` (12 DB checks); red team K1 to K5.

### Integrations and MCP: 8.5 to 9

| | Claude (connectors) | Grok Bot (plugins) | ChatGPT apps, OpenAI Dots | Odelia before | Odelia after |
|---|---:|---:|---:|---:|---:|
| Score | 9 | 8 | 8 | 8.5 | 9 |
| A directory with search | yes | catalog | yes | grouped list | search and a Connected filter over built-in apps and the MCP catalog |
| One-click OAuth per connector | yes | yes | yes | yes | yes |
| Own MCP server, OAuth, directory fields | n/a | n/a | n/a | built; fields partly filled | all ten portal steps filled (`docs/mcp/DIRECTORIES.md`) |
| Verified end to end against the spec | | | | unit tests | the official SDK client over HTTP, OAuth to every tool; MCP Inspector CLI |
| MCP tools for the newest features | | | | 5 tools | 8: plus status timeline, appeals, inspections (read only) |
| Calendar, Notion, Airtable, HubSpot, e-signature | yes | yes | yes | yes (verified) | yes |
| What a connector's data means for a license | no | no | no | raw records | each location matched to its store and its applications' address lines, Xero's legal name to the entity, with the app's own words |

Copied: Claude's connector directory (search, one place to connect)
([connectors overview](https://claude.com/docs/connectors/overview)) and every field of its submission portal
([submission](https://claude.com/docs/connectors/building/submission)). Verified, not rebuilt: Google Calendar and
Outlook Calendar (events written), Notion, Airtable and HubSpot over their own MCP servers, Dropbox Sign. Not built:
DocuSign (its MCP server still needs an Integration Key Placetta registers). The SDK test found a real bug:
`plan_preview` returned a count where its output schema says boolean, which a strict client rejects. Commit 29eb52c6.

### Is 9.5 feasible?

| Area | What 9.5 needs | Code alone? |
|---|---|---|
| Memory | Owners using it on real work: recall measured on their own questions (not one author's), re-checks raised by real sweeper findings and settled, admins-only memories chosen by real owners | No: live usage |
| Channels | The Slack app published in the Slack Marketplace (Slack's review) and the Teams app through Microsoft's store validation, so a customer installs in one click instead of pasting a manifest; real teams using /odelia and the buttons | No: marketplace review and live usage |
| Integrations | The MCP server listed in Claude's directory (submission lists it as Community by default) and as a ChatGPT app, run against the deployed address with the Inspector; the Google Business Profile, Clover, Shopify and Xero apps registered; a DocuSign Integration Key | No: directory submission and app registrations |

Every copyable gap in these three areas is closed in code. 9.5 in each waits on steps only the founder can take, and on
customers using what's built; nothing in the repository can show it before then.

## The incumbents (2026-10-23)

The sections above compare Odelia with AI agents. This one compares her with what customers pay for today: compliance
services, research kits, expediters and consultants. The founder's rule: copy what each does well, find its biggest
weakness, fill the gap. Every claim below comes from a cited page, read on 2026-10-23. Reviews from competitors are
marked. Two pages didn't answer this session's fetch: CT Corporation's Business License Solutions page and
licenselogix.com. CT's side comes from its CLiC brochure and its LicenseLogix page on wolterskluwer.com.

### What each does best and worst

| Product | Strongest (copied, with source) | Biggest weakness (filled, with source) |
|---|---|---|
| Harbor Compliance (License Manager, Business Licensing Service, Compliance Core) | One view of "your entire license portfolio", status and renewals for "firm and individual licenses", a view of "licensing events due within 90 days", "Structured Storage" of documents and time-stamped notes per license ([License Manager](https://harborcompliance.com/license-manager-software)); managed service that will "prepare and file", "track their progress and send confirmation when they are approved", from "$500 plus state fees" a year ([Business Licensing Service](https://www.harborcompliance.com/business-licensing-service)) | Trustpilot 3.1 from 53 reviews: "Harbor routinely dropped the ball on completing work for which we had paid them" (2026-08-20), "I cannot reach a human being on the phone, only an AI bot" (2026-03-04) ([Trustpilot](https://ca.trustpilot.com/review/harborcompliance.com)). Fees are set by "your specialist", who "may invoice additional fees". Contracts auto-renew unless notice is given 90 days before expiry, and fees are generally non-refundable ([Discern](https://www.discern.com/resources/harbor-compliance-reviews), a competitor) |
| Avalara License Guidance, Filing and License Management | "One clear, actionable report" of the licenses a business needs, "in just minutes" ([Avalara Guidance and Filing](https://www.avalara.com/us/en/products/business-licenses/license-guidance-and-preparation/business-license-guidance-and-filing-services-avalara-godaddy.html)); "Share license status updates with external stakeholders"; "Build, customize, and schedule reports"; jurisdictions found by geocoding across "23,000+ U.S. jurisdictions" ([License Management](https://www.avalara.com/us/en/products/business-licenses/license-management.html)); managed service with "Government fees remitted directly to authorities" ([Business Licenses](https://www.avalara.com/us/en/products/business-licenses.html)) | No published price for any license product; the platform is "designed for businesses that manage 100+ licenses" (License Management page); company-wide BBB complaints about auto-renewal: "renewed for another annual term totaling $11,663.19 without explicit approval" (2026-05-22) ([BBB](https://www.bbb.org/us/wa/seattle/profile/computer-software-developers/avalara-inc-1296-22018273/complaints)) |
| CT Corporation, BizFilings, LicenseLogix (Wolters Kluwer) | BizFilings' package: "an overview of relevant state and local licenses, permits, and tax registrations", "contact information for each licensing authority", the applications and "filing instructions" ([BizFilings](https://www.wolterskluwer.com/en/solutions/bizfilings/business-licenses)); CLiC: "View all licenses, including renewal and issue dates, jurisdiction fees and application status", "Run Excel reports", notifications of expirations so clients don't depend on the agencies ([CLiC brochure](https://assets.contenthub.wolterskluwer.com/api/public/content/215844f6f7254781bb4c0c63c7463ec9?v=e86b347f)); a "Dedicated account manager" ([LicenseLogix](https://www.wolterskluwer.com/en/solutions/ct-corporation/licenselogix)) | The package is a kit the owner fills in and files: "$149" for "one city in one county in one state", "$66" for each added location, "5-7 business days", by email (BizFilings page). Reviews: "i ahve not received an update on my order" (2026-10-06), "I called and got a recorded message i would be called back. I wasn't called back." (2026-09-10) ([Trustpilot, 4.4 from 334](https://ca.trustpilot.com/review/wolterskluwer.com/en/solutions/ct-corporation)) |
| MyCorporation | "A complete list of associated fees and where you need to send them", "Licensing authority details and contact information", every application to complete ([MyCorporation](https://www.mycorporation.com/business-formations/business-license.jsp)) | "$149*+ state fees", no turnaround, no renewal information in the package (same page); Trustpilot 3.2 from 281: "Lousy response time. Very impersonal." and a customer charged for closed companies' filings in 2024 to 2026 ([Trustpilot](https://dk.trustpilot.com/review/mycorporation.com?page=3)) |
| Gamut (license and permit renewal agent templates) | Agents that "track licenses, file permits, and alert you before deadlines", "tiered renewal alerts", and "nudge the right owner", free to import ([Gamut templates](https://www.gamut.so/agent-templates/license-permit-renewals)); reachable in Slack, email, Telegram and iMessage ([Gamut](https://www.gamut.so/)) | A generic agent builder: the template page doesn't define the tiers or say what "file permits" means, and there is no license data behind it (same pages) |
| Permit expediters (Permit Place; SF, LA and NYC expediters) | Corrections: "When reviewers send back correction comments, we coordinate with your architect or engineer to address them and resubmit", "within 24-48 hours"; a "Client portal with live status"; government fees at cost, "no markup" ([Permit Place](https://permitplace.com/permit-expediting-services/)) | Price: "$7,500 to $12,500" for restaurants, "$2,500 to $7,000 per location" for rollouts (same page); in San Francisco "$50 to $150 per hour" or "$2,500 to $10,000" flat ([PermitFlow](https://www.permitflow.com/blog/san-francisco-permit-expediter), a competitor). No guarantee is stated |
| Restaurant permit consultants | A single point of contact who "ensure[s] every application packet is clean and complete" ([Permit Place](https://permitplace.com/apply-restaurant-health-permit/)) | Prep is left to the owner: the same page says to "conduct your own mock inspection using the local health department's checklist". Language: "4 out of 5 business owners did not know they have the right to language access", and the confusion "led to accruing fines and bars on new permits" ([Asian American Federation testimony](https://citymeetings.nyc/meetings/new-york-city-council/2024-09-24-0100-pm-committee-on-immigration/chapter/testimony-by-riva-shang-senior-coordinator-of-small-business-programs-at-asian-american-federation-aaf/)). A forgotten renewal closes a café: a health permit that "expired (Doh)!" kept Joey Bats Café closed "until Monday when the fine can be paid" ([EV Grieve](https://evgrieve.com/2023/04/expired-health-permit-temporarily.html)) |

### What Odelia already did, did partly, or didn't do

| Incumbent strength | Before this pass | Where |
|---|---|---|
| A research report per location: agency, form, fee, renewal cycle, citation, as a document to keep or send | Partly: the Permits table and drawer had every field, but there was no document to download, print or send | now `src/report.ts`, `src/LicenseReport.tsx` |
| A spreadsheet of every license field (CT's Excel reports) | Partly: the review table's CSV (states and dates only) | now the report's spreadsheet |
| "Fees and where you need to send them", filing instructions | Partly: fees and the registry's filing method were in the drawer, not together in one list | now in each report row |
| Compliance calendar export (iCal) | Did: `supabase/functions/calendar-feed`, Settings | |
| Entity and license document vault | Did: Documents tab, receipts per application | |
| Renewal alerts 90, 60 and 30 days out | Partly: 60, 30, 14, 7 and 1 | now 90 too (monitor), and the 90-day runway |
| Multi-entity, multi-state portfolio view | Did: the review table (stores against permits, CSV), Headquarters, entity compliance (`src/entity.ts`) | |
| Audit-ready history export | Did: Activity, CSV export | |
| Corrections and resubmittals after plan check comments | Partly: Odelia drafted a response document on request; no comment-by-comment tracking or letter | now `src/corrections.ts`, `src/PlanCorrections.tsx` |
| Inspection prep checklists | Did: mock inspection, the city's checklists per store | |
| Dedicated specialist | Partly: a Placetta specialist reviews on request within one business day (`src/Specialist.tsx`); not a named person | founder decision |
| Price guarantee or penalty reimbursement | Didn't: none of the incumbents publishes one either | founder decision |

### Built, ranked by what it does for a customer

1. **The license report** (`src/report.ts`, `src/LicenseReport.tsx`; Permits, "License report"). It copies BizFilings', MyCorporation's and Avalara's package: each license by level, with its agency, form, fee, how and where it's filed, how long it takes, who files it, how often it renews, the next renewal, what's still needed, approval proof, and what's different for an owner in China. It also copies CLiC's status and dates. The gaps it fills: it's ready the moment it's asked for, not in 5 to 7 business days. It's in English, Chinese, or both side by side for an English-speaking landlord. It's included in the $149 store plan, with no $66 per added location. Every row carries the agency's page, its own words and the day Placetta read them, or says plainly that it's linked but not quoted, or not confirmed and who to ask. A fee the agency sets is never estimated. "Save as PDF" prints the paper alone (Letter or A4, Chinese included); one location or all.
2. **The spreadsheet** (CT's "Run Excel reports"): every field of every row, with a byte-order mark so Excel opens the Chinese, and a column saying whether each row is quoted, linked or open.
3. **Plan review corrections** (`src/corrections.ts`, `src/PlanCorrections.tsx`; a permit's checklist tab). This copies the expediter's best work at none of the expediter's price. Paste the reviewer's comments, numbered, unnumbered or in Chinese numbering, and each becomes a line. Each line gets its sheet, who fixes it (architect or engineer, the owner, Odelia), a response, and done. The default target is two business days, the expediter's 24 to 48 hours, and the owner can change it. The response letter comes in the form reviewers expect, and lines without a response are marked, not left blank. A response written in Chinese is flagged before it goes to the agency. "Explain and draft the responses" has Odelia explain every comment in Chinese and draft each response without inventing facts. "Send drawing items to the architect" drafts the email for the owner's approval. Rounds are numbered, and resubmitting is recorded in Activity.
4. **The 90-day renewal runway** (`src/runway.ts`, `src/RenewalRunway.tsx`; Deadlines, and the report). It copies Harbor's 90-day view and Gamut's tiered alerts, covering licenses and people's certificates. The gap it fills is the next step: each line says who does what. Odelia starts a license 60 days out (the monitor's `RENEW_AHEAD`), a certificate is its holder's to renew, and lapsed items say so.
5. **The 90-day alert** (`supabase/functions/monitor/index.ts`, `RENEWAL_ALERTS`). Alerts now go out at 90, 60, 30, 14, 7 and 1 days. The 90-day one says the day Placetta starts the renewal, and that an inspection the agency wants first can start now.
6. **Proof on file in each report row**: approval date, confirmation number and the document, the "copies of filings and approved licenses" Harbor sends, in the document the owner hands over.

Tests: `npm run test:incumbents` (72 checks: lanes at their edges, a person's certificate shown once, a store's report keeping company-wide rows, fees set by the agency never summed, quoted, linked and open rows, the spreadsheet in three languages, five numbering styles, sheets, routing, business days over a weekend, the letter); `supabase/functions/monitor/stores_test.ts` (the 90-day notice and its start date).

### Scores, before and after

Out of 10, Placetta's judgment for the job a Chinese food and beverage brand opening US stores pays for, from the
pages above (incumbents) and this repository (Odelia). Tracking includes renewals and appeals.

| | Coverage | Done for the owner | Speed | Tracking, renewals, appeals | UI | Trust | Price | Overall |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Harbor Compliance | 8 | 7 | 4 | 6 | 6 | 4 | 4 | 5.6 |
| Avalara | 8 | 6 | 6 | 6 | 6 | 5 | 3 | 5.7 |
| CT Corporation, BizFilings, LicenseLogix | 7 | 5 | 4 | 6 | 5 | 7 | 6 | 5.7 |
| MyCorporation | 5 | 3 | 4 | 1 | 4 | 5 | 6 | 4.0 |
| Gamut | 2 | 3 | 6 | 5 | 6 | 4 | 8 | 4.9 |
| Permit expediters | 6 | 8 | 7 | 6 | 5 | 7 | 2 | 5.9 |
| Restaurant permit consultants | 6 | 7 | 5 | 4 | 3 | 6 | 3 | 4.9 |
| **Odelia, before** | 7 | 8 | 8 | 8.3 | 8 | 8.5 | 9 | 8.1 |
| **Odelia, after** | 7 | 8.5 | 8.5 | 8.7 | 8.5 | 8.5 | 9 | 8.4 |

Why each moved, or didn't:
- **Coverage stays 7.** It covers 481 forms across 37 markets, deep where the beachhead is. Harbor's library (150,000+ agencies) and Avalara's 23,000+ jurisdictions are broader. Breadth comes from the registry, not this pass.
- **Done for the owner, 8 to 8.5.** Corrections are now worked comment by comment to a letter. Before, the owner got a draft document.
- **Speed, 8 to 8.5.** The report is instant where the kit takes 5 to 7 business days, and corrections run on a two-day clock. Agency review times don't change.
- **Tracking, 8.3 to 8.7.** The 90-day alert and runway are new, and correction rounds are tracked.
- **UI, 8 to 8.5.** There is now a document an owner can send, in either language or both.
- **Trust stays 8.5.** Citations were already on every row; the report only shows them. An audit report is still the gap.
- **Price stays 9.** Nothing changed in billing. Incumbents charge per location or per project; the report and corrections come with the store plan.

### Founder decisions (not built as promises)

| Decision | What the incumbents do | The choice |
|---|---|---|
| A penalty reimbursement if Placetta misses a renewal it was tracking | None publishes one. MyCompanyWorks offers a 90-day satisfaction refund ([Startup Savant](https://www.startupsavant.com/mycorporation-business-license-service-review)). Harbor's fees are "generally non-refundable" | A real differentiator against Harbor's "dropped the ball" reviews; needs a cap, terms and insurance |
| A named specialist per account | CT promises a "Dedicated account manager"; Harbor's named rep is its most praised feature on Trustpilot | Today a Placetta specialist reviews on request within one business day; a named person is a staffing decision |
| Corrections turned around in 24 to 48 hours | Permit Place promises it | The app sets a two-business-day target for the owner's team; a Placetta promise needs staff behind it |
| Pricing per location vs per license | BizFilings $149 plus $66 a location; Harbor from $500 a year plus fees; expediters $2,500 to $12,500 a project | The store plan is $149 a store a month with the report included; whether the per-license filing charges stay is the founder's call |
| Auto-renewal terms | Harbor needs notice 90 days before expiry; Avalara's auto-renewals draw BBB complaints | Placetta already sends the renewal notice the law asks for (`supabase/functions/monitor/renewal_notice.ts`); keep cancellation one click |

## Vanta, Drata, Delve (2026-10-23)

Vanta, Drata and Delve automate SOC 2, ISO 27001 and HIPAA. They don't do licenses or permits, so none competes for a
store's filings. They set what a buyer expects compliance software to do, though: continuous tests, a page to prove it
to others, a readiness view, questionnaires answered for you. The founder's rule: copy what each does well, fill its
biggest weakness. Every claim below comes from a page read on 2026-10-23. Pages by competitors of theirs are marked.
Two things weren't reachable this session: G2's review text (the page served only the aggregate) and ians.com's write-up
of the Delve allegations (a redirect this session couldn't follow). Delve's side comes from Captain Compliance's summary
and Delve's own site.

### What each does best and worst

| Product | Strongest (copied, with source) | Biggest weakness (filled, with source) |
|---|---|---|
| Vanta | Tests that keep running: "Real-time monitoring of controls via automated tests to quickly see which controls are passing or failing", with "Remediation detail includes the when, where, why, and how to fix" ([features](https://www.vanta.com/features)). A Trust Center to "showcase real-time proof of your security and compliance posture" through "a public page or private link" ([features](https://www.vanta.com/features)), where "Only "OK" controls display a green check" and "All access requests require manual approval by default" ([help: Managing your Trust Center](https://help.vanta.com/en/articles/11345469-managing-your-trust-center)). Questionnaire Automation ([pricing](https://vanta.com/pricing)) | Price you can't see and limits you pay to lift: no prices, only "Get personalized pricing"; "AI-powered Questionnaire Automation (25 questionnaires per year)" on one plan and "(144 questionnaires per year)" on the next; the "Advanced Trust Center" is a higher tier ([pricing](https://vanta.com/pricing)). Reviewers: "I get a lot of notifications about failing automated tests in my email and in my Slack" (2022-10-07) and "They lost documents, and weren't able to explain to me satisfactorily where they went" (2024-03-07) ([GetApp](https://www.getapp.co.uk/reviews/2036075/vanta)); "issues with renewal and price jumps" ([ComplyJet](https://www.complyjet.com/blog/vanta-reviews), a competitor, summarizing Capterra) |
| Drata | "continuous monitoring and guided remediation", "stay continuously audit-ready across multiple frameworks", "build and manage your Trust Center", "AI-POWERED QUESTIONNAIRE AUTOMATION" ([drata.com](https://drata.com)). Document requests the owner approves, behind an NDA: requests go to "the Access request approver email", "Approvals will last a full year by default", and "If the box is not checked, the request cannot be submitted" ([help: Submitting and approving requests](https://help.drata.com/en/articles/8067477-submitting-and-approving-requests)) | Cost and time: G2 shows "$$$$$" perceived cost and 2 months to implement ([G2](https://g2.com/products/drata/reviews?page=5)); Vendr's reported contracts run "$9,415 to $68,250, with a median of $25,000", and "Renewal-price growth is a recurring complaint" ([soc2auditors.org](https://soc2auditors.org/software/drata/)). No price on drata.com |
| Delve | Speed and agents doing the work: "Compliance in days", "Get compliant in days, not months", "Autonomous AI agents to take screenshots, write reports", "1:1 Slack support with security experts", a free "trust report" ([delve.co](https://delve.co)) | Checkbox compliance. An anonymous investigator ("DeepDelver", March 2026) alleged that "Auditor reports and test results were reportedly populated before clients submitted their evidence", "493 of 494 SOC 2 reports reportedly used the same boilerplate text", and that the "AI" "relied on manual screenshot uploads and one-click default policies"; Y Combinator reportedly asked Delve to leave in April 2026. Delve answered that it "does not conduct audits or issue reports" and that its templates are "a starting point" ([Captain Compliance](https://captaincompliance.com/news/the-delve-scandal-fake-soc-2-audits-open-source-code-theft-and-exit-from-y-combinator/), allegations, not findings). No price on delve.co |

### Mapped to licenses and permits: what Odelia already did

| Their strength | In licensing | Before this pass | Where |
|---|---|---|---|
| Continuous monitoring, automated tests | Each license checked against the agency's own record, with drift alerts | Partly: every filing with an agency checked daily (open data, a hashed page or Odelia), escalated past the published time; renewal alerts at 90, 60, 30, 14, 7 and 1 days. Once approved, a license was never read again | now `src/tracking/index.ts` (`inStanding`), `supabase/functions/monitor/status_checks.ts` |
| Trust Center | A live "permits in good standing" page per store for a landlord, franchisor, insurer, lender or delivery platform | Didn't: the license report was a document to send, and headquarters sharing is for the brand's own HQ | now `src/trust.ts`, `src/TrustPage.tsx`, `src/TrustShare.tsx`, migration `20261031160000_trust_pages.sql` |
| Pass/fail controls dashboard, remediation | Every license, renewal, proof and certificate per store as a check, failing first, each with its fix | Partly: `readiness()` gave a score and its parts; no list of what fails and why | now `src/controls.ts`, `src/Checks.tsx`, each store's page |
| Audit readiness percentage | "% ready to open" per store | Did: `readiness()` in `src/stores.ts` (ready to open, inspection ready), the MCP `store_readiness` tool | unchanged: the checks are the list behind it, not a second number |
| Questionnaire automation | Answer a landlord's, franchisor's or insurer's compliance questions from the workspace | Didn't: only by asking Odelia in chat | now `src/questions.ts`, `src/Questionnaire.tsx` |
| Integrations-first evidence | Facts and documents from connected apps | Did: Gmail, Outlook, Drive, QuickBooks, Square, Toast, WeChat, MCP servers | |
| Evidence and documents with expiry | One place, expiry tracked | Did: Documents, receipts per application, the 90-day runway; proof on file per report row | the checks now fail an approval with no copy on file |
| Policy templates | Agency forms, filled | Did: 481 forms (docs/FILING_COVERAGE.md), filled from the workspace | |
| Auditor or partner network | Expediters, attorneys, a specialist | Partly: a Placetta specialist on request; counsel introduced for appeals | founder decision |
| AI agents doing the work | Odelia | Did | |
| Onboarding to value in days | A plan in minutes | Did: the registry plan at sign-up, before any model call | |

### Built, ranked by what it does for a customer

1. **Status pages** (Stores, "Status pages", or a store's "Share status page"; the public page at `/app/trust/<token>`). It copies Vanta's and Drata's Trust Center: a link anyone can open, only passing items marked good, documents only on request and only with the owner's yes. It fills their gaps. It's included in the $149 store plan, not a higher tier. It's in English and Chinese, switchable on the page. It works out "expired" and "renewal due within 30 days" on the day it's read, so a page left open can't call a lapsed license current. When the agency's own record says expired, revoked or withdrawn, the row says "Agency record needs attention". Each row shows the day Placetta last read the agency's record, where the agency publishes one. The owner picks who it's for, what shows and for how long (30, 90 or 365 days). Address, agency, dates and the last agency check show unless turned off; license numbers and document requests stay off unless turned on. The owner sees views, changes what shows (the page follows at once) and revokes in one tap. Security (docs/SECURITY.md): the token is 48 random hex characters shown once, kept only as SHA-256; only an owner shares, changes or revokes; the tables are closed to every client role; what a page holds is cut to the owner's choices when written and again when read, so fees, form answers, people, tax IDs and file paths never get in; a revoked, expired or made-up token gets the same "gone"; reads are rate-limited per address; a document request lands in Updates, sends nothing, and reaches Odelia only as outside data, with the reply addressed to the requester alone; the page sets no-referrer and noindex.
2. **Checks** (Stores, "Checks", and the top five on each store's page). This copies Vanta's pass/fail controls and their "when, where, why, and how to fix". The gap it fills is Delve's: a check passes only on a record (an approval, an expiry on file, a copy in Documents, the agency's record), nothing passes by default, and with no record it says "not on file". Each failing check carries one action ("Fix with Odelia") instead of a stream of alerts.
3. **Good standing after approval** (`inStanding`, `standingChange`). Vanta's tests keep running after the audit; a license here was checked until issued, then never again. Now an approved license whose agency publishes its record by number in open data (Chicago and Philadelphia business licenses, the permit feeds in SF, LA, NYC, Chicago, Austin, Seattle, Boston, Philadelphia and Dallas) is read once a week. The owner hears only when it leaves good standing, or comes back. The status page shows it at once.
4. **Questionnaires** (Stores, "Answer a questionnaire"; each store's page). Vanta's and Drata's questionnaire automation, with no annual cap. Paste the questions (numbered, bulleted or Chinese-numbered); each is answered from one record and names it. The licenses come from the same rows the status page shows. Staff certificates, the store's grade, the opening date (`openingOf`, the one opening function), agency notices, the address and the legal name come from their own records. A question with no record is left open, never guessed. A question about violations with no notice on file says to check your own records, not "none". Tax IDs, bank details and passwords are never answered. Answers in English, Chinese or both, copy or spreadsheet (formula cells are written as text). "Send the rest to Odelia" passes the open questions as outside data.

Tests: `npm run test:incumbents` (now 109 checks, with `scripts/compliance-test.ts`: what a page holds, the switches, hostile snapshots, the standing rules at their edges, the path parser, checks pass only on records, the question splitter, every answer's state and source, secrets withheld, CSV formulas); `supabase/tests/trust_pages.sql` (47 checks: owner-only sharing, store in the workspace, hash-only tokens, closed tables, cross-tenant refusals, what anon sees, expiry and agency drift worked out when read, approval followed live, switches, document requests and their rate limit, revoke, expiry, audit log, cascade); `supabase/tests/security_audit.sql` (the two public functions named in the anon list, the owner functions in the cross-tenant sweep, the two tables in the cross-tenant read); `npm run test:tenancy` (A shares a status page; B and anon get nothing); `npm run test:redteam` T1 to T4; `supabase/functions/monitor/status_checks_test.ts` (good standing: weekly, quiet on "issued", news on revoked and on return).

### Scores, before and after

Out of 10, for the job a Chinese food and beverage brand opening US stores pays for. Vanta, Drata and Delve score low
where they don't do licenses at all; the columns are what their customers value most and complain about most.

| | Continuous monitoring | Shareable proof | Pass/fail dashboard | Questionnaires | Evidence on file | Agents doing the work | Time to value | Price you can see | Real, not checkbox | Languages | Overall |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Vanta | 2 | 2 | 2 | 2 | 3 | 2 | 3 | 2 | 7 | 2 | 2.7 |
| Drata | 2 | 2 | 2 | 2 | 3 | 2 | 2 | 2 | 7 | 2 | 2.6 |
| Delve | 1 | 2 | 1 | 1 | 2 | 2 | 4 | 2 | 2 | 2 | 1.9 |
| **Odelia, before** | 6.5 | 5 | 6 | 3 | 7 | 8 | 9 | 9 | 8.5 | 9 | 7.1 |
| **Odelia, after** | 7.5 | 8.5 | 8 | 7.5 | 7.5 | 8 | 9 | 9 | 9 | 9 | 8.3 |

Why each moved, or didn't:
- **Continuous monitoring, 6.5 to 7.5.** Approved licenses are read weekly where the agency publishes its record in open data. Licenses the agency shows only on a search page (California ABC, New York SLA, Texas TABC) still need the team to set the page on the filing; health permits rarely have a public record at all.
- **Shareable proof, 5 to 8.5.** A live link per store, included, bilingual, revocable. Not 9: no NDA gate, no custom domain or branding, and the page's content refreshes while the team has the workspace open (expiry, agency drift and approvals are live at every read).
- **Dashboard, 6 to 8.** The checks are the list behind the readiness score, with a fix each.
- **Questionnaires, 3 to 7.5.** Common questions answered with sources, in both languages, uncapped. Not higher: a question outside the rules goes to Odelia rather than being answered on the spot, and there is no answer library the owner edits yet.
- **Evidence, 7 to 7.5.** An approval with no copy on file now fails a check.
- **Real, not checkbox, 8.5 to 9.** Nothing passes without a record, and a status page can't outlive an expiry.
- **Agents, time to value, price and languages stay.** Odelia already did the work, the plan is instant, $149 a store a month is published, and everything is in English and Chinese.

### Odelia before and after

| | Before | After |
|---|---|---|
| A landlord asks "are your permits current?" | The owner downloads the license report and emails a PDF that is out of date the day a permit lapses | The owner sends a link; the landlord sees each license's standing on the day they open it, in English or Chinese; the owner revokes it when the lease is signed |
| A license is revoked or cancelled after approval | Nobody hears until the next renewal or an inspector | The monitor reads the agency's record weekly; the owner gets an Update and the status page says it needs attention |
| "What's wrong at this store?" | A score and five bars | A list of failing checks, each with why, from which record, and one tap to have Odelia fix it |
| A franchisor's 30-question compliance form | Retyped by hand, or pasted into chat | Answered from the workspace with sources; the rest sent to Odelia as data |

### Founder decisions (not built as promises)

| Decision | What they do | The choice |
|---|---|---|
| A partner network of expediters and attorneys | Vanta lists "Access to Vanta's auditor network" and "Ability to bring your own auditor" ([pricing](https://vanta.com/pricing)) | Who's in it, whether Placetta takes a referral fee (today: none for counsel), and who's liable for their work |
| An NDA before documents | Vanta's DocuSign and Clickwrap NDAs; Drata's NDA checkbox | Needs NDA text from counsel; until then every document request needs the owner's yes, which is stricter |
| Branding and a custom domain on status pages | Vanta's "Advanced Trust Center" on a higher tier | Keep it in the store plan or make it an add-on |
| The monitor refreshing every page daily | Vanta's tests run on a schedule | Today the page's rows refresh whenever the team has the workspace open, and expiry, agency drift and approvals are live at read. A daily refresh needs the report builder in the monitor's bundle (`npm run build:agent`, function size) |
| Reading search-page-only agency records weekly | Vanta's integrations pull data on their own | A page lookup per license (California ABC, New York SLA, Texas TABC) needs the team to set it, or Odelia to read it at model cost |
| The words "in good standing" on a public page | Vanta shows a green check only for passing controls | The page says where its status comes from and that it isn't legal advice; counsel should review that wording before it goes to lenders |

## Odelia goes first (2026-10-27)

The brief: automation above all. Odelia does the work on the owner's behalf and asks a person only for a signature, a
payment approval, a fact only they know, or a CAPTCHA. Pages read on 2026-10-27; third-party pages by a company that
sells a competing product are marked. Not fetched this session (the fetch needed a permission that never came):
help.openai.com (ChatGPT agent) and town.com/docs; their lines come from the pages named.

### Each product's best and worst agent mechanic

| Product | Best (copied, with source) | Worst (filled) |
|---|---|---|
| Instinct | The "most proactive personal assistant agent": it starts conversations and follows up; a dedicated email address per assistant since September ([eesel review](https://www.eesel.ai/blog/instinct-ai-review), competitor; [TechCrunch, 2026-10-24](https://techcrunch.com/2026/10/24/all-the-ai-agents-that-can-live-in-your-text-messages/)) | "not responsible for any unintended Actions", "records of Actions … may not always be accurate", and a hallucination layer built after an incident (same review) |
| Town | "Townie" routines "on a schedule or whenever something new comes in", "asks before anything important goes out", and named CPAs answering within a day ([town.com](https://town.com); docs/COMPARE-ALL.md) | No base price; the product is never shown (COMPARE-ALL) |
| OpenAI Dots | Ongoing responsibility "between conversations"; rules of "take action if pre-approved", "ask before taking action", "hand off to you"; money and passwords "always come back to you" ([eesel](https://www.eesel.ai/blog/openai-dots), competitor) | Prompt-injection defenses "do not eliminate it"; an agent "had more permissions than I thought, and made use of those permissions" (same page) |
| Grok Bot | Bots that "finish jobs end to end, and only come back when something needs your approval"; async bot-to-bot wake-ups ([eesel](https://www.eesel.ai/blog/grok-bot), competitor) | "no product-enforced list of actions that always stop"; "There is no dry-run mode" (same page) |
| Claude Code and the Agent SDK | Permission modes up to `auto`, where "a separate classifier model reviews actions before they run"; "Deny rules block in every mode" ([Claude Code docs](https://code.claude.com/docs/en/permission-modes)) | A kit: what an action means for a license is the builder's job |
| ChatGPT agent | Pauses for payments and asks before anything dangerous (via the earlier pass's aiagentrank source) | "Multi-hour agent runs still fail at ~20–30% rates" (same) |
| Perplexity Computer | "Tasks can run for hours, days, or even weeks"; paused tasks "resume automatically" ([eesel](https://eesel.ai/blog/perplexity-computer), competitor) | No per-task cost; "minimal long-term user feedback" (same) |
| Perplexity Comet | Browser control on the user's own pages | "PleaseFix": a calendar invite steered it into sending local files to an attacker, "the victim is oblivious" ([TechRadar, 2026-03-03](https://www.techradar.com/pro/security/the-attack-requires-no-exploit-no-user-clicks-and-no-explicit-request-for-sensitive-actions-experts-say-perplexitys-ai-comet-browser-can-be-hijacked-to-steal-your-passwords)) |

### Already in Placetta, not redone

Ask me first, Usual and Plan first with Always allow and Never rules (Claude Code's modes, `src/autonomy.ts`); store bots
and `split_job` (subagents); `set_plan` with steps, a done list and a separate check (plan and todo); jobs picked back up
after a crash or a stop (`resumable`, `MAX_RESUMES`); the daily status check that chases agencies past their published
time; renewal jobs from 60 days; inspection booking tasks; teach mode (Grok); parallel markets (Perplexity); the live
filing view with takeover (another agent's area).

### What was missing, and built

1. **Odelia goes first** (`src/initiative.ts`, `supabase/functions/monitor/initiative.ts`). Each morning, for every
   store: who holds each missing document (the landlord's lease, the contractor's plans, the insurer's certificate,
   from the label in English or Chinese), asked of the saved contact with that role, followed up every three business
   days, three asks, then the owner hears "Lena hasn't answered 3 asks since Oct 20: call her". Renewals 61 to 90 days
   out are prepared ahead (nothing filed; the renewal job puts it up at 60). The owner gets one Update with only what
   needs a person: a signature, a payment, an approval, their own ID, how to reach someone, a portal code. Fills
   Instinct's gap: every ask is a row (`odelia_chases`), and the email says up front it's from an AI assistant.
2. **Hands-off**, a fourth setting (`src/autonomy.ts`), copying Claude Code's `auto` and Dots's "pre-approved". A
   routine email to people an owner saved goes out on its own after the 10-minute undo window, and the morning's asks go
   from Odelia's own address (Instinct's own email). Fills Grok's and Dots's gap in code, not guidance: an agency, a text
   (no third-party consent), a link, money, a signature or a commitment, anyone not saved, and any request from outside
   the app always wait; it's checked again when the undo window ends.
3. **Jobs that wake on a reply** (`supabase/functions/_shared/chase.ts`, `odelia-mail`). A reply keeps the subject's
   reference; only the address asked, verified by the provider, can answer. Its files go into Documents and onto the
   checklist item asked for, the job carries on (Perplexity's and Devin's resume), and its words reach the run as one
   fenced piece of data, held back entirely when aimed at an AI (Comet's gap).
4. **A specialist when unsure** (`src/escalate.ts`, `ask_specialist`, migration `20261102090100_odelia_initiative`).
   No current source, two sources that disagree, a variance or hearing, an unconfirmed deadline rule: Odelia asks a
   Placetta specialist instead of guessing (Town's CPA). The job waits on them with "answers by Thu, Nov 5, 2:00 PM ET"
   (one business day, New York time, the database's own rule), nothing moves it back early, and the specialist's
   answer wakes it (monitor). Server only, one open per application, three a day per business.

### Scores, before and after

Out of 10 for Odelia's job. Done for the owner uses the incumbents table's scale above; automation is new: how much of
the job moves without the owner touching it.

| | Done for the owner | Automation |
|---|---:|---:|
| Instinct | 4 | 6 |
| Town | 7 | 5 |
| OpenAI Dots | 4 | 6 |
| Grok Bot | 5 | 6 |
| Claude Code | 3 | 4 |
| ChatGPT agent | 4 | 4 |
| Perplexity Computer | 5 | 5 |
| Perplexity Comet | 2 | 3 |
| **Odelia, before** | 8.5 | 6.5 |
| **Odelia, after** | 9 | 8.5 |

Why not higher: filing, paying and signing stay the owner's on purpose; texts to third parties need their consent;
Hands-off emails need `ODELIA_EMAIL` with Postmark or Resend live; the specialist's one-day answer needs staff on the
queue; none of it has run with a real owner yet.

Tests: `scripts/initiative-test.ts` (in `npm run test:agent`), `supabase/functions/monitor/initiative_test.ts`,
`supabase/functions/_shared/chase_test.ts`, `supabase/tests/odelia_initiative.sql` (17 checks), red team H1 to H12.

## Agents scorecard (2026-10-29)

Twenty-two agents scored for Odelia's job (getting a business's federal, state and city licenses filed and approved
on its own) and for general agent quality, out of 10. Placetta's judgment from the cited pages; funding figures are as
reported, several by a single outlet, and marked so. Odelia's side comes from this repository and production: no real
agency filing has completed yet (the live runs on 2026-10-28 reached SF's start-date page and CDTFA's sign-up wall),
and the 15-license dry run (`worker/filer/test/dryrun.test.ts`) passed with a scripted model.

| Agent | What it is | Strength to copy | Investor hook, and Placetta's version | Biggest gap | Job / agent | Source |
|---|---|---|---|---|---|---|
| Claude Duet (Anthropic) | Proactive personal agent in its own cloud; email, calendar, payments | Messages you first; asks before payments, signing, deletions; passwords hidden from the agent | Always-on work that starts itself. Ours: Odelia starts each renewal and agency follow-up herself | Research preview, US waitlist; can't call, text, or be watched or taken over | 3 / 8 | [VKTR](https://www.vktr.com/ai-platforms/claude-duet-anthropic-previews-an-ai-agent-that-messages-you-first/) |
| Meta Muse | Personal agent: books, fills forms, buys; app and WhatsApp | Lives in WhatsApp, where people already are | Billions of users one tap away. Ours: Odelia in WeChat and WhatsApp for Chinese founders | Reliability unreported; US only | 3 / 7 | [PBS](https://www.pbs.org/newshour/nation/meta-launches-personal-ai-agent-muse-to-help-with-everyday-tasks) |
| OpenAI Dots | Always-on agents in ChatGPT, own cloud computers, 4,000+ apps | Specialist agents with their own identity, credentials and tools | Agents as coworkers inside Slack and Teams. Ours: one Odelia per store, with that store's logins | Mostly bundles Codex abilities; texting "coming soon" | 3 / 8 | [TechCrunch](https://techcrunch.com/2026/09/29/openai-launches-dots-its-bubbly-agentic-avatar/) |
| Instinct | Text-based personal agent with its own phone number and computer; calls for you | Works over SMS and places phone calls (concierge) | $1B Series C at $10B, a month after $2.5B. Ours: Odelia calls the agency counter when a site stalls | Invite-only since August 2026; no usage numbers | 4 / 8 | [TechCrunch](https://techcrunch.com/2026/09/28/viral-ai-agent-instinct-raises-1b-series-c-at-a-10b-valuation) |
| Gemini Spark (Google) | 24/7 agent in Gmail and Docs | Recurring checks that catch what you'd miss | Distribution in Workspace. Ours: the daily check of every open filing | Texts, email sending and browser control "later" | 3 / 7 | [Engadget](https://engadget.com/2176556/googles-gemini-spark-is-an-agentic-ai-assistant) |
| Grok Bot (xAI) | Persistent cloud computer with a browser; scheduled routines; MCP | Works sites with no API, keeps going with the laptop closed | Bundled with Cursor and SuperGrok. Ours: the agency-website worker | xAI-only models, memory can't be inspected; early beta, $200 a month | 4 / 7 | [Vellum (a competitor)](https://www.vellum.ai/blog/official-grok-bot-breakdown) |
| Sierra | Enterprise customer-service agents | Charges per outcome, not per seat | Above $15.8B, paid when work is done. Ours: the $299 license is already per filing; a version that charges only on approval is a pricing decision for the founder | Six-figure contracts; closed platform | 2 / 9 | [ai2.work](https://ai2.work/blog/sierra-hits-15b-valuation-as-ai-agents-reach-production) |
| Decagon | Customer-support agents | Fast enterprise deployment | $250M at $4.5B. Ours: tests every agency site before a real filing | Support only | 2 / 8 | [Built In](https://builtin.com/articles/decagon-raises-250m-series-d-4b-valuation-20260130) |
| Harvey | Legal AI for law firms | Cited drafts lawyers trust | Reported $11B to $15.5B. Ours: every value cites the words it came from | Drafts for lawyers; doesn't file with agencies | 3 / 8 | [Sacra](https://sacra.com/c/harvey/) |
| Legora | Collaborative legal AI | Firm-wide workflows | $550M Series D. Ours: one plan the brand, the store and the landlord share | Same as Harvey: no filing | 3 / 8 | [Legora](https://legora.com/newsroom/legora-raises-550-million-series-d-to-fuel-us-growth) |
| Devin (Cognition) | Autonomous software engineer | Finishes whole tasks; you watch and take over | Reported $26B, ARR about $492M (later reports higher). Ours: the live view and takeover on agency sites | Coding only | 2 / 9 | [DEV](https://dev.to/rishi_kora/cognition-raises-1b-at-26b-devin-hits-492m-arr-37o4) |
| EliseAI | Leasing and healthcare agents | One vertical owned end to end | $350M at $4B. Ours: one vertical (store openings) owned end to end | Housing and health only | 2 / 8 | [Digital Health News](https://www.digitalhealthnews.com/eliseai-raises-350m-at-4b-valuation-to-accelerate-ai-product-development-) |
| Genspark | All-in-one "super agent", 150+ tools | Speed to revenue | Reported past $100M ARR. Ours: a free plan in minutes that converts | Generalist, shallow on regulated filing | 3 / 7 | [Business Wire](https://stocks.observer-reporter.com/observerreporter/article/bizwire-2026-1-28-genspark-launches-ai-workspace-20-as-it-crosses-100m-arr-and-tops-off-300m-series-b) |
| Decagon-style rivals: Wonderful | Enterprise agents, local teams in 30+ countries | Embedded local deployment | About $2B. Ours: Chinese HQ, US permits, in both languages | Services-heavy | 2 / 7 | [Globes](https://en.globes.co.il/en/article-1001537395) |
| Parloa | Enterprise voice agents | Voice at scale | $350M at $3B. Ours: Odelia on the phone with agencies | Contact center only | 2 / 8 | [Tech.eu](https://tech.eu/2026/01/15/parloa-raises-350m-tripling-valuation-to-3bn/) |
| Armadin | Autonomous offensive-security agent swarm | Proves every finding by running it | $255.5M at $2.5B+. Ours: proof per filing (receipt, confirmation number) | Security only | 1 / 8 | [Unite.AI](https://unite.ai/armadin-raises-255-5m-series-b-at-over-2-5b-valuation-to-scale-its-agentic-security-platform) |
| Factory | Coding "droids" for enterprises | Agents across the whole lifecycle | Valuations reported from $1.5B to $5B; not settled | Coding only | 1 / 8 | [doolpa](https://doolpa.com/news/factory-ai-150m-series-c-droids-enterprise-coding-april-2026) |
| Poke | Agent over iMessage and SMS | No app to install | Reported $300M (single outlet). Ours: text to start, no app | Consumer; shallow tools | 3 / 7 | [ecosistemastartup](https://ecosistemastartup.com/?p=85860) |
| Lindy | No-code agent builder | Templates anyone sets up | Not verified this session | Credit pricing; generic | 2 / 6 | not verified |
| Hermes Agent (Nous) | Open-source self-improving agent | Writes skills from experience and improves them | Open source and model-agnostic. Ours: a site filed once becomes stored steps, replayed with no model | DIY hosting | 2 / 7 | [Hermes docs](https://hermes-agent.nousresearch.com/docs) |
| Chai Discovery | AI antibody design | Zero-shot results on hard targets | $130M, about $1.3B. Not an agent for our job | Different field | 0 / n.a. | [eWEEK](https://www.eweek.com/news/chai-discovery-ai-funding/) |
| Hark | Personal AI interface and hardware (Brett Adcock) | Proactive app before hardware | $700M Series A at $6B. Not comparable yet | Product largely unreleased | 1 / n.a. | [TechCrunch](https://techcrunch.com/2026/05/21/hark-raises-700m-series-a-for-its-secretive-universal-ai-interface/) |
| **Placetta (Odelia)** | License, permit and registration agent | Plans, fills, files on sites, email and fax, tracks | | No completed real filing yet | **6.5 live, 8.5 built / 7.5** | this repo |

None of the 22 files licenses with agencies; the personal agents (Duet, Muse, Dots, Instinct, Spark, Grok Bot) could
attempt a form but carry no registry, no per-agency steps and no tracking until approval.

### Gaps filled in this pass

- **Wait instead of asking (Duet, Poke).** The live SF run stopped to ask the owner about a future start date the city
  refuses. A destination can now say `startNotFuture`; an approved filing with a later start date is held and files
  itself that morning, and the owner is told, not asked (`logic.ts waitForStart`, migration
  `20261105091600_filing_wait_until.sql`, tests in `file/logic_test.ts`).
- **The account wall found before the run, not during it.** CDTFA registers only from a signed-in account (pub 439,
  and the live run). Its destination no longer opens as a no-login site, so the owner hears once, at approval, that a
  saved login is needed, instead of the run stalling on Sign Up Now.

Still the biggest gap: one real filing completed and confirmed by an agency.
